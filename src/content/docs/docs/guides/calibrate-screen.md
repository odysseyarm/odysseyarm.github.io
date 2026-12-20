---
title: Calibrate your screen
description: Show Odyssey where your screen and markers are by holding your tracker steady on 15 targets, or with the depth camera.
sidebar:
  order: 3
---
Calibrating tells Odyssey the size and position of your screen and where each marker is. Do it once for each screen, and again whenever the screen or a marker moves.

You calibrate with your tracker, by holding it steady on 15 targets. No shots are needed, and the same steps zero the tracker you use. A technician with the Orbbec depth camera can calibrate automatically instead. See [Calibrate with the depth camera](#calibrate-with-the-depth-camera).

Before you start:

- Mount the tracker on the weapon you'll zero.
- Put the markers around the screen and turn them on. See [Set up the markers](/docs/guides/set-up-markers/).
- Use a flat, upright display.
- Set the TV to Game or PC mode, or turn on **Just Scan**, so the TV shows the whole picture.
- Calibrate in the light you'll train in. Make sure there are no bright light sources, including sunlight, behind or near the screen.

## Calibrate with your tracker

{% animation name="calibrate-screen" /%}

1. On the **Setup** page, under **1. Choose a display**, choose the display and select **Calibrate manually**.
2. Under **Screen**, choose the screen number to save the calibration as.
3. Under **Screen size**, check the size in inches, corner to corner, as listed on the box. If the display reports its size, Odyssey fills it in. If the field is empty or the number looks wrong, [measure the screen by hand](#measure-the-screen-by-hand).
4. Under **Tracker**, choose your tracker.
5. Select **Show marker positions**. The display shows six guides. Move your markers to match them, then select **Start aiming**. See [Match the guides on the screen](/docs/guides/set-up-markers/#match-the-guides-on-the-screen).
6. Aim at the first target and hold steady until the ring fills. Do the same for each target that follows. See [Follow the targets](#follow-the-targets).
7. Odyssey reports the check error in millimeters. Select **Save screen and zero**.

Saving replaces this screen's calibration for all trackers, and the zero for this tracker only. Other trackers may need to be zeroed again. See [Zero your tracker](/docs/guides/zero-tracker/).

### Follow the targets

Each target says where to stand and how to hold the tracker:

- **How far**: **Near**, **Midway** or **Far** from the screen.
- **How high**: for example **Eye level**, **Raise the tracker** or **Low on the left**.
- **How to tilt**: **Tilt 25° left**, **Tilt 25° right** or **Keep level**. The tracker picture leans the same way.

The ring fills while you hold steady. If you move or the tracker loses sight of a marker, the ring starts again, but the targets you've finished stay done. The last 3 of the 15 targets are checks. They measure how far off the result is, and don't change it.

| Odyssey shows | What to do |
|---|---|
| **Hold steady** | Keep the tracker still until the ring fills. |
| **Keep all six markers in view** | Make sure there are no obstructions between the tracker and the markers. |
| **Match the tilt** | Tilt the tracker the way the target asks. |
| **Step farther back** | Move back from the screen. **Far** needs to be clearly farther than your first target. |
| **Check the markers and tilt** | Check that the markers match the guides, and tilt the tracker the way the target asks. |

To stop, press Escape.

### If the check fails

| Odyssey says | What to do |
|---|---|
| **Use a flat display and hold steady at each target.** | Calibrate a flat, upright display, and hold still until each ring fills. |
| **Match the six marker guides and keep the tracker within 30° of level.** | Check that each marker sits on its guide, then start again. |
| **Step closer and farther away, and tilt the tracker both ways when prompted.** | Move to each distance and tilt that the targets ask for. |
| **The marker views disagree.** | Check that no marker moved, then start again and hold still at each target. |
| **Check error** and a number of millimeters | Check the marker positions, then select **Start over**. |

### Measure the screen by hand

If the display doesn't report its size, measure it with a tape measure or a credit card. It takes about a minute. The tape measure is more accurate. The card is quicker.

**With a tape measure**:

1. Under **Screen size**, select **Use a tape measure**.
2. Select **Show the line**. A line with a tick at each end fills the screen.
3. Lay the tape along the line and read the length from the middle of one tick to the middle of the other. Press Escape to return.
4. Enter the length you read, and choose **in**, **cm** or **mm**.
5. Select **Use this size**.

**With a credit card**: any bank card, driver's license or ID card works.

1. Under **Screen size**, select **Use a credit card**.
2. Select **Show the frame**. A white frame fills the screen.
3. Hold the card flat against the screen, inside the frame, and look straight at it. Use the arrow keys to resize the frame until it matches the card. Page Up and Page Down resize it in bigger steps. Press Enter to return.
4. Select **Use this size**.

Odyssey shows how wide the picture is and, if the TV reports a size, how close the two are.

## Calibrate with the depth camera

Automatic calibration measures the screen and markers with the Orbbec depth camera. It's usually done by a technician. It doesn't zero the tracker.

{% animation name="calibrate-screen-camera" /%}

1. Plug the Orbbec depth camera into the computer. A USB 3 port directly on the computer works best.
2. On the **Setup** page, under **1. Choose a display**, select **Automatic calibration**.
3. Answer each question: what you're calibrating (**TV or monitor** or **Projector**), which display, which camera, and how big the screen is. For a projector, the size is optional. Then select **Next**. If Odyssey asks for the camera software, select **Get camera software**. You need to accept Orbbec's End User License Agreement to install it.
4. Point the camera at the screen so the whole screen is in view, then select **Start**. After the countdown, a pattern of white dots fills the screen. Keep the camera still. If the dots aren't clear and white on black, adjust **Brightness**.
5. The screen goes dark. Keep the camera where it is and turn on all six markers. If the marker board's light is yellow, press its button once to turn it green. When Odyssey shows **All 6 markers found**, select **Measure**.
6. Check the result and select **Save calibration**.
7. Zero your tracker again. See [Zero your tracker](/docs/guides/zero-tracker/).

Odyssey starts using the new calibration within 2 seconds.

The result reads:

- **Calibration looks good**: save it.
- **Calibration could be more accurate**: follow the advice on the page and select **Recalibrate**, or select **Save anyway**.
- **Calibration isn't reliable**: select **Recalibrate**.

If the calibration stops:

- **The camera couldn't see the dot pattern**: keep the camera still with the whole screen in view, then try again.
- **The TV is cutting off the picture**: set the TV to Game or PC mode, or turn on **Just Scan**, then try again.
- **Only some markers visible**: make sure all six markers are turned on and in the camera's view.
- **More than 6 bright spots**: something other than the markers is bright on or next to the screen. Cover it, or lower **Marker brightness** until only the six markers show.

## Go back to an earlier calibration

On the **Setup** page, select **Calibration history** under the display. Find the calibration under **Earlier calibrations**, select **Restore**, then select **Restore calibration**. This replaces the current calibration and removes every adjustment made after it.
