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

1. In Odyssey Desktop, open the **Setup** page. Under **1. Choose a display**, choose the display and select **Calibrate manually**. The **Manual screen calibration** page opens.
2. On that page, fill in each card:
   - **Display**: the display you're calibrating.
   - **Screen**: the screen number to save the calibration as.
   - **Screen size**: the size in inches, corner to corner, as listed on the box. If the display reports its size, Odyssey fills it in. If the field is empty or the number looks wrong, [measure the screen by hand](#measure-the-screen-by-hand).
   - **Tracker**: your tracker.
3. Select **Show marker positions** at the bottom of the page. The display you chose shows **Place your markers** and six guides around the picture. Put each marker on its guide, with the number in the guide's orange circle against the edge of the picture. [Set up the markers](/docs/guides/set-up-markers/) explains the numbers and layouts.
4. Select **Start aiming**. The display goes dark and shows the first target.
5. Aim at the target and hold steady until the ring around it fills. Do the same for each target that follows. See [Follow the targets](#follow-the-targets).
6. After the last target, the display closes and the **Manual screen calibration** page shows **Check error across three aims** and a number of millimeters, and the sight offset that Odyssey measured. Select **Save screen and zero**.

Saving replaces this screen's calibration for all trackers, and the zero for this tracker only. Other trackers may need to be zeroed again. See [Zero your tracker](/docs/guides/zero-tracker/).

### Follow the targets

The display shows one target at a time: a white dot with a ring around it. Opposite the target, at the top or bottom of the display, Odyssey shows:

- **Aim** and the target's number out of 15, with a dot for each target. The last three read **Check aim**.
- How far to stand: **Near**, **Midway** or **Far** from the screen.
- How high to hold the tracker: for example **Eye level**, **Raise the tracker** or **Low on the left**.
- How to tilt it: **Tilt 25° left**, **Tilt 25° right** or **Keep level**, beside a picture of the tracker that leans the same way.
- A line that says what to do now, from the table below.

The **Manual screen calibration** page in Odyssey Desktop shows the same target number, distance and height, if you can see it.

The ring fills while you hold steady. If you move or the tracker loses sight of a marker, the ring starts again, but the targets you've finished keep their dots. The last 3 of the 15 targets are checks. They measure how far off the result is, and don't change it.

| Odyssey shows | What to do |
|---|---|
| **Hold steady** | Keep the tracker still until the ring fills. |
| **Keep all six markers in view** | Make sure there are no obstructions between the tracker and the markers. |
| **Match the tilt** | Tilt the tracker the way the target asks. |
| **Step farther back** | Move back from the screen. **Far** needs to be clearly farther than your first target. |
| **Check the markers and tilt** | Check that the markers match the guides, and tilt the tracker the way the target asks. |

To stop, press Escape. **Esc to cancel** shows in the bottom right corner of the display.

### If the check fails

If the result doesn't hold up, the **Manual screen calibration** page shows a red message near the bottom, and no **Save screen and zero** button.


| Odyssey says | What to do |
|---|---|
| **Use a flat display and hold steady at each target.** | Calibrate a flat, upright display, and hold still until each ring fills. |
| **Match the six marker guides and keep the tracker within 30° of level.** | Check that each marker sits on its guide, then start again. |
| **Step closer and farther away, and tilt the tracker both ways when prompted.** | Move to each distance and tilt that the targets ask for. |
| **The marker views disagree.** | Check that no marker moved, then start again and hold still at each target. |
| **Check error** and a number of millimeters | Check the marker positions, then select **Start over** on the same page. |

### Measure the screen by hand

If the display doesn't report its size, measure it with a tape measure or a credit card. It takes about a minute. The tape measure is more accurate. The card is quicker.

Both start in the **Screen size** card on the **Manual screen calibration** page. Under **Measure the size by hand**, select **Use a tape measure** or **Use a credit card**. The card then shows the steps, with **Tape measure** and **Credit card** at the top to switch between them.

**With a tape measure**:

1. Select **Show the line**. The display you're calibrating shows a line with a tick at each end. If Odyssey Desktop is on that display, the line fills the window.
2. Lay the tape along the line and read the length from the middle of one tick to the middle of the other. If the line fills the Odyssey Desktop window, press Escape to return.
3. In the **Screen size** card, enter the length you read, and choose **in**, **cm** or **mm**.
4. Select **Use this size**.

**With a credit card**: any bank card, driver's license or ID card works.

1. Select **Show the frame**. The display you're calibrating shows a white frame.
2. Hold the card flat against the screen, inside the frame, and look straight at it.
3. Resize the frame until it matches the card exactly, with no dark gap and none of the frame covered. If the frame fills the Odyssey Desktop window, use the arrow keys, or Page Up and Page Down for bigger steps, then press Enter to return. If it's on another display, move the slider in the **Screen size** card.
4. Select **Use this size**.

Before you select **Use this size**, the card shows how wide the picture is and, if the TV reports a size, how close the two are.

## Calibrate with the depth camera

Automatic calibration measures the screen and markers with the Orbbec depth camera. It's usually done by a technician. It doesn't zero the tracker.

{% animation name="calibrate-screen-camera" /%}

1. Plug the Orbbec depth camera into the computer. A USB 3 port directly on the computer works best.
2. On the **Setup** page, under **1. Choose a display**, select **Automatic calibration**. It's the small button below **Calibrate manually**. The automatic calibration page opens, with its steps across the top: **Setup**, **Position**, **Measure**, **Markers** and **Review**.
3. In **Setup**, answer each numbered question: **1. What are you calibrating?** (**TV or monitor** or **Projector**), **2. Which display?**, **3. Which camera?** and **4. How big is the screen?** For a projector, the size is optional. If Odyssey asks for the camera software under **3. Which camera?**, select **Get camera software**. You need to accept Orbbec's End User License Agreement to install it. Then select **Next**.
4. In **Position**, point the camera at the screen so the whole screen is in view, then select **Start**. After the countdown, a pattern of white dots fills the display. Keep the camera still. If the dots aren't clear and white on black, move the **Brightness** slider on the page.
5. In **Markers**, the display goes dark. Keep the camera where it is and turn on all six markers. If the marker board's light is yellow, press its button once to turn it green. When the page shows **All 6 markers found**, select **Measure**.
6. In **Review**, check the result and select **Save calibration**.
7. The page shows **All done**. Select **Zero tracker** to zero your tracker again. See [Zero your tracker](/docs/guides/zero-tracker/).

Odyssey starts using the new calibration within 2 seconds.

In **Review**, the result reads:

- **Calibration looks good**: save it.
- **Calibration could be more accurate**: follow the advice on the page and select **Recalibrate**, or select **Save anyway**.
- **Calibration isn't reliable**: select **Recalibrate**.

If the calibration stops:

- **The camera couldn't see the dot pattern**: keep the camera still with the whole screen in view, then try again.
- **The TV is cutting off the picture**: set the TV to Game or PC mode, or turn on **Just Scan**, then try again.
- **Only some markers visible**: make sure all six markers are turned on and in the camera's view.
- **More than 6 bright spots**: something other than the markers is bright on or next to the screen. Cover it, or lower **Marker brightness** until only the six markers show.

## Go back to an earlier calibration

On the **Setup** page, in the **1. Choose a display** card, select **Calibration history** below the display's status line. Find the calibration under **Earlier calibrations**, select **Restore**, then select **Restore calibration**. This replaces the current calibration and removes every adjustment made after it.
