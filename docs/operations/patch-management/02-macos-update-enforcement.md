---
last_verified: 2026-08-19
review_by: 2026-10-18
applies_to: all
audience: admin
platform: macOS
---

> **Platform applicability:** This guide is macOS-specific (DDM "Software Update Enforce Latest"
> in Intune Settings Catalog; legacy MDM command deprecation + Apple OS 26 removal). For the
> cross-platform overview, see [Patch Management Overview](00-overview.md).
> **Windows:** See [Windows WUfB Rings](01-windows-wufb-rings.md).
> **iOS/iPadOS:** See [iOS Update Lifecycle](03-ios-update-lifecycle.md).
> **Android:** See [Android Patch Delivery](04-android-patch-delivery.md).

# macOS Update Enforcement: DDM Software Update Enforce Latest

This guide is the macOS-specific patch and update enforcement reference. It covers the
**Declarative Device Management (DDM)** "Software Update Enforce Latest" enforcement primitive
configured through Intune Settings Catalog—the only forward-compatible enforcement path for macOS
update enforcement post-Apple-OS-26 release. Legacy MDM commands and configuration profile
payloads (`forceDelayedSoftwareUpdates`, `com.apple.SoftwareUpdate`, `ScheduleOSUpdate`) are
deprecated with the Apple OS 26 releases and become non-functional in all Apple OS 27.0 operating
systems—a two-stage cutover this guide previously collapsed into a single "deprecated and
removed with Apple OS 26" event.

**Source:** [Apple: device management updates](https://support.apple.com/guide/deployment/device-management-updates-depd638aa061/web) (published 2026-06-08) and [Deprecated MDM policies for macOS](https://learn.microsoft.com/en-us/intune/intune-service/protect/deprecated-mdm-policies-macos) (updated 2026-06-22)—the Intune article's own deprecation banner gives no removal date; that absence is stated here, not filled.

For the cross-platform comparison, see [Patch Management Overview](00-overview.md).

<a id="ddm-enforcement"></a>
## DDM Software Update Enforcement

DDM "**Software Update Enforce Latest**" (configured in **Intune Settings Catalog** under macOS
configuration profiles) is the **DDM** declarative-management primitive for macOS update
enforcement. This is the only **forward-compatible** enforcement path post-Apple-OS-26—Apple
deprecates the legacy MDM-command-based enforcement primitives with Apple OS 26, and they become
non-functional in all Apple OS 27.0 operating systems (see
[Deadlines & Cutover Dates](#deadlines-cutover-dates).

**Configuration path (Intune Settings Catalog):**

1. Intune > Devices > macOS > Configuration profiles > Create profile
2. Profile type: **Settings catalog**
3. Add settings > Categories > **Declarative Device Management**
4. Select **Software Update Enforce Latest**.
5. Configure **Delay in Days** and **Install Time**. To enforce one version by a date, create a second
   policy from **Software Update** with **Target OS Version** and **Target Date Time**.
6. Assign to macOS device group

**DDM enforcement model:** The OS itself enforces the target version declaratively. The MDM server
(Intune) declares "device must be on macOS X.Y by date Z" and the OS handles installation,
restart, and user notification per the declared assertion. This differs from legacy MDM command
sending where the server pushed an explicit command to install.

**Eligibility:** The DDM software update policies need macOS 14.0 or later. Intune announced that
its support for the MDM update policies would end shortly after Apple OS 26 releases, so a Mac on
macOS 13 or earlier will have no Intune update policy once that support ends
[HARD-DEADLINE, see Deadlines H2]. Upgrade it to macOS 14 or later. The compliance policy's minimum
OS version marks a device below that version as noncompliant until it is upgraded.

## Deferral vs Enforcement (macOS)

macOS update tooling has historically conflated two distinct primitives:

- **Deferral**—Tenant-side delay before user can install an update. Configured through the legacy
  MDM restriction `forceDelayedSoftwareUpdates` [HARD-DEADLINE—see Deadlines H2] (set in
  configuration profile payload). Pre-Apple-OS-26 this restriction still functions: tenants can
  defer minor updates 1-90 days. Apple OS 26 deprecates this restriction; it becomes non-functional
  once a device is running Apple OS 27.0.
- **Enforcement**—Tenant-side hard requirement that OS install update by deadline.
  Pre-Apple-OS-26 enforcement was through the `ScheduleOSUpdate` MDM command. Post-Apple-OS-26
  enforcement is through DDM "Software Update Enforce Latest" or a Targeted "Software Update"
  policy for one version.

DDM keeps the two primitives separate. The Software Update Settings policy carries the deferral keys
(`MinorPeriodInDays`, `MajorPeriodInDays` and `SystemPeriodInDays`, each 1 to 90 days, on supervised
Macs with macOS 15 or later). The enforcement policies carry the deadline: **Delay in Days** on
Enforce Latest, or **Target Date Time** on a Targeted policy. **Delay in Days** sets only the
enforcement date, not the date that the update is offered to users. Whether the deferrals take effect
while an enforcement is assigned is `[PILOT]`; see
[Mac with Declarative Software Updates](../../recipes/18-mac-ddm-software-updates.md). Tenants
migrating from legacy MDM commands to DDM must plan to retire the deferral-as-restriction pattern and
adopt the DDM policies that replace it (reasoning from the removal dates that Apple lists for the
legacy payload, not a Microsoft or Apple statement).

**Practical implication:** Pre-Apple-OS-26 a tenant could combine `forceDelayedSoftwareUpdates`
(defer-as-restriction) with `ScheduleOSUpdate` (enforce-as-command) for a two-step "delay then
force" pattern. Post-Apple-OS-26, neither primitive functions. DDM has two replacements: Software
Update Settings for the deferral and an enforcement policy for the deadline.

<a id="deadlines-cutover-dates"></a>
## Deadlines & Cutover Dates

The Apple OS 26 release deprecates legacy MDM update primitives, which become non-functional once
a device is running Apple OS 27.0. Tenants must migrate to DDM "Software Update Enforce Latest"
before Apple OS 26 ships.

| Legacy Command / Payload | Status | Forward Path |
|--------------------------|--------|--------------|
| `forceDelayedSoftwareUpdates` (MDM restriction; configuration profile payload) | **[HARD-DEADLINE]** — see callout | DDM Software Update Settings deferral keys (Settings Catalog; Intune maps its "Restrictions, software update delay settings" there) |
| `com.apple.SoftwareUpdate` (configuration profile payload) | **[HARD-DEADLINE]** — see callout | DDM Software Update Settings (Settings Catalog) |
| `ScheduleOSUpdate` (MDM command) | **[HARD-DEADLINE]** — see callout | DDM update enforcement (Apple OS 26 forward) |

> ⚠️ **Hard deadline (Apple OS 26):** forceDelayedSoftwareUpdates, com.apple.SoftwareUpdate
> payload, and ScheduleOSUpdate MDM command are deprecated with the Apple OS 26 releases and
> become non-functional in all Apple OS 27.0 operating systems — a two-stage cutover, not the
> single event this callout previously described. DDM "Software Update Enforce Latest" in Intune
> Settings Catalog is the only forward-compatible enforcement path. Migration MUST land before
> Apple OS 26 release.

**Source:** [Apple: device management updates](https://support.apple.com/guide/deployment/device-management-updates-depd638aa061/web) (published 2026-06-08)

**Cutover summary:**

- **Pre-Apple-OS-26:** Legacy MDM commands continue to function on macOS 13 and earlier. DDM
  "Software Update Enforce Latest" available on macOS 14.0+. Tenants run dual-path during the
  transition.
- **Apple OS 26 GA (target window):** Legacy commands are deprecated at this release but remain
  functional—Apple has published no separate removal date for this stage. Treat this window as
  the deadline to complete migration to DDM Settings Catalog assertions.
- **Apple OS 27.0 (all releases):** Legacy commands become non-functional. Any remaining
  `forceDelayedSoftwareUpdates` / `com.apple.SoftwareUpdate` / `ScheduleOSUpdate` configuration
  profile attachment on Apple OS 27.0 devices loses enforcement effect. DDM Settings Catalog
  assertions are the only enforcement path from this point forward.

## Deprecation Migration: Legacy MDM → DDM

Tenants currently using legacy MDM update primitives must migrate to DDM before Apple OS 26.
Migration plan:

**Step 1—Inventory legacy command usage.** The legacy `forceDelayedSoftwareUpdates`
[HARD-DEADLINE—see Deadlines H2] MDM restriction configured in current macOS configuration
profiles needs to be identified and inventoried. Use Intune > Devices > Configuration profiles >
filter by macOS to find all profiles using the deferral restriction.

**Step 2—Inventory `com.apple.SoftwareUpdate` payload usage.** Configuration profiles deploying
the `com.apple.SoftwareUpdate` payload [HARD-DEADLINE—see Deadlines H2] must be migrated to DDM
Settings Catalog assertions. Profiles using this payload typically configure update server URLs
or update catalog sources.

**Step 3—Inventory `ScheduleOSUpdate` MDM command usage.** The `ScheduleOSUpdate` MDM command
[HARD-DEADLINE—see Deadlines H2] previously used by Intune to push install commands no longer
functions once a device is running Apple OS 27.0 (Apple OS 26 deprecates it but leaves it
functional). Replace with DDM "Software Update Enforce Latest" assertion.

**Step 4—Author the DDM policies.** Create Intune Settings Catalog policies from Software Update
Enforce Latest (**Delay in Days** and **Install Time**) or from Software Update (**Target OS Version**
and **Target Date Time**), and a Software Update Settings policy for the deferrals. Pilot on a test
group before rolling out to production. The device, not a server command, performs the install.

**Step 5—Decommission legacy profiles.** After DDM profiles are deployed and reporting healthy,
decommission the legacy `forceDelayedSoftwareUpdates` / `com.apple.SoftwareUpdate` /
`ScheduleOSUpdate` profiles. Apple OS 26 release is the recommended completion target; Apple OS
27.0 is the hard deadline, since that is when the legacy primitives stop functioning.

**Critical scheduling note:** Migration MUST complete before Apple OS 27.0 ships. Devices
upgrading to Apple OS 27.0 with legacy command profiles still attached silently lose update
enforcement (the legacy commands no-op once the device is on Apple OS 27.0—Apple OS 26
deprecates them but leaves them functional). The failure mode is silent—Intune continues
showing the policy as "deployed" because Intune cannot detect that the MDM command was ignored by
the OS.

## Validation & Reporting

After deploying DDM Settings Catalog profiles, validate enforcement using:

- **Intune > Devices > Monitor > Configuration profiles**—confirm assignment + applicability
  status for each macOS device. The DDM assertion shows as a configuration profile in the
  monitor view.
- **Intune Apple update reports**—Check **Reports** > **Device management** > **Apple updates** for the
  update summary and reports; **Devices** > **Monitor** > **Apple software update failures** for the
  failure reason and the timestamp of the last failure; and the per-device **macOS software updates**
  report for the pending OS version and the install state.
- **macOS device**—System Settings shows the update's deadline to the user while an enforcement is pending. For the full set of
  checks, see the Verification section of
  [Mac with Declarative Software Updates](../../recipes/18-mac-ddm-software-updates.md).

**What breaks if migration is incomplete by Apple OS 27.0:** Devices on Apple OS 27.0 with legacy
`forceDelayedSoftwareUpdates` / `com.apple.SoftwareUpdate` / `ScheduleOSUpdate` profiles attached
lose update-enforcement behavior (Apple OS 26 deprecates these primitives but does not yet disable
them). Intune compliance dashboards continue to show the profiles as deployed (because the
assignment still succeeds), but the OS no longer honors the underlying primitives. Tenants
discover the gap only when devices fall behind on updates without administrator intervention.

## Version History

| Date | Change | Author |
|------|--------|--------|
| 2026-11-25 | Phase 161.6 (UPD-02): scoped DDM correction of the configuration steps, macOS 13 eligibility, the deferral and enforcement comparison, the Forward Path cells, migration Step 4 and the validation bullets; frontmatter dates unchanged | — |

## Related Resources

- [Patch Management Overview](00-overview.md)—Cross-platform comparison + Ring Terminology hub
- [Windows WUfB Rings](01-windows-wufb-rings.md)—Windows forward path
- [iOS Update Lifecycle](03-ios-update-lifecycle.md)—iOS DDM (related Apple platform)
- [Android Patch Delivery](04-android-patch-delivery.md)—Android attestation gate
- [Mac with Declarative Software Updates: Intune Enforcement and Settings](../../recipes/18-mac-ddm-software-updates.md)—pilot-group and broad-group Enforce Latest and Software Update Settings policies

## External References

- [Software Updates Guide for macOS (Microsoft Learn)](https://learn.microsoft.com/en-us/intune/intune-service/protect/software-updates-guide-macos)
- [Deprecated MDM Policies for macOS (Microsoft Learn)](https://learn.microsoft.com/en-us/intune/intune-service/protect/deprecated-mdm-policies-macos)
- [DDM Software Update (Apple Developer)](https://developer.apple.com/documentation/devicemanagement/softwareupdateenforcement)
- [Apple Platform Deployment—Software Update](https://support.apple.com/guide/deployment/software-update-management-depc4c80847a/web)
