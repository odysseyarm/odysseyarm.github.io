#!/usr/bin/env bash
# Builds the phone calibration page into public/tools/calibrate/. Needs Rust with the
# wasm32-unknown-unknown target and the wasm-bindgen CLI at the version pinned in
# tools/calibrate/Cargo.toml.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
out="$root/public/tools/calibrate"
cd "$root/tools/calibrate"

cargo run --release --locked --quiet --bin calibrate-files "$out"
cargo build --release --locked --lib --target wasm32-unknown-unknown
wasm-bindgen --target web --no-typescript --out-dir "$out" \
	target/wasm32-unknown-unknown/release/calibrate.wasm
