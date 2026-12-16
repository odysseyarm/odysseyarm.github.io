// Turns the accuracy blocks in a guide into the accuracy table and calculator.
//
// Keystatic saves each block as a Markdoc tag on a line of its own:
//
//     {% accuracy-calculator /%}
//     {% accuracy-table /%}
//
// The table's figures come from src/data/accuracy.json, which `npm run build-accuracy`
// writes from the same model the calculator runs (tools/accuracy).

import rows from '../data/accuracy.json' with { type: 'json' };

const TAG = /^\{%\s*accuracy-(calculator|table)\s*\/%\}$/;

const escape = (text) =>
	text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const CALCULATOR = [
	'<figure class="oa-figure accuracy-calculator not-content">',
	'<canvas data-row="hdtv-65-15" aria-label="Accuracy calculator: a top view of the room, the simulated errors, and the assumptions behind them"></canvas>',
	'<p class="accuracy-calculator-note" hidden>The calculator didn\u2019t load. The table below comes from the same model.</p>',
	'<figcaption>The shooter walks the arc while the drawing shows what moves the aim and the position. The ripple and the errors are drawn larger than life. Change any assumption to run the model again.</figcaption>',
	'</figure>',
].join('');

function table() {
	const cm = (mm) => (mm / 10).toFixed(1);
	const body = rows
		.map(({ id, screen, distance, summary: s }) =>
			[
				'<tr>',
				`<td>${escape(screen)}</td>`,
				`<td>${escape(distance)}</td>`,
				`<td>${s.aim_moa.mean.toFixed(1)} (${s.aim_mm.mean.toFixed(1)})</td>`,
				`<td>${s.aim_moa.p99.toFixed(1)} (${s.aim_mm.p99.toFixed(1)})</td>`,
				`<td>\u00b1${s.jitter_range_mm.toFixed(1)}</td>`,
				`<td>${cm(s.position_mm.mean)}</td>`,
				`<td>${cm(s.position_mm.p99)}</td>`,
				`<td><button type="button" class="accuracy-show" data-accuracy-row="${escape(id)}" aria-label="Simulate ${escape(screen)} at ${escape(distance)}">Simulate</button></td>`,
				'</tr>',
			].join(''),
		)
		.join('');
	return [
		'<table class="accuracy-table">',
		'<thead>',
		'<tr><th rowspan="2">Screen</th><th rowspan="2">Distance</th><th colspan="2">Aim, MOA (mm on screen)</th><th rowspan="2">Position precision (mm)</th><th colspan="2">3D position accuracy (cm)</th><th rowspan="2"><span class="sr-only">Calculation</span></th></tr>',
		'<tr><th>Average</th><th>Worst</th><th>Average</th><th>Worst</th></tr>',
		'</thead>',
		`<tbody>${body}</tbody>`,
		'</table>',
	].join('');
}

/** Plugin for Astro's Markdown processor, Sätteri (markdown.processor in astro.config.mjs). */
export const accuracyPlugin = {
	name: 'guide-accuracy',
	paragraph(node, ctx) {
		const [only, ...rest] = node.children ?? [];
		if (rest.length || only?.type !== 'text') return;
		const match = TAG.exec(only.value.trim());
		if (match) ctx.replaceNode(node, { type: 'html', value: match[1] === 'calculator' ? CALCULATOR : table() });
	},
};
