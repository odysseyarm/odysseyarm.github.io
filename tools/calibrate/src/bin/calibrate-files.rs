//! Writes the page's files to the directory given as the argument, next to what `wasm-bindgen`
//! made. The script that saves the page on the phone needs all of them.

use std::error::Error;
use std::fs;
use std::path::PathBuf;

/// What `wasm-bindgen` makes.
const MEASURING: [&str; 2] = ["calibrate.js", "calibrate_bg.wasm"];

fn main() -> Result<(), Box<dyn Error>> {
    let directory: PathBuf = std::env::args_os()
        .nth(1)
        .ok_or("give the directory to write to")?
        .into();
    let mut files: Vec<(&str, Vec<u8>)> = Vec::new();
    for (name, content) in odyssey_phone_capture::web_files() {
        fs::write(directory.join(name), content)?;
        files.push((name, content.into()));
    }
    for name in MEASURING {
        files.push((name, fs::read(directory.join(name))?));
    }
    let files = files.iter().map(|(name, content)| (*name, content.as_slice()));
    let script = odyssey_phone_capture::service_worker(files);
    fs::write(directory.join("sw.js"), script)?;
    Ok(())
}
