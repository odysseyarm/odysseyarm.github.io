---
title: Update firmware
description: Install firmware updates on trackers, dongles and marker boards, and recover a device whose update didn't finish.
sidebar:
  order: 7
---
Odyssey Desktop comes with the latest firmware for each device. When an update is available, the **Devices** page shows **Firmware update available** for that device. On the **Setup** page, a tracker that needs an update before you can use it shows **Needs update**. To get newer firmware, update Odyssey Desktop from the [downloads page](/downloads/).

## Update a tracker

{% animation name="firmware-update" /%}

1. Plug the tracker into the computer with its USB cable.
2. Open **Devices** and open the tracker's **Advanced settings**.
3. Select **Install update**.
4. Leave the cable plugged in until Odyssey shows **Update complete**. The tracker restarts during the update, sometimes twice.

## Update a dongle

1. Open **Devices** and find the dongle.
2. Select **Update dongle**.
3. Leave the dongle plugged in until Odyssey says the update is complete.

Trackers and accessories connected through the dongle stop responding during the update.

## Update a marker board

1. Plug the marker board into the computer with a USB cable.
2. Open **Devices** and open the marker board's **Advanced settings**.
3. Select **Install update**.
4. Leave the cable plugged in until Odyssey says the update is complete. The board's light blinks white while it is in update mode.

## If an update didn't finish

A device whose update was interrupted shows **In update mode** on the **Devices** page.

- **Tracker**: plug it in with its USB cable and select **Recover tracker**. Leave it plugged in until recovery finishes.
- **Dongle**: leave it plugged into the same USB port and select **Recover dongle** or **Retry update**, whichever Odyssey offers. Leave it plugged in until recovery is complete.
- **Marker board**: leave it plugged in with its USB cable and select **Recover device**. Leave it plugged in until recovery is complete.

If Odyssey asks you to put a dongle in update mode yourself:

- **Laird dongle**: leave it plugged in, then press and release its pinhole button.
- **Fanstel dongle**: unplug it, then hold its update button while you plug it back into the same USB port.

{% animation name="dongle-recovery" /%}

Then select **Set up dongle** and leave the dongle plugged in.

If a device says **Needs a factory update**, it keeps working with the firmware it has. Contact support to get the update.
