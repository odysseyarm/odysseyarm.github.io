//! The calculator: the model's parameters as sliders, a live run, each error source's share,
//! and an animated top view of the room that shows where the errors come from.

use std::f64::consts::PI;

use egui::{Color32, RichText};
use egui_plot::{Bar, BarChart, Line, Plot, PlotPoints, Points, Polygon, Text};

use crate::model::{Display, MOA_PER_RAD, Params, Rng, SizeSource, Sources, Summary, Tally, shot};
use crate::rows::ROWS;

const TRIALS: usize = 4000;
const SOURCE_TRIALS: usize = 1500;
const TRIALS_PER_FRAME: usize = 250;
const SCATTER_POINTS: usize = 1500;
/// The ripple and the aim error are far too small to see at room scale.
const WAVE_ZOOM: f64 = 100.0;
const ERROR_ZOOM: f64 = 20.0;

/// One run in progress: all sources first, then each source alone.
struct Job {
    params: Params,
    stage: usize,
    rng: Rng,
    tally: Tally,
    scatter: Vec<[f64; 2]>,
}

pub struct Calculator {
    params: Params,
    row: Option<&'static str>,
    job: Option<Job>,
    summary: Option<Summary>,
    scatter: Vec<[f64; 2]>,
    sources: Vec<(&'static str, Summary)>,
    animate: bool,
    canvas: web_sys::HtmlCanvasElement,
    /// When the content first measured shorter than the canvas, so a line that wraps
    /// differently from frame to frame doesn't resize the page under the reader.
    shorter_since: Option<f64>,
}

impl Calculator {
    pub fn new(row: &'static str, canvas: web_sys::HtmlCanvasElement) -> Self {
        let mut calculator = Self {
            params: Params::row(Display::Flat, 65.0, 15.0),
            row: None,
            job: None,
            summary: None,
            scatter: Vec::new(),
            sources: Vec::new(),
            animate: true,
            canvas,
            shorter_since: None,
        };
        calculator.select(row);
        calculator
    }

    fn select(&mut self, id: &str) {
        if let Some(row) = ROWS.iter().find(|row| row.id == id) {
            self.params = Params::row(row.display, row.diagonal_in, row.distance_ft);
            self.row = Some(row.id);
            self.restart();
        }
    }

    fn restart(&mut self) {
        self.job = Some(Job {
            params: self.params.clone(),
            stage: 0,
            rng: Rng::new(self.params.seed),
            tally: Tally::default(),
            scatter: Vec::new(),
        });
        self.sources.clear();
    }

    /// Runs a slice of the current job, so the page stays responsive.
    fn step(&mut self) {
        let Some(job) = &mut self.job else { return };
        let each = Sources::each();
        let (sources, trials) = match job.stage {
            0 => (Sources::ALL, TRIALS),
            n => (each[n - 1].1, SOURCE_TRIALS),
        };
        for _ in 0..TRIALS_PER_FRAME.min(trials - job.tally.attempts()) {
            let result = shot(&job.params, sources, &mut job.rng);
            if job.stage == 0
                && job.scatter.len() < SCATTER_POINTS
                && let Some(result) = result
            {
                job.scatter.push([result.angle_deg, result.aim_moa]);
            }
            job.tally.add(result);
        }
        if job.tally.attempts() < trials {
            return;
        }
        let summary = job.tally.summary(job.params.size_m()[0]);
        if job.stage == 0 {
            self.summary = Some(summary);
            self.scatter = std::mem::take(&mut job.scatter);
        } else {
            self.sources.push((each[job.stage - 1].0, summary));
        }
        job.stage += 1;
        job.tally = Tally::default();
        job.rng = Rng::new(job.params.seed);
        if job.stage > each.len() {
            self.job = None;
        }
    }

    fn controls(&mut self, ui: &mut egui::Ui) {
        let before = self.params.clone();
        let p = &mut self.params;
        ui.horizontal_wrapped(|ui| {
            ui.label("Start from");
            egui::ComboBox::from_id_salt("row")
                .selected_text(self.row.unwrap_or("custom"))
                .show_ui(ui, |ui| {
                    for row in &ROWS {
                        if ui
                            .selectable_label(self.row == Some(row.id), row.id)
                            .clicked()
                        {
                            *p = Params::row(row.display, row.diagonal_in, row.distance_ft);
                            self.row = Some(row.id);
                        }
                    }
                });
            ui.checkbox(&mut self.animate, "Animate");
        });
        egui::Grid::new("params")
            .num_columns(2)
            .striped(true)
            .show(ui, |ui| {
                ui.label("Screen");
                ui.horizontal(|ui| {
                    ui.radio_value(&mut p.display, Display::Flat, "TV");
                    ui.radio_value(&mut p.display, Display::Projection, "Projection");
                });
                ui.end_row();
                ui.label("Diagonal");
                ui.add(egui::Slider::new(&mut p.diagonal_in, 32.0..=200.0).suffix(" in"));
                ui.end_row();
                let mut feet = p.distance_m / crate::model::METERS_PER_FOOT;
                ui.label("Shooter distance");
                if ui
                    .add(egui::Slider::new(&mut feet, 4.0..=30.0).suffix(" ft"))
                    .changed()
                {
                    p.distance_m = feet * crate::model::METERS_PER_FOOT;
                }
                ui.end_row();
                ui.label("Widest shooting angle");
                ui.add(egui::Slider::new(&mut p.max_angle_deg, 0.0..=60.0).suffix("°"));
                ui.end_row();
                ui.label("Marker centroid noise");
                ui.add(
                    egui::Slider::new(&mut p.centroid_px, 0.0..=0.5)
                        .suffix(" px")
                        .fixed_decimals(3),
                );
                ui.end_row();
                ui.label("Tracker filter window");
                ui.add(egui::Slider::new(&mut p.filter_ms, 0.0..=200.0).suffix(" ms"));
                ui.end_row();
                ui.label("Focal length error");
                ui.add(
                    egui::Slider::new(&mut p.focal_pct, 0.0..=1.0)
                        .suffix("%")
                        .fixed_decimals(2),
                );
                ui.end_row();
                ui.label("Principal point error");
                ui.add(egui::Slider::new(&mut p.center_px, 0.0..=5.0).suffix(" px"));
                ui.end_row();
                ui.label("Screen size from");
                egui::ComboBox::from_id_salt("size")
                    .selected_text(match p.size_source {
                        SizeSource::EdidMillimeters => "TV's EDID, mm",
                        SizeSource::EdidCentimeters => "TV's EDID, cm",
                        SizeSource::DepthCamera => "Depth camera",
                    })
                    .show_ui(ui, |ui| {
                        ui.selectable_value(
                            &mut p.size_source,
                            SizeSource::EdidMillimeters,
                            "TV's EDID, mm",
                        );
                        ui.selectable_value(
                            &mut p.size_source,
                            SizeSource::EdidCentimeters,
                            "TV's EDID, cm",
                        );
                        ui.selectable_value(
                            &mut p.size_source,
                            SizeSource::DepthCamera,
                            "Depth camera",
                        );
                    });
                ui.end_row();
                ui.label("Depth error bound");
                ui.add(egui::Slider::new(&mut p.depth_pct_per_m, 0.0..=2.0).suffix("% per m"));
                ui.end_row();
                ui.label("Depth camera distance");
                ui.add(egui::Slider::new(&mut p.camera_widths, 0.5..=2.0).suffix(" screen widths"));
                ui.end_row();
                ui.label("Marker position error");
                ui.add(egui::Slider::new(&mut p.marker_mm, 0.0..=3.0).suffix(" mm"));
                ui.end_row();
                ui.label("Screen waviness");
                ui.add(egui::Slider::new(&mut p.wave_mm, 0.0..=10.0).suffix(" mm"));
                ui.end_row();
                ui.label("Projector throw ratio");
                ui.add(egui::Slider::new(&mut p.throw_ratio, 0.5..=3.0));
                ui.end_row();
            });
        if *p != before {
            if self.row.is_some_and(|id| {
                ROWS.iter().find(|row| row.id == id).is_none_or(|row| {
                    Params::row(row.display, row.diagonal_in, row.distance_ft) != *p
                })
            }) {
                self.row = None;
            }
            self.restart();
        }
    }

    fn results(&self, ui: &mut egui::Ui) {
        let Some(s) = &self.summary else {
            ui.spinner();
            return;
        };
        let distance_mm = self.params.distance_m * 1000.0;
        egui::Grid::new("results")
            .num_columns(3)
            .striped(true)
            .show(ui, |ui| {
                ui.label("");
                ui.label(RichText::new("Average").strong());
                ui.label(RichText::new("Worst (1 in 100)").strong());
                ui.end_row();
                ui.label("Aim");
                ui.label(format!(
                    "{:.2} MOA ({:.1} mm)",
                    s.aim_moa.mean, s.aim_mm.mean
                ));
                ui.label(format!("{:.2} MOA ({:.1} mm)", s.aim_moa.p99, s.aim_mm.p99));
                ui.end_row();
                ui.label("Aim at 4K");
                ui.label(format!("{:.1} px", s.aim_px_4k.mean));
                ui.label(format!("{:.1} px", s.aim_px_4k.p99));
                ui.end_row();
                ui.label("3D position accuracy");
                ui.label(format!(
                    "{:.1} cm ({:.2}%)",
                    s.position_mm.mean / 10.0,
                    100.0 * s.position_mm.mean / distance_mm
                ));
                ui.label(format!(
                    "{:.1} cm ({:.2}%)",
                    s.position_mm.p99 / 10.0,
                    100.0 * s.position_mm.p99 / distance_mm
                ));
                ui.end_row();
                ui.label("Position precision");
                ui.label(format!("±{:.1} mm", s.jitter_range_mm));
                ui.label("");
                ui.end_row();
            });
        if s.lost > 0.0 {
            ui.label(format!(
                "The camera saw fewer than four markers in {:.1}% of shots, which the figures leave out.",
                100.0 * s.lost
            ));
        }
    }

    /// Each error source's average on its own, aim and position side by side.
    fn sources(&self, ui: &mut egui::Ui) {
        if self.job.is_some() {
            ui.horizontal(|ui| {
                ui.spinner();
                ui.label(format!(
                    "Running each error source on its own: {} of 6",
                    self.sources.len() + 1
                ));
            });
            // Keeps the page below from jumping when the charts appear.
            ui.add_space(170.0);
            return;
        }
        let bars = |value: fn(&Summary) -> f64| {
            self.sources
                .iter()
                .enumerate()
                .map(|(i, (name, s))| Bar::new(i as f64, value(s)).name(*name).width(0.7))
                .collect::<Vec<_>>()
        };
        let labels: Vec<&str> = self.sources.iter().map(|(name, _)| *name).collect();
        let formatter = move |mark: egui_plot::GridMark, _range: &std::ops::RangeInclusive<f64>| {
            labels
                .get(mark.value.round() as usize)
                .filter(|_| mark.value.fract() == 0.0)
                .map_or_else(String::new, |l| (*l).to_owned())
        };
        ui.columns(2, |columns| {
            columns[0].label("Aim, average MOA");
            Plot::new("aim-sources")
                .height(170.0)
                .allow_drag(false)
                .allow_zoom(false)
                .allow_scroll(false)
                .y_axis_formatter(formatter.clone())
                .show(&mut columns[0], |plot| {
                    plot.bar_chart(
                        BarChart::new("aim", bars(|s| s.aim_moa.mean))
                            .horizontal()
                            .color(Color32::from_rgb(0xf2, 0x7a, 0x1a)),
                    );
                });
            columns[1].label("Position, average mm");
            Plot::new("position-sources")
                .height(170.0)
                .allow_drag(false)
                .allow_zoom(false)
                .allow_scroll(false)
                .show_y(false)
                .y_axis_formatter(formatter)
                .show(&mut columns[1], |plot| {
                    plot.bar_chart(
                        BarChart::new("position", bars(|s| s.position_mm.mean))
                            .horizontal()
                            .color(Color32::from_rgb(0x3a, 0x8f, 0xd8)),
                    );
                });
        });
    }

    /// Top view of the room. The shooter walks the arc, and the drawing shows the calibration
    /// camera, the projector, the rippled screen, and where the aim lands because of them.
    fn scene(&self, ui: &mut egui::Ui, time: f64) {
        let p = &self.params;
        let width = p.size_m()[0];
        let max_angle = p.max_angle_deg.to_radians();
        let angle = if self.animate {
            max_angle * (0.6 * time).sin()
        } else {
            max_angle
        };
        let shooter = [
            width / 2.0 + p.distance_m * angle.sin(),
            p.distance_m * angle.cos(),
        ];
        let target_x = width * if angle >= 0.0 { 0.15 } else { 0.85 };
        let wave = if p.display == Display::Projection {
            p.wave_mm / 1000.0
        } else {
            0.0
        };
        let k = 2.0 * PI / p.wave_period_m;
        let surface = |x: f64| wave * (k * (x - target_x)).cos();
        let throw = p.throw_ratio * width;

        // The same parallax the model computes, at the peak of a ripple: the projector's
        // ray and the shooter's ray meet the surface off the fitted plane at different angles.
        let depth = surface(target_x);
        let lit_x = target_x + depth / throw * (target_x - width / 2.0);
        let plane_hit_x = lit_x - depth / (shooter[1] + depth) * (lit_x - shooter[0]);
        let shown_x = plane_hit_x + depth / throw * (plane_hit_x - width / 2.0);
        let error_m = shown_x - lit_x;
        let to = |x: f64| (x - shooter[0]).atan2(shooter[1]);
        let aim_moa = (to(shown_x) - to(lit_x)).abs() * MOA_PER_RAD;

        let reach = p.distance_m * max_angle.sin();
        let x_range = [
            (width / 2.0 - reach).min(0.0) - 0.8,
            (width / 2.0 + reach).max(width) + 0.8,
        ];
        let y_range = [
            -(p.distance_m.max(throw).max(p.camera_widths * width) + 0.5),
            0.5,
        ];
        let screen_line: PlotPoints = (0..=200)
            .map(|i| {
                let x = width * i as f64 / 200.0;
                [x, WAVE_ZOOM * surface(x)]
            })
            .collect();
        let shooter_xy = [shooter[0], -shooter[1]];
        let aim_xy = [target_x, WAVE_ZOOM * surface(target_x)];
        let landed = [target_x + ERROR_ZOOM * error_m, aim_xy[1]];
        let position_mm = self.summary.map_or(0.0, |s| s.position_mm.mean);
        let ring: PlotPoints = (0..=48)
            .map(|i| {
                let a = 2.0 * PI * i as f64 / 48.0;
                let r = ERROR_ZOOM * position_mm / 1000.0;
                [shooter_xy[0] + r * a.cos(), shooter_xy[1] + r * a.sin()]
            })
            .collect();
        let marker_xs: PlotPoints = [0.2, 0.5, 0.8]
            .iter()
            .map(|u| [u * width, WAVE_ZOOM * surface(u * width)])
            .collect();
        let muted = ui.visuals().weak_text_color();
        let label = |plot: &mut egui_plot::PlotUi<'_>, at: [f64; 2], text: &str, anchor| {
            plot.text(
                Text::new(text, at.into(), RichText::new(text).small().color(muted)).anchor(anchor),
            );
        };

        Plot::new("scene")
            .height(240.0)
            .data_aspect(1.0)
            .allow_drag(false)
            .allow_zoom(false)
            .allow_scroll(false)
            .allow_boxed_zoom(false)
            .allow_double_click_reset(false)
            .show_axes(false)
            .show_grid(false)
            .show_x(false)
            .show_y(false)
            .show(ui, |plot| {
                plot.set_plot_bounds(egui_plot::PlotBounds::from_min_max(
                    [x_range[0], y_range[0]],
                    [x_range[1], y_range[1]],
                ));
                plot.line(Line::new("screen", screen_line).width(3.0));
                label(
                    plot,
                    [width / 2.0, 0.15],
                    &if wave > 0.0 {
                        format!("Screen, ripple drawn {WAVE_ZOOM:.0}× deeper")
                    } else {
                        "Screen".to_owned()
                    },
                    egui::Align2::CENTER_BOTTOM,
                );
                plot.points(
                    Points::new("markers", marker_xs)
                        .radius(4.0)
                        .color(Color32::from_rgb(0xe0, 0x30, 0x30)),
                );
                if p.display == Display::Projection {
                    plot.points(
                        Points::new("projector", vec![[width / 2.0, -throw]])
                            .radius(6.0)
                            .shape(egui_plot::MarkerShape::Square),
                    );
                    label(
                        plot,
                        [width / 2.0 + 0.15, -throw],
                        "Projector",
                        egui::Align2::LEFT_CENTER,
                    );
                }
                let camera = [width / 2.0, -p.camera_widths * width];
                plot.points(
                    Points::new("camera", vec![camera])
                        .radius(6.0)
                        .shape(egui_plot::MarkerShape::Diamond),
                );
                label(
                    plot,
                    [camera[0] - 0.15, camera[1]],
                    "Depth camera, while calibrating",
                    egui::Align2::RIGHT_CENTER,
                );
                plot.line(
                    Line::new(
                        "arc",
                        (0..=60)
                            .map(|i| {
                                let a = -max_angle + 2.0 * max_angle * i as f64 / 60.0;
                                [
                                    width / 2.0 + p.distance_m * a.sin(),
                                    -p.distance_m * a.cos(),
                                ]
                            })
                            .collect::<PlotPoints>(),
                    )
                    .color(muted)
                    .style(egui_plot::LineStyle::dashed_loose()),
                );
                if position_mm > 0.0 {
                    plot.polygon(
                        Polygon::new("position", ring)
                            .fill_color(Color32::from_rgba_unmultiplied(0x3a, 0x8f, 0xd8, 60)),
                    );
                }
                plot.line(
                    Line::new("points", vec![shooter_xy, aim_xy])
                        .color(Color32::from_rgb(0x30, 0xa0, 0x50))
                        .width(2.0),
                );
                plot.line(
                    Line::new("lands", vec![shooter_xy, landed])
                        .color(Color32::from_rgb(0xf2, 0x7a, 0x1a))
                        .width(2.0)
                        .style(egui_plot::LineStyle::dashed_dense()),
                );
                label(
                    plot,
                    [shooter_xy[0], shooter_xy[1] - 0.25],
                    "Shooter",
                    egui::Align2::CENTER_TOP,
                );
            });
        ui.horizontal_wrapped(|ui| {
            ui.spacing_mut().item_spacing.x = 12.0;
            let key = |ui: &mut egui::Ui, color: Color32, text: &str| {
                ui.label(RichText::new("■").color(color));
                ui.add_space(-10.0);
                ui.label(RichText::new(text).small());
            };
            key(
                ui,
                Color32::from_rgb(0x30, 0xa0, 0x50),
                "Where the weapon points",
            );
            key(
                ui,
                Color32::from_rgb(0xf2, 0x7a, 0x1a),
                &format!("Where the aim lands, error drawn {ERROR_ZOOM:.0}× larger"),
            );
            key(
                ui,
                Color32::from_rgb(0x3a, 0x8f, 0xd8),
                &format!("Average position error, drawn {ERROR_ZOOM:.0}× larger"),
            );
            key(ui, Color32::from_rgb(0xe0, 0x30, 0x30), "Markers");
        });
        let caption = ui.label(if wave > 0.0 {
            format!(
                "At {:.0}° from straight on, a {:.1} mm ripple moves the aim {:.1} mm ({:.2} MOA). The projector sees the picture from a different angle, so even straight on a little is left.",
                angle.to_degrees(),
                wave * 1000.0,
                error_m.abs() * 1000.0,
                aim_moa,
            )
        } else {
            "A TV is flat, so it adds no ripple error. What's left is the tracker's own noise and calibration.".to_owned()
        });
        // The numbers change every frame; a fixed three lines keeps the wrap from moving the page.
        let lines = 3.0 * ui.text_style_height(&egui::TextStyle::Body);
        ui.add_space((lines - caption.rect.height()).max(0.0));
    }

    fn scatter(&self, ui: &mut egui::Ui) {
        Plot::new("scatter")
            .height(160.0)
            .allow_drag(false)
            .allow_zoom(false)
            .allow_scroll(false)
            .x_axis_label("Shooting angle (°)")
            .y_axis_label("MOA")
            .include_y(0.0)
            .show(ui, |plot| {
                plot.points(
                    Points::new("shots", self.scatter.clone())
                        .radius(1.5)
                        .color(Color32::from_rgb(0xf2, 0x7a, 0x1a)),
                );
            });
    }
}

impl eframe::App for Calculator {
    fn ui(&mut self, ui: &mut egui::Ui, _frame: &mut eframe::Frame) {
        if let Some(id) = web::take_pending() {
            self.select(&id);
        }
        self.step();
        let time = ui.input(|i| i.time);
        let bottom = egui::CentralPanel::default()
            .show(ui, |ui| {
                self.scene(ui, time);
                ui.separator();
                self.results(ui);
                ui.separator();
                egui::CollapsingHeader::new("Each error source on its own")
                    .default_open(false)
                    .show(ui, |ui| self.sources(ui));
                egui::CollapsingHeader::new("Every simulated shot by shooting angle")
                    .default_open(false)
                    .show(ui, |ui| self.scatter(ui));
                egui::CollapsingHeader::new("Change the assumptions")
                    .default_open(false)
                    .show(ui, |ui| self.controls(ui));
                // Where the next widget would go: the panel's own rect fills the canvas, so
                // measuring it would grow the canvas every frame.
                ui.next_widget_position().y
            })
            .inner;
        let wanted = (bottom + 12.0).ceil();
        let current = self.canvas.client_height() as f32;
        if wanted > current {
            self.shorter_since = None;
            web::set_height(&self.canvas, wanted);
        } else if wanted < current - 2.0 {
            let since = *self.shorter_since.get_or_insert(time);
            if time - since > 0.5 {
                self.shorter_since = None;
                web::set_height(&self.canvas, wanted);
            }
        } else {
            self.shorter_since = None;
        }
        if self.animate || self.job.is_some() {
            ui.ctx().request_repaint();
        }
    }
}

pub mod web {
    use std::cell::RefCell;

    use wasm_bindgen::prelude::*;

    thread_local! {
        static PENDING: RefCell<Option<String>> = const { RefCell::new(None) };
        static CONTEXT: RefCell<Option<egui::Context>> = const { RefCell::new(None) };
    }

    pub(super) fn take_pending() -> Option<String> {
        PENDING.with(|pending| pending.borrow_mut().take())
    }

    /// Sets the canvas height in CSS pixels, so the page scrolls instead of the calculator.
    pub(super) fn set_height(canvas: &web_sys::HtmlCanvasElement, height: f32) {
        let _ = canvas
            .style()
            .set_property("height", &format!("{height}px"));
    }

    /// Loads a row of the page's table into the running calculator.
    #[wasm_bindgen]
    pub fn show_row(id: &str) {
        PENDING.with(|pending| *pending.borrow_mut() = Some(id.to_owned()));
        CONTEXT.with(|context| {
            if let Some(context) = &*context.borrow() {
                context.request_repaint();
            }
        });
    }

    /// The page scrolls over the calculator: nothing in it scrolls or zooms, so wheel events
    /// pass through, and on touch screens a swipe scrolls unless it drags a control.
    fn keeps(event: &egui::Event) -> bool {
        match event {
            egui::Event::MouseWheel { .. } | egui::Event::Zoom(_) => false,
            egui::Event::Touch { .. } | egui::Event::PointerMoved(_) => CONTEXT.with(|context| {
                context
                    .borrow()
                    .as_ref()
                    .is_some_and(egui::Context::egui_is_using_pointer)
            }),
            _ => true,
        }
    }

    /// Starts the calculator in `canvas`, showing the table's row `row`.
    #[wasm_bindgen]
    pub async fn start(
        canvas: web_sys::HtmlCanvasElement,
        row: String,
        dark: bool,
    ) -> Result<(), JsValue> {
        let row = crate::rows::ROWS
            .iter()
            .find(|r| r.id == row)
            .map_or(crate::rows::ROWS[1].id, |r| r.id);
        let app_canvas = canvas.clone();
        let options = eframe::WebOptions {
            should_prevent_default: Box::new(keeps),
            should_stop_propagation: Box::new(keeps),
            ..eframe::WebOptions::default()
        };
        eframe::WebRunner::new()
            .start(
                canvas,
                options,
                Box::new(move |cc| {
                    cc.egui_ctx.set_theme(if dark {
                        egui::Theme::Dark
                    } else {
                        egui::Theme::Light
                    });
                    CONTEXT.with(|context| *context.borrow_mut() = Some(cc.egui_ctx.clone()));
                    Ok(Box::new(super::Calculator::new(row, app_canvas)))
                }),
            )
            .await
    }
}
