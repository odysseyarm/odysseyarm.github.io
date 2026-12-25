//! Writes the page's files to the directory given as the argument.

use std::error::Error;
use std::path::PathBuf;

fn main() -> Result<(), Box<dyn Error>> {
    let directory: PathBuf = std::env::args_os()
        .nth(1)
        .ok_or("give the directory to write to")?
        .into();
    std::fs::create_dir_all(&directory)?;
    for (name, content) in odyssey_phone_capture::WEB_FILES {
        std::fs::write(directory.join(name), content)?;
    }
    Ok(())
}
