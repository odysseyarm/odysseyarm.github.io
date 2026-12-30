#!/usr/bin/env bash
# Prints which config to deploy the site with. Cloudflare refuses a site that passes requests to a
# Worker that doesn't exist. That is so for previews until the drop box (worker/drop-box/) is
# deployed for the first time, and if its deploy ever fails. The site then goes out without it, and
# only the phone calibration page's fallback for guest Wi-Fi is missing.
set -euo pipefail

cd "$(dirname "$0")/.."
if npx wrangler deployments list --name odyssey-drop-box > /dev/null 2>&1; then
	echo wrangler.jsonc
else
	echo '::notice::Without the drop box for the phone calibration page.' >&2
	grep -v '"services":' wrangler.jsonc > wrangler.no-drop-box.jsonc
	echo wrangler.no-drop-box.jsonc
fi
