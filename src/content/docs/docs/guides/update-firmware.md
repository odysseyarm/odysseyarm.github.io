---
title: Update firmware
description: Install firmware updates on trackers, dongles and marker boards, and recover a device whose update didn't finish.
sidebar:
  order: 7
---
Odyssey Desktop comes with the latest firmware for each device. Open the **Devices** page from the top of the window to see each tracker, dongle and marker board. When an update is available, the device's card shows **Firmware update available. To install it, select Advanced settings.** On the **Setup** page, a tracker that needs an update before you can use it shows **Needs update**. To get newer firmware, update Odyssey Desktop from the [downloads page](/downloads/).

## Update a tracker

Trackers update only over the USB cable. A tracker connected only through a dongle or Bluetooth shows **[plug in USB to update]** after its name, and its card says **Update from** one version **to** another, with **To update, connect it to this computer using the USB cable.** below it. If the tracker is connected both ways, Odyssey uses the USB cable for the update.

{% animation name="firmware-update" /%}

1. Connect the tracker to this computer using the USB cable.
2. On the **Devices** page, in the tracker's card, select **Advanced settings**. The card shows **Firmware update available** and the version it updates from and to.
3. Select **Install update**.
4. Leave it plugged in until the card shows **Update complete**. The tracker restarts during the update, sometimes twice.

## Update a dongle

1. On the **Devices** page, find the **Dongle firmware** card. It lists each dongle and its version.
2. Select **Update dongle**.
3. Do not unplug the dongle or close Odyssey while the firmware update is in progress. Trackers and accessories connected through the dongle stop responding until the update is complete. You don't need to press anything on the dongle.

## Update a marker board

When a marker board needs an update, its row on the **Accessories** page may show **Marker board firmware update available.**, or **Marker board needs a firmware update. Connect it by USB and select Install update in Devices.**

1. Plug the marker board into the computer with a USB cable.
2. On the **Devices** page, in the marker board's card, select **Advanced settings**.
3. Select **Install update**.
4. Leave the cable plugged in until the card says the update is complete. The board's light blinks white while it is in update mode.

## If an update didn't finish

A device whose update was interrupted shows **[update mode]** after its name on the **Devices** page, and its card offers a way to recover it.

- **Tracker**: plug it in with its USB cable and select **Recover tracker**. Leave it plugged in until recovery finishes.
- **Dongle**: leave it plugged into the same USB port and select **Recover dongle** or **Retry update**, whichever Odyssey offers. Leave it plugged in until recovery is complete.
- **Marker board**: leave it plugged in with its USB cable and select **Recover device**. Leave it plugged in until recovery is complete.

If a device says **Needs a factory update**, it keeps working with the firmware it has. Contact support to get the update.

## Put a dongle in update mode by hand

You should almost never need this. Dongles update through Odyssey like any other device. In rare cases an update has to be done by hand instead, and Odyssey tells you when that's necessary, in the **Dongle firmware** card on the **Devices** page. It also asks for this when it sets up a new dongle, or when it recovers one that the steps above couldn't. If it does, check which dongle you have. Most are the Laird dongle, a narrow black stick with a pinhole near its far end. A few are the Fanstel dongle, a black block with no pinhole.

**Laird dongle**: leave it plugged in, then press and release the pinhole with a paperclip. Its blue light fades in and out while it is in update mode.

{% animation name="dongle-recovery-laird" /%}

**Fanstel dongle**: its **Bootloader** button is on the board inside the case. Unplug the dongle and take its cover off. Press and hold the button while you plug the dongle back into the same USB port. Keep holding it for 2 seconds, then release it and leave the dongle plugged in. Its red light stays on while it is in update mode.

{% animation name="dongle-recovery-fanstel" /%}

Then select **Set up dongle**, leave the dongle plugged in, and follow the steps on the screen.
