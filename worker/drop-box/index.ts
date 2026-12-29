// Hands a phone's calibration result to Odyssey Desktop when the two can't reach each other
// directly. The phone leaves it under an address that only the QR code on the computer's screen
// gives away, and Desktop looks there while that code shows. The result is encrypted with a key
// from the same code, so nothing here can read it. It is gone once Desktop has it, or after ten
// minutes. The other two sides are in the odyssey repository, in
// crates/odyssey-phone-capture/src/drop_box.rs and src/web/index.html.
//
//   PUT     leaves a result, in place of an earlier one
//   GET     returns it, with an ETag that is new for each result
//   DELETE  Desktop has the one whose ETag is in If-Match
//   HEAD    200 while it waits, 410 once Desktop has it, 404 otherwise
const PATH = /^\/tools\/calibrate\/drop\/[\w-]{22}$/;
// A result with its photo is about 300 KB.
const MAX_BYTES = 1024 * 1024;
const KEEP_MS = 10 * 60 * 1000;

interface RateLimit {
	limit(options: { key: string }): Promise<{ success: boolean }>;
}

interface Env {
	DROPS: { getByName(name: string): { fetch(request: Request): Promise<Response> } };
	LEAVING: RateLimit;
	LOOKING: RateLimit;
}

/** The part of a Durable Object's storage that is used here. */
interface Storage {
	get<T>(key: string): Promise<T | undefined>;
	put(entries: Record<string, unknown>): Promise<void>;
	delete(key: string): Promise<boolean>;
	deleteAll(): Promise<void>;
	setAlarm(time: number): Promise<void>;
}

/** What is at one address: nothing, or a result that waits or was taken. `tag` is its ETag. */
export class Drop {
	private readonly storage: Storage;

	constructor(state: { storage: Storage }) {
		this.storage = state.storage;
	}

	async fetch(request: Request): Promise<Response> {
		switch (request.method) {
			case 'PUT': {
				const result = await request.arrayBuffer();
				if (result.byteLength === 0) return answer(400);
				if (result.byteLength > MAX_BYTES) return answer(413);
				await this.storage.put({ result, state: 'waiting', tag: `"${crypto.randomUUID()}"` });
				await this.storage.setAlarm(Date.now() + KEEP_MS);
				return answer(204);
			}
			case 'GET': {
				const result = await this.storage.get<ArrayBuffer>('result');
				const tag = await this.storage.get<string>('tag');
				return result ? answer(200, result, tag) : answer(404);
			}
			case 'HEAD': {
				const state = await this.storage.get<'waiting' | 'taken'>('state');
				return answer(state === 'waiting' ? 200 : state === 'taken' ? 410 : 404);
			}
			case 'DELETE': {
				// The phone may have left a newer result since Desktop read this one. A proxy may have
				// marked the ETag as weak.
				const read = request.headers.get('If-Match')?.replace(/^W\//, '');
				if (!read || read !== (await this.storage.get<string>('tag'))) return answer(412);
				if (await this.storage.delete('result')) await this.storage.put({ state: 'taken' });
				return answer(204);
			}
			default:
				return answer(405);
		}
	}

	async alarm(): Promise<void> {
		await this.storage.deleteAll();
	}
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const { pathname } = new URL(request.url);
		if (!PATH.test(pathname)) return answer(404);
		const visitor = request.headers.get('CF-Connecting-IP') ?? '';
		const limit = request.method === 'PUT' ? env.LEAVING : env.LOOKING;
		if (!(await limit.limit({ key: visitor })).success) return answer(429);
		if (Number(request.headers.get('Content-Length')) > MAX_BYTES) return answer(413);
		return env.DROPS.getByName(pathname).fetch(request);
	},
};

function answer(status: number, body: ArrayBuffer | null = null, tag?: string): Response {
	return new Response(body, {
		status,
		headers: {
			...(tag && { ETag: tag }),
			'Cache-Control': 'no-store',
			'Content-Type': 'application/octet-stream',
			'X-Content-Type-Options': 'nosniff',
			// Tells an answer from here from the site's page for a wrong address.
			'X-Drop-Box': '1',
		},
	});
}
