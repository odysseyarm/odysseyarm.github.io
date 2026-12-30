---
title: Offline mode
description: Run Odyssey Desktop on a computer that must not connect to the internet.
sidebar:
  order: 9
---
With offline mode on, Odyssey Desktop opens no connection to the internet. It doesn't download the camera software, and it hides links to the web. Firmware updates still work, because the firmware comes with Odyssey Desktop.

You can still [calibrate with a phone](/docs/guides/calibrate-screen/#if-the-phone-cant-connect). Connect it to the same network as the computer. The page then comes from the computer instead of the internet.

## Turn on offline mode

Any one of these turns offline mode on. Nothing in the app turns it off. Changes take effect the next time Odyssey Desktop starts.

- **When you install it on Windows**: run the full installer with `OFFLINE_MODE=1`. The full installer includes the camera software, so nothing needs to be downloaded.

  ```
  msiexec /i Odyssey-<version>-win-x64-full.msi OFFLINE_MODE=1
  ```

- **Windows registry, Group Policy or Intune**: set `OfflineMode` (DWORD) to `1` under `HKLM\SOFTWARE\Policies\OdysseyArm\Odyssey` or `HKLM\SOFTWARE\OdysseyArm\Odyssey`.
- **A policy file, on any system**: create `policy.json` containing `{ "offline": true }` in the folder for your system.

  | System | Path |
  |---|---|
  | Windows | `%ProgramData%\OdysseyArm\Odyssey\policy.json` |
  | macOS | `/Library/Application Support/OdysseyArm/Odyssey/policy.json` |
  | Linux | `/etc/odyssey/policy.json` |

- **An environment variable**: set `ODYSSEY_OFFLINE=1`.

A policy file that can't be read also turns offline mode on, and **Home** says why.

## Check that it's on

Open **Settings** and look under **Version**. It shows **Offline** when offline mode is on.
