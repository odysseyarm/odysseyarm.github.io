//! Lets the page at /tools/calibrate/ measure photos in the browser. The page and everything it
//! does come from the odyssey repository.

pub use odyssey_phone_capture::web::Session;

// The QR code, messages and typed code must match the released Desktop app.
const _: () = assert!(
    odyssey_phone_capture::invite::VERSION == 2,
    "Coordinate the phone calibration format change with the Odyssey Desktop release."
);
