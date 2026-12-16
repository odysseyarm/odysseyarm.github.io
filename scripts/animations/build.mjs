// Builds the guide animations: `npm run animations`.
//
// For each scene in scenes.mjs this writes public/animations/<name>.json (the
// Lottie animation) and public/animations/<name>.svg (the still shown before
// the animation loads, without JavaScript, and to readers who prefer reduced
// motion), plus src/data/animations.json, the list the site and Keystatic use.

import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { toLottie, toSvg } from './lib.mjs';
import { scenes } from './scenes.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const out = join(root, 'public', 'animations');
await mkdir(out, { recursive: true });
await mkdir(join(root, 'src', 'data'), { recursive: true });

const names = new Set();
for (const scene of scenes) {
	if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(scene.name)) throw new Error(`Use kebab-case names: ${scene.name}`);
	if (names.has(scene.name)) throw new Error(`Two scenes are named ${scene.name}`);
	names.add(scene.name);
	await writeFile(join(out, `${scene.name}.json`), `${JSON.stringify(toLottie(scene))}\n`);
	await writeFile(join(out, `${scene.name}.svg`), toSvg(scene, scene.poster));
}

// Remove files of scenes that no longer exist.
for (const file of await readdir(out)) {
	if (!names.has(file.replace(/\.(json|svg)$/, ''))) await rm(join(out, file));
}

const manifest = scenes.map(({ name, alt, caption, w, h }) => ({ name, alt, caption, width: w, height: h }));
await writeFile(join(root, 'src', 'data', 'animations.json'), `${JSON.stringify(manifest, null, '\t')}\n`);
console.log(`Built ${scenes.length} animations in public/animations`);
