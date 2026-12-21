---
title: Getting started
description: Install Odyssey Desktop, set up the markers, connect your tracker, then calibrate your screen and zero.
sidebar:
  order: 1
---
Odyssey has three parts: the IR markers around your screen, a tracker on each weapon, and Odyssey Desktop on the computer that shows the picture. This guide takes you from a new kit to a zeroed tracker.

To set up Odyssey, you need:

- A Windows or Linux computer connected to the TV or projector you train on.
- The IR markers and the marker board.
- Your tracker, mounted on your weapon, and its USB cable.
- The Orbbec depth camera, to calibrate the screen. A technician usually brings it.

1. Download Odyssey Desktop for your computer from the [downloads page](/downloads/), then install it.
2. Put the markers around your screen, each turned so the right number faces the picture, and turn them on with the marker board's button. See [Set up the markers](/docs/guides/set-up-markers/).
3. Open Odyssey Desktop. The **Setup** page shows three cards: **1. Choose a display**, **2. Choose a tracker** and **3. Check your aim**.
4. Under **2. Choose a tracker**, connect the tracker to this computer using the USB cable, or select **Pair tracker** to pair it. Then select your tracker in the list. See [Connect a tracker](/docs/guides/connect-tracker/).
5. Under **1. Choose a display**, choose your TV or projector and select **Automatic calibration**. Follow the steps on the page with the depth camera, then select **Save calibration**. [Calibrate your screen](/docs/guides/calibrate-screen/) walks through each step. Without the depth camera, you can select **Calibrate manually** instead, but manual calibration is experimental and likely to give bad results.
6. Under **3. Check your aim**, select **Zero tracker**. The Zero window opens on your TV or projector. From a stable shooting position, aim at the center of the target and fire. Then aim at the center again. If the red crosshair is on the center, select **Save zero** in the panel on the left. If it isn't, fire again. See [Zero your tracker](/docs/guides/zero-tracker/).

When setup is complete, you'll see **Zero saved** under step 3 on the **Setup** page. The point on the screen now follows where you aim.

## Close and reopen Odyssey Desktop

Closing the Odyssey Desktop window doesn't quit it. Odyssey keeps running in the system tray, so your trackers stay connected. On Windows, the first time you close it, a notification says **Odyssey is still running**.

To open the window again, click the Odyssey icon in the system tray, select **Open** from the icon's menu, or start Odyssey Desktop again. To quit, select **Quit** from the icon's menu. If your system has no tray, closing the window quits Odyssey.

## Update firmware

Odyssey Desktop includes firmware for your devices. If an update is available, the device's card on the **Devices** page shows **Firmware update available**. Select **Advanced settings** in that card, then **Install update**. Trackers update only over the USB cable. Keep the device connected until the update is complete. [Update firmware](/docs/guides/update-firmware/) covers the dongle, the marker board, and what to do if an update stops.
