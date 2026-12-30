---
title: Accuracy
description: How accurately Odyssey tracks where your weapon is aimed and where it is, and what changes it.
sidebar:
  order: 10
---
Odyssey measures two things for every weapon: **where it is aimed** on the screen, and **where it is** in front of the screen (its pose: position and orientation). Different things limit each one, so they have separate figures.

## At a glance

| | |
|---|---|
| Aiming accuracy | 0.5 MOA on average at 15 ft (4.6 m). In simulation, 99 shots in 100 land within 1.5 MOA. |
| Position precision | About ±3.6 mm toward the screen at 15 ft (4.6 m) on a 65-inch HDTV, and about half that on a 120-inch projection screen |
| 3D position accuracy | 1.6 cm on average at 15 ft (4.6 m) on a 65-inch HDTV, and 3.4 cm on a 120-inch projection screen. That is within about 1% and 1.6% of your distance for 99 positions in 100. |

## Aiming accuracy and error sources

A minute of angle (MOA) is 1/60 of a degree, about 1 inch at 100 yards. At the center of the screen, Odyssey reports where your weapon is aimed to within 0.5 MOA. In practice:

- On a simulated 100-yard target, a shot lands within about half an inch of where the weapon was pointed.
- If you stand 15 ft from a 65-inch 4K TV, that is about 2 pixels from the true spot on average, and within 6 pixels for 99 shots in 100.

Because it is an angle, it stays about the same as you move closer or farther away. Measured at 15 ft (4.6 m), it is 0.5 MOA at the center of the screen and about 1 MOA toward the edges.

The size of your screen and how accurately it was measured during calibration don't change where your shots land. Odyssey measures your aim relative to the screen itself, so an error in the screen's measured size cancels out.

These figures assume you've zeroed the weapon. To zero it, see [Getting started](/docs/guides/getting-started/).

The calculator below runs the simulation behind every figure on this page. It fires thousands of shots from stances up to 30° either side of straight in front of the screen, adds each source of error, and shows how far the aim and the position land from the truth. Select **Simulate** next to a row of the [position table](#position-precision-and-accuracy) to load that row, or open **Change the assumptions** and watch the figures follow.

{% accuracy-calculator /%}

Five things move the aim and the position:

- **Marker spots.** The tracker's camera finds the center of each marker's spot to about a tenth of a pixel, and the tracker's filter smooths what is left. One pixel of the tracker's camera spans about 17 MOA, so this noise is the largest share of the aim error, about 0.5 MOA on average. It sets the position precision, but it doesn't shift the position on average.
- **The tracker's own calibration.** Each tracker stores a calibration of its camera's lens. A small error in that calibration shifts the aim. Zeroing cancels it where you zero, so it shows up when you stand somewhere else or aim far from the center. On a 65-inch TV at 15 ft (4.6 m), it moves the position about 1 cm on average.
- **The screen's size.** On a TV, Odyssey Desktop uses the size the TV reports, usually to the millimeter. A projector can't report a size, so you enter it, or the depth camera measures the screen, to within 1% at 2 m and 2% at 4 m. A size error scales every position but doesn't move the aim. On a 120-inch projection screen at 15 ft (4.6 m), it moves the position about 3 cm on average.
- **The markers' positions.** The depth camera locates each marker to a fraction of a millimeter. Marker errors move the aim about 0.15 MOA on average, and on a TV they move the position about 1 cm at 15 ft (4.6 m).
- **A projection screen's ripples.** No projection screen is perfectly flat. A calibration from one spot takes the screen for a flat surface, so where it bulges forward or sags back, the picture sits slightly off that surface. You and the projector see the picture from different angles, so the farther you stand to one side, the more the ripple moves your aim. On a tensioned screen within 2 mm of flat, ripples add up to about 0.6 MOA at 10 ft (3 m) for shooters up to 30° to the side. A calibration with a phone, or with the depth camera from three spots, also measures the shape of the picture and corrects your aim for it. The figures on this page don't include that correction.

## Position precision and accuracy

**Precision** is how much the reported position jitters while you hold the weapon still. **Accuracy** is how far the reported position can be from where the weapon really is. The average is across all simulated shots, and the worst is the figure 99 shots in 100 stay within.

{% accuracy-table /%}

Precision is better on a larger screen, because the markers around it are farther apart and the tracker sees small changes in distance more clearly. Precision gets worse quickly with distance: at twice the distance, the position jitters about four times as much. The tracker's gyroscope and accelerometer tell a small turn apart from a small step, which keeps the position steady from side to side as well.

On a TV, the screen's calibration and the tracker's own calibration share the position error about equally, and the marker positions take the larger share as you move back. On a projection screen, the depth camera's measurement of the screen's size takes most of it. That error acts like a ruler that is slightly too long or too short: every position is off by the same fraction of your distance from the screen.

Positions are steady to a few millimeters toward the screen, so movement, stance, and follow-through are tracked closely, even when the absolute position is off by a few centimeters. Neither figure changes where your shots land on the screen.

## Get the best accuracy

- When calibrating, hold the phone or the depth camera as close to the screen as it can be while it still sees the whole screen and all the markers. With a depth camera, measure from three spots.
- Calibrate again whenever the screen, the markers, or the projector move.
- Zero each weapon after calibrating, from where you usually stand.
- On a projection screen, measure the size of the picture carefully, and keep the screen tensioned and flat.
- Keep the markers clean, and make sure nothing blocks the view between the tracker and the markers.

## How these figures were worked out

Aiming accuracy at the center and the edges was measured at 15 ft (4.6 m). Everything else on this page comes from the simulation in the calculator, with 20,000 shots per row of the table. The simulation assumes:

- **Marker spots** are found to 0.11 pixels on each axis. This comes from a measured tracker lens calibration that fits its test pattern to 0.157 pixels. That fit error also holds pattern and lens model error, so the real spot noise is likely a little lower.
- **The tracker's filter** averages about 50 ms of camera frames (9 frames at 180 per second). This is an assumption, chosen because it reproduces the measured 0.5 MOA at the center of the screen. With no further tuning, the simulation gives 0.7 MOA on average near the edges, and 1.8 MOA for 99 shots in 100, around the measured 1 MOA.
- **The tracker's lens calibration** is off by 0.2% in focal length and 0.5 pixels in its center, as is typical for a calibration with that fit error. These figures are assumed, not measured per tracker.
- **The screen's size** comes from the TV in whole millimeters, or from the depth camera for a projection screen. The depth error can be anything up to the Orbbec Gemini 335L and 336L's published limits of 1% at 2 m and 2% at 4 m, with the camera one screen width from the screen.
- **Marker positions** are found to 0.3 mm. This is assumed.
- **A projection screen** is within 2 mm of flat, in ripples about half a meter apart, with the projector centered at 1.4 times the picture's width from the screen. These figures are assumed for a tensioned screen. A pull-down screen can ripple more.
- **Shooters** stand anywhere from straight in front of the screen to 30° to either side, and aim anywhere on the picture except the outer 5%.
