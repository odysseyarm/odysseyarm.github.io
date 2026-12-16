//! Odyssey's accuracy model and the calculator on odysseyarm.com/docs/guides/accuracy/.
//!
//! [`model`] runs everywhere. The calculator is an egui app built for `wasm32` only.

pub mod model;

pub mod rows {
    use crate::model::Display;

    /// One row of the accuracy page's table.
    pub struct Row {
        pub id: &'static str,
        pub display: Display,
        pub diagonal_in: f64,
        pub distance_ft: f64,
    }

    const fn row(id: &'static str, display: Display, diagonal_in: f64, distance_ft: f64) -> Row {
        Row {
            id,
            display,
            diagonal_in,
            distance_ft,
        }
    }

    pub const ROWS: [Row; 6] = [
        row("hdtv-65-10", Display::Flat, 65.0, 10.0),
        row("hdtv-65-15", Display::Flat, 65.0, 15.0),
        row("hdtv-65-20", Display::Flat, 65.0, 20.0),
        row("projection-120-10", Display::Projection, 120.0, 10.0),
        row("projection-120-15", Display::Projection, 120.0, 15.0),
        row("projection-120-20", Display::Projection, 120.0, 20.0),
    ];
}

#[cfg(target_arch = "wasm32")]
mod app;
#[cfg(target_arch = "wasm32")]
pub use app::web::{show_row, start};
