//! Monte Carlo model of how far Odyssey's reported aim and position can be from the truth.
//!
//! One trial calibrates a screen with random calibration errors, zeroes the weapon at the
//! screen's center, and then fires one shot from a random stance at a random point on the
//! screen. The tracker's camera sees the six markers with centroid noise, and a pose solve
//! with the calibrated marker positions and the calibrated camera model gives the reported
//! pose. The aim error is the angle between where the weapon really points and where the
//! reported aim lands, as seen from the weapon. The position error is the reported position
//! against the true one, both measured from the center of the screen.
//!
//! Coordinates are in meters in the screen's frame: the origin is the top-left corner of the
//! picture, `x` runs right, `y` runs down, and `z` runs into the screen, so the shooter
//! stands at negative `z`. Camera frames have `x` right, `y` down, and `z` forward.

use std::f64::consts::PI;

use nalgebra::{Matrix6, Rotation3, Vector2, Vector3, Vector6};
use serde::Serialize;

/// Focal length of the tracker's near-field camera in native pixels: the measured
/// calibration's `fx` of 12634.9 report units at 64 units per pixel.
pub const FOCAL_PX: f64 = 197.4;
/// The PAG7665QN's native image, in pixels.
pub const IMAGE_PX: [f64; 2] = [320.0, 240.0];
/// The tracker's camera frame rate, from the firmware's sensor settings.
pub const FRAME_RATE_HZ: f64 = 180.0;
/// Marker positions as fractions of the picture's width and height, in the order the
/// tracker stores them.
pub const MARKERS_UV: [[f64; 2]; 6] = [
    [0.2, 1.0],
    [0.2, 0.0],
    [0.8, 0.0],
    [0.5, 0.0],
    [0.5, 1.0],
    [0.8, 1.0],
];
pub const MOA_PER_RAD: f64 = 60.0 * 180.0 / PI;
pub const METERS_PER_INCH: f64 = 0.0254;
pub const METERS_PER_FOOT: f64 = 0.3048;
/// Horizontal pixels of a 4K picture, for the on-screen error in pixels.
pub const PIXELS_4K: f64 = 3840.0;
const ASPECT: f64 = 16.0 / 9.0;
/// The shot's aim point stays this far inside the picture's edges.
const AIM_MARGIN: f64 = 0.05;
const SOLVER_ITERATIONS: usize = 6;
const MIN_MARKERS: usize = 4;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
pub enum Display {
    /// A TV or monitor: a flat panel.
    Flat,
    /// A projection screen, which is never perfectly flat.
    Projection,
}

/// Where the calibrated screen size comes from.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
pub enum SizeSource {
    /// The panel's EDID in whole millimeters, read by Odyssey Desktop.
    EdidMillimeters,
    /// The panel's EDID in whole centimeters, the base block's only size fields.
    EdidCentimeters,
    /// The depth camera's measurement, as for every projection screen.
    DepthCamera,
}

/// Everything a trial depends on. The defaults are explained in [`Params::row`].
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Params {
    pub display: Display,
    pub diagonal_in: f64,
    /// Distance from the shooter to the center of the screen.
    pub distance_m: f64,
    /// Shooters stand anywhere on an arc up to this angle either side of the screen's normal.
    pub max_angle_deg: f64,
    /// Standard deviation of a marker centroid along each image axis, in native pixels.
    pub centroid_px: f64,
    /// How long the tracker's filter averages camera frames for, in milliseconds. One frame
    /// is the raw pose solve.
    pub filter_ms: f64,
    /// Standard deviation of the calibrated focal length, in percent.
    pub focal_pct: f64,
    /// Standard deviation of the calibrated principal point along each axis, in native pixels.
    pub center_px: f64,
    pub size_source: SizeSource,
    /// Orbbec's depth accuracy bound, in percent per meter of camera distance.
    pub depth_pct_per_m: f64,
    /// How far the depth camera stands from the screen during calibration, in screen widths.
    pub camera_widths: f64,
    /// Standard deviation of each calibrated marker position along each screen axis, in mm.
    pub marker_mm: f64,
    /// Largest distance of a projection screen's surface from its fitted plane, in mm.
    pub wave_mm: f64,
    /// Length of one ripple of the screen's surface, in meters.
    pub wave_period_m: f64,
    /// Projector distance over picture width.
    pub throw_ratio: f64,
    pub trials: usize,
    pub seed: u64,
}

impl Params {
    /// The parameters behind one row of the accuracy page's table.
    ///
    /// - Centroid noise of 0.11 px per axis comes from a measured camera calibration whose
    ///   reprojection error is 10.07 report units, 0.157 native px, across both axes. That
    ///   residual also holds board and lens model error, so it bounds the noise from above.
    /// - The tracker's filter averages about 50 ms, 9 frames at 180 fps. This is an
    ///   assumption: it is the window that reproduces the measured 0.5 MOA at the center of
    ///   the screen at 15 ft. The real filter also leans on the gyroscope, which steadies the
    ///   angle more than averaging does, so the position jitter here is an upper bound.
    /// - Focal length and principal point uncertainties of 0.2% and 0.5 px are typical of a
    ///   calibration with that reprojection error. The tracker's online calibration starts
    ///   from wider priors, 5% and 1.5 px, before it refines them.
    /// - A flat panel's size comes from its EDID in millimeters. A projection screen's size
    ///   comes from the depth camera, whose error Orbbec bounds at 1% at 2 m and 2% at 4 m.
    /// - The depth camera stands one screen width away, and each marker is located to 0.3 mm.
    /// - A tensioned projection screen stays within 2 mm of flat, in ripples about half a
    ///   meter long, lit by a centered projector with a 1.4 throw ratio.
    pub fn row(display: Display, diagonal_in: f64, distance_ft: f64) -> Self {
        Self {
            display,
            diagonal_in,
            distance_m: distance_ft * METERS_PER_FOOT,
            max_angle_deg: 30.0,
            centroid_px: 0.11,
            filter_ms: 50.0,
            focal_pct: 0.2,
            center_px: 0.5,
            size_source: match display {
                Display::Flat => SizeSource::EdidMillimeters,
                Display::Projection => SizeSource::DepthCamera,
            },
            depth_pct_per_m: 0.5,
            camera_widths: 1.0,
            marker_mm: 0.3,
            wave_mm: match display {
                Display::Flat => 0.0,
                Display::Projection => 2.0,
            },
            wave_period_m: 0.5,
            throw_ratio: 1.4,
            trials: 20_000,
            seed: 0x0d15_ea5e,
        }
    }

    /// Picture width and height in meters.
    pub fn size_m(&self) -> [f64; 2] {
        let height = self.diagonal_in * METERS_PER_INCH / ASPECT.hypot(1.0);
        [ASPECT * height, height]
    }

    /// Orbbec's depth error bound at the calibration distance, as a fraction.
    pub fn depth_bound(&self) -> f64 {
        self.depth_pct_per_m / 100.0 * self.camera_widths * self.size_m()[0]
    }

    /// Camera frames the filter averages, at least one.
    pub fn frames(&self) -> f64 {
        (self.filter_ms / 1000.0 * FRAME_RATE_HZ).round().max(1.0)
    }
}

/// Which error sources a run includes, so each one's share can be shown on its own.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Sources {
    pub centroid: bool,
    pub focal: bool,
    pub center: bool,
    pub size: bool,
    pub markers: bool,
    pub wave: bool,
}

impl Sources {
    pub const ALL: Self = Self {
        centroid: true,
        focal: true,
        center: true,
        size: true,
        markers: true,
        wave: true,
    };
    const NONE: Self = Self {
        centroid: false,
        focal: false,
        center: false,
        size: false,
        markers: false,
        wave: false,
    };

    /// Each source alone, with its label.
    pub fn each() -> [(&'static str, Self); 6] {
        [
            (
                "Marker centroid noise",
                Self {
                    centroid: true,
                    ..Self::NONE
                },
            ),
            (
                "Focal length",
                Self {
                    focal: true,
                    ..Self::NONE
                },
            ),
            (
                "Principal point",
                Self {
                    center: true,
                    ..Self::NONE
                },
            ),
            (
                "Screen size",
                Self {
                    size: true,
                    ..Self::NONE
                },
            ),
            (
                "Marker positions",
                Self {
                    markers: true,
                    ..Self::NONE
                },
            ),
            (
                "Screen waviness",
                Self {
                    wave: true,
                    ..Self::NONE
                },
            ),
        ]
    }
}

/// One shot's errors.
#[derive(Clone, Copy, Debug, Default)]
pub struct Shot {
    pub aim_moa: f64,
    pub aim_mm: f64,
    /// Distance of the noise-free position from the true one: the calibration's share.
    pub position_mm: f64,
    /// Position change caused by this frame's centroid noise alone.
    pub jitter_mm: f64,
    /// The part of `jitter_mm` along the line from the shooter to the screen's center.
    pub jitter_range_mm: f64,
    pub angle_deg: f64,
    /// Where on the picture the shot aimed, as fractions of its width and height.
    pub uv: [f64; 2],
}

/// Small, seedable, and identical on every platform, so the page and the calculator agree.
#[derive(Clone, Debug)]
pub struct Rng(u64);

impl Rng {
    pub fn new(seed: u64) -> Self {
        Self(seed)
    }

    fn next_u64(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }

    /// Uniform in `[0, 1)`.
    pub fn unit(&mut self) -> f64 {
        (self.next_u64() >> 11) as f64 / (1u64 << 53) as f64
    }

    pub fn uniform(&mut self, low: f64, high: f64) -> f64 {
        low + (high - low) * self.unit()
    }

    pub fn normal(&mut self, sigma: f64) -> f64 {
        let u = 1.0 - self.unit();
        let v = self.unit();
        sigma * (-2.0 * u.ln()).sqrt() * (2.0 * PI * v).cos()
    }
}

/// A camera model: the true one, or the calibrated one the tracker believes.
#[derive(Clone, Copy, Debug)]
struct Lens {
    focal: f64,
    center: Vector2<f64>,
}

impl Lens {
    fn project(
        &self,
        rotation: &Rotation3<f64>,
        position: &Vector3<f64>,
        point: &Vector3<f64>,
    ) -> Option<Vector2<f64>> {
        let p = rotation * (point - position);
        (p.z > 1e-6).then(|| self.focal * Vector2::new(p.x / p.z, p.y / p.z) + self.center)
    }
}

/// Camera rotation, world to camera, looking from `from` toward `to` with gravity down.
pub fn look_at(from: &Vector3<f64>, to: &Vector3<f64>) -> Rotation3<f64> {
    let forward = (to - from).normalize();
    let right = Vector3::y().cross(&forward).normalize();
    let down = forward.cross(&right);
    Rotation3::from_matrix_unchecked(nalgebra::Matrix3::from_rows(&[
        right.transpose(),
        down.transpose(),
        forward.transpose(),
    ]))
}

/// Gauss-Newton pose solve from a starting pose. Returns world-to-camera rotation and the
/// camera position.
fn solve_pose(
    lens: &Lens,
    points: &[Vector3<f64>],
    image: &[Vector2<f64>],
    mut rotation: Rotation3<f64>,
    mut position: Vector3<f64>,
) -> (Rotation3<f64>, Vector3<f64>) {
    let residuals = |rotation: &Rotation3<f64>, position: &Vector3<f64>, out: &mut Vec<f64>| {
        out.clear();
        for (point, seen) in points.iter().zip(image) {
            let p = lens
                .project(rotation, position, point)
                .unwrap_or(Vector2::repeat(1e6));
            out.push(p.x - seen.x);
            out.push(p.y - seen.y);
        }
    };
    let perturb = |rotation: &Rotation3<f64>, position: &Vector3<f64>, step: &Vector6<f64>| {
        (
            Rotation3::new(Vector3::new(step[0], step[1], step[2])) * rotation,
            position + Vector3::new(step[3], step[4], step[5]),
        )
    };
    let mut base = Vec::with_capacity(2 * points.len());
    let mut moved = Vec::with_capacity(2 * points.len());
    for _ in 0..SOLVER_ITERATIONS {
        residuals(&rotation, &position, &mut base);
        let mut jacobian = vec![Vector6::zeros(); base.len()];
        for k in 0..6 {
            let h = if k < 3 {
                1e-7
            } else {
                1e-7 * position.norm().max(1.0)
            };
            let mut step = Vector6::zeros();
            step[k] = h;
            let (r, p) = perturb(&rotation, &position, &step);
            residuals(&r, &p, &mut moved);
            for (row, (m, b)) in jacobian.iter_mut().zip(moved.iter().zip(&base)) {
                row[k] = (m - b) / h;
            }
        }
        let mut normal = Matrix6::zeros();
        let mut gradient = Vector6::zeros();
        for (row, r) in jacobian.iter().zip(&base) {
            normal += row * row.transpose();
            gradient += row * *r;
        }
        let Some(step) = normal.cholesky().map(|c| c.solve(&-gradient)) else {
            break;
        };
        (rotation, position) = perturb(&rotation, &position, &step);
    }
    (rotation, position)
}

/// The physical screen: its size, its surface, and the projector that lights it.
struct Screen {
    size: [f64; 2],
    wave_m: f64,
    wave_period_m: f64,
    phase: [f64; 2],
    projector: Vector3<f64>,
}

impl Screen {
    fn depth(&self, x: f64, y: f64) -> f64 {
        let k = 2.0 * PI / self.wave_period_m;
        self.wave_m * (k * x + self.phase[0]).sin() * (k * y + self.phase[1]).sin()
    }

    /// Where the picture's point `uv` really is. A rippled surface catches the projector's
    /// ray in front of or behind the fitted plane, which moves the point sideways as well.
    fn content(&self, uv: [f64; 2]) -> Vector3<f64> {
        let nominal = Vector3::new(uv[0] * self.size[0], uv[1] * self.size[1], 0.0);
        if self.wave_m == 0.0 {
            return nominal;
        }
        let depth = self.depth(nominal.x, nominal.y);
        let throw = -self.projector.z;
        self.projector + (1.0 + depth / throw) * (nominal - self.projector)
    }
}

/// What calibration recorded: marker positions and screen size in its own, slightly wrong,
/// meters, and the tracker camera's lens.
struct Calibration {
    markers: [Vector3<f64>; 6],
    scale: [f64; 2],
    lens: Lens,
}

impl Calibration {
    fn center(&self, size: [f64; 2]) -> Vector3<f64> {
        Vector3::new(
            self.scale[0] * size[0] / 2.0,
            self.scale[1] * size[1] / 2.0,
            0.0,
        )
    }
}

fn markers_world(size: [f64; 2]) -> [Vector3<f64>; 6] {
    MARKERS_UV.map(|[u, v]| Vector3::new(u * size[0], v * size[1], 0.0))
}

/// Runs one trial. `None` when the tracker's camera sees fewer than four markers.
pub fn shot(params: &Params, sources: Sources, rng: &mut Rng) -> Option<Shot> {
    let size = params.size_m();
    let truth = Lens {
        focal: FOCAL_PX,
        center: Vector2::new(IMAGE_PX[0] / 2.0, IMAGE_PX[1] / 2.0),
    };
    let wave = if sources.wave && params.display == Display::Projection {
        rng.uniform(0.0, params.wave_mm / 1000.0)
    } else {
        0.0
    };
    let screen = Screen {
        size,
        wave_m: wave,
        wave_period_m: params.wave_period_m,
        phase: [rng.uniform(0.0, 2.0 * PI), rng.uniform(0.0, 2.0 * PI)],
        projector: Vector3::new(size[0] / 2.0, size[1] / 2.0, -params.throw_ratio * size[0]),
    };

    let scale = if !sources.size {
        [1.0, 1.0]
    } else {
        match params.size_source {
            SizeSource::EdidMillimeters | SizeSource::EdidCentimeters => {
                let step = if params.size_source == SizeSource::EdidMillimeters {
                    0.001
                } else {
                    0.01
                };
                [0, 1].map(|axis| 1.0 + rng.uniform(-step / 2.0, step / 2.0) / size[axis])
            }
            SizeSource::DepthCamera => {
                let bound = params.depth_bound();
                [1.0 + rng.uniform(-bound, bound); 2]
            }
        }
    };
    let marker_sigma = if sources.markers {
        params.marker_mm / 1000.0
    } else {
        0.0
    };
    let true_markers = markers_world(size);
    let calibration = Calibration {
        markers: true_markers.map(|m| {
            Vector3::new(
                scale[0] * m.x + rng.normal(marker_sigma),
                scale[1] * m.y + rng.normal(marker_sigma),
                0.0,
            )
        }),
        scale,
        lens: Lens {
            focal: FOCAL_PX
                * (1.0
                    + if sources.focal {
                        rng.normal(params.focal_pct / 100.0)
                    } else {
                        0.0
                    }),
            center: truth.center
                + if sources.center {
                    Vector2::new(rng.normal(params.center_px), rng.normal(params.center_px))
                } else {
                    Vector2::zeros()
                },
        },
    };

    // Zeroing: from straight in front, aimed at the picture's center, averaged until noise
    // is gone. The offset is a fixed direction in the camera's frame.
    let zero_stance = Vector3::new(size[0] / 2.0, size[1] / 2.0, -params.distance_m);
    let zero_view = look_at(&zero_stance, &screen.content([0.5, 0.5]));
    let (rotation, position) = observe(
        &truth,
        &calibration,
        &true_markers,
        &zero_view,
        &zero_stance,
        0.0,
        rng,
    )?
    .1;
    let boresight = (rotation * (calibration.center(size) - position)).normalize();

    let angle = rng
        .uniform(-params.max_angle_deg, params.max_angle_deg)
        .to_radians();
    let stance = Vector3::new(
        size[0] / 2.0 + params.distance_m * angle.sin(),
        size[1] / 2.0,
        -params.distance_m * angle.cos(),
    );
    let uv = [
        rng.uniform(AIM_MARGIN, 1.0 - AIM_MARGIN),
        rng.uniform(AIM_MARGIN, 1.0 - AIM_MARGIN),
    ];
    let target = screen.content(uv);
    let view = look_at(&stance, &target);
    let sigma = if sources.centroid {
        params.centroid_px / params.frames().sqrt()
    } else {
        0.0
    };
    let (clean, (rotation, position)) = observe(
        &truth,
        &calibration,
        &true_markers,
        &view,
        &stance,
        sigma,
        rng,
    )?;

    let direction = rotation.inverse() * boresight;
    let hit = position - position.z / direction.z * direction;
    let reported = [hit.x / (scale[0] * size[0]), hit.y / (scale[1] * size[1])];
    let landed = screen.content(reported);
    let aim = (target - stance)
        .normalize()
        .dot(&(landed - stance).normalize())
        .clamp(-1.0, 1.0)
        .acos();

    let center = Vector3::new(size[0] / 2.0, size[1] / 2.0, 0.0);
    let position_error = (clean - calibration.center(size)) - (stance - center);
    let jitter = position - clean;
    Some(Shot {
        aim_moa: aim * MOA_PER_RAD,
        aim_mm: (landed - target).norm() * 1000.0,
        position_mm: position_error.norm() * 1000.0,
        jitter_mm: jitter.norm() * 1000.0,
        jitter_range_mm: jitter.dot(&(center - stance).normalize()).abs() * 1000.0,
        angle_deg: angle.to_degrees(),
        uv,
    })
}

/// A camera pose: world-to-camera rotation and the camera's position.
type Pose = (Rotation3<f64>, Vector3<f64>);

/// One camera frame through the tracker: the noise-free solution's position, and the solution
/// with `sigma` pixels of centroid noise.
fn observe(
    truth: &Lens,
    calibration: &Calibration,
    true_markers: &[Vector3<f64>; 6],
    view: &Rotation3<f64>,
    stance: &Vector3<f64>,
    sigma: f64,
    rng: &mut Rng,
) -> Option<(Vector3<f64>, Pose)> {
    let mut points = Vec::with_capacity(6);
    let mut clean = Vec::with_capacity(6);
    let mut noisy = Vec::with_capacity(6);
    for (marker, calibrated) in true_markers.iter().zip(&calibration.markers) {
        let Some(p) = truth.project(view, stance, marker) else {
            continue;
        };
        if !(0.0..=IMAGE_PX[0]).contains(&p.x) || !(0.0..=IMAGE_PX[1]).contains(&p.y) {
            continue;
        }
        points.push(*calibrated);
        clean.push(p);
        noisy.push(p + Vector2::new(rng.normal(sigma), rng.normal(sigma)));
    }
    if points.len() < MIN_MARKERS {
        return None;
    }
    let reference = solve_pose(&calibration.lens, &points, &clean, *view, *stance).1;
    Some((
        reference,
        solve_pose(&calibration.lens, &points, &noisy, *view, *stance),
    ))
}

/// Mean and 99th percentile of one error across a run.
#[derive(Clone, Copy, Debug, Default, Serialize)]
pub struct Spread {
    pub mean: f64,
    pub p99: f64,
}

impl Spread {
    fn of(values: &mut [f64]) -> Self {
        if values.is_empty() {
            return Self::default();
        }
        values.sort_by(f64::total_cmp);
        let index = ((values.len() - 1) as f64 * 0.99).round() as usize;
        Self {
            mean: values.iter().sum::<f64>() / values.len() as f64,
            p99: values[index],
        }
    }
}

/// A finished run.
#[derive(Clone, Copy, Debug, Default, Serialize)]
pub struct Summary {
    pub aim_moa: Spread,
    pub aim_mm: Spread,
    pub aim_px_4k: Spread,
    pub position_mm: Spread,
    /// Root mean square of the frame-to-frame position noise.
    pub jitter_mm: f64,
    /// Root mean square of its part along the line to the screen.
    pub jitter_range_mm: f64,
    /// Share of trials in which the camera saw fewer than four markers.
    pub lost: f64,
    pub trials: usize,
}

/// Accumulates shots, so the calculator can run a few at a time between frames.
#[derive(Clone, Debug, Default)]
pub struct Tally {
    aim_moa: Vec<f64>,
    aim_mm: Vec<f64>,
    position_mm: Vec<f64>,
    jitter_sq: f64,
    jitter_range_sq: f64,
    lost: usize,
    attempts: usize,
}

impl Tally {
    pub fn add(&mut self, shot: Option<Shot>) {
        self.attempts += 1;
        let Some(shot) = shot else {
            self.lost += 1;
            return;
        };
        self.aim_moa.push(shot.aim_moa);
        self.aim_mm.push(shot.aim_mm);
        self.position_mm.push(shot.position_mm);
        self.jitter_sq += shot.jitter_mm * shot.jitter_mm;
        self.jitter_range_sq += shot.jitter_range_mm * shot.jitter_range_mm;
    }

    pub fn attempts(&self) -> usize {
        self.attempts
    }

    pub fn summary(&self, picture_width_m: f64) -> Summary {
        let hits = self.aim_moa.len();
        let rms = |sum: f64| {
            if hits == 0 {
                0.0
            } else {
                (sum / hits as f64).sqrt()
            }
        };
        let aim_mm = Spread::of(&mut self.aim_mm.clone());
        let px_per_mm = PIXELS_4K / (picture_width_m * 1000.0);
        Summary {
            aim_moa: Spread::of(&mut self.aim_moa.clone()),
            aim_mm,
            aim_px_4k: Spread {
                mean: aim_mm.mean * px_per_mm,
                p99: aim_mm.p99 * px_per_mm,
            },
            position_mm: Spread::of(&mut self.position_mm.clone()),
            jitter_mm: rms(self.jitter_sq),
            jitter_range_mm: rms(self.jitter_range_sq),
            lost: if self.attempts == 0 {
                0.0
            } else {
                self.lost as f64 / self.attempts as f64
            },
            trials: self.attempts,
        }
    }
}

/// Runs `params.trials` shots with `sources`.
pub fn run(params: &Params, sources: Sources) -> Summary {
    let mut rng = Rng::new(params.seed);
    let mut tally = Tally::default();
    for _ in 0..params.trials {
        tally.add(shot(params, sources, &mut rng));
    }
    tally.summary(params.size_m()[0])
}

#[cfg(test)]
mod tests {
    use super::*;

    fn quiet(params: &Params) -> Summary {
        let sources = Sources {
            centroid: false,
            ..Sources::ALL
        };
        run(
            &Params {
                trials: 200,
                focal_pct: 0.0,
                center_px: 0.0,
                marker_mm: 0.0,
                wave_mm: 0.0,
                ..params.clone()
            },
            sources,
        )
    }

    #[test]
    fn a_perfect_system_is_exact() {
        let summary = run(
            &Params {
                trials: 200,
                ..Params::row(Display::Flat, 65.0, 15.0)
            },
            Sources {
                centroid: false,
                focal: false,
                center: false,
                size: false,
                markers: false,
                wave: false,
            },
        );
        assert!(summary.aim_moa.p99 < 1e-3, "{summary:?}");
        assert!(summary.position_mm.p99 < 1e-3, "{summary:?}");
    }

    #[test]
    fn a_wrong_screen_size_moves_position_but_not_aim() {
        let summary = quiet(&Params {
            depth_pct_per_m: 2.0,
            ..Params::row(Display::Projection, 120.0, 15.0)
        });
        assert!(summary.aim_moa.p99 < 1e-3, "{summary:?}");
        // The scale error is uniform within ±5.3%, so its mean size is 2.65% of 4.57 m.
        assert!(
            (105.0..137.0).contains(&summary.position_mm.mean),
            "{summary:?}"
        );
    }

    #[test]
    fn waviness_matters_more_at_an_angle() {
        let base = Params {
            trials: 2000,
            ..Params::row(Display::Projection, 120.0, 15.0)
        };
        let only = Sources::each()[5].1;
        let straight = run(
            &Params {
                max_angle_deg: 0.0,
                ..base.clone()
            },
            only,
        );
        let angled = run(
            &Params {
                max_angle_deg: 30.0,
                ..base
            },
            only,
        );
        assert!(
            angled.aim_mm.p99 > straight.aim_mm.p99,
            "{straight:?} {angled:?}"
        );
    }
}
