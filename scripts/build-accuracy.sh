#!/usr/bin/env bash
# Builds the accuracy calculator into public/accuracy/ and rewrites the accuracy page's
# table data, src/data/accuracy.json. Needs Rust with the wasm32-unknown-unknown target and
# the wasm-bindgen CLI at the version pinned in tools/accuracy/Cargo.toml.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root/tools/accuracy"

cargo build --release --locked --lib --target wasm32-unknown-unknown
wasm-bindgen --target web --no-typescript --out-dir "$root/public/accuracy" \
	target/wasm32-unknown-unknown/release/odyssey_accuracy.wasm
cargo run --release --locked --quiet --bin accuracy-table > "$root/src/data/accuracy.json"
