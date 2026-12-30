import assert from 'node:assert/strict';
import test from 'node:test';
import { checkUnit, chooseRelease, invalidFields, manufacturingRecord, unitFile } from '../src/lib/unit-file.ts';

const lite1 = { product: 'lite1', serial: 'L1-000014', revision: 'A.1', batch: 'B01', date: '2026-12-24' };
const marker = {
	product: 'marker',
	serial: 'M-000001',
	revision: 'rev_2.10',
	batch: 'lot-2026.12_A-xx',
	date: '2028-02-29',
};

// Written by Record::new in odysseyarm/odyssey, firmware/firmware-image/src/manufacturing.rs.
const record = (label, body, crc) => label.padEnd(142, '0') + body.padEnd(362, '0') + crc;
const RUST_LITE1 = record(
	'4f44592d534e3a4c312d303030303134',
	'01014b17a30063412e310163423031026a323032362d31322d3234',
	'bf36eadc',
);
const RUST_MARKER = record(
	'4f44592d534e3a4d2d303030303031',
	'02014b29a300687265765f322e313001706c6f742d323032362e31325f412d7878026a323032382d30322d3239',
	'7504e3fb',
);

const line = (address, type, data) => {
	const raw = [data.length, address >> 8, address & 255, type, ...data];
	raw.push(-raw.reduce((a, b) => a + b, 0) & 255);
	return `:${Buffer.from(raw).toString('hex')}\n`;
};
const upper = (value) => line(0, 4, [value >> 8, value & 255]);
const END = ':00000001FF\n';
const LITE1_IMAGE = line(0, 0, [1, 2, 3, 4]) + upper(0x100) + line(0, 0, [5, 6]) + END;
const MARKER_IMAGE = line(0, 0, [1]) + upper(1) + line(0x1000, 0, [2]) + END;

const read = (hex) => {
	const bytes = new Map();
	let base = 0;
	for (const text of hex.trim().split('\n')) {
		const raw = Buffer.from(text.slice(1), 'hex');
		assert.equal(raw.reduce((a, b) => a + b, 0) & 255, 0);
		const data = raw.subarray(4, -1);
		if (raw[3] === 4) base = data.readUInt16BE() * 65536;
		if (raw[3] === 0) data.forEach((byte, i) => bytes.set(base + raw.readUInt16BE(1) + i, byte));
	}
	return (start, length) => Buffer.from(Array.from({ length }, (_, i) => bytes.get(start + i))).toString('hex');
};

test('records match the Rust provisioning code', () => {
	assert.equal(Buffer.from(manufacturingRecord(lite1)).toString('hex'), RUST_LITE1);
	assert.equal(Buffer.from(manufacturingRecord(marker)).toString('hex'), RUST_MARKER);
});

test('adds the record without changing the image', () => {
	const tracker = read(unitFile(lite1, LITE1_IMAGE));
	assert.equal(tracker(0, 4), '01020304');
	assert.equal(tracker(0x01000000, 2), '0506');
	assert.equal(tracker(0xfb000, 256), RUST_LITE1);
	for (const address of [0xff8000, 0xff801c, 0x1ff8000]) assert.equal(tracker(address, 4), 'fa50fa50');
	assert.equal(read(unitFile(marker, MARKER_IMAGE))(0xc000, 256), RUST_MARKER);
});

test('refuses images it should not use', () => {
	assert.throws(() => unitFile(marker, LITE1_IMAGE), /not a full factory image/);
	assert.throws(() => unitFile(lite1, LITE1_IMAGE.replace(':', ':ff')), /damaged/);
	assert.throws(() => unitFile(lite1, LITE1_IMAGE.replace(END, '')), /no end record/);
	const used = LITE1_IMAGE.replace(END, upper(0xf) + line(0xb000, 0, [0]) + END);
	assert.throws(() => unitFile(lite1, used), /kept for the unit/);
});

test('checks every field', () => {
	assert.deepEqual(invalidFields(lite1), []);
	assert.deepEqual(invalidFields({ ...lite1, product: 'marker' }), ['serial']);
	for (const serial of ['', 'l1-000014', 'L1-14', 'L1-0000014', 'L1-000014 ']) {
		assert.deepEqual(invalidFields({ ...lite1, serial }), ['serial']);
	}
	const bad = { ...lite1, revision: 'too-long-1', batch: 'B 01', date: '2026-02-30' };
	assert.deepEqual(invalidFields(bad), ['revision', 'batch', 'date']);
});

const report = (serial, startup = 'Tracker loop started [ready]. Reset flags: 0x00000001') =>
	`ATS Lite1 (USB 1915:5211)\n${serial ? `Product serial: ${serial}\n` : ''}USB serial number: 0123456789AB\nFirmware version: 0.1.24\nStartup status: ${startup}`;

test('reads the USB report', () => {
	const status = (text) => checkUnit('lite1', 'L1-000014', text).status;
	assert.equal(status(''), 'waiting');
	assert.equal(status(report('L1-000014')), 'good');
	assert.equal(status(report('L1-000014').replaceAll('\n', '\r\n')), 'good');
	assert.equal(status(report('L1-000013')), 'bad');
	assert.equal(status(report()), 'bad');
	assert.equal(status(`${report('L1-000014')}\n\n${report('L1-000014')}`), 'bad');
	assert.equal(status('No Odyssey USB devices found.'), 'bad');
	assert.equal(checkUnit('marker', 'M-000001', report('L1-000014')).status, 'bad');
	const dongle = 'Odyssey Dongle (USB 1915:5212)\nUSB serial number: 0123456789ABCDEF\nFirmware version: 0.1.15\nStartup status: ready';
	assert.equal(status(`${dongle}\n\n${report('L1-000014')}`), 'good');
});

test('a unit passes only when it finished starting', () => {
	const text = (startup) => checkUnit('lite1', 'L1-000014', report('L1-000014', startup)).text;
	assert.match(text(), /ready to label/);
	// A tracker whose motion sensor failed stays at "Starting services".
	for (const startup of ['Starting services. Reset flags: 0x00000001', 'Tracker loop started', 'ready', '']) {
		assert.match(text(startup), /hasn't finished starting/);
	}
	assert.match(text('Tracker loop started [ready]. Previous crash: Loading settings. Reset flags: 0x00000004'), /crashed/);
	const marker = (startup) =>
		checkUnit(
			'marker',
			'M-000001',
			`Odyssey Marker Control Board (USB 1915:5213)\nProduct serial: M-000001\nStartup status: ${startup}`,
		).status;
	assert.equal(marker('Bluetooth and output services started [ready]'), 'good');
	assert.equal(marker('Manual control (Bluetooth disabled) [ready]'), 'good');
	assert.equal(marker('Starting manual control'), 'bad');
	assert.equal(marker('Marker output initialization failed'), 'bad');
});

test('the address chooses the firmware, and never falls back to another version', () => {
	const images = (version) => ({ version, path: `/firmware/${version}`, sha256: '' });
	const releases = { stable: [images('0.7.7'), images('0.7.6')], nightly: images('0.7.8-nightly') };
	const chosen = (search, from = releases) => chooseRelease(search, from).release?.version;
	assert.equal(chosen(''), '0.7.7');
	assert.equal(chooseRelease('', releases).notice, '');
	assert.equal(chosen('?version=0.7.6'), '0.7.6');
	assert.match(chooseRelease('?version=0.7.6', releases).notice, /not the newest/);
	assert.equal(chooseRelease('?version=0.7.7', releases).notice, '');
	assert.equal(chosen('?nightly'), '0.7.8-nightly');
	for (const search of ['?version=0.7.5', '?version=', '?version=0.7.5&nightly']) {
		assert.equal(chosen(search), undefined);
		assert.match(chooseRelease(search, releases).notice, /Check the link/);
	}
	assert.equal(chosen('', { stable: [], nightly: null }), undefined);
});
