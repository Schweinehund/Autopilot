---
doc_id: RE-250
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-25
review_by: 2027-02-23
applies_to: Intune-managed Macs that receive a root shell script setting the computer name, local host name and host name to Mac- followed by the serial number
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-250 · **Status:** Draft

# Mac Named from Its Serial Number: Intune Shell Script

## Summary

Following this recipe yields an Intune-managed Mac whose computer name, local host name and host name all read `Mac-<serial>`, where `<serial>` is the Mac's serial number. A shell script that Intune runs as root sets the three names. The Intune administrator needs permission to create and assign macOS shell scripts.

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** a name from the enrollment profile, a name built from the user or the asset tag, or a rename in the Intune admin center only.
- **Intune manages the Mac, and it runs macOS 12.0 or later.** Microsoft's [shell scripts for macOS page](https://learn.microsoft.com/en-us/intune/device-management/tools/run-shell-scripts-macos) (page date 2026-11-02) lists both as prerequisites.
- **The Microsoft Intune management agent for macOS.** Microsoft states that shell scripts require that the agent is successfully installed on the Mac, and that updating shell script assignments also updates the agent's assignments.
- **A direct internet connection.** Microsoft states that Intune doesn't support a connection through a proxy for shell scripts.
- **The Intune role permission Device configurations.** Microsoft states that your role needs it to create, assign, update or read shell scripts.

## Unsupported and Anti-Feature Callouts

| Feature | Why it isn't used | Use instead |
|---|---|---|
| **A device name template in the macOS ADE enrollment policy** | Microsoft's [macOS automated device enrollment page](https://learn.microsoft.com/en-us/intune/device-enrollment/apple/setup-automated-macos) (page date 2026-10-28) shows no device name setting. Its `{{serialNumber}}` variable fills in the local user account name, not the device name. The iOS/iPadOS enrollment profile has a device name template; macOS doesn't (as read on that page). | This recipe's script. |
| **Rename or Bulk Device Actions in the Intune admin center** | Microsoft's [rename page](https://learn.microsoft.com/en-us/intune/device-management/inventory-and-status/rename-device) (page date 2026-07-05) supports macOS (corporate-owned), but an admin runs it, and the page states that renaming changes the **Device name** shown in the admin center. Whether the name on the Mac changes too isn't stated for macOS (`[ASSUMED]` unknown). | This recipe's script for new Macs. Don't run a bulk rename with another pattern on the same Macs, or the two names disagree. |

## Steps

### Step 1: Save the script

Save this script as `mac-name-from-serial.sh`. It reads the serial number, stops with exit code 1 if the serial is empty or holds anything but letters and digits, and sets each name only if it differs, so a second run changes nothing.

```sh
#!/bin/sh
# Name this Mac Mac-<serial number>. Runs as root from Intune.
serial=$(/usr/sbin/ioreg -c IOPlatformExpertDevice -d 2 | /usr/bin/awk -F'"' '/IOPlatformSerialNumber/ {print $4; exit}')
case "$serial" in
  '' | *[!A-Za-z0-9]*) echo "Serial number not read: '$serial'"; exit 1 ;;
esac
name="Mac-$serial"
for key in ComputerName LocalHostName HostName; do
  if [ "$(/usr/sbin/scutil --get "$key" 2>/dev/null)" != "$name" ]; then
    /usr/sbin/scutil --set "$key" "$name" || { echo "Could not set $key"; exit 1; }
  fi
done
echo "Named $name"
```

`[ASSUMED]` The serial number comes from the `IOPlatformSerialNumber` property that `ioreg` prints, and `scutil` sets the three names. No source this recipe uses documents either command, and no pilot has run the script. The script passed a syntax check (`sh -n`) and a run against stand-in commands. Run it once by hand on a test Mac (`sudo sh mac-name-from-serial.sh`) before you assign it.

Microsoft states that shell scripts begin with `#!` and a valid interpreter location, so keep the first line as it is.

> **What breaks if misconfigured:** A script that exits non-zero shows as failed. See [Configuration-Caused Failures](#configuration-caused-failures).

### Step 2: Add the script to Intune

1. In the [Intune admin center](https://intune.microsoft.com), go to **Devices** > **By platform** > **macOS** > **Manage devices** > **Scripts** > **Add**.
2. On **Basics**, enter a **Name**, such as `macOS - Name from serial`, and a **Description**.
3. On **Script settings**, set these values:

| Setting | Value | Why |
|---|---|---|
| **Upload script** | `mac-name-from-serial.sh` | Microsoft states that the file must be less than 1 MB. |
| **Run script as signed-in user** | **No** | Microsoft states that **No** runs the script as the root user, and that root privileges are required for changes a standard user can't make. Changing the computer name is such a change (`[ASSUMED]`). |
| **Hide script notifications on devices** | **Yes** | Microsoft states that by default users see an *IT is configuring your computer* notification. |
| **Script frequency** | **Not configured** to run once, or an interval such as every day to put the name back if a user changes it | Microsoft states that **Not configured** runs a script only once, and that scripts with a frequency also run after a restart. |
| **Max number of times to retry if script fails** | **3** | Microsoft states that **Not configured** doesn't retry a failed run. |

4. On **Assignments**, select **Select groups to include** and pick the device group of Macs to name. Use a device group: Microsoft states that scripts assigned to user groups apply to any user signing in to the Mac.
5. On **Review + add**, select **Add**.

With **Run script as signed-in user** set to **Yes**, Microsoft states that the script runs for each signed-in user and that a user must sign in first.

> **What breaks if misconfigured:** Without root, `scutil --set` fails and the script exits 1 (reasoning, not a Microsoft statement).

## Verification

Check one Mac before you widen the assignment.

- [ ] Under **Devices** > **By platform** > **macOS** > **Manage devices** > **Scripts**, select the script and open **Device status**. The Mac's row reads success. Microsoft states that the agent checks in for new scripts every 8 hours, so allow time, or have the user open Company Portal, select the device and select **Check settings**.
- [ ] On the Mac, run these three commands. Each prints `Mac-` followed by the serial number.

  ```sh
  scutil --get ComputerName
  scutil --get LocalHostName
  scutil --get HostName
  ```

- [ ] When and whether the Intune admin center's device name changes to match isn't stated in the sources this recipe uses (`[ASSUMED]`). Check the Mac itself, not the admin center.

## Rollback/Recovery

**Rung 1: Unassign the script.** Remove the device group from the script's assignments. As reasoning, not a Microsoft statement, Macs keep the name they already have, and new Macs aren't named.

- **What you lose:** Naming of new Macs, and on a frequency, the reset of names that users change.

**Rung 2: Set another name by hand.** On the Mac, run `sudo scutil --set ComputerName "<name>"`, and the same for `LocalHostName` and `HostName`. Unassign the script first if it runs on a frequency, or it sets `Mac-<serial>` again at its next run.

- **What you lose:** The serial-based name on that Mac.

## Configuration-Caused Failures

| Symptom | Cause and fix | Runbook |
|---|---|---|
| The script's status reads failed with `Serial number not read` | The serial read came back empty or with other characters. Run the `ioreg` line from Step 1 by hand on the Mac and compare. | -- |
| The script's status reads failed with `Could not set` | As reasoning, the script ran without root. Set **Run script as signed-in user** to **No**. | -- |
| The script never runs | Microsoft lists three causes: the agent hasn't checked in, the agent isn't installed at `/Library/Intune/Microsoft Intune Agent.app`, or the agent isn't healthy. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| No status appears for the Mac | Microsoft states that a Mac that goes offline before it reports doesn't report the run status. Let the Mac come back online. | -- |
| The name goes back to `Mac-<serial>` after a user changes it | The script runs on a frequency. That's this recipe's design; set **Script frequency** to **Not configured** if users may choose names. | -- |

## See Also

- [macOS Admin Setup Overview](../admin-setup-macos/00-overview.md)—the macOS admin guides and recipes
- [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md)—the ADE enrollment policy fields
- [iOS/iPadOS ADE Enrollment Profile](../admin-setup-ios/03-ade-enrollment-profile.md)—the device name template that iOS/iPadOS has and macOS doesn't
