---
title: Zero your tracker
description: Align your point of aim with your point of impact, measure the sight offset, and set the shot delay.
sidebar:
  order: 5
---
Zeroing aligns your point of aim with your point of impact. When you [calibrate the screen](/docs/guides/calibrate-screen/) with your tracker, Odyssey zeroes that tracker too. Zero again after you mount a tracker on a weapon, and zero your other trackers after you calibrate a screen.

Keep the training weapon's sights set like your real weapon's, and zero in Odyssey rather than moving the sights.

The usual way to zero is to fire a shot at the target. You can also zero with the Z key.

{% animation name="zero-tracker-shot" /%}

1. On the **Setup** page, under **3. Check your aim**, select **Zero tracker**. In the Zero window, **Keep zeroing on each shot** is checked.
2. Use a stable shooting position.
3. Aim at the center of the target and fire.
4. Aim at the center again. If the red crosshair is on the center, select **Save zero**. If it isn't, fire again. Each shot replaces the unsaved zero.

The **Setup** page now shows **Zero saved**.

While **Keep zeroing on each shot** is checked, a shot after you save makes a new unsaved zero. If you then leave, Odyssey shows **Unsaved zero**: select **Cancel** and then **Save zero** to keep it, or **Leave without saving**. To fire without changing the zero, uncheck **Keep zeroing on each shot**. It's checked again each time you open the Zero window.

## Zero with the Z key

If you'd rather not fire, you can zero with the Z key instead. The **Zero without a shot (Z key)** button does the same.

{% animation name="zero-tracker-key" /%}

1. Aim at the center of the target on the screen.
2. Press the Z key. If nothing happens, click the target once and press Z again.
3. Check that the red crosshair follows your aim.
4. Select **Save zero**.

## Calibrate the sight offset

Odyssey needs to know where the tracker sits relative to your sights. Calibrating the screen with your tracker measures it. If you move the tracker's mount, measure it again. Zeroing doesn't change it.

1. In the Zero window, save or undo any changes to the zero, then select **Calibrate sight offset**.
2. Select **Start aiming**.
3. Aim at the center of the screen from each of the five positions Odyssey asks for: near, far, tilted 25° left, tilted 25° right, and once more as a check. Hold steady until the ring fills each time. No shots are needed.
4. Odyssey shows how far the check aim was off target, in millimeters. Select **Save sight offset**.

Saving replaces this tracker's sight offset and zero. The screen's calibration stays the same. The display must be calibrated first.

The Zero window shows the sight offset as a picture, looking toward the screen. The ring is your sights and the box is the tracker. Below it, Odyssey says how far the tracker sits from the sights, for example **72 mm below sight**, and whether that was **Calibrated** or is **Assumed, not measured yet**.

## Shot delay

Odyssey reads your aim a short time before each shot, so the recoil doesn't move the point of impact. To change that time, open **Advanced settings**:

1. Enter a value in **Shot delay (milliseconds)**.
2. Select **Try this delay** and fire a few shots.
3. Select **Save delay** to keep it, or **Restore default** to go back.

## Undo or remove a zero

If the tracker's aim is far off, its zero may be the cause. Open **Advanced settings** and select **Remove zero…**, then **Save zero** to keep it removed, and zero again.

To go back to the zero you last saved, open **Advanced settings** and select **Undo unsaved changes…**.
