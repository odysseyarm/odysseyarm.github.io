---
title: Calibrate your screen
description: Show Odyssey where your screen and markers are, with the depth camera or, as an experiment, with your tracker.
sidebar:
  order: 3
---
Calibrating tells Odyssey the size and position of your screen and where each marker is. Do it once for each screen, and again whenever the screen or a marker moves.

On the **Setup** page, the **1. Choose a display** card offers two ways:

- **Automatic calibration**, the large button, measures the screen with the Orbbec depth camera. It's usually done by a technician. See [Calibrate with the depth camera](#calibrate-with-the-depth-camera).
- **Calibrate manually**, the small button marked **Experimental, low accuracy**, uses your tracker instead of a camera. See [Calibrate with your tracker](#calibrate-with-your-tracker).

Before you start:

- Put the markers around the screen and turn them on. See [Set up the markers](/docs/guides/set-up-markers/).
- Set the TV to Game or PC mode, or turn on **Just Scan**, so the TV shows the whole picture.
- Calibrate in the light you'll train in. Make sure there are no bright light sources, including sunlight, behind or near the screen.

## Marker power

Both ways ask how the markers are powered: **Two wires connected** or **Third wire connected**. Match this to your actual wiring. Two wires use low power, and connecting the third wire switches the markers to high power. Odyssey saves the answer with the screen, and the **Setup** page groups screens with the same marker power. See [Screens with different marker power](#screens-with-different-marker-power).

## Calibrate with the depth camera

Automatic calibration measures the screen and markers with the Orbbec depth camera. It's usually done by a technician. It doesn't zero the tracker.

{% animation name="calibrate-screen-camera" /%}

1. Plug the Orbbec depth camera into the computer. A USB 3 port directly on the computer works best.
2. On the **Setup** page, under **1. Choose a display**, select **Automatic calibration**. It's the large button on the right of the display's status line. The automatic calibration page opens, with its steps across the top: **Setup**, **Position**, **Measure**, **Markers** and **Review**.
3. In **Setup**, answer each numbered question: **1. What are you calibrating?** (**TV or monitor** or **Projector**), **2. Marker wiring** (see [Marker power](#marker-power)), **3. Which display?**, **4. Which camera?** and **5. How big is the screen?** For a projector, the size is optional. If Odyssey asks for the camera software under **4. Which camera?**, select **Get camera software**. You need to accept Orbbec's End User License Agreement to install it. Then select **Next**.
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

## Calibrate with your tracker

:::caution[Experimental]
Manual calibration is experimental and likely to give bad results. Use the depth camera when you can. If you do calibrate this way, check your aim against a target before you rely on it.
:::

Manual calibration needs no camera. You hold the tracker steady on 15 targets, and no shots are needed. Mount the tracker on the weapon you'll use before you start.

{% animation name="calibrate-screen" /%}

1. On the **Setup** page, under **1. Choose a display**, select **Calibrate manually**. It's the small button below the line that compares the two ways. The **Manual screen calibration** page opens.
2. On that page, fill in each card, from top to bottom:
   - **Display**: the display you're calibrating.
   - **Screen**: the screen number to save the calibration as.
   - **How are the markers powered?**: **Two wires connected** or **Third wire connected**. See [Marker power](#marker-power).
   - **Screen size**: the size in inches, corner to corner, as listed on the box. If the display reports its size, Odyssey fills it in. If the field is empty or the number looks wrong, [measure the screen by hand](#measure-the-screen-by-hand).
   - **Tracker**: your tracker.
   - **Where is the sight?**: where the tracker sits relative to your sight. Choose **Picatinny rail, handgun** for a tracker on a handgun's Picatinny rail, **ATS boresighted** for a tracker aligned with the sight line, or **Measure it** to enter **Below the sight (mm)** and **Left of the sight (mm)**. Measure from the middle of the tracker to the sight line, and use a negative number for above or right. If the tracker has a saved sight offset, Odyssey fills in these fields from it.
   - **Marker placement**: in **Gap to marker case (mm)**, enter the distance from the lit picture to the nearest edge of the marker case. Leave it blank if they touch.
3. Select **Show marker positions** at the bottom of the page. The display you chose shows **Place your markers** and six guides around the picture. Center each marker on its guide, with the edge whose number is highlighted facing the picture. [Set up the markers](/docs/guides/set-up-markers/#match-the-guides-on-the-screen) explains the numbers and layouts. If this screen was calibrated before, the guides start where the markers were.
4. Select **Start aiming**. The display goes dark and shows the first target.
5. Aim at the target and hold steady until the ring around it fills. Do the same for each target that follows. You get a better result if you stand at a different distance for each target. See [Follow the targets](#follow-the-targets).
6. After the last target, the display closes and the **Manual screen calibration** page shows the result: **Screen fit**, **Aim check** and **Quality**. See [Read the result](#read-the-result).
7. Select **Save screen and zero (Recommended)**, or **Save screen only**.

**Save screen and zero** saves the screen for all trackers, and saves this tracker's zero and the sight offset you chose. **Save screen only** keeps the tracker's saved sight offset and zero. Other trackers may need to be zeroed again either way. See [Zero your tracker](/docs/guides/zero-tracker/).

### Follow the targets

The display shows one target at a time: a white dot with a ring around it. Opposite the target, at the top or bottom of the display, Odyssey shows:

- **Aim** and the target's number out of 15, with a dot for each target. The last three read **Check aim**.
- Where the target is, for example **Top left corner**, **Right edge** or **Center**, and how far to stand: **Near**, **Midway** or **Far**.
- How to tilt the tracker: **Tilt about 25° left**, **Tilt about 25° right** or **No tilt**, beside a picture of the tracker that leans the same way.
- **Brightness**, if your tracker supports it, with a row of dots and the tracker's camera settings. Press the Up and Down keys to change it if the tracker doesn't see all six markers. Odyssey puts the tracker's own setting back when calibration ends.
- A line that says what to do now, from the tables below.

The **Manual screen calibration** page in Odyssey Desktop shows the same target number, distance and position, if you can see it.

The ring fills while you hold steady. A little hand shake is fine. If you move away or the tracker loses sight of a marker, the ring starts again, but the targets you've finished keep their dots. The last 3 of the 15 targets are checks. They measure how far off the result is, and don't change it.

| Odyssey shows | What to do |
|---|---|
| **Hold steady** | Keep the tracker still until the ring fills. |
| **Keep all six markers in view** | Make sure there are no obstructions between the tracker and the markers. |
| **Keep the tracker level** | Hold the tracker level, without tilting it. |
| **Tilt the tracker left** or **Tilt the tracker right** | Tilt the tracker that way, about 25°. |
| **Tilt a little less** | Tilt the tracker back a little toward level. |
| **Check the markers and tilt** | Check that the markers match the guides, and tilt the tracker the way the target asks. |

When the tracker sees anything other than six markers, a small frame labeled **What the tracker sees** shows a dot for each bright spot it sees, with a line under it:

| Odyssey says | What to do |
|---|---|
| **No markers in view. Point the tracker at the screen.** | Aim the tracker at the screen. |
| A number of **extra bright spots in view** | Aim away from lamps, windows and reflections, or cover them. |
| A number **of 6 markers in view** | Move until all six fit. The line may add **Step back** or which way to aim, for example **Aim a little left**. |

To stop, press Escape. **Esc to cancel** shows in the bottom right corner of the display.

### Read the result

**Screen fit** is how closely the screen fits the 12 aims, and **Aim check** is how far off the 3 check aims were, both in millimeters. **Quality** grades the result:

| Quality | What to do |
|---|---|
| **Good** or **Acceptable** | Save it. |
| **Poor** | You can save it, but it may aim off. For a better result, select **Start over** and repeat it with steadier holds, different distances and all six markers in view. |
| **Very poor** | It can't be saved. Check the marker positions and rotations, then select **Start over**. |
| **Unusable** | It can't be saved. Check the marker positions and the sight offset, then select **Start over**. |

If you changed **Brightness** during the targets, the result page may also offer **Also use this brightness for** the marker power's group. Check it to use the same brightness for the other screens in that group.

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

## Screens with different marker power

On the **Setup** page, the **Screen groups** card below the three numbered cards groups your screens by marker power, as **Low power** and **High power**. The screens in a group share one camera brightness, and the tracker only follows screens in the group in use. The card shows once the selected tracker is connected and reports its groups.

- **To switch to another group**, select **Use group** on its card. Do this before you train on a screen with different marker power.
- **To check a group**, stand where you train and aim at the center of each screen, with all six markers in view, until it shows **Markers detected**. If a screen stays at **Not checked yet**, check the wiring, keep sunlight away from the markers, or adjust the brightness.
- **To change a group's brightness**, select **Edit exposure**. Select **Dimmer** or **Brighter**, or enter **Exposure** and **Gain**, then select **Save and use**.

**Exposure** at the top of the card sets where the camera brightness comes from: **From group**, **Auto** or **Tracker settings**. Keep **From group** unless support tells you otherwise. **Auto** is marked **Experimental** and can make tracking stutter.

## Go back to an earlier calibration

On the **Setup** page, the **1. Choose a display** card has a history row under each calibrated display. It says when the screen was last changed, for example **Recalibrated on** a date, or **No earlier versions yet**. Select **Calibration history** on that row. Find the calibration under **Earlier calibrations**, select **Restore**, then select **Restore calibration**. This replaces the current calibration and removes every change made after it.
