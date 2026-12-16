// A small scene description that compiles to Lottie JSON and to a still SVG.
//
// Scenes list layers bottom to top, and each layer lists its shapes bottom to
// top, the way SVG paints. Lottie paints the first item on top, so toLottie()
// reverses both lists. Any value can be a constant or kf(...) keyframes.

/** Keyframes: kf([frame, value], [frame, value, { ease: 'out' }], ...). */
export const kf = (...frames) => ({ kf: frames });

const EASES = {
	inOut: { o: [0.42, 0], i: [0.58, 1] },
	out: { o: [0, 0], i: [0.58, 1] },
	in: { o: [0.42, 0], i: [1, 1] },
	linear: { o: [0, 0], i: [1, 1] },
};

export function hex(color) {
	const m = /^#([0-9a-f]{6})$/i.exec(color);
	if (!m) throw new Error(`Not a #rrggbb color: ${color}`);
	const n = parseInt(m[1], 16);
	return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
}

const round = (v) => Math.round(v * 1000) / 1000;
const asArray = (v) => (Array.isArray(v) ? v : [v]);

/** Lottie property. `map` turns a scene value into the array Lottie stores. */
function prop(value, map = asArray, scalar = false) {
	if (value && value.kf) {
		const frames = value.kf;
		return {
			a: 1,
			k: frames.map(([t, v, opts = {}], index) => {
				const key = { t, s: map(v).map(round) };
				if (index === frames.length - 1) return key;
				if (opts.hold) return { ...key, h: 1 };
				const e = EASES[opts.ease ?? 'inOut'];
				return { ...key, o: { x: [e.o[0]], y: [e.o[1]] }, i: { x: [e.i[0]], y: [e.i[1]] } };
			}),
		};
	}
	const k = map(value).map(round);
	return { a: 0, k: scalar ? k[0] : k };
}

// ---------------------------------------------------------------- evaluation

function bezier(x1, y1, x2, y2, u) {
	// Solve x(t) = u for t, then return y(t).
	const at = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
	let lo = 0;
	let hi = 1;
	for (let n = 0; n < 40; n++) {
		const mid = (lo + hi) / 2;
		if (at(x1, x2, mid) < u) lo = mid;
		else hi = mid;
	}
	return at(y1, y2, (lo + hi) / 2);
}

/** The value of a scene value at a frame, as Lottie would show it. */
export function valueAt(value, frame, map = asArray) {
	if (!(value && value.kf)) return map(value);
	const frames = value.kf;
	if (frame <= frames[0][0]) return map(frames[0][1]);
	for (let n = 0; n < frames.length - 1; n++) {
		const [t0, v0, opts = {}] = frames[n];
		const [t1, v1] = frames[n + 1];
		if (frame >= t1) continue;
		const a = map(v0);
		if (opts.hold) return a;
		const b = map(v1);
		const e = EASES[opts.ease ?? 'inOut'];
		const u = bezier(e.o[0], e.o[1], e.i[0], e.i[1], (frame - t0) / (t1 - t0));
		return a.map((x, i) => x + (b[i] - x) * u);
	}
	return map(frames[frames.length - 1][1]);
}

// -------------------------------------------------------------------- shapes

/** Rectangle centered on x, y. */
export const rect = (o) => ({ kind: 'rect', ...o });
/** Ellipse centered on x, y. */
export const ellipse = (o) => ({ kind: 'ellipse', ...o });
export const circle = ({ d, ...o }) => ellipse({ ...o, w: d, h: d });
/** Polyline or polygon through pts. */
export const path = (o) => ({ kind: 'path', ...o });

export const layer = (name, shapes, t = {}) => ({ name, shapes, ...t });

const xy = (v) => asArray(v);
const xy3 = (v) => [...asArray(v), 0];
const pct3 = (v) => (Array.isArray(v) ? [...v, 100] : [v, v, 100]);
const colorMap = (c) => hex(c);

function lottieShape(shape, index) {
	const items = [];
	if (shape.kind === 'rect') {
		items.push({
			ty: 'rc',
			d: 1,
			nm: 'rect',
			s: prop(shape.size ?? [shape.w, shape.h], xy),
			p: prop([shape.x ?? 0, shape.y ?? 0], xy),
			r: prop(shape.r ?? 0, asArray, true),
		});
	} else if (shape.kind === 'ellipse') {
		items.push({
			ty: 'el',
			d: 1,
			nm: 'ellipse',
			s: prop([shape.w, shape.h], xy),
			p: prop([shape.x ?? 0, shape.y ?? 0], xy),
		});
	} else {
		const zero = shape.pts.map(() => [0, 0]);
		items.push({
			ty: 'sh',
			d: 1,
			nm: 'path',
			ks: {
				a: 0,
				k: { i: shape.in ?? zero, o: shape.out ?? zero, v: shape.pts.map((p) => p.map(round)), c: !!shape.closed },
			},
		});
	}
	if (shape.stroke) {
		const stroke = {
			ty: 'st',
			nm: 'stroke',
			c: prop(shape.stroke, colorMap),
			o: prop(shape.so ?? 100, asArray, true),
			w: prop(shape.sw ?? 2, asArray, true),
			lc: 2,
			lj: 2,
			ml: 4,
			bm: 0,
		};
		if (shape.dash) {
			stroke.d = [
				{ n: 'd', nm: 'dash', v: { a: 0, k: shape.dash[0] } },
				{ n: 'g', nm: 'gap', v: { a: 0, k: shape.dash[1] } },
				{ n: 'o', nm: 'offset', v: { a: 0, k: 0 } },
			];
		}
		items.push(stroke);
	}
	if (shape.fill) {
		items.push({
			ty: 'fl',
			nm: 'fill',
			c: prop(shape.fill, colorMap),
			o: prop(shape.fo ?? 100, asArray, true),
			r: 1,
			bm: 0,
		});
	}
	items.push({
		ty: 'tr',
		nm: 'transform',
		p: { a: 0, k: [0, 0] },
		a: { a: 0, k: [0, 0] },
		s: { a: 0, k: [100, 100] },
		r: { a: 0, k: 0 },
		o: { a: 0, k: 100 },
		sk: { a: 0, k: 0 },
		sa: { a: 0, k: 0 },
	});
	return { ty: 'gr', nm: `${shape.kind} ${index}`, np: items.length - 1, bm: 0, it: items };
}

export function toLottie(scene) {
	const { w, h, fps, frames, name } = scene;
	const layers = [...scene.layers].reverse().map((l, index) => ({
		ddd: 0,
		ind: index + 1,
		ty: 4,
		nm: l.name,
		sr: 1,
		ks: {
			o: prop(l.o ?? 100, asArray, true),
			r: prop(l.r ?? 0, asArray, true),
			p: prop(l.p ?? [0, 0], xy3),
			a: prop(l.a ?? [0, 0], xy3),
			s: prop(l.s ?? 100, pct3),
		},
		ao: 0,
		shapes: [...l.shapes].reverse().map(lottieShape),
		ip: l.ip ?? 0,
		op: l.op ?? frames,
		st: 0,
		bm: 0,
	}));
	return { v: '5.12.2', fr: fps, ip: 0, op: frames, w, h, nm: name, ddd: 0, assets: [], layers, markers: [] };
}

// ------------------------------------------------------------------ the still

const n = (v) => String(round(v));
const rgb = (c) => {
	const [r, g, b] = hex(c);
	return `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;
};
const colorAt = (c, frame) => {
	if (!(c && c.kf)) return rgb(c);
	const [r, g, b] = valueAt(c, frame, colorMap);
	return `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;
};

function svgShape(shape, frame) {
	const paint = [];
	if (shape.fill) {
		paint.push(`fill="${colorAt(shape.fill, frame)}"`);
		const fo = valueAt(shape.fo ?? 100, frame)[0];
		if (fo !== 100) paint.push(`fill-opacity="${n(fo / 100)}"`);
	} else {
		paint.push('fill="none"');
	}
	if (shape.stroke) {
		paint.push(`stroke="${colorAt(shape.stroke, frame)}"`);
		paint.push(`stroke-width="${n(valueAt(shape.sw ?? 2, frame)[0])}"`);
		paint.push('stroke-linecap="round" stroke-linejoin="round"');
		const so = valueAt(shape.so ?? 100, frame)[0];
		if (so !== 100) paint.push(`stroke-opacity="${n(so / 100)}"`);
		if (shape.dash) paint.push(`stroke-dasharray="${shape.dash.join(' ')}"`);
	}
	const attrs = paint.join(' ');
	if (shape.kind === 'rect') {
		const [w, hh] = valueAt(shape.size ?? [shape.w, shape.h], frame, xy);
		const [x, y] = valueAt([shape.x ?? 0, shape.y ?? 0], frame, xy);
		const r = Math.min(valueAt(shape.r ?? 0, frame)[0], w / 2, hh / 2);
		return `<rect x="${n(x - w / 2)}" y="${n(y - hh / 2)}" width="${n(w)}" height="${n(hh)}"${r ? ` rx="${n(r)}"` : ''} ${attrs}/>`;
	}
	if (shape.kind === 'ellipse') {
		return `<ellipse cx="${n(shape.x ?? 0)}" cy="${n(shape.y ?? 0)}" rx="${n(shape.w / 2)}" ry="${n(shape.h / 2)}" ${attrs}/>`;
	}
	const pts = shape.pts;
	const ins = shape.in;
	const outs = shape.out;
	let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
	const seg = (a, b) => {
		const c1 = outs ? [pts[a][0] + outs[a][0], pts[a][1] + outs[a][1]] : pts[a];
		const c2 = ins ? [pts[b][0] + ins[b][0], pts[b][1] + ins[b][1]] : pts[b];
		if (!outs && !ins) return `L${n(pts[b][0])} ${n(pts[b][1])}`;
		return `C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(pts[b][0])} ${n(pts[b][1])}`;
	};
	for (let i = 1; i < pts.length; i++) d += seg(i - 1, i);
	if (shape.closed) d += `${seg(pts.length - 1, 0)}Z`;
	return `<path d="${d}" ${attrs}/>`;
}

/** The scene at one frame, as a standalone SVG. */
export function toSvg(scene, frame) {
	const body = scene.layers
		.filter((l) => frame >= (l.ip ?? 0) && frame < (l.op ?? scene.frames))
		.map((l) => {
			const [px, py] = valueAt(l.p ?? [0, 0], frame, xy);
			const [ax, ay] = valueAt(l.a ?? [0, 0], frame, xy);
			const [sx, sy] = valueAt(l.s ?? 100, frame, (v) => (Array.isArray(v) ? v : [v, v]));
			const r = valueAt(l.r ?? 0, frame)[0];
			const o = valueAt(l.o ?? 100, frame)[0];
			if (o <= 0 || sx === 0 || sy === 0) return '';
			const t = [];
			if (px || py) t.push(`translate(${n(px)} ${n(py)})`);
			if (r) t.push(`rotate(${n(r)})`);
			if (sx !== 100 || sy !== 100) t.push(`scale(${n(sx / 100)} ${n(sy / 100)})`);
			if (ax || ay) t.push(`translate(${n(-ax)} ${n(-ay)})`);
			const attrs = [t.length ? `transform="${t.join(' ')}"` : '', o !== 100 ? `opacity="${n(o / 100)}"` : '']
				.filter(Boolean)
				.join(' ');
			return `<g${attrs ? ` ${attrs}` : ''}>${l.shapes.map((s) => svgShape(s, frame)).join('')}</g>`;
		})
		.join('');
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${scene.w} ${scene.h}" width="${scene.w}" height="${scene.h}">${body}</svg>\n`;
}
