---
title: Calibrate your screen
description: Show Odyssey where your screen and markers are, with your phone or a depth camera.
sidebar:
  order: 3
---
Calibrating tells Odyssey the size and position of your screen and where each marker is. Do it once for each screen, and again whenever the screen or a marker moves.

Your phone is all you need. A technician may use a depth camera instead.

Before you start:

- Put the markers around the screen and turn them on. See [Set up the markers](/docs/guides/set-up-markers/).
- Set the TV to Game or PC mode, or turn on **Just Scan**, so the TV shows the whole picture.
- Turn off or cover other small lights near the screen, and close the curtains if the sun shines on it.

## Calibrate with your phone

{% animation name="calibrate-screen-phone" /%}

1. On **Home**, choose the display if you have more than one, then select **Calibrate**.
2. Answer the questions, then select **Next**:
   - **How do you want to calibrate?** Choose **Phone**.
   - **What are you calibrating?** Choose **TV or monitor**, or **Projector**.
   - **How are the markers powered?** Choose **Low power** for two wires, or **High power** if the third wire is connected too.
   - **Which display?** Choose the display, and the screen number to save it as.
   - **How big is the screen?** Most TVs report their size. If yours doesn't, or for a projector, enter it or [measure it by hand](#measure-the-screen-by-hand). Photos can't show how big the picture is, so a wrong size makes your aim off.
3. The display shows white dots and a code. Scan the code with your phone's camera. It opens a page on odysseyarm.com. There is no app to install.
4. If the browser asks for the camera, allow it. If it asks for motion and orientation, allow that too, so Odyssey knows whether the screen leans.
5. Hold the phone sideways and point it at the screen, with the whole screen and all six markers in view. Follow the directions on the phone. It takes a photo from the middle and from both sides by itself. Hold it still for about a second each time.
6. Check that every circle is on a marker. If one is on something else, choose the six markers yourself.
7. On the computer, select **Save calibration**.

Zero your tracker again after calibrating a screen. See [Zero your tracker](/docs/guides/zero-tracker/).

### If the phone can't connect

The phone sends its result to the computer over the internet or your own network.

- **The phone has no internet**: connect it to the same network as the computer, for example the phone's own hotspot. Then scan the second code, under **If your phone has no internet**. That page comes from the computer and takes the photos with your phone's camera app.
- **Nothing connects**: the phone shows a code. On the computer, press Escape to leave the dots, then enter it under **If your phone shows a code**. This works for a TV or monitor, not for a projector.
- **You'd rather copy the photos**: take three with your phone's camera app, one from the left, one from the middle and one from the right. Don't zoom. Copy them to the computer, for example with a USB cable, then select **Choose photos**.

## Calibrate with a depth camera

A depth camera measures the screen from up to three spots. It's usually operated by a technician.

{% animation name="calibrate-screen-camera" /%}

1. Plug the Orbbec depth camera into the computer. A USB 3 port directly on the computer works best.
2. On **Home**, select **Calibrate**, then choose **Depth camera**.
3. Answer the questions. If Odyssey asks for the camera software, select **Get camera software**. You need to accept Orbbec's End User License Agreement to install it.
4. Under **How many spots do you want to measure from?**, keep **Three spots**. **One spot** is quicker but less accurate. It is only for a near perfectly flat screen, with the markers level with the picture. Then select **Next**.
5. Hold the camera in front of the screen so the whole screen is in view, then select **Start**. Keep the camera still while the dots show.
6. The display goes dark. Keep the camera where it is and turn on all six markers. When the page shows **All 6 markers found**, select **Measure**.
7. Do the same from the left and from the right. Odyssey says where to go.
8. Check the result and select **Save calibration**.

If the camera sees more or fewer than six bright spots, cover anything else that is bright near the screen, or change **Marker brightness** until only the six markers show.

## Projectors

A projected picture can be crooked or bent, and a hanging screen can have waves. With **Projector** chosen, Odyssey measures the shape of the picture and corrects your aim for it. The depth camera needs **Three spots** for this.

Photos can't show how big the picture is, so measure its width if you calibrate with your phone.

## Read the result

- **Calibration looks good**: save it.
- **Calibration could be more accurate**: follow the advice on the page, or save it anyway.
- **Calibration isn't reliable**: select **Recalibrate**.

## Measure the screen by hand

If the display doesn't report its size, measure it with a tape measure or a credit card. The tape measure is more accurate. The card is quicker. Both are under the question about the size.

**With a tape measure**:

1. Select **Use a tape measure**, then **Show the line**. The display shows a line with a tick at each end.
2. Read the length from the middle of one tick to the middle of the other.
3. Enter the length, choose **in**, **cm** or **mm**, and select **Use this size**.

**With a credit card**: any bank card, driver's license or ID card works.

1. Select **Use a credit card**, then **Show the frame**. The display shows a white frame.
2. Hold the card flat against the screen, inside the frame, and look straight at it.
3. Resize the frame until it matches the card exactly, then select **Use this size**.

## Use more than one screen

**Screens** shows each calibrated screen with its markers and trackers. Aim at a screen and both light up.

One tracker can aim at up to six screens without being moved, if they have the same marker power and exposure and a different marker arrangement on each. Odyssey puts those on one card. **Move all trackers here** brings your trackers to another card.

To check that the tracker sees every screen, open the card's menu and select **Check the markers**. From where you play, aim at the center of each screen until it says **Markers detected**.

## Go back to an earlier calibration

1. On **Screens**, open the menu of the screen's card and select **History**.
2. Find the calibration under **Earlier calibrations** and select **Restore**.

This also removes the newer calibrations from the list. To put everything back, select **Undo**.
