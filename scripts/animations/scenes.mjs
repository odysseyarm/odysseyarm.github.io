// The animations on the setup and usage guides. Each scene is drawn from the
// product itself: marker positions from the calibration wizard's reference
// pattern, light timings from the tracker firmware, button presses from the
// Odyssey app. Shapes whose real look we have not confirmed are drawn with
// dashed outlines, and their captions say so.

import { circle, ellipse, kf, layer, path, rect } from './lib.mjs';

const W = 640;
const H = 360;
const FPS = 30;

export const C = {
	bg: '#252323',
	line: '#5c5757',
	muted: '#8f8888',
	black: '#0e0e0e',
	body: '#1b1a1a',
	screen: '#39404a',
	ui: '#4a525e',
	accent: '#ffa44f',
	good: '#4ade80',
	bad: '#f87171',
	blue: '#60a5fa',
	yellow: '#facc15',
	red: '#ef4444',
	green: '#22c55e',
	white: '#f5f5f5',
	off: '#3a3838',
};

const background = () => layer('background', [rect({ x: W / 2, y: H / 2, w: W, h: H, fill: C.bg })]);

/** Scale from 0 to 100 starting at `at`, so a layer pops in. */
const popIn = (at, length = 9) => kf([at, 0, { ease: 'out' }], [at + length, 110], [at + length + 4, 100]);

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
function markerSpots({ x, y, w, h }, gap = 19) {
	const top = y - h / 2 - gap;
	const bottom = y + h / 2 + gap;
	return [0.2, 0.5, 0.8].flatMap((f) => [[x - w / 2 + f * w, top], [x - w / 2 + f * w, bottom]]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

/** One marker pad, and its light as a separate layer so it can switch on. */
function marker(name, [x, y], { s, on = 0 } = {}) {
	return [
		layer(`${name} pad`, [rect({ w: 14, h: 14, r: 2, fill: '#111111', stroke: C.muted, sw: 1.5 })], { p: [x, y], s }),
		layer(
			`${name} light`,
			[circle({ d: 30, fill: C.accent, fo: 22 }), circle({ d: 9, fill: C.accent })],
			{ p: [x, y], o: on },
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

function dongle(name, { x, y, p, o, s }) {
	return layer(
		name,
		[
			rect({ x: -12, y: 0, w: 18, h: 12, r: 1, fill: '#9a9595' }),
			rect({ x: 16, y: 0, w: 42, h: 18, r: 5, fill: C.body, stroke: C.line, sw: 1.5 }),
		],
		{ p: p ?? [x, y], o, s },
	);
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

const markerPlacement = () => {
	const spots = markerSpots(screenBox);
	const order = [0, 1, 2, 3, 4, 5];
	return {
		name: 'marker-placement',
		caption: "Three markers along the top edge and three along the bottom edge, at one fifth, half and four fifths of the screen's width.",
		alt: 'A TV with three markers along its top edge and three along its bottom edge, at one fifth, half and four fifths of its width.',
		w: W,
		h: H,
		fps: FPS,
		frames: 180,
		poster: 150,
		layers: [
			background(),
			...tv('tv', screenBox),
			...order.flatMap((i) =>
				marker(`marker ${i + 1}`, spots[i], {
					s: popIn(12 + i * 9),
					on: steps([0, 0], [80 + i * 3, 100], [180, 100]),
				}),
			),
			layer('top row', [path({ pts: [[spots[0][0] - 30, spots[0][1]], [spots[2][0] + 30, spots[2][1]]], stroke: C.white, sw: 1.5, dash: [5, 6], so: 70 })], {
				o: kf([110, 0], [122, 100]),
				ip: 110,
			}),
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
		caption: "What the camera sees. Left: six markers, ready to measure. Right: a lamp adds a seventh bright spot, so the measurement can't go on until it is covered.",
		alt: "Two camera views. On the left, the six markers show as six bright dots around the screen. On the right, a lamp adds a seventh bright dot, which the calibration can't tell from a marker.",
		w: W,
		h: H,
		fps: FPS,
		frames: 180,
		poster: 150,
		layers,
	};
};

const pairTracker = () => {
	const lap = { x: 250, y: 160, w: 240, h: 150 };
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
	// Mirrored so it plugs into the left side.
	layers.push(dongle('dongle', { p: kf([0, [port[0] - 12, plugY]], [195, [port[0] - 12, plugY], { ease: 'inOut' }], [207, [port[0] - 42, plugY]], [220, [port[0] - 42, plugY]], [232, [port[0] - 12, plugY]]), s: [-100, 100] }));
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
					p: [port[0] - 30, plugY],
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

const calibrateScreen = () => {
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
		layers.push(...marker(`marker ${i + 1}`, spot, { on: kf([170 + i * 3, 0], [176 + i * 3, 100]) }));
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
		name: 'calibrate-screen',
		caption: 'The camera measures the screen from the dot pattern, then the screen goes dark and the camera finds the six markers.',
		alt: 'A depth camera in front of the TV with the whole screen in view. The TV shows a pattern of white dots, then goes dark while the six markers switch on.',
		w: W,
		h: H,
		fps: FPS,
		frames: 270,
		poster: 120,
		layers,
	};
};

const zeroTracker = () => {
	const box = { x: 320, y: 140, w: 380, h: 214 };
	const center = [box.x, box.y];
	const off = [center[0] + 62, center[1] - 38];
	const key = [320, 318];
	return {
		name: 'zero-tracker',
		caption: 'Aim at the center of the target and press Z. The red crosshair moves to where you aim.',
		alt: 'A target on the screen and a red crosshair off to one side. The Z key is pressed and the crosshair moves onto the center of the target.',
		w: W,
		h: H,
		fps: FPS,
		frames: 210,
		poster: 185,
		layers: [
			background(),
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
						[78, off, { ease: 'inOut' }],
						[100, center],
						[125, [center[0] + 2, center[1] - 2]],
						[150, [center[0] - 2, center[1] + 1]],
						[170, center],
					),
				},
			),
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

/** The marker board's power button cycling Auto, On, Off. */
const markerBoardPower = () => {
	const board = [320, 120];
	const led = [board[0] + 70, board[1]];
	const button = [board[0] + 112, board[1]];
	const pads = [140, 212, 284, 356, 428, 500].map((x) => [x, 285]);
	// Off (yellow) 0-80, press: on (green) 80-180, press: off (yellow) 180-240.
	const ledColor = kf([0, C.yellow, { hold: true }], [80, C.green, { hold: true }], [180, C.yellow, { hold: true }], [240, C.yellow]);
	const markersOn = steps([0, 0], [80, 100], [180, 0], [240, 0]);
	const layers = [background()];
	pads.forEach((pad, i) => layers.push(cable(`cable ${i}`, [board[0] - 100 + i * 40, board[1] + 22], [pad[0], pad[1] - 8], { sag: 20, sw: 3 })));
	layers.push(
		layer('board', [
			rect({ x: board[0], y: board[1], w: 300, h: 56, r: 10, fill: C.black, stroke: C.line, sw: 1.5 }),
			rect({ x: board[0] - 60, y: board[1], w: 110, h: 8, r: 4, fill: '#2a2828' }),
			circle({ x: button[0], y: button[1], d: 24, fill: '#2a2828', stroke: C.muted, sw: 2, dash: [4, 3] }),
			circle({ x: led[0], y: led[1], d: 12, fill: C.off }),
		]),
	);
	layers.push(layer('light', [circle({ d: 34, fill: ledColor, fo: 30 }), circle({ d: 12, fill: ledColor })], { p: led }));
	pads.forEach((pad, i) => layers.push(...marker(`marker ${i + 1}`, pad, { on: markersOn })));
	[80, 180].forEach((t, i) => layers.push(pressRing(`press ${i}`, button, t - 4)));
	return {
		name: 'marker-board-power',
		caption: 'The board starts with the markers off and its light yellow. Press the button to turn the markers on, and the light turns green. Press it again to turn them off. The button and light positions are drawn for illustration.',
		alt: 'A marker board with its markers off and a yellow light. A press of the button turns the markers on and the light green. Another press turns the markers off and the light yellow again.',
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

/** Placeholder: holding a dongle's update button while plugging it in. */
const dongleRecovery = () => {
	const lap = { x: 210, y: 150, w: 240, h: 150 };
	const plugY = lap.y + lap.h / 2 + 16;
	const port = lap.x + 155;
	const dx = 0;
	const travel = kf([20, [port + 110, plugY], { ease: 'inOut' }], [80, [port + 12, plugY]], [180, [port + 12, plugY]]);
	return {
		name: 'dongle-recovery',
		caption: "Placeholder drawing: the dongle's shape and the position of its button are not confirmed. Hold the button while you plug the dongle in, then let go.",
		alt: "Placeholder drawing. A finger holds the dongle's update button while the dongle is plugged into the computer, and lets go once it is in. The dongle's real shape and button position are not shown.",
		w: W,
		h: H,
		fps: FPS,
		frames: 180,
		poster: 70,
		layers: [
			background(),
			...laptop('laptop', lap),
			layer(
				'dongle',
				[
					rect({ x: -12 + dx, y: 0, w: 18, h: 12, r: 1, fill: '#9a9595' }),
					rect({ x: 30, y: 0, w: 70, h: 26, r: 6, fill: C.body, stroke: C.muted, sw: 2, dash: [6, 5] }),
					circle({ x: 40, y: 0, d: 12, fill: '#2a2828', stroke: C.accent, sw: 2, dash: [3, 3] }),
				],
				{ p: travel },
			),
			layer('finger', [ellipse({ x: 0, y: -18, w: 26, h: 40, fill: C.muted })], {
				p: travel,
				a: [-40, 0],
				o: kf([0, 0], [8, 100], [100, 100], [112, 0]),
				s: kf([95, 100], [110, 120]),
				op: 115,
			}),
			checkBadge('in update mode', lap.x, lap.y, 125),
		],
	};
};

export const scenes = [
	markerPlacement(),
	markerView(),
	pairTracker(),
	calibrateScreen(),
	zeroTracker(),
	trackerLight(),
	markerBoardPower(),
	firmwareUpdate(),
	dongleRecovery(),
];
