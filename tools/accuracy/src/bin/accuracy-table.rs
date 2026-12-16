//! Prints the accuracy page's table as JSON: `cargo run --release --bin accuracy-table`.

use odyssey_accuracy::model::{Display, Params, Sources, run};
use odyssey_accuracy::rows::ROWS;
use serde_json::Value;

/// Rounds every number to four decimals, so a last-bit difference in a platform's `sin`
/// can't change the committed table.
fn rounded(value: Value) -> Value {
    match value {
        Value::Number(n) => n
            .as_f64()
            .filter(|_| n.is_f64())
            .and_then(|x| serde_json::Number::from_f64((x * 1e4).round() / 1e4))
            .map_or(Value::Number(n), Value::Number),
        Value::Array(items) => Value::Array(items.into_iter().map(rounded).collect()),
        Value::Object(map) => {
            Value::Object(map.into_iter().map(|(k, v)| (k, rounded(v))).collect())
        }
        other => other,
    }
}

fn main() {
    let rows: Vec<_> = ROWS
        .iter()
        .map(|row| {
            let params = Params::row(row.display, row.diagonal_in, row.distance_ft);
            let summary = run(&params, Sources::ALL);
            serde_json::json!({
                "id": row.id,
                "screen": match row.display {
                    Display::Flat => format!("{}-inch HDTV", row.diagonal_in),
                    Display::Projection => format!("{}-inch projection screen", row.diagonal_in),
                },
                "distance": format!("{} ft ({:.1} m)", row.distance_ft, params.distance_m),
                "summary": rounded(serde_json::to_value(summary).expect("plain numbers")),
            })
        })
        .collect();
    println!(
        "{}",
        serde_json::to_string_pretty(&rows).expect("JSON of plain numbers")
    );
}
