// The animations on the setup and usage guides. Each scene is drawn from the
// product itself: marker positions from the calibration wizard's reference
// pattern, light timings from the tracker firmware, button presses from the
// Odyssey app, and the hardware's real shapes. Shapes whose
// real look we have not confirmed are drawn with dashed outlines, and their
// captions say so.

import { circle, ellipse, kf, layer, path, rect } from './lib.mjs';

const W = 640;
const H = 360;
const FPS = 30;

// Colors follow the dark theme of the Odyssey style guide. The red crosshair
// and the device lights keep their own colors.
export const C = {
	bg: '#272525', // canvas
	line: '#5f5957', // line-strong
	muted: '#857f7e', // fg-faint
	black: '#0e0e0e',
	body: '#1f1d1d', // surface-alt
	screen: '#3a3636', // surface-hover
	dark: '#1f1d1d', // full-screen calibration background
	ui: '#5f5957',
	accent: '#ffa44f',
	good: '#2ea043', // success
	bad: '#c4302b', // danger
	blue: '#6cb6ff', // info
	yellow: '#fbbf24', // warning
	red: '#ef4444',
	green: '#22c55e',
	white: '#f5f5f5',
	off: '#3a3838',
	onAccent: '#111111',
};

const background = () => layer('background', [rect({ x: W / 2, y: H / 2, w: W, h: H, fill: C.bg })]);

/** Scale from 0 to 100 starting at `at`, so a layer pops in. */
const popIn = (at, length = 6) => kf([at, 0, { ease: 'out' }], [at + length, 110], [at + length + 4, 100]);

/** Opacity steps: [[frame, value], ...] held between frames. */
const steps = (...points) => kf(...points.map(([t, v], i) => (i < points.length - 1 ? [t, v, { hold: true }] : [t, v])));

function checkBadge(name, x, y, at, { op, color = C.good } = {}) {
	return layer(
		name,
		[
			circle({ d: 44, fill: color }),
			path({ pts: [[-10, 1], [-3, 8], [11, -8]], stroke: C.black, sw: 5 }),
		],
		{ p: [x, y], s: popIn(at), ip: at, op },
	);
}

function crossBadge(name, x, y, at, { op } = {}) {
	return layer(
		name,
		[
			circle({ d: 44, fill: C.bad }),
			path({ pts: [[-8, -8], [8, 8]], stroke: C.black, sw: 5 }),
			path({ pts: [[8, -8], [-8, 8]], stroke: C.black, sw: 5 }),
		],
		{ p: [x, y], s: popIn(at), ip: at, op },
	);
}

/** A flat-screen TV. Returns its layers, bezel first. */
function tv(name, { x, y, w, h, screen = C.screen, feet = false }) {
	const shapes = [rect({ x, y, w: w + 14, h: h + 14, r: 6, fill: C.black, stroke: C.line, sw: 1.5 })];
	if (feet) {
		const base = y + h / 2 + 7;
		for (const fx of [x - w * 0.38, x + w * 0.38]) {
			shapes.push(path({ pts: [[fx - 4, base], [fx - 14, base + 16], [fx + 14, base + 16], [fx + 4, base]], closed: true, fill: C.black, stroke: C.line, sw: 1.5 }));
		}
	}
	return [layer(`${name} bezel`, shapes), layer(`${name} picture`, [rect({ x, y, w, h, fill: screen })])];
}

/** The six marker positions of the wizard's reference pattern around a screen. */
function markerSpots({ x, y, w, h }, gap = 26) {
	const top = y - h / 2 - gap;
	const bottom = y + h / 2 + gap;
	return [0.2, 0.5, 0.8].flatMap((f) => [[x - w / 2 + f * w, top], [x - w / 2 + f * w, bottom]]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

/**
 * One marker: a rounded box 56 by 41 mm
 * whose light sits off-centre, 22 mm from one long side's end and 15 mm from
 * the other side. Its light is a separate layer so it can switch on. `r` turns
 * the marker, and the light turns with it.
 */
const MARKER = { w: 24, h: 18, led: [24 * (22 / 56 - 0.5), 18 * (15 / 41 - 0.5)] };
function marker(name, at, { s, on = 0, r = 0 } = {}) {
	return [
		layer(`${name} pad`, [rect({ w: MARKER.w, h: MARKER.h, r: 4, fill: '#111111', stroke: C.muted, sw: 1.5 }), circle({ x: MARKER.led[0], y: MARKER.led[1], d: 6, fill: '#2a2828' })], { p: at, s, r }),
		layer(
			`${name} light`,
			[circle({ x: MARKER.led[0], y: MARKER.led[1], d: 30, fill: C.accent, fo: 22 }), circle({ x: MARKER.led[0], y: MARKER.led[1], d: 9, fill: C.accent })],
			{ p: at, o: on, r },
		),
	];
}

function laptop(name, { x, y, w = 240, h = 150 }) {
	return [
		layer(`${name} base`, [
			rect({ x, y: y + h / 2 + 16, w: w + 70, h: 12, r: 5, fill: '#3a3636', stroke: C.line, sw: 1.5 }),
		]),
		layer(`${name} lid`, [
			rect({ x, y, w: w + 14, h: h + 14, r: 8, fill: '#151515', stroke: C.line, sw: 1.5 }),
			rect({ x, y, w, h, r: 2, fill: C.screen }),
		]),
	];
}

/** A tracker seen from the side: a long body with an orange front end. */
function tracker(name, { x, y, w = 110, h = 34, s }) {
	return layer(
		name,
		[
			rect({ x: 0, y: 0, w, h, r: 9, fill: C.body, stroke: C.line, sw: 1.5 }),
			rect({ x: w / 2 - 6, y: 0, w: 12, h: h - 6, r: 4, fill: C.accent }),
			circle({ x: -w / 2 + 18, y: 0, d: 12, fill: C.off }),
		],
		{ p: [x, y], s },
	);
}

/**
 * The Laird (Ezurio) BL654 USB dongle seen from its logo side: a black stick
 * with a USB-A plug, ridges on the rounded far end, and a reset pinhole with
 * a small light window next to it. Origin is the tip of the plug.
 */
function lairdShapes({ led = C.off } = {}) {
	const shapes = [
		rect({ x: 9, y: 0, w: 18, h: 12, r: 1, fill: '#9a9595' }),
		rect({ x: 56, y: 0, w: 80, h: 22, r: 4, fill: '#121212', stroke: C.line, sw: 1.5 }),
		rect({ x: 88, y: 0, w: 24, h: 22, r: 10, fill: '#121212', stroke: C.line, sw: 1.5 }),
		rect({ x: 44, y: 0, w: 24, h: 5, r: 2, fill: '#3d3b3b' }),
		circle({ x: 72, y: 0, d: 4, fill: '#000000', stroke: '#4a4747', sw: 1 }),
		ellipse({ x: 80, y: 0, w: 6, h: 4, fill: led }),
	];
	for (const rx of [88, 92, 96]) shapes.push(path({ pts: [[rx, -7], [rx, 7]], stroke: '#2c2a2a', sw: 1.5 }));
	return shapes;
}

/**
 * The Fanstel USB840F dongle: a black block with the USB-A plug out of one
 * short end. Origin is the tip of the plug.
 */
function fanstelShapes() {
	return [
		rect({ x: 9, y: 0, w: 18, h: 12, r: 1, fill: '#9a9595' }),
		rect({ x: 68, y: 0, w: 100, h: 42, r: 5, fill: '#121212', stroke: C.line, sw: 1.5 }),
	];
}

/** The dongle Odyssey ships, the Laird. */
function dongle(name, { x, y, p, o, s }) {
	return layer(name, lairdShapes(), { p: p ?? [x, y], o, s });
}

/** Bezier cable from a to b, sagging by `sag`. */
function cable(name, a, b, { sag = 40, stroke = '#6b6565', so, sw = 4 } = {}) {
	const dx = (b[0] - a[0]) / 3;
	return layer(name, [
		path({
			pts: [a, b],
			out: [[dx, sag], [0, 0]],
			in: [[0, 0], [-dx, sag]],
			stroke,
			so,
			sw,
		}),
	]);
}

/** A press: a ring that grows and fades around a point. */
function pressRing(name, [x, y], at) {
	return layer(name, [circle({ d: 40, stroke: C.white, sw: 3 })], {
		p: [x, y],
		s: kf([at, 30, { ease: 'out' }], [at + 14, 110]),
		o: kf([at, 100], [at + 14, 0]),
		ip: at,
		op: at + 15,
	});
}

// ------------------------------------------------------------------- scenes

const screenBox = { x: 320, y: 168, w: 400, h: 225 };

/**
 * The number on each marker's back that faces the picture, in the order of
 * markerSpots (top row left to right, then bottom row). Odyssey's placement
 * screen uses these for both Top and bottom and Top and sides.
 */
const EDGES = [1, 2, 3, 4, 1, 2];
const SIDE = { up: 0, right: 1, down: 2, left: 3 };
const DIR = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
/**
 * The turn, in degrees clockwise, that puts number `n` against the picture
 * when the picture lies `facing` from the marker. Unturned, the numbers run
 * clockwise from the top: 1 top, 2 right, 3 bottom, 4 left.
 */
const turnFor = (n, facing) => (((SIDE[facing] - (n - 1)) % 4) + 4) % 4 * 90;
const topBottomFacing = ['down', 'down', 'down', 'up', 'up', 'up'];
const placementTurns = EDGES.map((n, i) => turnFor(n, topBottomFacing[i]));

/** Stroke paths for the digits 1 to 4, in a box about 10 by 14 around 0,0. */
const DIGITS = {
	1: [[[-2.5, -3.5], [1, -6.5], [1, 6.5]]],
	2: [[[-4, -3.5], [-2.5, -6], [0.5, -6.7], [3.5, -5.2], [4, -2.5], [2.5, 0], [-4, 6.5], [4.5, 6.5]]],
	3: [[[-4, -6.5], [4, -6.5], [-0.5, -1.2], [2.5, -0.7], [4.3, 1.8], [3.6, 5], [0.5, 6.7], [-2.5, 6.2], [-4.2, 4.5]]],
	4: [[[2.5, 6.7], [2.5, -6.7], [-4.5, 3], [4.8, 3]]],
};
function digit(n, { x = 0, y = 0, scale = 1, color = C.onAccent, sw = 2 } = {}) {
	return DIGITS[n].map((pts) => path({ pts: pts.map(([px, py]) => [x + px * scale, y + py * scale]), stroke: color, sw }));
}

/**
 * The highlighted number beside a marker, on the edge that faces the
 * picture, as Odyssey's placement screen shows it. The number stays upright
 * whichever way the marker is turned.
 */
function markerNumber(name, at, n, facing, { turn = turnFor(n, facing), ip, op, s } = {}) {
	const [dx, dy] = DIR[facing];
	const across = (turn / 90) % 2 === 0;
	const half = dx ? (across ? MARKER.w : MARKER.h) / 2 : (across ? MARKER.h : MARKER.w) / 2;
	const d = half + 8.5;
	const offset = (q) => [q[0] + dx * d, q[1] + dy * d];
	const p = Array.isArray(at) ? offset(at) : { kf: at.kf.map(([t, v, o]) => (o ? [t, offset(v), o] : [t, offset(v)])) };
	return layer(name, [circle({ d: 15, fill: C.accent }), ...digit(n, { scale: 0.62, sw: 1.8 })], { p, s, ip, op });
}

const markerPlacement = () => {
	const spots = markerSpots(screenBox);
	const turnAt = (i) => 80 + i * 6;
	return {
		name: 'marker-placement',
		caption: "Top and bottom, as the placement screen in Odyssey Desktop shows it. Each orange circle holds the number on the back of the marker that goes against the edge of the picture: 1, 2 and 3 along the top, 4, 1 and 2 along the bottom.",
		alt: "A TV with three markers along its top edge and three along its bottom edge, at one fifth, half and four fifths of its width. Each marker turns so a numbered edge faces the picture: 1, 2 and 3 along the top from left to right, and 4, 1 and 2 along the bottom.",
		w: W,
		h: H,
		fps: FPS,
		frames: 210,
		poster: 200,
		layers: [
			background(),
			...tv('tv', screenBox),
			...spots.flatMap((spot, i) => [
				...marker(`marker ${i + 1}`, spot, {
					s: popIn(12 + i * 9),
					r: kf([0, 0], [turnAt(i), 0, { ease: 'out' }], [turnAt(i) + 9, placementTurns[i]], [210, placementTurns[i]]),
					on: steps([0, 0], [140 + i * 3, 100], [210, 100]),
				}),
				markerNumber(`number ${i + 1}`, spot, EDGES[i], topBottomFacing[i], { s: popIn(turnAt(i) + 10), ip: turnAt(i) + 10 }),
			]),
		],
	};
};

const markerView = () => {
	const panels = [165, 475];
	const pw = 280;
	const ph = 176;
	const layers = [background()];
	panels.forEach((px, side) => {
		const box = { x: px, y: 160, w: 180, h: 101 };
		layers.push(
			layer(`camera view ${side}`, [
				rect({ x: px, y: 160, w: pw, h: ph, r: 10, fill: '#050505', stroke: C.line, sw: 1.5 }),
				rect({ ...box, stroke: '#3c3a3a', sw: 1.5, dash: [4, 5] }),
			]),
		);
		markerSpots(box, 12).forEach(([x, y], i) => {
			layers.push(
				layer(`spot ${side} ${i}`, [circle({ d: 22, fill: C.white, fo: 18 }), circle({ d: 9, fill: C.white })], {
					p: [x, y],
					o: kf([10 + i * 4, 0], [18 + i * 4, 100]),
				}),
			);
		});
	});
	// A lamp beside the right-hand screen, which the camera sees as a seventh spot.
	layers.push(
		layer('lamp', [circle({ d: 40, fill: C.white, fo: 14 }), circle({ d: 16, fill: C.white })], {
			p: [475 + 112, 126],
			o: kf([58, 0], [66, 100]),
			ip: 58,
		}),
	);
	layers.push(checkBadge('good', 165, 298, 40));
	layers.push(checkBadge('fine at first', 475, 298, 40, { op: 70 }));
	layers.push(crossBadge('seventh spot', 475, 298, 70));
	return {
		name: 'marker-view',
		caption: "What the tracker sees. Left: the six markers. Right: a lamp adds a seventh bright spot, which looks like one more marker until it is covered.",
		alt: "Two views from the tracker. On the left, the six markers show as six bright dots around the screen. On the right, a lamp adds a seventh bright dot, which Odyssey can't tell from a marker.",
		w: W,
		h: H,
		fps: FPS,
		frames: 180,
		poster: 150,
		layers,
	};
};

const pairTracker = () => {
	const lap = { x: 275, y: 160, w: 240, h: 150 };
	const rows = [lap.y - 30, lap.y + 30];
	const button = (y) => [lap.x + 75, y];
	const plugY = lap.y + lap.h / 2 + 16;
	const port = [lap.x - 155, plugY];
	const layers = [background(), ...laptop('laptop', lap)];
	rows.forEach((y, i) => {
		const press = i === 0 ? 30 : 60;
		layers.push(
			layer(`row ${i}`, [
				rect({ x: lap.x, y, w: lap.w - 28, h: 40, r: 8, fill: C.ui }),
				circle({ x: lap.x - 85, y, d: 16, fill: C.muted }),
				rect({ x: lap.x - 30, y, w: 60, h: 7, r: 3, fill: C.muted }),
				rect({ x: button(y)[0], y, w: 64, h: 22, r: 11, stroke: C.accent, sw: 2, fill: C.accent, fo: kf([press, 0], [press + 3, 100], [press + 18, 100], [press + 26, 0]) }),
			]),
		);
		layers.push(pressRing(`press ${i}`, button(y), press));
	});
	// Mirrored so it plugs into the left side, and drawn smaller to fit beside the laptop.
	const tip = port[0] + 4;
	layers.push(dongle('dongle', { p: kf([0, [tip, plugY]], [195, [tip, plugY], { ease: 'inOut' }], [207, [tip - 20, plugY]], [220, [tip - 20, plugY]], [232, [tip, plugY]]), s: [-90, 90] }));
	const trk = [535, 215];
	layers.push(cable('tracker cable', [lap.x + 164, plugY], [trk[0] - 55, trk[1]], { sag: 60 }));
	layers.push(layer('tracker plug', [rect({ w: 18, h: 12, r: 1, fill: '#9a9595' })], { p: [lap.x + 164, plugY] }));
	layers.push(tracker('tracker', { x: trk[0], y: trk[1] }));
	for (let i = 0; i < 3; i++) {
		const start = 80 + i * 25;
		layers.push(
			layer(
				`signal ${i}`,
				[circle({ d: 170, stroke: C.accent, sw: 3 })],
				{
					p: [port[0] - 50, plugY],
					s: kf([start, 8, { ease: 'out' }], [start + 50, 100]),
					o: kf([start, 100], [start + 50, 0]),
					ip: start,
					op: start + 51,
				},
			),
		);
	}
	layers.push(layer('dim', [rect({ ...lap, fill: '#000000', fo: 55 })], { o: kf([170, 0], [178, 100]), ip: 170 }));
	layers.push(checkBadge('paired', lap.x, lap.y, 172));
	return {
		name: 'pair-tracker',
		caption: 'Press Start pairing for the dongle, then for the tracker, and keep them close until pairing finishes. Then unplug the dongle and plug it back in.',
		alt: 'A computer with the dongle and a tracker plugged in. Start pairing is pressed for the dongle and then for the tracker, the dongle finds the tracker, and the dongle is unplugged and plugged back in.',
		w: W,
		h: H,
		fps: FPS,
		frames: 240,
		poster: 120,
		layers,
	};
};

/**
 * Calibrating with the tracker: the screen goes dark, and the player holds
 * steady on each target until its ring fills. A movement resets the ring,
 * and finished targets keep their dots. The tracker picture tilts the way
 * each target asks.
 */
const calibrateScreen = () => {
	const box = { x: 320, y: 160, w: 400, h: 225 };
	const HOLD = 26; // 850 ms of steady aim
	const targets = [
		{ at: [box.x - 115, box.y - 45], tilt: -25 },
		{ at: [box.x + 120, box.y - 55], tilt: 25 },
		{ at: [box.x + 10, box.y - 15], tilt: 0 },
	];
	// When each ring starts filling, and the movement that resets the second one.
	const fills = [[16], [60, 86], [130]];
	const reset = { at: 78, from: 60 };
	const full = fills.map((f) => f[f.length - 1] + HOLD);
	const moves = [full[0] + 6, full[1] + 6];
	const layers = [background(), ...tv('tv', { ...box, screen: C.dark })];
	markerSpots(box).forEach((spot, i) => layers.push(...marker(`marker ${i + 1}`, spot, { r: placementTurns[i], on: 100 })));

	const pos = kf(
		[0, targets[0].at, { hold: true }],
		[moves[0], targets[0].at, { ease: 'out' }],
		[moves[0] + 9, targets[1].at, { hold: true }],
		[moves[1], targets[1].at, { ease: 'out' }],
		[moves[1] + 9, targets[2].at],
	);
	layers.push(
		layer(
			'target',
			[circle({ d: 56, stroke: C.line, sw: 1 }), circle({ d: 30, stroke: C.line, sw: 1 }), circle({ d: 8, fill: C.white })],
			{ p: pos, s: popIn(6) },
		),
	);

	// The ring, as short arcs that light one after another clockwise from the top.
	const N = 36;
	const R = 22;
	const arcs = [];
	for (let j = 0; j < N; j++) {
		const a0 = (j / N) * Math.PI * 2 - Math.PI / 2;
		const a1 = ((j + 1) / N) * Math.PI * 2 - Math.PI / 2;
		const pts = [0, 0.5, 1].map((f) => {
			const a = a0 + (a1 - a0) * f;
			return [Math.round(Math.cos(a) * R * 100) / 100, Math.round(Math.sin(a) * R * 100) / 100];
		});
		const lit = (start) => start + ((j + 1) / N) * HOLD;
		const keys = [[0, 0]];
		const on = (t) => keys.push([Math.round(t), 100]);
		const off = (t) => keys.push([Math.round(t), 0]);
		on(lit(fills[0][0]));
		off(moves[0]);
		if (lit(reset.from) <= reset.at) {
			on(lit(reset.from));
			off(reset.at);
		}
		on(lit(fills[1][1]));
		off(moves[1]);
		on(lit(fills[2][0]));
		const opacity = kf(...keys.sort((x, y) => x[0] - y[0]).map(([t, v]) => [t, v, { hold: true }]));
		const color = kf(
			[0, C.accent, { hold: true }],
			[full[0], C.good, { hold: true }],
			[moves[0], C.accent, { hold: true }],
			[full[1], C.good, { hold: true }],
			[moves[1], C.accent, { hold: true }],
			[full[2], C.good, { hold: true }],
		);
		arcs.push(path({ pts, stroke: color, sw: 3.5, so: opacity }));
	}
	layers.push(layer('ring', arcs, { p: pos }));

	// The prompt along the bottom: the tracker picture tilts the way each target asks,
	// and a dot fills for each finished target.
	const promptY = box.y + box.h / 2 - 32;
	layers.push(layer('prompt', [rect({ w: 230, h: 40, r: 20, fill: C.body, stroke: C.line, sw: 1 })], { p: [box.x, promptY] }));
	const tilt = kf(
		[0, targets[0].tilt, { hold: true }],
		[moves[0], targets[0].tilt, { ease: 'out' }],
		[moves[0] + 9, targets[1].tilt],
		[reset.at - 4, targets[1].tilt],
		[reset.at - 2, targets[1].tilt + 7],
		[reset.at, targets[1].tilt - 6],
		[reset.at + 2, targets[1].tilt, { hold: true }],
		[moves[1], targets[1].tilt, { ease: 'out' }],
		[moves[1] + 9, targets[2].tilt],
	);
	layers.push(
		layer(
			'tracker picture',
			[rect({ w: 34, h: 13, r: 4, fill: C.screen, stroke: C.muted, sw: 1.2 }), circle({ x: 11, d: 6, fill: C.accent })],
			{ p: [box.x - 85, promptY], r: tilt },
		),
	);
	const dots = [];
	for (let k = 0; k < 15; k++) {
		const x = box.x - 52 + k * 11;
		const done = k < 3 ? kf([0, C.line, { hold: true }], [full[k], C.accent, { hold: true }]) : C.line;
		dots.push(circle({ x, y: promptY, d: 6, fill: done }));
	}
	layers.push(layer('progress', dots));

	return {
		name: 'calibrate-screen',
		caption: 'After Start aiming, the display shows one target at a time. Hold the tracker steady until the ring fills, tilted the way the tracker picture at the bottom shows. If you move, the ring starts again. Each finished target fills a dot.',
		alt: 'A dark screen with six markers around it and a round target. The ring around the target fills while the tracker is held still, turns green, and the target moves on. A small tracker picture tilts left, then right, then level. On the second target, the tracker moves and the ring starts again. A row of 15 dots fills one dot per finished target.',
		w: W,
		h: H,
		fps: FPS,
		frames: 210,
		poster: 200,
		layers,
	};
};

const calibrateScreenCamera = () => {
	const box = { x: 320, y: 138, w: 340, h: 191 };
	const cam = [320, 322];
	const layers = [background(), ...tv('tv', { ...box, screen: kf([30, C.screen], [42, C.black]) })];
	const left = box.x - box.w / 2;
	const top = box.y - box.h / 2;
	for (let row = 0; row < 5; row++) {
		const dots = [];
		for (let col = 0; col < 9; col++) {
			dots.push(circle({ x: left + 30 + col * 35, y: top + 23 + row * 36, d: 9, fill: C.white }));
		}
		layers.push(layer(`dots ${row}`, dots, { o: kf([44 + row * 4, 0], [50 + row * 4, 100], [150, 100], [158, 0]), ip: 44, op: 160 }));
	}
	markerSpots(box, 19).forEach((spot, i) => {
		layers.push(...marker(`marker ${i + 1}`, spot, { r: placementTurns[i], on: kf([170 + i * 3, 0], [176 + i * 3, 100]) }));
	});
	// Viewfinder corners: the camera sees the whole screen and the markers.
	const fx = box.w / 2 + 30;
	const fy = box.h / 2 + 34;
	const corner = (sx, sy) =>
		path({ pts: [[box.x + sx * fx, box.y + sy * (fy - 22)], [box.x + sx * fx, box.y + sy * fy], [box.x + sx * (fx - 22), box.y + sy * fy]], stroke: C.accent, sw: 3 });
	layers.push(layer('in view', [corner(-1, -1), corner(1, -1), corner(-1, 1), corner(1, 1)], { o: kf([14, 0], [26, 100]) }));
	layers.push(
		layer(
			'camera',
			[
				rect({ w: 100, h: 30, r: 10, fill: C.body, stroke: C.line, sw: 1.5 }),
				circle({ x: -30, d: 13, fill: '#050505', stroke: C.muted, sw: 1.5 }),
				circle({ x: 0, d: 9, fill: '#050505', stroke: C.muted, sw: 1.5 }),
				circle({ x: 30, d: 13, fill: '#050505', stroke: C.muted, sw: 1.5 }),
			],
			{ p: cam, s: popIn(0) },
		),
	);
	layers.push(checkBadge('done', box.x, box.y, 205));
	return {
		name: 'calibrate-screen-camera',
		caption: 'The depth camera measures the screen from the dot pattern, then the screen goes dark and the camera finds the six markers.',
		alt: 'A depth camera in front of the TV with the whole screen in view. The TV shows a pattern of white dots, then goes dark while the six markers turn on.',
		w: W,
		h: H,
		fps: FPS,
		frames: 270,
		poster: 120,
		layers,
	};
};

/** The zeroing scene's screen: a target, and a red crosshair that wanders off-center until `snap`, then moves onto the center. */
function zeroScreen(snap) {
	const box = { x: 320, y: 140, w: 380, h: 214 };
	const center = [box.x, box.y];
	const off = [center[0] + 62, center[1] - 38];
	return [
		...tv('tv', { ...box, feet: false }),
		layer('target', [
			circle({ x: center[0], y: center[1], d: 150, fill: C.white }),
			circle({ x: center[0], y: center[1], d: 112, fill: C.black }),
			circle({ x: center[0], y: center[1], d: 76, fill: C.white }),
			circle({ x: center[0], y: center[1], d: 40, fill: C.black }),
			circle({ x: center[0], y: center[1], d: 10, fill: C.accent }),
		]),
		layer(
			'crosshair',
			[
				circle({ d: 34, stroke: C.red, sw: 3 }),
				path({ pts: [[-26, 0], [-8, 0]], stroke: C.red, sw: 3 }),
				path({ pts: [[8, 0], [26, 0]], stroke: C.red, sw: 3 }),
				path({ pts: [[0, -26], [0, -8]], stroke: C.red, sw: 3 }),
				path({ pts: [[0, 8], [0, 26]], stroke: C.red, sw: 3 }),
			],
			{
				p: kf(
					[0, off],
					[25, [off[0] + 6, off[1] + 4]],
					[50, [off[0] - 3, off[1] + 2]],
					[snap + 4, off, { ease: 'inOut' }],
					[snap + 26, center],
					[snap + 51, [center[0] + 2, center[1] - 2]],
					[snap + 76, [center[0] - 2, center[1] + 1]],
					[snap + 96, center],
				),
			},
		),
	];
}

/** Zeroing with a shot, the usual way: Keep zeroing on each shot is checked, so the shot zeroes. */
const zeroTrackerShot = () => {
	const box = [236, 318];
	const flash = [352, 318];
	const shot = 74;
	const star = [];
	for (let i = 0; i < 16; i++) {
		const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
		const r = i % 2 ? 9 : 24;
		star.push([Math.round(Math.cos(a) * r * 10) / 10, Math.round(Math.sin(a) * r * 10) / 10]);
	}
	return {
		name: 'zero-tracker-shot',
		caption: 'With Keep zeroing on each shot checked, aim at the center of the target and fire. The red crosshair moves to where you aim.',
		alt: 'A target on the screen and a red crosshair off to one side. Keep zeroing on each shot is checked, a shot is fired, and the crosshair moves onto the center of the target.',
		w: W,
		h: H,
		fps: FPS,
		frames: 210,
		poster: 185,
		layers: [
			background(),
			...zeroScreen(shot),
			layer(
				'keep zeroing on each shot',
				[
					rect({ x: -46, w: 24, h: 24, r: 5, fill: C.accent }),
					path({ pts: [[-53, 0], [-48, 5], [-39, -5]], stroke: C.black, sw: 3 }),
					rect({ x: 16, y: -5, w: 88, h: 6, r: 3, fill: C.muted }),
					rect({ x: 6, y: 7, w: 68, h: 4, r: 2, fill: C.line }),
				],
				{ p: box, s: kf([shot - 16, 100], [shot - 8, 104], [shot, 100]) },
			),
			layer('shot', [path({ pts: star, closed: true, fill: C.accent }), circle({ d: 14, fill: C.white })], {
				p: flash,
				s: kf([shot, 40, { ease: 'out' }], [shot + 5, 115], [shot + 14, 90]),
				o: kf([shot, 100], [shot + 10, 100], [shot + 16, 0]),
				ip: shot,
				op: shot + 17,
			}),
			checkBadge('saved', 448, 318, 160),
		],
	};
};

/** Zeroing with the Z key, the other way. */
const zeroTrackerKey = () => {
	const key = [320, 318];
	return {
		name: 'zero-tracker-key',
		caption: 'Or aim at the center of the target and press Z. The red crosshair moves to where you aim.',
		alt: 'A target on the screen and a red crosshair off to one side. The Z key is pressed and the crosshair moves onto the center of the target.',
		w: W,
		h: H,
		fps: FPS,
		frames: 210,
		poster: 185,
		layers: [
			background(),
			...zeroScreen(74),
			layer(
				'z key',
				[
					rect({ y: 4, w: 54, h: 48, r: 8, fill: '#111111' }),
					rect({ w: 54, h: 48, r: 8, fill: kf([72, '#2c2a2a', { hold: true }], [74, C.accent, { hold: true }], [90, '#2c2a2a']), stroke: C.line, sw: 1.5 }),
					path({ pts: [[-10, -11], [10, -11], [-10, 11], [10, 11]], stroke: kf([72, C.white, { hold: true }], [74, C.black, { hold: true }], [90, C.white]), sw: 3.5 }),
				],
				{ p: key, s: kf([72, 100], [75, 90], [86, 90], [90, 100]) },
			),
			pressRing('press', key, 74),
			checkBadge('saved', 392, 318, 160),
		],
	};
};

/** Three trackers showing the status light patterns, one 5-second cycle. */
const trackerLight = () => {
	const xs = [115, 320, 525];
	const y = 200;
	const layers = [background()];
	const icons = [
		// USB plug: charging
		[
			rect({ y: 4, w: 20, h: 18, r: 3, fill: C.muted }),
			path({ pts: [[-5, -5], [-5, -14]], stroke: C.muted, sw: 3 }),
			path({ pts: [[5, -5], [5, -14]], stroke: C.muted, sw: 3 }),
			path({ pts: [[0, 13], [0, 22]], stroke: C.muted, sw: 3 }),
		],
		// Battery: running on battery
		[
			rect({ w: 40, h: 20, r: 4, stroke: C.muted, sw: 2.5 }),
			rect({ x: 23, w: 4, h: 9, r: 1, fill: C.muted }),
			rect({ x: -5, w: 24, h: 12, r: 2, fill: C.muted }),
		],
		// Bluetooth rune
		[path({ pts: [[-7, -7], [7, 7], [0, 14], [0, -14], [7, -7], [-7, 7]], stroke: C.muted, sw: 2.5 })],
	];
	xs.forEach((x, i) => {
		layers.push(layer(`icon ${i}`, icons[i], { p: [x, 110] }));
		layers.push(tracker(`tracker ${i}`, { x, y, w: 160, h: 46 }));
		const led = [x - 80 + 18, y];
		const color = [
			C.red,
			C.green,
			kf([0, C.green, { hold: true }], [30, C.blue, { hold: true }], [150, C.blue]),
		][i];
		const opacity = i === 1 ? steps([0, 100], [30, 0], [150, 0]) : 100;
		layers.push(
			layer(`light ${i}`, [circle({ d: 36, fill: color, fo: 30 }), circle({ d: 13, fill: color })], { p: led, o: opacity }),
		);
	});
	return {
		name: 'tracker-light',
		caption: 'From left: charging, running on battery, and connected over Bluetooth. Each pattern repeats every five seconds.',
		alt: 'Three trackers. Charging: the light stays red. On battery: the light flashes green for one second every five seconds. Connected over Bluetooth: the light shows green for one second, then blue for four.',
		w: W,
		h: H,
		fps: FPS,
		frames: 150,
		poster: 10,
		layers,
	};
};

/**
 * The marker board's power button turning the markers on and off. The board
 * is seen from the lid: a bar 106 by
 * 34 mm with four numbered cable slots along one long side, a notch near one
 * end of the other side, and the USB port in that end. Where the button and
 * light are is not settled yet, so they stay dashed.
 */
const markerBoardPower = () => {
	const board = { x: 320, y: 118, w: 330, h: 106 };
	const left = board.x - board.w / 2;
	const top = board.y - board.h / 2;
	const bottom = board.y + board.h / 2;
	const led = [left + board.w - 58, board.y - 14];
	const button = [left + board.w - 58, board.y + 18];
	const pads = [140, 212, 284, 356, 428, 500].map((x) => [x, 290]);
	// Off (yellow) 0-80, press: on (green) 80-180, press: off (yellow) 180-240.
	const ledColor = kf([0, C.yellow, { hold: true }], [80, C.green, { hold: true }], [180, C.yellow, { hold: true }], [240, C.yellow]);
	const markersOn = steps([0, 0], [80, 100], [180, 0], [240, 0]);
	const slots = [0.103, 0.34, 0.577, 0.814].map((f) => rect({ x: left + f * board.w, y: bottom - 5, w: 24, h: 10, fill: C.bg }));
	const layers = [background()];
	layers.push(
		layer('board', [
			rect({ x: board.x, y: board.y, w: board.w, h: board.h, r: 10, fill: C.black, stroke: C.line, sw: 1.5 }),
			...slots,
			rect({ x: left + 0.905 * board.w, y: top + 4, w: 30, h: 8, fill: C.bg }),
			rect({ x: board.x - 40, y: board.y, w: 140, h: 16, r: 4, fill: '#2a2828' }),
			circle({ x: button[0], y: button[1], d: 24, fill: '#2a2828', stroke: C.muted, sw: 2, dash: [4, 3] }),
			circle({ x: led[0], y: led[1], d: 12, fill: C.off, stroke: C.muted, sw: 1.5, dash: [3, 3] }),
		]),
	);
	layers.push(layer('light', [circle({ d: 34, fill: ledColor, fo: 30 }), circle({ d: 12, fill: ledColor })], { p: led }));
	pads.forEach((pad, i) => layers.push(...marker(`marker ${i + 1}`, pad, { r: [0, 90, 180, 270, 0, 90][i], on: markersOn })));
	[80, 180].forEach((t, i) => layers.push(pressRing(`press ${i}`, button, t - 4)));
	return {
		name: 'marker-board-power',
		caption: 'The board starts with the markers off and its light yellow. Press the button to turn the markers on, and the light turns green. Press it again to turn them off. The button and light positions are drawn for illustration.',
		alt: 'A marker board, a long black bar with four cable slots along one side, with its markers off and a yellow light. A press of the button turns the markers on and the light green. Another press turns the markers off and the light yellow again.',
		w: W,
		h: H,
		fps: FPS,
		frames: 240,
		poster: 120,
		layers,
	};
};

const firmwareUpdate = () => {
	const lap = { x: 200, y: 160, w: 240, h: 150 };
	const plugY = lap.y + lap.h / 2 + 16;
	const trk = [500, 215];
	const barW = 180;
	return {
		name: 'firmware-update',
		caption: 'Leave the USB cable plugged in until the update finishes.',
		alt: "A tracker connected to the computer by its USB cable. A progress bar fills on the computer's screen while the cable stays plugged in, and a check mark shows when the update is done.",
		w: W,
		h: H,
		fps: FPS,
		frames: 240,
		poster: 110,
		layers: [
			background(),
			...laptop('laptop', lap),
			layer('track', [rect({ x: lap.x, y: lap.y + 20, w: barW, h: 14, r: 7, fill: C.ui })]),
			layer('progress', [rect({ x: barW / 2, y: 0, w: barW, h: 14, r: 7, fill: C.accent })], {
				p: [lap.x - barW / 2, lap.y + 20],
				s: kf([15, [0, 100], { ease: 'linear' }], [185, [100, 100]]),
			}),
			layer('icon', [
				rect({ x: lap.x, y: lap.y - 25, w: 26, h: 34, r: 4, stroke: C.muted, sw: 2.5 }),
				path({ pts: [[lap.x, lap.y - 34], [lap.x, lap.y - 18]], stroke: C.muted, sw: 2.5 }),
				path({ pts: [[lap.x - 6, lap.y - 24], [lap.x, lap.y - 18], [lap.x + 6, lap.y - 24]], stroke: C.muted, sw: 2.5 }),
			]),
			cable('cable', [lap.x + 155, plugY], [trk[0] - 55, trk[1]], { sag: 60, stroke: kf([10, '#6b6565'], [20, C.accent], [185, C.accent], [195, '#6b6565']) }),
			layer('plug', [rect({ x: 0, y: 0, w: 18, h: 12, r: 1, fill: '#9a9595' })], { p: [lap.x + 155, plugY] }),
			tracker('tracker', { x: trk[0], y: trk[1] }),
			layer('dim', [rect({ ...lap, fill: '#000000', fo: 55 })], { o: kf([190, 0], [198, 100]), ip: 190 }),
			checkBadge('done', lap.x, lap.y, 192),
		],
	};
};

/** How much bigger the dongle is drawn in the recovery scenes, so its details show. */
const K = 1.7;
const recoveryLaptop = { x: 160, y: 140, w: 200, h: 125 };
/** Where the plug's tip sits when the dongle is in the laptop's port. */
const recoveryTip = [recoveryLaptop.x + 131, recoveryLaptop.y + recoveryLaptop.h / 2 + 16];

/** Laird dongle: stays plugged in while a pin presses the reset pinhole. */
const dongleRecoveryLaird = () => {
	const lap = recoveryLaptop;
	const [tx, ty] = recoveryTip;
	const hole = [tx + 72 * K, ty];
	const led = [tx + 80 * K, ty];
	// Bootloader mode fades the blue light in and out.
	const glow = kf([0, 0], [70, 0], [85, 100], [105, 20], [125, 100], [145, 20], [165, 100], [185, 20], [205, 100], [240, 100]);
	const clip = (y) => [hole[0], y];
	return {
		name: 'dongle-recovery-laird',
		caption: 'Laird dongle: leave it plugged in and press and release the pinhole with a paperclip. Its blue light fades in and out while it is in update mode.',
		alt: "The Laird dongle, a black stick with a pinhole near its far end, plugged into the computer. A paperclip presses the pinhole and lifts away, and the dongle's small blue light starts fading in and out.",
		w: W,
		h: H,
		fps: FPS,
		frames: 240,
		poster: 125,
		layers: [
			background(),
			...laptop('laptop', lap),
			layer('dongle', lairdShapes(), { p: [tx, ty], s: K * 100 }),
			layer('light', [ellipse({ w: 30, h: 24, fill: C.blue, fo: 35 }), ellipse({ w: 6 * K, h: 4 * K, fill: C.blue })], { p: led, o: glow }),
			layer(
				'paperclip',
				[
					path({ pts: [[0, 0], [0, -80]], stroke: '#c9c4c4', sw: 3.5 }),
					path({ pts: [[0, -80], [20, -80], [20, -130], [-10, -130], [-10, -45]], stroke: '#c9c4c4', sw: 3.5 }),
				],
				{
					p: kf([0, clip(ty - 100), { ease: 'inOut' }], [30, clip(ty - 2)], [52, clip(ty - 2), { ease: 'inOut' }], [62, clip(ty - 12)], [80, clip(ty - 100)]),
					o: kf([0, 0], [8, 100], [70, 100], [80, 0]),
					op: 81,
				},
			),
			pressRing('press', hole, 36),
			checkBadge('in update mode', lap.x, lap.y, 90),
		],
	};
};

/**
 * Fanstel dongle: its update button is on the board inside the case, so the
 * cover comes off, the button is held, and the dongle is plugged in.
 */
const dongleRecoveryFanstel = () => {
	const lap = recoveryLaptop;
	const [tx, ty] = recoveryTip;
	const away = 120;
	const at = (dx, dy, off) => [tx + off + dx * K, ty + dy * K];
	const slide = (dx, dy) => kf([0, at(dx, dy, away), { hold: true }], [60, at(dx, dy, away), { ease: 'inOut' }], [110, at(dx, dy, 0)], [240, at(dx, dy, 0)]);
	const button = [74, -8];
	const led = [104, 10];
	return {
		name: 'dongle-recovery-fanstel',
		caption: 'Fanstel dongle: its update button is on the board inside the case. Hold the button while you plug the dongle in, then let go. Its red light stays on while it is in update mode.',
		alt: 'The Fanstel dongle, a black block with a USB plug at one end, unplugged and with its cover off. A finger holds the small button on the board inside while the dongle is plugged into the computer, then lets go, and a red light on the board turns on.',
		w: W,
		h: H,
		fps: FPS,
		frames: 240,
		poster: 150,
		layers: [
			background(),
			...laptop('laptop', lap),
			layer(
				'dongle',
				[
					...fanstelShapes(),
					rect({ x: 68, y: 0, w: 92, h: 34, r: 2, fill: '#1d3a2b' }),
					rect({ x: button[0], y: button[1], w: 12, h: 12, r: 2, fill: '#b9b4b4' }),
					circle({ x: button[0], y: button[1], d: 7, fill: '#2a2828' }),
					rect({ x: led[0], y: led[1], w: 7, h: 5, r: 1, fill: '#5a2020' }),
				],
				{ p: slide(0, 0), s: K * 100 },
			),
			layer('light', [circle({ d: 34, fill: C.red, fo: 35 }), rect({ w: 7 * K, h: 5 * K, r: 1, fill: C.red })], {
				p: at(led[0], led[1], 0),
				o: steps([0, 0], [112, 100], [240, 100]),
				ip: 112,
			}),
			layer('cover', [rect({ w: 100, h: 42, r: 5, fill: '#121212', stroke: C.line, sw: 1.5 }), rect({ x: -6, y: -4, w: 54, h: 9, r: 2, fill: '#3d3b3b' })], {
				p: kf([0, at(68, 0, away), { ease: 'inOut' }], [26, at(68, -45, away)]),
				s: K * 100,
				o: kf([0, 100], [22, 100], [34, 0]),
				op: 35,
			}),
			layer('finger', [ellipse({ x: 0, y: -30, w: 34, h: 60, fill: C.muted })], {
				p: slide(...button),
				o: kf([30, 0], [40, 100], [125, 100], [137, 0]),
				s: kf([40, 100], [50, 88], [120, 88], [130, 100]),
				ip: 30,
				op: 138,
			}),
			checkBadge('in update mode', lap.x, lap.y, 140),
		],
	};
};

/**
 * The second layout: the bottom row gets blocked and reflects off the table,
 * so its three markers move, one to the left edge and two to the right edge.
 */
const markerPlacementSides = () => {
	const box = { x: 320, y: 150, w: 360, h: 203 };
	const spots = markerSpots(box);
	const top = spots.slice(0, 3);
	const bottom = spots.slice(3);
	const gap = 26;
	const sides = [
		[box.x - box.w / 2 - gap, box.y],
		[box.x + box.w / 2 + gap, box.y - box.h * 0.22],
		[box.x + box.w / 2 + gap, box.y + box.h * 0.22],
	];
	const sideFacing = ['right', 'left', 'left'];
	const sideTurns = EDGES.slice(3).map((n, i) => turnFor(n, sideFacing[i]));
	const tableY = box.y + box.h / 2 + 52;
	const move = 120;
	const moved = move + 9;
	const layers = [background(), ...tv('tv', box)];
	layers.push(layer('table', [rect({ x: box.x, y: tableY + 8, w: 520, h: 16, r: 3, fill: C.screen, stroke: C.line, sw: 1.5 })]));
	// Reflections of the bottom row on the table top.
	bottom.forEach(([x], i) =>
		layers.push(
			layer(`reflection ${i}`, [ellipse({ w: 34, h: 8, fill: C.accent, fo: 45 })], {
				p: [x, tableY + 2],
				o: kf([40, 0], [52, 100], [104, 100], [114, 0]),
				ip: 40,
				op: 115,
			}),
		),
	);
	top.forEach((spot, i) => {
		layers.push(...marker(`top ${i + 1}`, spot, { r: placementTurns[i], on: steps([0, 0], [20, 100], [240, 100]) }));
		layers.push(markerNumber(`top number ${i + 1}`, spot, EDGES[i], 'down'));
	});
	// The top three stay still. The other three move and turn so the next number faces the picture.
	bottom.forEach((spot, i) => {
		const to = sides[i];
		layers.push(
			...marker(`moved ${i + 1}`, kf([0, spot, { hold: true }], [move, spot, { ease: 'out' }], [moved, to], [240, to]), {
				r: kf([0, placementTurns[3 + i], { hold: true }], [move, placementTurns[3 + i], { ease: 'out' }], [moved, sideTurns[i]], [240, sideTurns[i]]),
				on: kf([0, 0], [20, 0, { hold: true }], [21, 100], [114, 100], [116, 0, { hold: true }], [moved, 0, { hold: true }], [moved + 6, 100], [240, 100]),
			}),
		);
		layers.push(markerNumber(`bottom number ${i + 1}`, spot, EDGES[3 + i], 'up', { op: move }));
		layers.push(markerNumber(`side number ${i + 1}`, to, EDGES[3 + i], sideFacing[i], { s: popIn(moved + 2), ip: moved + 2 }));
	});
	layers.push(crossBadge('reflections', box.x, box.y, 60, { op: 116 }));
	layers.push(checkBadge('works', box.x, box.y, moved + 20));
	return {
		name: 'marker-placement-sides',
		caption: 'Top and sides, for when markers along the bottom edge get blocked or reflect off the table. The top three stay still. The other three move: one to the left edge with 4 against the picture, and two to the right edge with 1 and 2 against it.',
		alt: 'A TV on a table with three markers along its top edge and three along its bottom edge. The bottom markers reflect off the table top, so they move: one to the middle of the left edge and two to the right edge, each turned so its number faces the picture.',
		w: W,
		h: H,
		fps: FPS,
		frames: 240,
		poster: 220,
		layers,
	};
};

export const scenes = [
	markerPlacement(),
	markerPlacementSides(),
	markerView(),
	pairTracker(),
	calibrateScreen(),
	calibrateScreenCamera(),
	zeroTrackerShot(),
	zeroTrackerKey(),
	trackerLight(),
	markerBoardPower(),
	firmwareUpdate(),
	dongleRecoveryLaird(),
	dongleRecoveryFanstel(),
];
