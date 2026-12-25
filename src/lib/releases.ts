// Download links come from GitHub releases on odysseyarm/odyssey, so a new
// release shows up on the site at the next build without anyone editing it.
const REPO = 'odysseyarm/odyssey';

export interface Download {
	label: string;
	platform: 'Windows' | 'Linux';
	file: string;
	url: string;
	size: number;
}

export interface Release {
	version: string;
	date: Date;
	url: string;
	downloads: Download[];
}

interface GitHubRelease {
	tag_name: string;
	html_url: string;
	published_at: string;
	draft: boolean;
	prerelease: boolean;
	assets: { name: string; browser_download_url: string; size: number; digest?: string | null }[];
}

const DESKTOP_ASSETS: { match: RegExp; label: string; platform: Download['platform'] }[] = [
	{ match: /-win-x64\.msi$/, label: 'Windows installer', platform: 'Windows' },
	{ match: /-win-x64-full\.msi$/, label: 'Windows full installer', platform: 'Windows' },
	{ match: /\.AppImage$/, label: 'Linux AppImage', platform: 'Linux' },
	// 0.5.x shipped Velopack packages instead of an MSI.
	{ match: /-win-x64-stable-Setup\.exe$/, label: 'Windows installer', platform: 'Windows' },
	{ match: /-win-x64-stable-Portable\.zip$/, label: 'Windows portable', platform: 'Windows' },
];

async function fetchReleases(): Promise<GitHubRelease[]> {
	const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
	// CI passes a token so builds are not rate-limited; local builds work without one.
	const token = process.env.GITHUB_TOKEN;
	if (token) headers.Authorization = `Bearer ${token}`;
	// Firmware and SDK releases share the repo, so older Desktop releases sit past the first page.
	const releases: GitHubRelease[] = [];
	for (let page = 1; ; page++) {
		const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100&page=${page}`, { headers });
		if (!res.ok) throw new Error(`GitHub releases request failed: ${res.status} ${res.statusText}`);
		const batch: GitHubRelease[] = await res.json();
		releases.push(...batch);
		if (batch.length < 100) return releases;
	}
}

let cache: Promise<GitHubRelease[]> | undefined;

/** Published Odyssey Desktop releases (tags `odyssey-desktop-v*`), newest first. */
export async function desktopReleases(): Promise<Release[]> {
	cache ??= fetchReleases();
	return (await cache)
		.filter((r) => !r.draft && !r.prerelease && r.tag_name.startsWith('odyssey-desktop-v'))
		.sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
		.map((release) => ({
			version: release.tag_name.replace('odyssey-desktop-v', ''),
			date: new Date(release.published_at),
			url: release.html_url,
			downloads: DESKTOP_ASSETS.flatMap(({ match, label, platform }) => {
				const asset = release.assets.find((a) => match.test(a.name));
				return asset
					? [{ label, platform, file: asset.name, url: asset.browser_download_url, size: asset.size }]
					: [];
			}),
		}));
}
/** Current published rolling nightly release; absent until first nightly is published. */
export async function desktopNightly(): Promise<{ url: string } | undefined> {
	cache ??= fetchReleases();
	const release = (await cache).find(
		(r) => r.tag_name === 'odyssey-desktop-nightly' && !r.draft && r.prerelease,
	);
	return release ? { url: release.html_url } : undefined;
}

/** Full firmware images for new units: the SWD zip of an Odyssey Desktop release. */
export interface FactoryImages {
	version: string;
	/** Where worker/index.ts serves the zip from. */
	path: string;
	sha256: string;
}

function swdZip(release: GitHubRelease | undefined): FactoryImages | null {
	for (const { name, digest } of release?.assets ?? []) {
		const version = /^Odyssey-(.+)-swd\.zip$/.exec(name)?.[1];
		const sha256 = /^sha256:([0-9a-f]{64})$/.exec(digest ?? '')?.[1];
		if (release && version && sha256) return { version, path: `/firmware/${release.tag_name}/${name}`, sha256 };
	}
	return null;
}

export interface FactoryReleases {
	/** Every stable release that has images, newest first. */
	stable: FactoryImages[];
	nightly: FactoryImages | null;
}

/** Names and checksums only: the images themselves are downloaded when a file is made. */
export async function factoryImages(): Promise<FactoryReleases> {
	cache ??= fetchReleases();
	const published = (await cache).filter((r) => !r.draft);
	return {
		stable: published
			.filter((r) => !r.prerelease && r.tag_name.startsWith('odyssey-desktop-v'))
			.sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
			.flatMap((r) => swdZip(r) ?? []),
		nightly: swdZip(published.find((r) => r.tag_name === 'odyssey-desktop-nightly')),
	};
}

export const formatSize = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(0)} MB`;
