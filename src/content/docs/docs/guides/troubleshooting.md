---
title: Troubleshooting
description: What to try when a tracker isn't found, doesn't aim, or a device won't connect.
sidebar:
  order: 8
---
## Check the bar at the top

The bar at the top of every page shows a mark for each tracker, dongle and marker board. Hover over a mark for details, or click it to open the device's page.

| Mark | Meaning |
|---|---|
| Green dot | Connected |
| Gray dot | Ready |
| Blue dot | Connecting |
| Amber **!** | Needs attention |
| Red **✕** | Error |

## The tracker isn't in the list

1. Make sure the tracker is turned on and charged. See [Tracker power and status light](/docs/guides/tracker-light/).
2. Turn off the tracker, wait a few seconds, then turn it back on.
3. Connect the tracker to this computer using the USB cable, directly rather than through a hub. If it still doesn't appear, try a different USB cable or port. Use a cable that supports data transfer.
4. If it is paired, keep it within range of the dongle or this computer, and check that the dongle is plugged in.
5. On the **Devices** page, select **Show USB diagnostics** and check that the tracker appears.
6. If the tracker appears in the list but won't connect, forget it and pair it again. See [Connect a tracker](/docs/guides/connect-tracker/).

## The tracker shows a status other than Ready

| Status | What to do |
|---|---|
| **Offline** | Turn on the tracker or plug it in, or choose another tracker. |
| **No aim data** | Odyssey can see the tracker but isn't getting its aim. Unplug it and plug it back in, or turn it off and on again. |
| **Needs update** | Connect the tracker using the USB cable and install the update, or recover the tracker if an update didn't finish. See [Update firmware](/docs/guides/update-firmware/). |
| **Status unknown** | Wait a moment. If it doesn't change, unplug the tracker and plug it back in. |

## The point on the screen is in the wrong place

1. Check that the markers haven't moved since you calibrated. If they have, [calibrate the screen](/docs/guides/calibrate-screen/) again.
2. Make sure the camera on the tracker is clean, and that there are no obstructions between the tracker and the markers.
3. [Zero the tracker](/docs/guides/zero-tracker/) again.
4. If you moved the tracker's mount, [change the sight offset](/docs/guides/zero-tracker/#change-the-sight-offset).
5. If the aim is still far off, remove the zero and zero again.

If the point on the screen stutters, check the **Screen groups** card on the **Setup** page. **Exposure** should be set to **From group**. **Auto** is experimental and can make tracking stutter. See [Screens with different marker power](/docs/guides/calibrate-screen/#screens-with-different-marker-power).

## The markers don't turn on

- Check the marker board's light. Yellow means the markers are off: press the button once to turn them on. The light turns green. See [Set up the markers](/docs/guides/set-up-markers/).
- If the light blinks white, the board is in update mode. Plug it in with a USB cable and finish the update. See [Update firmware](/docs/guides/update-firmware/).

## Send details to support

1. Open **Devices** and select **Show USB diagnostics**.
2. Select **Copy report** and paste it into your message.
3. Include the product serial from the device's label.

Contact us at [info@odysseyarm.com](mailto:info@odysseyarm.com).
