// Passes factory images through from GitHub. GitHub's release downloads don't allow other sites'
// pages to read them (no CORS header), so the manufacturing page asks for
// /firmware/<release tag>/<zip name> here and this streams the file from the release. Nothing is
// stored with the site.
//
// Also passes requests for the phone calibration page's drop box on to the Worker in drop-box/.
//
// wrangler.jsonc sends only these two here; everything else is static.
const PATH =
	/^\/firmware\/(odyssey-desktop-nightly|odyssey-desktop-v\d+\.\d+\.\d+)\/(Odyssey-[0-9A-Za-z.-]+-swd\.zip)$/;

interface Env {
	ASSETS: { fetch(request: Request): Promise<Response> };
	/** Missing in a preview from before the drop box was first deployed. */
	DROP_BOX?: { fetch(request: Request): Promise<Response> };
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);
		if (url.pathname.startsWith('/tools/calibrate/drop/') && env.DROP_BOX) {
			return env.DROP_BOX.fetch(request);
		}
		if (!url.pathname.startsWith('/firmware/')) return env.ASSETS.fetch(request);
		const match = PATH.exec(url.pathname);
		if (!match) return new Response('Not found', { status: 404 });
		if (request.method !== 'GET') {
			return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET' } });
		}
		const [, tag, file] = match;
		const upstream = await fetch(`https://github.com/odysseyarm/odyssey/releases/download/${tag}/${file}`);
		if (!upstream.ok) {
			return new Response('GitHub release file not available', { status: upstream.status === 404 ? 404 : 502 });
		}
		return new Response(upstream.body, {
			headers: {
				'Content-Type': 'application/zip',
				// The name carries the version, so a file never changes.
				'Cache-Control': 'public, max-age=86400',
				'X-Content-Type-Options': 'nosniff',
			},
		});
	},
};
