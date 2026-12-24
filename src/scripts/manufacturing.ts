// The manufacturing page (src/pages/manufacturing.astro): checks the unit's details, makes its
// file from the release's factory image, and checks the USB report pasted from Odyssey.
import { unzipSync } from 'fflate';
import type { FactoryImages } from '../lib/releases';
import {
	checkDongle,
	checkUnit,
	invalidFields,
	PRODUCTS,
	unitFile,
	type Check,
	type Field,
	type ProductId,
	type Unit,
} from '../lib/unit-file';

const get = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const form = get<HTMLFormElement>('unit-form');
const download = get<HTMLButtonElement>('download');
const fileStatus = get('file-status');
const report = get<HTMLTextAreaElement>('unit-report');
const dongleReport = get<HTMLTextAreaElement>('dongle-report');
const inputs = Object.fromEntries(
	(['serial', 'revision', 'batch', 'date'] as const).map((field) => [field, get<HTMLInputElement>(field)]),
) as Record<Field, HTMLInputElement>;
const product = get<HTMLSelectElement>('product');

const images: { stable: FactoryImages | null; nightly: FactoryImages | null } = JSON.parse(
	get('manufacturing').dataset.images!,
);
const testing = new URLSearchParams(location.search).has('nightly');
const release = testing ? images.nightly : images.stable;
let busy = false;

const unit = (): Unit => ({
	product: product.value as ProductId,
	serial: inputs.serial.value,
	revision: inputs.revision.value,
	batch: inputs.batch.value,
	date: inputs.date.value,
});

function show(element: HTMLElement, { status, text }: Check) {
	element.dataset.status = status;
	element.textContent = text;
}

function update() {
	const current = unit();
	const invalid = invalidFields(current);
	for (const [field, input] of Object.entries(inputs)) {
		// An empty field isn't marked wrong, but the button stays off until it's filled in.
		input.setAttribute('aria-invalid', String(input.value !== '' && invalid.includes(field as Field)));
	}
	const { serialExample } = PRODUCTS[current.product];
	get('serial-hint').textContent = `${serialExample.split('-')[0]}- and six digits, such as ${serialExample}`;
	const ready = !invalid.length && !!release;
	download.disabled = !ready || busy;
	get('file-name').textContent = invalid.includes('serial') ? "this unit's file" : `${current.serial}.hex`;
	if (!busy) {
		show(fileStatus, {
			status: 'waiting',
			text: !release ? '' : ready ? `Firmware from Odyssey ${release.version}` : 'Fill in every field in the format shown.',
		});
	}
	show(get('unit-check'), checkUnit(current.product, current.serial, report.value));
}

let zip: Promise<Uint8Array> | undefined;

/** The release's SWD zip, checked against the SHA-256 GitHub lists for it. */
function factoryZip({ path, sha256 }: FactoryImages): Promise<Uint8Array> {
	zip ??= (async () => {
		const response = await fetch(path);
		if (!response.ok) throw new Error(`firmware download: ${response.status}`);
		const bytes = new Uint8Array(await response.arrayBuffer());
		const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
		const hex = Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
		if (hex !== sha256) throw new Error('firmware download: wrong checksum');
		return bytes;
	})();
	// A failed download is tried again the next time.
	zip.catch(() => (zip = undefined));
	return zip;
}

function save(name: string, text: string) {
	const link = document.createElement('a');
	link.href = URL.createObjectURL(new Blob([text], { type: 'application/octet-stream' }));
	link.download = name;
	link.click();
	setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

form.addEventListener('submit', async (event) => {
	event.preventDefault();
	const current = unit();
	if (busy || !release || invalidFields(current).length) return;
	busy = true;
	// The file must match what the form shows, so the details can't change while it's made.
	const controls = [product, ...Object.values(inputs)];
	for (const control of controls) control.disabled = true;
	download.disabled = true;
	show(fileStatus, { status: 'waiting', text: 'Making file…' });
	let result: Check;
	try {
		const bytes = await factoryZip(release);
		const { image } = PRODUCTS[current.product];
		const entry = unzipSync(bytes, { filter: (file) => file.name === image })[image];
		if (!entry) throw new Error(`${image} is not in the release`);
		save(`${current.serial}.hex`, unitFile(current, new TextDecoder().decode(entry)));
		result = { status: 'good', text: `${current.serial}.hex downloaded` };
	} catch (error) {
		console.error(error);
		result = { status: 'bad', text: "Couldn't make the file. Reload this page, then try again." };
	}
	busy = false;
	for (const control of controls) control.disabled = false;
	update();
	show(fileStatus, result);
});

form.addEventListener('input', update);
report.addEventListener('input', update);
get('next-unit').addEventListener('click', () => {
	inputs.serial.value = '';
	report.value = '';
	update();
	inputs.serial.focus();
});

const updateDongle = () => show(get('dongle-check'), checkDongle(dongleReport.value));
dongleReport.addEventListener('input', updateDongle);
get('next-dongle').addEventListener('click', () => {
	dongleReport.value = '';
	updateDongle();
	dongleReport.focus();
});

const tabs = document.querySelectorAll<HTMLButtonElement>('[data-tab]');
for (const tab of tabs) {
	tab.addEventListener('click', () => {
		for (const other of tabs) other.setAttribute('aria-pressed', String(other === tab));
		for (const panel of document.querySelectorAll<HTMLElement>('[data-panel]')) {
			panel.hidden = panel.dataset.panel !== tab.dataset.tab;
		}
	});
}

const notice = get('notice');
if (!release) {
	notice.textContent = 'No Odyssey release has firmware for new units yet.';
	notice.hidden = false;
} else if (testing) {
	notice.textContent = "Test firmware. Don't use it for units that will be sold.";
	notice.hidden = false;
}
if (!inputs.date.value) {
	const now = new Date();
	inputs.date.value = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
		.map((part) => String(part).padStart(2, '0'))
		.join('-');
}
update();
updateDongle();
