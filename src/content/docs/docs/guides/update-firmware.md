---
title: Update firmware
description: Install firmware updates on trackers, dongles and marker boards, and recover a device whose update didn't finish.
sidebar:
  order: 7
---
Odyssey Desktop comes with the latest firmware for each device. When an update is available, the device says so on **Devices**. To get newer firmware, update Odyssey Desktop from the [downloads page](/downloads/).

Some versions of Odyssey only work with the firmware they come with. **Home** then asks you to update the tracker or the dongle before you can shoot.

## Update a tracker

{% animation name="firmware-update" /%}

1. Connect the tracker to this computer using the USB cable.
2. On **Devices**, select the tracker, then select **Install update**.
3. Leave it plugged in until it says **Update complete**. The tracker restarts during the update, sometimes twice.

Some trackers can also update without the cable. If yours can't, Odyssey asks you to connect it.

## Update a dongle

1. Leave the dongle plugged in. On **Devices**, select it, then select **Update dongle**.
2. Do not unplug the dongle or close Odyssey while the update is in progress. The tracker and accessories connected through it stop responding until it is complete.

You don't need to press anything on the dongle.

## Update a marker board

1. Plug the marker board into the computer with a USB cable.
2. On **Devices**, select the marker board, then select **Install update**.
3. Leave the cable plugged in until the update is complete. The board's light blinks white while it is in update mode.

## If an update didn't finish

A device whose update was interrupted stays in update mode. **Devices** says so and offers a way to recover it.

- **Tracker**: plug it in with its USB cable and select **Recover tracker**.
- **Dongle**: leave it plugged into the same USB port and select **Recover dongle** or **Retry update**, whichever Odyssey offers.
- **Marker board**: leave it plugged in with its USB cable and select **Recover device**.

Leave it plugged in until recovery is complete.

If a device says **Needs a factory update**, it keeps working with the firmware it has. Contact support to get the update.

## Put a dongle in update mode by hand

You should almost never need this. Dongles update through Odyssey like any other device. In rare cases an update has to be done by hand instead, and Odyssey tells you when that's necessary. It also asks for this when it sets up a new dongle, or when it recovers one that the steps above couldn't. If it does, check which dongle you have. Most are the Laird dongle, a narrow black stick with a pinhole near its far end. A few are the Fanstel dongle, a black block with no pinhole.

**Laird dongle**: leave it plugged in, then press and release the pinhole with a paperclip. Its blue light fades in and out while it is in update mode.

{% animation name="dongle-recovery-laird" /%}

**Fanstel dongle**: its **Bootloader** button is on the board inside the case. Unplug the dongle and take its cover off. Press and hold the button while you plug the dongle back into the same USB port. Keep holding it for 2 seconds, then release it and leave the dongle plugged in. Its red light stays on while it is in update mode.

{% animation name="dongle-recovery-fanstel" /%}

Then select **Set up dongle**, leave the dongle plugged in, and follow the steps on the screen.
