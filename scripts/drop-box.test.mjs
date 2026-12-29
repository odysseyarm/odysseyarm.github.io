import assert from 'node:assert/strict';
import { test } from 'node:test';

import { Drop } from '../worker/drop-box/index.ts';

function start() {
	const stored = new Map();
	const storage = {
		get: async (key) => stored.get(key),
		put: async (entries) => {
			for (const [key, value] of Object.entries(entries)) stored.set(key, value);
		},
		delete: async (key) => stored.delete(key),
		deleteAll: async () => stored.clear(),
		setAlarm: async () => {},
	};
	const drop = new Drop({ storage });
	const send = (method, { body, headers } = {}) =>
		drop.fetch(new Request('https://example.com/tools/calibrate/drop/x', { method, body, headers }));
	return { drop, send };
}

test('a result waits until the computer has it', async () => {
	const { drop, send } = start();
	assert.equal((await send('GET')).status, 404);
	assert.equal((await send('PUT', { body: 'first' })).status, 204);
	assert.equal((await send('HEAD')).status, 200);
	const found = await send('GET');
	assert.equal(await found.text(), 'first');
	const headers = { 'If-Match': found.headers.get('ETag') };
	assert.equal((await send('DELETE', { headers })).status, 204);
	assert.equal((await send('GET')).status, 404);
	assert.equal((await send('HEAD')).status, 410);
	await drop.alarm();
	assert.equal((await send('HEAD')).status, 404);
});

test('a newer result stays when the computer clears the one before', async () => {
	const { send } = start();
	await send('PUT', { body: 'first' });
	const headers = { 'If-Match': (await send('GET')).headers.get('ETag') };
	await send('PUT', { body: 'second' });
	assert.equal((await send('DELETE', { headers })).status, 412);
	assert.equal((await send('HEAD')).status, 200);
	const found = await send('GET');
	assert.equal(await found.text(), 'second');
	// A proxy may mark it as weak.
	const weak = { 'If-Match': `W/${found.headers.get('ETag')}` };
	assert.equal((await send('DELETE', { headers: weak })).status, 204);
	assert.equal((await send('HEAD')).status, 410);
});

test('nothing is cleared without saying which result', async () => {
	const { send } = start();
	await send('PUT', { body: 'first' });
	assert.equal((await send('DELETE')).status, 412);
	assert.equal((await send('HEAD')).status, 200);
});
