// Turns an animation block in a guide into a figure that plays it.
//
// Keystatic saves the block as a Markdoc tag on a line of its own:
//
//     {% animation name="pair-tracker" /%}
//
// The names, alt text and captions come from src/data/animations.json, which
// `npm run animations` writes (scripts/animations). An unknown name fails the
// build, so a typo can't publish a blank figure.

import animations from '../data/animations.json' with { type: 'json' };

// Smart punctuation may have curled the quotes by the time a plugin sees them.
const TAG = /^\{%\s*animation\s+name=["\u201c\u201d]([a-z0-9-]+)["\u201c\u201d]\s*\/%\}$/;
const byName = new Map(animations.map((a) => [a.name, a]));

const escape = (text) =>
	text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function animationFigure(name) {
	const a = byName.get(name);
	if (!a) throw new Error(`Unknown animation "${name}". Known: ${[...byName.keys()].join(', ')}`);
	return [
		'<figure class="oa-figure guide-animation not-content">',
		`<guide-animation data-src="/animations/${a.name}.json" style="aspect-ratio: ${a.width} / ${a.height}">`,
		`<img src="/animations/${a.name}.svg" alt="${escape(a.alt)}" width="${a.width}" height="${a.height}" loading="lazy" decoding="async">`,
		'</guide-animation>',
		`<figcaption>${escape(a.caption)}</figcaption>`,
		'</figure>',
	].join('');
}

/** Plugin for Astro's Markdown processor, Sätteri (markdown.processor in astro.config.mjs). */
export const animationsPlugin = {
	name: 'guide-animations',
	paragraph(node, ctx) {
		const [only, ...rest] = node.children ?? [];
		if (rest.length || only?.type !== 'text') return;
		const match = TAG.exec(only.value.trim());
		if (match) ctx.replaceNode(node, { type: 'html', value: animationFigure(match[1]) });
	},
};
