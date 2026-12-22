---
title: Zero your tracker
description: Align your point of aim with your point of impact, measure the sight offset, and set the shot delay.
sidebar:
  order: 5
---
Zeroing aligns your point of aim with your point of impact. Zero each tracker after you mount it on a weapon, and again after you calibrate a screen. If you [calibrate with your tracker](/docs/guides/calibrate-screen/#calibrate-with-your-tracker) and select **Save screen and zero**, that tracker is zeroed too, but check it here before you rely on it.

Keep the training weapon's sights set like your real weapon's, and zero in Odyssey rather than moving the sights.

## Open the Zero window

On the **Setup** page, under **3. Check your aim**, select **Zero tracker**. The Zero window fills the display you chose under **1. Choose a display**, with a target in the middle and a red crosshair where the tracker is aiming. Along the left side, a panel titled **Zero tracker** holds, from top to bottom:

- A line that says whether the tracker is ready, for example **Ready. Aim at the center of the target and fire.**
- The **Keep zeroing on each shot** checkbox, checked each time the window opens.
- **Zero without a shot (Z key)**.
- The sight offset picture and **Edit sight offset**.
- **Save zero**, once the zero has changed, under a yellow note that says it isn't saved yet.
- **Advanced settings**, for the shot delay and for undoing or removing a zero.

To leave, select **Back to Setup** at the top of the panel.

## Zero with a shot

The usual way to zero is to fire a shot at the target. You can also zero with the Z key.

{% animation name="zero-tracker-shot" /%}

1. Open the Zero window and check that **Keep zeroing on each shot** is checked.
2. Use a stable shooting position.
3. Aim at the center of the target and fire. The red crosshair moves to where you aimed.
4. Aim at the center again. If the red crosshair is on the center, select **Save zero** in the panel. If it isn't, fire again. Each shot replaces the unsaved zero.

Back on the **Setup** page, **3. Check your aim** shows **Zero saved**.

While **Keep zeroing on each shot** is checked, a shot after you save makes a new unsaved zero. If you then select **Back to Setup**, Odyssey asks about the **Unsaved zero**: select **Cancel** and then **Save zero** to keep it, or **Leave without saving**. To fire without changing the zero, uncheck **Keep zeroing on each shot**.

## Zero with the Z key

If you'd rather not fire, you can zero with the Z key instead. **Zero without a shot (Z key)**, in the panel under **Keep zeroing on each shot**, does the same.

{% animation name="zero-tracker-key" /%}

1. Aim at the center of the target.
2. Press the Z key. If nothing happens, click the target once and press Z again.
3. Check that the red crosshair follows your aim.
4. Select **Save zero** in the panel.

## Change the sight offset

Odyssey needs to know where the tracker sits relative to your sight. Manual calibration asks for it under **Where is the sight?**, and otherwise Odyssey assumes a typical mount. Change it here if you move the tracker's mount.

The Zero window's panel shows the sight offset as a picture, looking toward the screen. The ring is your sight and the box is the tracker. Below it, Odyssey says how far the tracker sits from the sight, for example **64 mm below sight**, and whether that was **Calibrated** or is **Assumed, not measured yet**.

1. In the Zero window's panel, select **Edit sight offset**, below the sight offset picture.
2. Enter **Left of sight (mm)** and **Below sight (mm)**, measured from the middle of the tracker to the sight line. Use negative values for right or above.
3. Zero again, with a shot or the Z key. The new offset applies to that zero, and the fields close. **Save zero** can't be selected while the fields are open.
4. Select **Save zero** to keep the zero and the new offset. To leave the offset as it was, select **Cancel sight offset edit** instead of zeroing.

## Shot delay

Odyssey reads your aim a short time before each shot, so the recoil doesn't move the point of impact. To change that time, select **Advanced settings** at the bottom of the Zero window's panel:

1. Enter a value in **Shot delay (milliseconds)**.
2. Select **Try this delay** and fire a few shots.
3. Select **Save delay** to keep it, or **Restore default** to go back.

## Undo or remove a zero

If the tracker's aim is far off, its zero may be the cause. In the Zero window's panel, select **Advanced settings**, then **Remove zero…**, then **Save zero** to keep it removed, and zero again.

To go back to the zero you last saved, select **Advanced settings**, then **Undo unsaved changes…**.
