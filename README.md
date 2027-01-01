# odysseyarm.com

The Odyssey website: the front page, news, downloads, product guides and the
developer documentation. It is built with [Astro](https://astro.build). The docs
under `/docs` (for people using Odyssey) and `/developers` (for people building on
it) use [Starlight](https://starlight.astro.build). Content is edited in
[Keystatic](https://keystatic.com).

## Editing the site (no code needed)

Go to **https://odysseyarm.com/keystatic** and sign in with Keystatic Cloud.
(Ask a developer to invite you to the `odysseyarm/website` project.)

| To change… | Open |
|---|---|
| The strip across the top of every page | **Announcement banner**. Select *Show the banner* to turn it on. |
| The front page | **Front page**. Sections can be added, removed and dragged into a new order. |
| The text on the downloads page | **Downloads page**. The download buttons themselves update automatically when a new Odyssey Desktop release is published. |
| The menu, contact details, footer | **Site settings** |
| News | **Blog posts**. Select *Draft* to save a post without publishing it. |
| How-to guides for customers | **Product guides**. They appear on the help pages at `/docs`. To add an animation, select **Animation** from the **+** menu and pick one. |

When you select **Save** on the `main` branch, the change goes live in about
two minutes.

To try a change before it goes live, work on a branch:

1. In the branch menu at the top left of Keystatic, create a new branch. Name it
   with lowercase letters, numbers and dashes only, such as `spring-banner`.
2. Make your changes and select **Save**. Saves go to your branch, not the live
   site.
3. About two minutes after saving, select **Preview** (top right of the page you
   are editing) to see the site as saved on your branch. Save again and refresh
   the preview to see further changes.
4. When it looks right, open a pull request from the branch (Keystatic links to
   GitHub for this) and merge it. That publishes the change.

Preview shows what was last *saved*, not unsaved edits.

The developer docs (`/developers`) are not edited here; see below.

## Where things live

| Path | What |
|---|---|
| `keystatic.config.ts` | Every field editors see in Keystatic |
| `src/content/site/*.yaml` | Banner, front page, downloads page and site settings (written by Keystatic) |
| `src/content/blog/` | News posts (written by Keystatic) |
| `src/content/docs/docs/` | Help pages under `/docs`. `guides/` is written by Keystatic; `index.mdx` is the help home |
| `src/content/docs/developers/` | **Generated.** Developer docs, converted from [`odysseyarm/odyssey`](https://github.com/odysseyarm/odyssey/tree/master/docs/sdk) `docs/sdk/` by `scripts/sync-docs.mjs`; edit them there |
| `src/components/starlight/` | Starlight overrides: site menu, banner, and one sidebar per set of docs |
| `src/assets/uploads/`, `src/assets/blog/` | Pictures uploaded in Keystatic |
| `src/pages/` | Front page, news, downloads, and the Keystatic editor page |
| `src/components/home/` | One component per front page section type in Keystatic |
| `src/components/`, `src/layouts/` | Header, footer, banner and page layout |
| `src/styles/tokens.css` | Brand colors, shared with the docs |
| `src/styles/site.css` | Type, buttons, spacing and the scroll reveal animation |
| `src/lib/releases.ts` | Reads the Odyssey Desktop downloads from GitHub releases |
| `src/pages/manufacturing.astro` | `/manufacturing`, for the people who build the hardware. Not in the menu. It makes each unit's HEX file in the browser (`src/lib/unit-file.ts`) from the newest stable release's SWD zip. Add `?version=0.7.6` to use an older stable release, or `?nightly` to test with Nightly firmware |
| `worker/index.ts` | Passes those zips through from GitHub releases, because GitHub doesn't let other sites' pages read them |
| `public/_redirects` | Redirects, including old URLs from the previous site |
| `scripts/animations/` | The guide animations, drawn in code (see below) |
| `public/animations/`, `src/data/animations.json` | **Generated** by `npm run animations`: each animation and its still |
| `tools/accuracy/` | The accuracy model and calculator, in Rust with egui (see below) |
| `tools/calibrate/` | Builds the page that calibrates a screen with a phone (see below) |
| `public/tools/calibrate/` | **Generated** by `npm run build-calibrate`: that page |
| `public/accuracy/`, `src/data/accuracy.json` | **Generated** by `npm run build-accuracy`: the calculator, and the accuracy table's figures |

## Design notes

The look follows the advisors' Gamma mock-up (charcoal and orange, two-tone
headings, the same section order) with a calmer, Apple-like finish: a
translucent sticky header, larger tighter headings, more space between
sections and rounded images. Fonts are Inter, self-hosted.

Anything with a `data-reveal` attribute fades in and rises 20px when it
scrolls into view (1s, `cubic-bezier(0.22, 1, 0.36, 1)`, the mock-up's timing);
blocks that appear together start 90ms apart. The script is at the bottom of
`src/layouts/Base.astro`. Visitors who ask for reduced motion see no animation.

Styling is plain CSS: shared variables in `tokens.css`, everything else scoped
to the component that uses it.

Words follow the writing rules in the odyssey repository's
[`docs/design/writing.md`](https://github.com/odysseyarm/odyssey/blob/master/docs/design/writing.md).
It covers site copy, guides and app text, and links the Nintendo, Apple,
Microsoft and other pages each rule comes from.

### Guide animations

The animations in the product guides are [Lottie](https://airbnb.io/lottie/)
files drawn in code, so they stay small, sharp at any size and easy to change.
`scripts/animations/scenes.mjs` describes each one (shapes, timing and the
text a screen reader reads), and `npm run animations` writes the Lottie JSON,
a still SVG and `src/data/animations.json`. Commit all three after a change.

In a guide, Keystatic saves an animation as `{% animation name="..." /%}` on a
line of its own. `src/lib/markdown-animations.mjs` turns that into a figure
that shows the still, and `src/scripts/guide-animation.ts` plays the animation
over it once it scrolls near the screen. The Lottie player (lottie-web's light
build, about 46 KB compressed) loads only on pages that have an animation.
Visitors who ask for reduced motion, and browsers without JavaScript, see the
still. Every animation has a pause button.

Draw only what the product really looks like and does. Where we don't know
yet, as with the marker board's button, use dashed outlines and say so in
the caption.

### Accuracy calculator

The accuracy guide's table and calculator run one model, in `tools/accuracy/`:
a Monte Carlo simulation of the tracker's pose solve with calibration,
centroid, and screen errors. The calculator is an egui app compiled to
WebAssembly. In a guide, Keystatic saves the blocks as
`{% accuracy-calculator /%}` and `{% accuracy-table /%}`.
`src/lib/markdown-accuracy.mjs` turns them into a canvas and a table, and
`src/scripts/accuracy-calculator.ts` loads the calculator (about 1.8 MB
compressed) only when the canvas scrolls near the screen.

`npm run build-accuracy` builds the calculator into `public/accuracy/` and
writes the table's figures to `src/data/accuracy.json`. Commit the JSON after
a model change. It needs Rust with the `wasm32-unknown-unknown` target and
the `wasm-bindgen` CLI at the version `tools/accuracy/Cargo.toml` pins. CI
builds both and fails when the committed JSON doesn't match the model.

### Phone calibration page

https://odysseyarm.com/tools/calibrate/ is the page that the QR code in Odyssey
Desktop opens on a phone. It takes the photos with the live camera, measures the
screen on the phone, and sends the result to the computer over a direct link.
The page and its code are in the odyssey repository, in
[`crates/odyssey-phone-capture`](https://github.com/odysseyarm/odyssey/tree/master/crates/odyssey-phone-capture).
`tools/calibrate/` only builds them for the browser.

Site builds in GitHub Actions update `odyssey-phone-capture` from Odyssey's
`master` branch before building the page. If the update or build fails, the
workflow posts a warning and rebuilds the page with the committed
`tools/calibrate/Cargo.lock`. The rest of the site can still deploy if that
build succeeds.

The page must match the QR code and message format in `tools/calibrate/src/lib.rs`.
When the matching Odyssey Desktop release is ready, update that version and
commit the lockfile for the compatible page together.

Local builds use `tools/calibrate/Cargo.lock`. To try the latest page, run
`cargo update -p odyssey-phone-capture` in `tools/calibrate/`. From the site
root, run `npm run build-calibrate` to build the page into
`public/tools/calibrate/`. It needs the same tools as the accuracy calculator.

The page saves itself on the phone, and `sw.js` lists the hash of each of its
files. So nothing on the way may change them, such as a Cloudflare setting that
rewrites pages: phones would then keep their old version.

When the phone and the computer can't reach each other, for example on guest
Wi-Fi, the phone leaves the result in the drop box and Desktop picks it up there.
That is a small Worker of its own, `worker/drop-box/`, with no address of its own:
the site's Worker passes `/tools/calibrate/drop/` on to it. Results are encrypted
with a key from the QR code, which the website never gets. Each one is removed
once Desktop has it, or after 10 minutes. A deploy of `main` deploys both Workers.
Previews use the deployed drop box, and have none until the first such deploy.

To try both here, run `npm run build` and then
`npx wrangler dev -c wrangler.jsonc -c worker/drop-box/wrangler.jsonc`.

Don't move the page. Installed versions of Odyssey Desktop have its address
built in, and phones that opened it keep a copy for places without internet.

## Developing

Requires Node 22.23.4 or newer (`.nvmrc`).

```sh
npm install
npm run dev
```

`npm run dev` copies the developer docs in first. It uses `../odyssey/docs` when
the odyssey repository is checked out next to this one, otherwise it clones it;
set `ODYSSEY_DOCS_DIR` to point somewhere else, or `ODYSSEY_REF` to clone a
branch other than `master`. Run `npm run sync-docs` again after editing them.

While `npm run dev` runs, http://127.0.0.1:4321/keystatic edits the files on
disk directly, without signing in.

| Command | |
|---|---|
| `npm run build` | Build the site into `dist/` |
| `npm run check` | Type-check |
| `npm run preview` | Build, then serve `dist/` the way Cloudflare does (redirects included) |

### Rust API docs

The site hosts Rust API docs for the public `odyssey-protocol` and
`odyssey-hub-client` crates only. `npm run sync-api-docs` imports them into
`public/api/` from two kinds of archive:

| Docs | Archive | Contents |
|---|---|---|
| Master | `rustdoc-master.tar.gz`, the one file in the trusted master workflow artifact `rustdoc-master` | Tar members under `api/master/` |
| Stable releases | `rustdoc-X.Y.Z.tar.gz`, an asset of the `odyssey-desktop-vX.Y.Z` release | `api/X.Y.Z/` |

The importer checks the path and type of every archive member. It fails if
the master docs are missing, if an advertised release asset is malformed, or if
the newest stable release has no docs. It skips older releases that have no
archive, because they predate hosted API docs. To bootstrap, add
`rustdoc-X.Y.Z.tar.gz` to the newest stable release before you run the
importer.

| Route | Serves |
|---|---|
| `/api/` | The list of documentation channels |
| `/api/master/` | The current master API |
| `/api/X.Y.Z/` | The API of release X.Y.Z |
| `/api/latest/` | The newest documented stable Desktop release, with links into its numbered crate docs |

`latest` points to the newest stable release. Numbered routes stay fixed
snapshots, and navigation shows the newest snapshot as `latest`. `master` is
unreleased development documentation, not a separate nightly release channel,
so master docs may be ahead of nightly.

Astro renders the overview and version landing pages with the shared website
layout. The importer discards the landing pages in each archive and leaves all
crate pages, source views, scripts and styles unchanged.

Regular local builds don't touch the Rust API docs and don't put placeholder
docs in their place. To publish locally, run `SYNC_API_DOCS=1 npm run sync-api-docs`
before `npm run build`.

Downloading Actions artifacts requires GitHub authentication. For local use,
set `GITHUB_TOKEN` to a token with Actions read access to `odysseyarm/odyssey`.
If the website's built-in token can't access artifacts in the other
repository, set the website's `ODYSSEY_API_DOCS_TOKEN` secret. Production
syncs the API docs automatically; previews don't fetch the archives.

To check archive validation and version selection without network access, run
`node --test scripts/sync-api-docs.test.mjs`.

Merge the Odyssey publishing workflow before you enable the website importer.
Its first push to master creates the master archive, and a weekly build
refreshes it within the 30-day artifact retention period. To bootstrap the
latest stable release, run the Rust API docs workflow with its `version` and
`tag` inputs. This attaches docs to that existing release without rebuilding or
publishing application binaries.

### Deployment

The site is a set of static files served by Cloudflare (`wrangler.jsonc`).
`.github/workflows/site.yml` builds every push and pull request and:

- deploys the default branch to production,
- uploads every other branch pushed here (including Keystatic branches) as a
  preview at its own `workers.dev` URL, shown in the run summary and commented
  on the branch's open pull request,
- rebuilds when `odysseyarm/odyssey` changes its docs or phone calibration page, or publishes a release
  (its `docs-site.yml` workflow sends the event), and once a day as a fallback.

### One-time setup

1. In Cloudflare, create an API token with the *Edit Cloudflare Workers*
   template, then add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as
   secrets on this repository. The first deploy creates the `odysseyarm-site`
   Worker. Then add `odysseyarm.com` to it under *Settings → Domains & Routes*
   and stop serving the site from GitHub Pages.
2. In `odysseyarm/odyssey`, add a `SITE_DISPATCH_TOKEN` secret, a
   fine-grained token with *Contents: read and write* on this repository, so
   changes to the docs or phone calibration page and new releases trigger a rebuild.
3. In Keystatic Cloud (project `odysseyarm/website`), add
   `https://odysseyarm.com` as the primary URL, plus the preview domain
   (`*.workers.dev` URL of the Worker) if editors should use previews.
