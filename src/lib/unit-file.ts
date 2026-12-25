// Makes the file that programs one tracker or marker board: a factory image from an Odyssey
// release plus the unit's manufacturing record. Runs in the browser.
//
// The record format and flash addresses come from odysseyarm/odyssey:
// firmware/firmware-image/src/manufacturing.rs, firmware/memory/*.kdl and
// crates/xtask/src/firmware/provision.rs. The tests compare records with that Rust code.
import type { FactoryImages, FactoryReleases } from './releases';

export type ProductId = 'lite1' | 'marker';

interface Product {
	/** Product code in the record. */
	code: number;
	/** Heading of the unit in Odyssey's USB report. */
	reportName: string;
	/** The last startup stage a working unit reports, in the firmware's words. */
	started: string[];
	serial: RegExp;
	serialExample: string;
	/** File inside the release's SWD zip. */
	image: string;
	/** Start of the manufacturing page. */
	record: number;
	/** Flash the image must leave empty: the manufacturing page, and the tracker's settings. */
	reserved: [start: number, end: number][];
	/** Addresses the image must fill, so a partial image is refused. */
	required: number[];
	/** Words written with the image. */
	words: [address: number, value: number][];
}

/** Keeps the nRF5340's debug access open on both cores, as `provision-lite1` does. */
const APPROTECT_DISABLED = 0x50fa50fa;

export const PRODUCTS: Record<ProductId, Product> = {
	lite1: {
		code: 1,
		reportName: 'ATS Lite1',
		started: ['Tracker loop started'],
		serial: /^L1-\d{6}$/,
		serialExample: 'L1-000001',
		image: 'lite1-merged.hex',
		record: 0xfb000,
		reserved: [
			[0xfb000, 0xfc000],
			[0xfe000, 0x100000],
		],
		required: [0, 0x01000000],
		words: [0x00ff8000, 0x00ff801c, 0x01ff8000].map((address) => [address, APPROTECT_DISABLED]),
	},
	marker: {
		code: 2,
		reportName: 'Odyssey Marker Control Board',
		started: ['Starting Bluetooth and output services', 'Manual control (Bluetooth disabled)'],
		serial: /^M-\d{6}$/,
		serialExample: 'M-000001',
		image: 'marker-control-board-merged.hex',
		record: 0xc000,
		reserved: [[0xc000, 0xd000]],
		required: [0, 0x11000],
		words: [],
	},
};

export interface Unit {
	product: ProductId;
	serial: string;
	revision: string;
	batch: string;
	/** YYYY-MM-DD */
	date: string;
}

export type Field = 'serial' | 'revision' | 'batch' | 'date';

function validDate(date: string): boolean {
	const time = Date.parse(`${date}T00:00:00Z`);
	return /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(time) && new Date(time).toISOString().startsWith(date);
}

/** The fields that are empty or in the wrong format. */
export function invalidFields(unit: Unit): Field[] {
	const valid: Record<Field, boolean> = {
		serial: PRODUCTS[unit.product].serial.test(unit.serial),
		revision: /^[A-Za-z0-9._-]{1,8}$/.test(unit.revision),
		batch: /^[A-Za-z0-9._-]{1,16}$/.test(unit.batch),
		date: validDate(unit.date),
	};
	return (Object.keys(valid) as Field[]).filter((field) => !valid[field]);
}

function crc32(bytes: Uint8Array): number {
	let crc = 0xffffffff;
	for (const byte of bytes) {
		crc ^= byte;
		for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
	}
	return ~crc >>> 0;
}

/** The unit's 256-byte manufacturing record. */
export function manufacturingRecord(unit: Unit): Uint8Array {
	const invalid = invalidFields(unit);
	if (invalid.length) throw new Error(`invalid ${invalid.join(', ')}`);
	const ascii = (text: string) => [...text].map((char) => char.charCodeAt(0));
	// A CBOR map of three short text strings: 0 revision, 1 batch, 2 date.
	const metadata = [
		0xa3,
		...[unit.revision, unit.batch, unit.date].flatMap((text, key) => [key, 0x60 | text.length, ...ascii(text)]),
	];
	const record = new Uint8Array(256);
	record.set(ascii(`ODY-SN:${unit.serial}`));
	record.set([PRODUCTS[unit.product].code, 1, 75, metadata.length, ...metadata], 71);
	new DataView(record.buffer).setUint32(252, crc32(record.subarray(0, 252)), true);
	return record;
}

interface Chunk {
	address: number;
	data: Uint8Array;
}

function parseHex(text: string): Chunk[] {
	const chunks: Chunk[] = [];
	let base = 0;
	for (const line of text.split(/\r?\n/)) {
		if (!line.trim()) continue;
		const pairs = /^:((?:[0-9a-f]{2})+)$/i.exec(line.trim())?.[1].match(/../g);
		const raw = Uint8Array.from(pairs ?? [], (pair) => parseInt(pair, 16));
		if (raw.length < 5 || raw.length !== raw[0] + 5 || raw.reduce((sum, byte) => (sum + byte) & 0xff, 0) !== 0) {
			throw new Error('damaged HEX file');
		}
		const data = raw.subarray(4, 4 + raw[0]);
		const type = raw[3];
		if (type === 0) chunks.push({ address: base + raw[1] * 256 + raw[2], data });
		else if (type === 1) return chunks;
		else if (type === 2) base = (data[0] * 256 + data[1]) * 16;
		else if (type === 4) base = (data[0] * 256 + data[1]) * 0x10000;
		else if (type !== 3 && type !== 5) throw new Error('unsupported HEX record');
	}
	throw new Error('HEX file has no end record');
}

function hexLine(address: number, type: number, data: Uint8Array): string {
	const raw = [data.length, (address >> 8) & 0xff, address & 0xff, type, ...data];
	raw.push(-raw.reduce((sum, byte) => sum + byte, 0) & 0xff);
	return `:${raw.map((byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase()}\n`;
}

function writeHex(chunks: Chunk[]): string {
	const lines: string[] = [];
	let upper = -1;
	let end = 0;
	for (const { address, data } of [...chunks].sort((a, b) => a.address - b.address)) {
		if (address < end) throw new Error('HEX file writes an address twice');
		end = address + data.length;
		// Chunks are cut at 64 KiB boundaries, which one data record can't cross.
		for (let offset = 0; offset < data.length; ) {
			const at = address + offset;
			if (at >>> 16 !== upper) {
				upper = at >>> 16;
				lines.push(hexLine(0, 4, Uint8Array.of(upper >> 8, upper & 0xff)));
			}
			const length = Math.min(16, data.length - offset, 0x10000 - (at & 0xffff));
			lines.push(hexLine(at & 0xffff, 0, data.subarray(offset, offset + length)));
			offset += length;
		}
	}
	lines.push(hexLine(0, 1, new Uint8Array()));
	return lines.join('');
}

/** Adds the unit's record to a factory image. Throws if the image isn't one this page can use. */
export function unitFile(unit: Unit, image: string): string {
	const product = PRODUCTS[unit.product];
	const chunks = parseHex(image);
	const covers = (start: number, end: number) =>
		chunks.some(({ address, data }) => address < end && address + data.length > start);
	if (!product.required.every((address) => covers(address, address + 1))) {
		throw new Error('not a full factory image for this product');
	}
	if (product.reserved.some(([start, end]) => covers(start, end))) {
		throw new Error('factory image writes a page kept for the unit');
	}
	for (const [address, value] of product.words) {
		if (covers(address, address + 4)) throw new Error('factory image sets debug access');
		const data = new Uint8Array(4);
		new DataView(data.buffer).setUint32(0, value, true);
		chunks.push({ address, data });
	}
	chunks.push({ address: product.record, data: manufacturingRecord(unit) });
	return writeHex(chunks);
}

/** Devices in the text that Odyssey's "Copy report" button copies. */
function reportDevices(report: string) {
	return report
		.replace(/\r/g, '')
		.split(/\n\s*\n/)
		.flatMap((block) => {
			const lines = block.split('\n').map((line) => line.trim());
			const start = lines.findIndex((line) => / \(USB [0-9a-f]{4}:[0-9a-f]{4}\)$/i.test(line));
			if (start < 0) return [];
			const value = (label: string) =>
				lines.find((line) => line.startsWith(`${label}: `))?.slice(label.length + 2).trim();
			return [
				{
					name: lines[start].replace(/ \(USB .*$/, ''),
					serial: value('Product serial'),
					startup: value('Startup status'),
				},
			];
		});
}

export interface Check {
	status: 'waiting' | 'good' | 'bad';
	text: string;
}

const again = 'then copy a new report.';

export function checkUnit(product: ProductId, serial: string, report: string): Check {
	if (!report.trim()) return { status: 'waiting', text: 'Paste the report to check this unit.' };
	const bad = (text: string): Check => ({ status: 'bad', text });
	if (!PRODUCTS[product].serial.test(serial)) return bad('Enter the serial number in step 1 first.');
	const devices = reportDevices(report);
	if (!devices.length) return bad(`Couldn't find a unit in this text. In Odyssey, select Refresh report, ${again}`);
	const units = devices.filter((device) => device.name === PRODUCTS[product].reportName);
	if (!units.length) return bad('The report is for a different product. Check the product in step 1.');
	if (units.length > 1) return bad(`The report has more than one unit. Unplug the others, ${again}`);
	const found = units[0].serial;
	if (!found) return bad(`The unit has no product serial. Write its file to the board again, ${again}`);
	if (found !== serial) {
		return bad(`The unit reports ${found}, not ${serial}. Write the right file to the board, ${again}`);
	}
	// "<stage>. Previous crash: <stage>. Reset flags: 0x00000000", with the last two optional.
	const [stage, ...details] = (units[0].startup ?? '').split('. ');
	const crash = details.find((detail) => detail.startsWith('Previous crash: '));
	if (crash) {
		return bad(`The unit crashed earlier (${crash.slice('Previous crash: '.length)}). Turn it off and on, ${again} If it crashes again, set it aside.`);
	}
	if (!PRODUCTS[product].started.includes(stage)) {
		return bad(
			`The unit hasn't finished starting (${stage || 'no startup status'}). Wait 10 seconds, ${again} If this stays the same, set it aside.`,
		);
	}
	return { status: 'good', text: `Serial number ${serial} matches and the unit started. It's ready to label.` };
}

/**
 * The firmware to use, from the page's address: the newest stable release, or an older one with
 * `?version=0.7.6`, or the current Nightly with `?nightly`. A version that isn't there gives no
 * release, so the page never uses different firmware than the link asked for.
 */
export function chooseRelease(
	search: string,
	{ stable, nightly }: FactoryReleases,
): { release: FactoryImages | null; notice: string } {
	const params = new URLSearchParams(search);
	const version = params.get('version');
	if (version !== null) {
		const release = stable.find((images) => images.version === version) ?? null;
		if (!release) return { release, notice: `There is no firmware for new units from Odyssey ${version}. Check the link.` };
		return {
			release,
			notice: release === stable[0] ? '' : `This link uses firmware from Odyssey ${version}, not the newest release.`,
		};
	}
	const testing = params.has('nightly');
	const release = (testing ? nightly : stable[0]) ?? null;
	if (!release) return { release, notice: 'No Odyssey release has firmware for new units yet.' };
	return { release, notice: testing ? "Test firmware. Don't use it for units that will be sold." : '' };
}
