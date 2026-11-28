# Style-verify packet, quick 261128-bel

- BASE: db536b6d
- HEAD: a7e65de4f96a385b58501b40553c6111f1eebc52
- Date: 2026-11-28
- Command: `node scratchpad/bel-packet.js` (run from the repository root; extracts each docs edit from 261128-bel-PLAN.md and prints the base and working-file lines that hold its text, with two lines of context on each side)

## Rubric

Each hunk below is a deliberate correction whose intended change is named in its heading. You have no rationale beyond that heading; judge each hunk with its surrounding lines.

For each hunk answer:

1. Did anything beyond the named change move: a dropped condition, a changed actor, number or group, a lost qualifier or tag such as `[PILOT]`, `[ASSUMED]` or a reasoning label?
2. Did any surviving hedge get strengthened, or an expectation become a bare assertion?
3. Did any subject-verb agreement break?

Verdicts: PRESERVED, STRENGTHENED, INVERTED, WEAKENED or DRIFT. PRESERVED means only the named change moved.

Output format: a table `| # | Edit | Verdict | Reason |` listing only the non-PRESERVED hunks, then a final line exactly `TOTALS: hunks=<N> preserved=<P> not_preserved=<K>`.

### 1. R01 docs/recipes/20-mac-microsoft-365-apps.md -- Summary: one MAU profile per Mac, combined or Office-only

#### Before

~~~~
## Summary

Following this recipe yields single-user, ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 with Word, Excel, PowerPoint, Outlook, OneNote, Teams and OneDrive installed by Intune's Microsoft 365 Apps for macOS app type as Required. Five Custom preference profiles configure them and land and are confirmed first. One Microsoft AutoUpdate profile, which this recipe shares with recipe 17's Defender record, keeps them current, and each user is licensed per user in the Microsoft 365 admin center before deployment. This is the design's aim, not an observed result, because no pilot has run the recipe.

> This recipe hasn't been pilot-tested on a device.
~~~~

#### After

~~~~
## Summary

Following this recipe yields single-user, ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 with Word, Excel, PowerPoint, Outlook, OneNote, Teams and OneDrive installed by Intune's Microsoft 365 Apps for macOS app type as Required. Five Custom preference profiles configure them and land and are confirmed first. One Microsoft AutoUpdate profile on each Mac keeps them current: the combined profile that this recipe shares with recipe 17's Defender record on a Mac that runs Defender, or an Office-only profile on a Mac that doesn't. Each user is licensed per user in the Microsoft 365 admin center before deployment. This is the design's aim, not an observed result, because no pilot has run the recipe.

> This recipe hasn't been pilot-tested on a device.
~~~~

### 2. R02 docs/recipes/20-mac-microsoft-365-apps.md -- Prerequisites: three static groups, OFFICE_PROFILES_GROUP added

#### Before

~~~~
- **macOS 15, 26 or 27 as the fleet floor.** This is the recipe's design choice, following [recipe 17](17-mac-defender-for-endpoint.md). Microsoft's [Overview of Office for Mac](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/overview) page (page date 2026-02-23) says "Office for Mac is supported on the three most recent versions of macOS." Microsoft's [certificate update](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/certificate-update-mac-ios) page (page date 2026-05-13) gives the Office for Mac version floor in one table row: "| macOS | macOS 12 (Monterey) or later | 16.83 |". The fleet floor clears that row, and the older floors that other Microsoft pages print are in the configuration guide.
- **ADE enrollment and Intune management.** The recipe targets Macs that enroll through Automated Device Enrollment and that Intune manages. A Mac that Intune doesn't manage is outside this recipe.
- **Two device groups that you maintain.** `<PROFILES_GROUP>` is the group of Macs that receives the profiles first, and `<OFFICE_APP_GROUP>` is the group of Macs that receives the app after you confirm them (this recipe's design; [recipe 17](17-mac-defender-for-endpoint.md) defines `<PROFILES_GROUP>` for Defender). `<OFFICE_APP_GROUP>` is an assigned (static) device group, and it holds only pilot Macs until the pilot passes, because Step 8 excludes it from the existing Microsoft AutoUpdate profile during the pilot.
- **A Microsoft 365 license for each user.** Microsoft's [Overview of activation for Office for Mac](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/overview-of-activation-for-office-for-mac) page (page date 2026-09-17) says to assign the license "for Office before you deploy Office to your Mac users." Microsoft's [deploy from the Mac App Store](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-mac-app-store) page (page date 2026-10-09) says "Some Microsoft 365 (and Office 365) subscriptions don't include access to downloadable Office apps. For example, the Office 365 E1 and Microsoft 365 Business Basic plans." The decision block that follows this list asks which plan your users hold.
- **The Microsoft AutoUpdate content delivery endpoint on the safe list.** Microsoft's [organization-specific updates](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-configure-organization-specific-updates) page (page date 2023-06-10) says "Microsoft AutoUpdate (MAU) now uses a new CDN endpoint: `https://res.public.onecdn.static.microsoft/mro1cdnstorage/`" and "To ensure updates are successfully discovered and applied on macOS devices, this endpoint should be added to your organization's safe list." Microsoft's [network requests](https://learn.microsoft.com/en-us/microsoft-365/enterprise/network-requests-in-office-2016-for-mac) page (page date 2024-06-26) lists the row "Enhanced content delivery network (CDN) for Microsoft AutoUpdate updates". Check the endpoint beside any Defender network protection rule that you run (reasoning, not a Microsoft statement).
~~~~

#### After

~~~~
- **macOS 15, 26 or 27 as the fleet floor.** This is the recipe's design choice, following [recipe 17](17-mac-defender-for-endpoint.md). Microsoft's [Overview of Office for Mac](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/overview) page (page date 2026-02-23) says "Office for Mac is supported on the three most recent versions of macOS." Microsoft's [certificate update](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/certificate-update-mac-ios) page (page date 2026-05-13) gives the Office for Mac version floor in one table row: "| macOS | macOS 12 (Monterey) or later | 16.83 |". The fleet floor clears that row, and the older floors that other Microsoft pages print are in the configuration guide.
- **ADE enrollment and Intune management.** The recipe targets Macs that enroll through Automated Device Enrollment and that Intune manages. A Mac that Intune doesn't manage is outside this recipe.
- **Three device groups that you maintain.** `<PROFILES_GROUP>` is the group that [recipe 17](17-mac-defender-for-endpoint.md) defines for Defender: it holds the Macs that run Defender and gives them their profiles first. `<OFFICE_PROFILES_GROUP>` gives the profiles first to Macs that don't run Defender, and `<OFFICE_APP_GROUP>` is the group of Macs that receives the app after you confirm the profiles (this recipe's design). A Mac that gets Office is in `<PROFILES_GROUP>` or in `<OFFICE_PROFILES_GROUP>`, never both, except while it moves between them as Step 10 says. All three are assigned (static) device groups, because Step 8 uses each one as an excluded group. `<OFFICE_APP_GROUP>` holds only pilot Macs until the pilot passes, because Step 8 excludes it from the existing Microsoft AutoUpdate profile during the pilot, and `<OFFICE_PROFILES_GROUP>` does too, because the Office-only profile reaches every Mac in it.
- **A Microsoft 365 license for each user.** Microsoft's [Overview of activation for Office for Mac](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/overview-of-activation-for-office-for-mac) page (page date 2026-09-17) says to assign the license "for Office before you deploy Office to your Mac users." Microsoft's [deploy from the Mac App Store](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-mac-app-store) page (page date 2026-10-09) says "Some Microsoft 365 (and Office 365) subscriptions don't include access to downloadable Office apps. For example, the Office 365 E1 and Microsoft 365 Business Basic plans." The decision block that follows this list asks which plan your users hold.
- **The Microsoft AutoUpdate content delivery endpoint on the safe list.** Microsoft's [organization-specific updates](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-configure-organization-specific-updates) page (page date 2023-06-10) says "Microsoft AutoUpdate (MAU) now uses a new CDN endpoint: `https://res.public.onecdn.static.microsoft/mro1cdnstorage/`" and "To ensure updates are successfully discovered and applied on macOS devices, this endpoint should be added to your organization's safe list." Microsoft's [network requests](https://learn.microsoft.com/en-us/microsoft-365/enterprise/network-requests-in-office-2016-for-mac) page (page date 2024-06-26) lists the row "Enhanced content delivery network (CDN) for Microsoft AutoUpdate updates". Check the endpoint beside any Defender network protection rule that you run (reasoning, not a Microsoft statement).
~~~~

### 3. R03 docs/recipes/20-mac-microsoft-365-apps.md -- Callout: each Mac gets one of the two MAU profiles

#### Before

~~~~
| **Shared or multi-user Macs** | This recipe covers single-user Macs only, and it gives no procedure for a Mac that several people share. | Build a separate design for those Macs. |
| **Mac App Store copies of the apps** | Microsoft's [deploy from the Mac App Store](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-mac-app-store) page (page date 2026-10-09) says "it's the sole responsibility of the App Store to keep those apps up to date." | Check each Mac for an App Store copy in Step 2 before the suite goes to it. |
| **A second Microsoft AutoUpdate profile on a Mac that already has one** | [Recipe 17](17-mac-defender-for-endpoint.md) tags two profiles that share one identifier `[ASSUMED]`, because no Microsoft text says how macOS or Intune treats them. | Edit the one profile, as Step 4 says. |
| **Teams updates through Microsoft AutoUpdate** | Microsoft's [msupdate](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/update-office-for-mac-using-msupdate) page (page date 2026-09-17) says "you can't use msupdate to have MAU manage updates for Teams, because Teams doesn't provide admins the ability to deploy and manage updates." | Add no Teams record to the Microsoft AutoUpdate profile, as Step 4 says. |
| **OneDrive's `OpenAtLogin` setting** | Microsoft's [OneDrive deployment](https://learn.microsoft.com/en-us/sharepoint/deploy-and-configure-on-macos) page (page date 2026-09-29) says "The OpenAtLogin setting will be deprecated with Sync app 24.113." | Use the background-services profile in Step 7. |
~~~~

#### After

~~~~
| **Shared or multi-user Macs** | This recipe covers single-user Macs only, and it gives no procedure for a Mac that several people share. | Build a separate design for those Macs. |
| **Mac App Store copies of the apps** | Microsoft's [deploy from the Mac App Store](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-mac-app-store) page (page date 2026-10-09) says "it's the sole responsibility of the App Store to keep those apps up to date." | Check each Mac for an App Store copy in Step 2 before the suite goes to it. |
| **A second Microsoft AutoUpdate profile on a Mac that already has one** | [Recipe 17](17-mac-defender-for-endpoint.md) tags two profiles that share one identifier `[ASSUMED]`, because no Microsoft text says how macOS or Intune treats them. | Edit the one profile, as Step 4 says, and give each Mac only one of the two profiles that Step 8 assigns. |
| **Teams updates through Microsoft AutoUpdate** | Microsoft's [msupdate](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/update-office-for-mac-using-msupdate) page (page date 2026-09-17) says "you can't use msupdate to have MAU manage updates for Teams, because Teams doesn't provide admins the ability to deploy and manage updates." | Add no Teams record to the Microsoft AutoUpdate profile, as Step 4 says. |
| **OneDrive's `OpenAtLogin` setting** | Microsoft's [OneDrive deployment](https://learn.microsoft.com/en-us/sharepoint/deploy-and-configure-on-macos) page (page date 2026-09-29) says "The OpenAtLogin setting will be deprecated with Sync app 24.113." | Use the background-services profile in Step 7. |
~~~~

### 4. R04 docs/recipes/20-mac-microsoft-365-apps.md -- second Step 3 lead-in asks which MAU profiles and which Macs each reaches

#### Before

~~~~
| None | No Mac has both. No Mac's Office updates can be masked today (reasoning, not a Microsoft statement). | Reading: not taken; no Mac has both. |

> **Ask the admin:** Which Macs does the combined Microsoft AutoUpdate profile reach, and when do you extend the existing profile?

| Option | When to choose | Recorded as |
~~~~

#### After

~~~~
| None | No Mac has both. No Mac's Office updates can be masked today (reasoning, not a Microsoft statement). | Reading: not taken; no Mac has both. |

> **Ask the admin:** Which Microsoft AutoUpdate profiles do you build, which Macs does each one reach, and when do you extend the existing profile?

| Option | When to choose | Recorded as |
~~~~

### 5. R05 docs/recipes/20-mac-microsoft-365-apps.md -- reach table: two-profile default, extend-only, Office-only rows replace the extend and create rows

#### Before

~~~~
| Option | When to choose | Recorded as |
|---|---|---|
| Extend the existing profile in place (this recipe's design default when one exists; the basis is Microsoft's instruction to combine settings in one managed profile) | Recipe 17's profile already reaches `<PROFILES_GROUP>`. Pilot a copy on `<OFFICE_APP_GROUP>` first, as Step 8 says, then edit the existing profile once. That edit reaches every Mac in both groups, Defender Macs included (reasoning, not a Microsoft statement). | Microsoft AutoUpdate profile: extended in place; assigned to `<PROFILES_GROUP>` and `<OFFICE_APP_GROUP>`; piloted as a copy, then edited after the reading. |
| Create the profile (no existing profile) | No Microsoft AutoUpdate profile reaches these Macs. Step 4 builds it from Microsoft's global profile. | Microsoft AutoUpdate profile: new; assigned to `<PROFILES_GROUP>` and `<OFFICE_APP_GROUP>`. |
| Hold the edit | You haven't confirmed which Macs `<PROFILES_GROUP>` reaches, or the Step 3 reading isn't done. | Microsoft AutoUpdate profile: unchanged until the reach and the reading are confirmed. |

~~~~

#### After

~~~~
| Option | When to choose | Recorded as |
|---|---|---|
| Extend the existing profile in place and add the Office-only profile (this recipe's design default when one exists; the basis is Microsoft's instruction to combine settings in one managed profile, applied only to the Macs that run Defender) | Recipe 17's profile already reaches `<PROFILES_GROUP>`, and some Macs that get Office don't run Defender, for example while Defender is a proof of concept. Pilot a copy on `<OFFICE_APP_GROUP>` first, as Step 8 says, then edit the existing profile once. That edit reaches every Mac in `<PROFILES_GROUP>`, including Defender Macs that never get Office. The Office-only profile goes to `<OFFICE_PROFILES_GROUP>` with `<PROFILES_GROUP>` excluded, so each Mac gets one of the two (reasoning, not a Microsoft statement). | Microsoft AutoUpdate profiles: combined, extended in place, assigned to `<PROFILES_GROUP>`, piloted as a copy, then edited after the reading; Office-only, new, assigned to `<OFFICE_PROFILES_GROUP>` with `<PROFILES_GROUP>` excluded. |
| Extend the existing profile in place only | Every Mac that gets Office runs Defender and is in `<PROFILES_GROUP>`. Pilot a copy on `<OFFICE_APP_GROUP>` first, as Step 8 says, then edit the existing profile once. That edit reaches every Mac in `<PROFILES_GROUP>`, including Defender Macs that never get Office (reasoning, not a Microsoft statement). | Microsoft AutoUpdate profiles: combined, extended in place, assigned to `<PROFILES_GROUP>`, piloted as a copy, then edited after the reading; no Office-only profile. |
| Create the Office-only profile (no existing profile) | No Microsoft AutoUpdate profile reaches these Macs, and no Mac runs recipe 17's Defender. Step 4 builds the profile from Microsoft's global profile without Defender's record. | Microsoft AutoUpdate profiles: Office-only, new, assigned to `<OFFICE_PROFILES_GROUP>`; `<PROFILES_GROUP>` excluded once recipe 17 creates it. |
| Hold the edit | You haven't confirmed which Macs `<PROFILES_GROUP>` reaches, or the Step 3 reading isn't done. | Microsoft AutoUpdate profile: unchanged until the reach and the reading are confirmed. |

~~~~

### 6. R06 docs/recipes/20-mac-microsoft-365-apps.md -- single-Mac note paragraph 1: group membership, copy skip, Office-only reaches no Mac yet

#### Before

~~~~
| Hold the edit | You haven't confirmed which Macs `<PROFILES_GROUP>` reaches, or the Step 3 reading isn't done. | Microsoft AutoUpdate profile: unchanged until the reach and the reading are confirmed. |

If the pilot Mac is the only Mac that Intune manages, it's the only member of both `<PROFILES_GROUP>` and `<OFFICE_APP_GROUP>`. In the first table, choose "The pilot Mac" if it has recipe 17's profile, and take the reading after Step 10, once the pilot user has opened each of the five apps. Choose "None" if it doesn't have recipe 17's profile. In the second table, when the pilot Mac has recipe 17's profile, "Extend the existing profile in place" reaches only that Mac, so Step 8's pilot copy protects no other Mac and you can skip it (reasoning, not a Microsoft statement).

Without the copy, keep this order: Step 10 installs the suite, the pilot user opens each of the five apps, you take the reading, and then you edit the existing profile once. For the edit, follow Step 8's closing paragraph without the copy or the exclusion: change the existing profile's file so its inner payload holds the keys that Step 4 builds, keep the file's outer and inner `PayloadIdentifier` and `PayloadUUID` values, upload it to the existing profile and add `<OFFICE_APP_GROUP>` to its included groups. Check it the way Step 9 checks the copy, before Verification. Record the route as extended in place and edited once after the reading (reasoning, not a Microsoft statement).
~~~~

#### After

~~~~
| Hold the edit | You haven't confirmed which Macs `<PROFILES_GROUP>` reaches, or the Step 3 reading isn't done. | Microsoft AutoUpdate profile: unchanged until the reach and the reading are confirmed. |

If the pilot Mac is the only Mac that Intune manages, it's the only member of `<OFFICE_APP_GROUP>`, and of `<PROFILES_GROUP>` if it has recipe 17's profile. In the first table, choose "The pilot Mac" if it has recipe 17's profile, and take the reading after Step 10, once the pilot user has opened each of the five apps. Choose "None" if it doesn't have recipe 17's profile. In the second table, when the pilot Mac has recipe 17's profile, the edit that the first two rows make to the existing profile reaches only that Mac, so Step 8's pilot copy protects no other Mac and you can skip it (reasoning, not a Microsoft statement). Choose the first row if Macs without Defender get Office later: the Office-only profile then reaches no Mac until a Mac without Defender joins `<OFFICE_PROFILES_GROUP>` (reasoning, not a Microsoft statement).

Without the copy, keep this order: Step 10 installs the suite, the pilot user opens each of the five apps, you take the reading, and then you edit the existing profile once. For the edit, follow Step 8's closing paragraph without the copy or the exclusion: change the existing profile's file so its inner payload holds the keys that Step 4 builds, keep the file's outer and inner `PayloadIdentifier` and `PayloadUUID` values and upload it to the existing profile, which keeps `<PROFILES_GROUP>` as its only included group. Check it the way Step 9 checks the copy, before Verification. Record the route as extended in place and edited once after the reading (reasoning, not a Microsoft statement).
~~~~

### 7. R07 docs/recipes/20-mac-microsoft-365-apps.md -- single-Mac note paragraph 2: the edit adds no OFFICE_APP_GROUP include

#### Before

~~~~
If the pilot Mac is the only Mac that Intune manages, it's the only member of both `<PROFILES_GROUP>` and `<OFFICE_APP_GROUP>`. In the first table, choose "The pilot Mac" if it has recipe 17's profile, and take the reading after Step 10, once the pilot user has opened each of the five apps. Choose "None" if it doesn't have recipe 17's profile. In the second table, when the pilot Mac has recipe 17's profile, "Extend the existing profile in place" reaches only that Mac, so Step 8's pilot copy protects no other Mac and you can skip it (reasoning, not a Microsoft statement).

Without the copy, keep this order: Step 10 installs the suite, the pilot user opens each of the five apps, you take the reading, and then you edit the existing profile once. For the edit, follow Step 8's closing paragraph without the copy or the exclusion: change the existing profile's file so its inner payload holds the keys that Step 4 builds, keep the file's outer and inner `PayloadIdentifier` and `PayloadUUID` values, upload it to the existing profile and add `<OFFICE_APP_GROUP>` to its included groups. Check it the way Step 9 checks the copy, before Verification. Record the route as extended in place and edited once after the reading (reasoning, not a Microsoft statement).

Save the existing profile's file before the edit, because without a copy, rung 4's route after the cutover, re-uploading the previous file (`[PILOT]`), is the only way back, and a re-upload doesn't turn off a deadline, so use rung 2 first for that. If you set deadline keys and the pilot Mac hosts other pilot tests, leave them out of this edit until those tests end, then add them in a second edit, as the per-app deadline row does for the copy. This holds only while the pilot Mac is the only Mac that Intune manages; if another Mac joins either group before the edit, pilot the copy as Step 8 says (reasoning, not a Microsoft statement).
~~~~

#### After

~~~~
If the pilot Mac is the only Mac that Intune manages, it's the only member of `<OFFICE_APP_GROUP>`, and of `<PROFILES_GROUP>` if it has recipe 17's profile. In the first table, choose "The pilot Mac" if it has recipe 17's profile, and take the reading after Step 10, once the pilot user has opened each of the five apps. Choose "None" if it doesn't have recipe 17's profile. In the second table, when the pilot Mac has recipe 17's profile, the edit that the first two rows make to the existing profile reaches only that Mac, so Step 8's pilot copy protects no other Mac and you can skip it (reasoning, not a Microsoft statement). Choose the first row if Macs without Defender get Office later: the Office-only profile then reaches no Mac until a Mac without Defender joins `<OFFICE_PROFILES_GROUP>` (reasoning, not a Microsoft statement).

Without the copy, keep this order: Step 10 installs the suite, the pilot user opens each of the five apps, you take the reading, and then you edit the existing profile once. For the edit, follow Step 8's closing paragraph without the copy or the exclusion: change the existing profile's file so its inner payload holds the keys that Step 4 builds, keep the file's outer and inner `PayloadIdentifier` and `PayloadUUID` values and upload it to the existing profile, which keeps `<PROFILES_GROUP>` as its only included group. Check it the way Step 9 checks the copy, before Verification. Record the route as extended in place and edited once after the reading (reasoning, not a Microsoft statement).

Save the existing profile's file before the edit, because without a copy, rung 4's route after the cutover, re-uploading the previous file (`[PILOT]`), is the only way back, and a re-upload doesn't turn off a deadline, so use rung 2 first for that. If you set deadline keys and the pilot Mac hosts other pilot tests, leave them out of this edit until those tests end, then add them in a second edit, as the per-app deadline row does for the copy. This holds only while the pilot Mac is the only Mac that Intune manages; if another Mac joins either group before the edit, pilot the copy as Step 8 says (reasoning, not a Microsoft statement).
~~~~

### 8. R08 docs/recipes/20-mac-microsoft-365-apps.md -- Step 4 build sources for the two profiles

#### Before

~~~~
### Step 4: Extend the Microsoft AutoUpdate profile

Build the profile from Microsoft's global Intune profile, or from recipe 17's profile when you extend it. Microsoft's [Defender updates](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) page (page date 2026-09-18) says "For Intune, use the following complete configuration profile to configure global MAU settings:" and "To configure a global channel and a Defender-specific override, combine both settings in one managed profile." The result is one profile that holds the global keys, Defender's record and the Office records. On a Mac that already has recipe 17's profile, this step edits that profile in place and uploads no second one. During the pilot, a copy goes only to `<OFFICE_APP_GROUP>`, which the existing profile excludes, as Step 8 says. Whether Intune lets you replace the uploaded file in place is `[PILOT]`. The only replace statement in the saved sources is the preference-file template's, "open the list file in another editor, and then reupload the file in Intune."

Microsoft prints each part but no assembled profile. Copy Microsoft's profile, change its inner payload so it holds these keys, and keep the rest. Where Microsoft's print already has one of these keys, change that value in place and don't add a second copy: its `DisableInsiderCheckbox` prints false, and this recipe sets true. Where the profile already has an `Applications` dictionary, add the Office records inside it and don't add a second `Applications` dictionary (reasoning: a property list dictionary holds each key once; not a Microsoft statement). A `WDAV00` record on a Mac without Defender is `[ASSUMED]` harmless. Microsoft's print carries the payload type `com.microsoft.autoupdate2` and the scope `System`.
~~~~

#### After

~~~~
### Step 4: Extend the Microsoft AutoUpdate profile

Build the combined profile from recipe 17's profile when you extend it, and the Office-only profile from Microsoft's global Intune profile. Microsoft's [Defender updates](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) page (page date 2026-09-18) says "For Intune, use the following complete configuration profile to configure global MAU settings:" and "To configure a global channel and a Defender-specific override, combine both settings in one managed profile." The combined profile holds the global keys, Defender's record and the Office records, for the Macs that run Defender. The Office-only profile holds the same global keys and Office records without Defender's record, for the Macs that don't (this recipe's design; Step 3's second decision block chooses which ones you build). On a Mac that already has recipe 17's profile, this step edits that profile in place and gives the Mac no second one. During the pilot, a copy goes only to `<OFFICE_APP_GROUP>`, which the existing profile excludes, as Step 8 says. Whether Intune lets you replace the uploaded file in place is `[PILOT]`. The only replace statement in the saved sources is the preference-file template's, "open the list file in another editor, and then reupload the file in Intune."

Microsoft prints each part but no assembled profile. Copy Microsoft's profile, change its inner payload so it holds these keys, and keep the rest. Where Microsoft's print already has one of these keys, change that value in place and don't add a second copy: its `DisableInsiderCheckbox` prints false, and this recipe sets true. Where the profile already has an `Applications` dictionary, add the Office records inside it and don't add a second `Applications` dictionary (reasoning: a property list dictionary holds each key once; not a Microsoft statement). A `WDAV00` record on a Mac without Defender is `[ASSUMED]` harmless, and the Office-only profile leaves it out. Microsoft's print carries the payload type `com.microsoft.autoupdate2` and the scope `System`.
~~~~

### 9. R09 docs/recipes/20-mac-microsoft-365-apps.md -- Step 4 result sentence names both profiles and their Macs

#### Before

~~~~
### Step 4: Extend the Microsoft AutoUpdate profile

Build the profile from Microsoft's global Intune profile, or from recipe 17's profile when you extend it. Microsoft's [Defender updates](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) page (page date 2026-09-18) says "For Intune, use the following complete configuration profile to configure global MAU settings:" and "To configure a global channel and a Defender-specific override, combine both settings in one managed profile." The result is one profile that holds the global keys, Defender's record and the Office records. On a Mac that already has recipe 17's profile, this step edits that profile in place and uploads no second one. During the pilot, a copy goes only to `<OFFICE_APP_GROUP>`, which the existing profile excludes, as Step 8 says. Whether Intune lets you replace the uploaded file in place is `[PILOT]`. The only replace statement in the saved sources is the preference-file template's, "open the list file in another editor, and then reupload the file in Intune."

Microsoft prints each part but no assembled profile. Copy Microsoft's profile, change its inner payload so it holds these keys, and keep the rest. Where Microsoft's print already has one of these keys, change that value in place and don't add a second copy: its `DisableInsiderCheckbox` prints false, and this recipe sets true. Where the profile already has an `Applications` dictionary, add the Office records inside it and don't add a second `Applications` dictionary (reasoning: a property list dictionary holds each key once; not a Microsoft statement). A `WDAV00` record on a Mac without Defender is `[ASSUMED]` harmless. Microsoft's print carries the payload type `com.microsoft.autoupdate2` and the scope `System`.
~~~~

#### After

~~~~
### Step 4: Extend the Microsoft AutoUpdate profile

Build the combined profile from recipe 17's profile when you extend it, and the Office-only profile from Microsoft's global Intune profile. Microsoft's [Defender updates](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) page (page date 2026-09-18) says "For Intune, use the following complete configuration profile to configure global MAU settings:" and "To configure a global channel and a Defender-specific override, combine both settings in one managed profile." The combined profile holds the global keys, Defender's record and the Office records, for the Macs that run Defender. The Office-only profile holds the same global keys and Office records without Defender's record, for the Macs that don't (this recipe's design; Step 3's second decision block chooses which ones you build). On a Mac that already has recipe 17's profile, this step edits that profile in place and gives the Mac no second one. During the pilot, a copy goes only to `<OFFICE_APP_GROUP>`, which the existing profile excludes, as Step 8 says. Whether Intune lets you replace the uploaded file in place is `[PILOT]`. The only replace statement in the saved sources is the preference-file template's, "open the list file in another editor, and then reupload the file in Intune."

Microsoft prints each part but no assembled profile. Copy Microsoft's profile, change its inner payload so it holds these keys, and keep the rest. Where Microsoft's print already has one of these keys, change that value in place and don't add a second copy: its `DisableInsiderCheckbox` prints false, and this recipe sets true. Where the profile already has an `Applications` dictionary, add the Office records inside it and don't add a second `Applications` dictionary (reasoning: a property list dictionary holds each key once; not a Microsoft statement). A `WDAV00` record on a Mac without Defender is `[ASSUMED]` harmless, and the Office-only profile leaves it out. Microsoft's print carries the payload type `com.microsoft.autoupdate2` and the scope `System`.
~~~~

### 10. R10 docs/recipes/20-mac-microsoft-365-apps.md -- WDAV00 sentence notes the Office-only profile leaves it out

#### Before

~~~~
Build the profile from Microsoft's global Intune profile, or from recipe 17's profile when you extend it. Microsoft's [Defender updates](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) page (page date 2026-09-18) says "For Intune, use the following complete configuration profile to configure global MAU settings:" and "To configure a global channel and a Defender-specific override, combine both settings in one managed profile." The result is one profile that holds the global keys, Defender's record and the Office records. On a Mac that already has recipe 17's profile, this step edits that profile in place and uploads no second one. During the pilot, a copy goes only to `<OFFICE_APP_GROUP>`, which the existing profile excludes, as Step 8 says. Whether Intune lets you replace the uploaded file in place is `[PILOT]`. The only replace statement in the saved sources is the preference-file template's, "open the list file in another editor, and then reupload the file in Intune."

Microsoft prints each part but no assembled profile. Copy Microsoft's profile, change its inner payload so it holds these keys, and keep the rest. Where Microsoft's print already has one of these keys, change that value in place and don't add a second copy: its `DisableInsiderCheckbox` prints false, and this recipe sets true. Where the profile already has an `Applications` dictionary, add the Office records inside it and don't add a second `Applications` dictionary (reasoning: a property list dictionary holds each key once; not a Microsoft statement). A `WDAV00` record on a Mac without Defender is `[ASSUMED]` harmless. Microsoft's print carries the payload type `com.microsoft.autoupdate2` and the scope `System`.

```xml
~~~~

#### After

~~~~
Build the combined profile from recipe 17's profile when you extend it, and the Office-only profile from Microsoft's global Intune profile. Microsoft's [Defender updates](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) page (page date 2026-09-18) says "For Intune, use the following complete configuration profile to configure global MAU settings:" and "To configure a global channel and a Defender-specific override, combine both settings in one managed profile." The combined profile holds the global keys, Defender's record and the Office records, for the Macs that run Defender. The Office-only profile holds the same global keys and Office records without Defender's record, for the Macs that don't (this recipe's design; Step 3's second decision block chooses which ones you build). On a Mac that already has recipe 17's profile, this step edits that profile in place and gives the Mac no second one. During the pilot, a copy goes only to `<OFFICE_APP_GROUP>`, which the existing profile excludes, as Step 8 says. Whether Intune lets you replace the uploaded file in place is `[PILOT]`. The only replace statement in the saved sources is the preference-file template's, "open the list file in another editor, and then reupload the file in Intune."

Microsoft prints each part but no assembled profile. Copy Microsoft's profile, change its inner payload so it holds these keys, and keep the rest. Where Microsoft's print already has one of these keys, change that value in place and don't add a second copy: its `DisableInsiderCheckbox` prints false, and this recipe sets true. Where the profile already has an `Applications` dictionary, add the Office records inside it and don't add a second `Applications` dictionary (reasoning: a property list dictionary holds each key once; not a Microsoft statement). A `WDAV00` record on a Mac without Defender is `[ASSUMED]` harmless, and the Office-only profile leaves it out. Microsoft's print carries the payload type `com.microsoft.autoupdate2` and the scope `System`.

```xml
~~~~

### 11. R11 docs/recipes/20-mac-microsoft-365-apps.md -- Office-only variant drops the nine Defender lines and takes its own identifiers

#### Before

~~~~
```

The Defender record is the one recipe 17 prints, unchanged, and it carries no deadline key. The Word record repeats for the other four Office apps, each with its own path and identifier:

| App | Record key | `Application ID` | `App Domain` |
~~~~

#### After

~~~~
```

The Defender record is the one recipe 17 prints, unchanged, and it carries no deadline key. For the Office-only profile, drop the `<key>/Applications/Microsoft Defender.app</key>` line and the `<dict>` block that follows it through its closing `</dict>`, nine lines in all, and keep every other line. That profile is a new file, and Microsoft's global profile prints the same outer `PayloadIdentifier` and `PayloadUUID` that recipe 17's profile carries, as recipe 17 says, so give it its own values, as Step 8 says. The Word record repeats for the other four Office apps, each with its own path and identifier:

| App | Record key | `Application ID` | `App Domain` |
~~~~

### 12. R12 docs/recipes/20-mac-microsoft-365-apps.md -- Step 8 identifiers paragraph: Office-only is a new file, six in the tenant, five per Mac

#### Before

~~~~
### Step 8: Create and assign the five profiles

Create one Templates > Custom profile on the device channel for each of the five preference domains. [Recipe 17's Step 6](17-mac-defender-for-endpoint.md#step-6-create-the-profiles-and-assign-the-profiles-only-group) gives the click path: the same text goes in **Name** and **Configuration profile name**, and each profile takes its own file. Give each new file its own reverse-DNS `PayloadIdentifier` and a fresh `PayloadUUID` from `uuidgen`, and check every one of the five `.mobileconfig` files with `plutil -lint` before you upload it. An existing Microsoft AutoUpdate profile keeps the identifiers it has.

Microsoft prints a complete preference profile only for Microsoft AutoUpdate (its OneDrive page also prints a complete background-services profile, a different payload type covered above). For the Office, Outlook and OneDrive profiles, start from that profile's wrapper, set the preference domain as the payload type, and replace its keys with the keys from Steps 5 to 7. That the wrapper uses the preference domain as the payload type, as Microsoft's MAU print does, is `[ASSUMED]`, because no saved source prints a wrapper for these three domains. Microsoft's [deploy preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-preferences-for-office-for-mac) page (page date 2024-05-12) says "Most app preferences can be deployed through Configuration Profiles or a Mobile Device Management (MDM) server." and Microsoft's Outlook page points to a Configuration Profile with the words "use a Configuration Profile."
~~~~

#### After

~~~~
### Step 8: Create and assign the five profiles

Create one Templates > Custom profile on the device channel for each of the five preference domains. [Recipe 17's Step 6](17-mac-defender-for-endpoint.md#step-6-create-the-profiles-and-assign-the-profiles-only-group) gives the click path: the same text goes in **Name** and **Configuration profile name**, and each profile takes its own file. Give each new file its own reverse-DNS `PayloadIdentifier` and a fresh `PayloadUUID` from `uuidgen`, and check every `.mobileconfig` file with `plutil -lint` before you upload it. An existing Microsoft AutoUpdate profile keeps the identifiers it has, and the Office-only profile is a new file. If Step 3 chose two Microsoft AutoUpdate profiles, `com.microsoft.autoupdate2` has two, assigned so that each Mac gets one, and the tenant holds six profiles while each Mac gets five.

Microsoft prints a complete preference profile only for Microsoft AutoUpdate (its OneDrive page also prints a complete background-services profile, a different payload type covered above). For the Office, Outlook and OneDrive profiles, start from that profile's wrapper, set the preference domain as the payload type, and replace its keys with the keys from Steps 5 to 7. That the wrapper uses the preference domain as the payload type, as Microsoft's MAU print does, is `[ASSUMED]`, because no saved source prints a wrapper for these three domains. Microsoft's [deploy preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-preferences-for-office-for-mac) page (page date 2024-05-12) says "Most app preferences can be deployed through Configuration Profiles or a Mobile Device Management (MDM) server." and Microsoft's Outlook page points to a Configuration Profile with the words "use a Configuration Profile."
~~~~

### 13. R13 docs/recipes/20-mac-microsoft-365-apps.md -- Step 8 table: combined row on PROFILES_GROUP only, new Office-only row

#### Before

~~~~
| Name and Configuration profile name | Preference domain | Assign to |
|---|---|---|
| `Microsoft AutoUpdate` | `com.microsoft.autoupdate2` | `<PROFILES_GROUP>` and `<OFFICE_APP_GROUP>` (during the pilot: the copy to `<OFFICE_APP_GROUP>`, the existing profile excluding it) |
| `Microsoft Office Suite` | `com.microsoft.office` | `<OFFICE_APP_GROUP>` |
| `Microsoft Outlook` | `com.microsoft.Outlook` | `<OFFICE_APP_GROUP>` |
~~~~

#### After

~~~~
| Name and Configuration profile name | Preference domain | Assign to |
|---|---|---|
| `Microsoft AutoUpdate` | `com.microsoft.autoupdate2` | `<PROFILES_GROUP>` (during the pilot: the copy to `<OFFICE_APP_GROUP>` with `<OFFICE_PROFILES_GROUP>` excluded, the existing profile excluding `<OFFICE_APP_GROUP>`) |
| `Microsoft AutoUpdate - Office Only` | `com.microsoft.autoupdate2` | `<OFFICE_PROFILES_GROUP>`, with `<PROFILES_GROUP>` excluded |
| `Microsoft Office Suite` | `com.microsoft.office` | `<OFFICE_APP_GROUP>` |
| `Microsoft Outlook` | `com.microsoft.Outlook` | `<OFFICE_APP_GROUP>` |
~~~~

### 14. R14 docs/recipes/20-mac-microsoft-365-apps.md -- Step 8: build the chosen rows; no Mac gets a second profile for a domain

#### Before

~~~~
| `Microsoft OneDrive Background Services` | `com.apple.servicemanagement` | `<OFFICE_APP_GROUP>` |

These names are this recipe's choice. Assign each profile to the pilot Macs first, as Step 9 says, and make no second profile for a domain that already has one.

On a Mac that has recipe 17's Microsoft AutoUpdate profile, pilot the combined profile as a copy. Microsoft's [assign device profiles](https://learn.microsoft.com/en-us/intune/device-configuration/assign-device-profile) page (page date 2026-06-10) says "Assigning a policy to a static device group and excluding a different static device group is supported." On the pilot-Mac branch of Step 3, run the three steps below only after the Step 3 reading, as Step 9 says.
~~~~

#### After

~~~~
| `Microsoft OneDrive Background Services` | `com.apple.servicemanagement` | `<OFFICE_APP_GROUP>` |

These names are this recipe's choice. Build the Microsoft AutoUpdate rows that Step 3's second decision block chose. Assign each profile to the pilot Macs first, as Step 9 says, and give no Mac a second profile for any domain.

On a Mac that has recipe 17's Microsoft AutoUpdate profile, pilot the combined profile as a copy. Microsoft's [assign device profiles](https://learn.microsoft.com/en-us/intune/device-configuration/assign-device-profile) page (page date 2026-06-10) says "Assigning a policy to a static device group and excluding a different static device group is supported." The same page says "Avoid adding dynamic Microsoft Entra device groups to Excluded groups." That's why Prerequisites makes all three groups assigned (static) device groups. On the pilot-Mac branch of Step 3, run the three steps below only after the Step 3 reading, as Step 9 says.
~~~~

### 15. R15 docs/recipes/20-mac-microsoft-365-apps.md -- Step 8: new Microsoft quote, dynamic groups in Excluded groups (M238)

#### Before

~~~~
These names are this recipe's choice. Assign each profile to the pilot Macs first, as Step 9 says, and make no second profile for a domain that already has one.

On a Mac that has recipe 17's Microsoft AutoUpdate profile, pilot the combined profile as a copy. Microsoft's [assign device profiles](https://learn.microsoft.com/en-us/intune/device-configuration/assign-device-profile) page (page date 2026-06-10) says "Assigning a policy to a static device group and excluding a different static device group is supported." On the pilot-Mac branch of Step 3, run the three steps below only after the Step 3 reading, as Step 9 says.

1. Add `<OFFICE_APP_GROUP>` to the existing profile's **Excluded groups**.
~~~~

#### After

~~~~
These names are this recipe's choice. Build the Microsoft AutoUpdate rows that Step 3's second decision block chose. Assign each profile to the pilot Macs first, as Step 9 says, and give no Mac a second profile for any domain.

On a Mac that has recipe 17's Microsoft AutoUpdate profile, pilot the combined profile as a copy. Microsoft's [assign device profiles](https://learn.microsoft.com/en-us/intune/device-configuration/assign-device-profile) page (page date 2026-06-10) says "Assigning a policy to a static device group and excluding a different static device group is supported." The same page says "Avoid adding dynamic Microsoft Entra device groups to Excluded groups." That's why Prerequisites makes all three groups assigned (static) device groups. On the pilot-Mac branch of Step 3, run the three steps below only after the Step 3 reading, as Step 9 says.

1. Add `<OFFICE_APP_GROUP>` to the existing profile's **Excluded groups**.
~~~~

### 16. R16 docs/recipes/20-mac-microsoft-365-apps.md -- copy step 3: the copy excludes OFFICE_PROFILES_GROUP

#### Before

~~~~
1. Add `<OFFICE_APP_GROUP>` to the existing profile's **Excluded groups**.
2. Wait until `sudo profiles show -type configuration` on the pilot Mac reads that profile as absent (`[PILOT]`, because the page doesn't say an excluded profile leaves the Mac).
3. Upload the copy with its own `PayloadIdentifier` and `PayloadUUID`, and assign it to `<OFFICE_APP_GROUP>`.

After the pilot passes, change the existing profile's file so its inner payload holds the copy's keys, keep the file's own outer and inner `PayloadIdentifier` and `PayloadUUID` values, and upload it to the existing profile. Unassign the copy and wait until it reads absent. Then remove the exclusion and add `<OFFICE_APP_GROUP>` to the existing profile's included groups. No Mac holds both profiles at any point (reasoning, not a Microsoft statement).
~~~~

#### After

~~~~
1. Add `<OFFICE_APP_GROUP>` to the existing profile's **Excluded groups**.
2. Wait until `sudo profiles show -type configuration` on the pilot Mac reads that profile as absent (`[PILOT]`, because the page doesn't say an excluded profile leaves the Mac).
3. Upload the copy with its own `PayloadIdentifier` and `PayloadUUID`, assign it to `<OFFICE_APP_GROUP>` and add `<OFFICE_PROFILES_GROUP>` to its **Excluded groups**, so a Mac without Defender never gets the copy (reasoning, not a Microsoft statement).

After the pilot passes, change the existing profile's file so its inner payload holds the copy's keys, keep the file's own outer and inner `PayloadIdentifier` and `PayloadUUID` values, and upload it to the existing profile. Unassign the copy and wait until it reads absent. Then remove the exclusion. The existing profile keeps `<PROFILES_GROUP>` as its only included group, so it reaches every Mac that runs Defender, and a Mac without Defender keeps the Office-only profile. No Mac holds two Microsoft AutoUpdate profiles at any point (reasoning, not a Microsoft statement).
~~~~

### 17. R17 docs/recipes/20-mac-microsoft-365-apps.md -- cutover: no OFFICE_APP_GROUP include; combined stays on PROFILES_GROUP

#### Before

~~~~
3. Upload the copy with its own `PayloadIdentifier` and `PayloadUUID`, and assign it to `<OFFICE_APP_GROUP>`.

After the pilot passes, change the existing profile's file so its inner payload holds the copy's keys, keep the file's own outer and inner `PayloadIdentifier` and `PayloadUUID` values, and upload it to the existing profile. Unassign the copy and wait until it reads absent. Then remove the exclusion and add `<OFFICE_APP_GROUP>` to the existing profile's included groups. No Mac holds both profiles at any point (reasoning, not a Microsoft statement).

### Step 9: Confirm every profile reached the pilot Macs
~~~~

#### After

~~~~
3. Upload the copy with its own `PayloadIdentifier` and `PayloadUUID`, assign it to `<OFFICE_APP_GROUP>` and add `<OFFICE_PROFILES_GROUP>` to its **Excluded groups**, so a Mac without Defender never gets the copy (reasoning, not a Microsoft statement).

After the pilot passes, change the existing profile's file so its inner payload holds the copy's keys, keep the file's own outer and inner `PayloadIdentifier` and `PayloadUUID` values, and upload it to the existing profile. Unassign the copy and wait until it reads absent. Then remove the exclusion. The existing profile keeps `<PROFILES_GROUP>` as its only included group, so it reaches every Mac that runs Defender, and a Mac without Defender keeps the Office-only profile. No Mac holds two Microsoft AutoUpdate profiles at any point (reasoning, not a Microsoft statement).

### Step 9: Confirm every profile reached the pilot Macs
~~~~

### 18. R18 docs/recipes/20-mac-microsoft-365-apps.md -- Step 9 check 1: the five profiles that reach the pilot Mac

#### Before

~~~~
Don't start Step 10 until both checks hold, as [recipe 17's Step 7](17-mac-defender-for-endpoint.md#step-7-gate-on-profile-delivery) does for Defender.

1. Open each of the five profiles and read its check-in report for the pilot Mac. Every row reads **Succeeded**.
2. On the pilot Mac, run `sudo profiles show -type configuration` and read whether all five profiles are present or absent (`[PILOT]`, because no saved source states what the command prints for these payloads).

~~~~

#### After

~~~~
Don't start Step 10 until both checks hold, as [recipe 17's Step 7](17-mac-defender-for-endpoint.md#step-7-gate-on-profile-delivery) does for Defender.

1. Open each of the five profiles that reach the pilot Mac and read its check-in report for that Mac. Every row reads **Succeeded**.
2. On the pilot Mac, run `sudo profiles show -type configuration` and read whether all five profiles are present or absent (`[PILOT]`, because no saved source states what the command prints for these payloads).

~~~~

### 19. R19 docs/recipes/20-mac-microsoft-365-apps.md -- Step 10 staging through OFFICE_PROFILES_GROUP, then the lifecycle paragraph

#### Before

~~~~
Under assignments, Microsoft's page says "Select the Required or Available for enrolled devices group assignments for the app suite." Choose Required and assign the app to `<OFFICE_APP_GROUP>`, the pilot group first. The page warns "If any Microsoft 365 apps are open when Intune installs the app suite, users might lose data from unsaved files." so run the pilot when the pilot user has no unsaved work open.

After the pilot passes, and after Step 8's cutover if you piloted a copy, assign the four profiles that Step 8 gives to `<OFFICE_APP_GROUP>` to `<PROFILES_GROUP>` as well. From then on, add a Mac to `<OFFICE_APP_GROUP>` only after Step 9's two checks hold on that Mac, as [recipe 17's Step 7](17-mac-defender-for-endpoint.md#step-7-gate-on-profile-delivery) does for Defender. In a tenant that runs recipe 17, this puts the four profiles on Defender Macs that never get the suite, and a Mac that joins `<PROFILES_GROUP>` for Office also gets recipe 17's Defender profiles (reasoning, not a Microsoft statement). Tell each user before their Mac joins `<OFFICE_APP_GROUP>`, because Microsoft's warning about unsaved files applies on every Mac.

Whether the app type offers a choice of apps is `[PILOT]`. The page's suite description field says "For example, you could list the apps you've selected to include." and no step on the page selects any. Available for enrolled devices is the other assignment Microsoft's page names. Microsoft's deployment options page says "To install Office on a Mac, a user has to be an administrator on the device or know an administrator account name and password." and how Company Portal behaves under that route is `[PILOT]`.
~~~~

#### After

~~~~
Under assignments, Microsoft's page says "Select the Required or Available for enrolled devices group assignments for the app suite." Choose Required and assign the app to `<OFFICE_APP_GROUP>`, the pilot group first. The page warns "If any Microsoft 365 apps are open when Intune installs the app suite, users might lose data from unsaved files." so run the pilot when the pilot user has no unsaved work open.

After the pilot passes, and after Step 8's cutover if you piloted a copy, assign the four profiles that Step 8 gives to `<OFFICE_APP_GROUP>` to `<PROFILES_GROUP>` and `<OFFICE_PROFILES_GROUP>` as well. From then on, put a Mac that runs Defender in `<PROFILES_GROUP>` and a Mac that doesn't in `<OFFICE_PROFILES_GROUP>`, and add it to `<OFFICE_APP_GROUP>` only after Step 9's two checks hold on that Mac, as [recipe 17's Step 7](17-mac-defender-for-endpoint.md#step-7-gate-on-profile-delivery) does for Defender. Don't add a Mac to `<PROFILES_GROUP>` only to give it Office, because that group also gives it recipe 17's Defender profiles. In a tenant that runs recipe 17, this puts the four profiles on Defender Macs that never get the suite (reasoning, not a Microsoft statement). Tell each user before their Mac joins `<OFFICE_APP_GROUP>`, because Microsoft's warning about unsaved files applies on every Mac.

A Mac that starts or stops running Defender, for example when Defender moves from a proof of concept to the whole fleet, changes Microsoft AutoUpdate profiles through `<PROFILES_GROUP>`. Add it to the group it moves to before you remove it from the group it leaves. While it's in both groups, the Office-only profile's exclusion keeps it on the combined profile alone, so the change happens when it joins or leaves `<PROFILES_GROUP>` (reasoning, not a Microsoft statement). Whether Intune removes one profile before it delivers the other at that check-in is `[PILOT]`, so run `sudo profiles show -type configuration` on the Mac and read whether one Microsoft AutoUpdate profile is present, not two. When `<OFFICE_PROFILES_GROUP>` holds no Mac, the Office-only profile reaches no Mac; unassign it, delete it and record the route as the second row of Step 3's second decision block (reasoning, not a Microsoft statement).

Whether the app type offers a choice of apps is `[PILOT]`. The page's suite description field says "For example, you could list the apps you've selected to include." and no step on the page selects any. Available for enrolled devices is the other assignment Microsoft's page names. Microsoft's deployment options page says "To install Office on a Mac, a user has to be an administrator on the device or know an administrator account name and password." and how Company Portal behaves under that route is `[PILOT]`.
~~~~

### 20. R20 docs/recipes/20-mac-microsoft-365-apps.md -- Verification 6 reads msupdate --config per profile type

#### Before

~~~~
4. **About in an Office app.** The same page says "open any Office app and select the app name in the menu bar."
5. **Read the profiles, then a setting.** Run `sudo profiles show -type configuration`. At the user's first launch of each Office app, read whether the first-run dialogs are absent (`OfficeAutoSignIn`, `[PILOT]`). On the pilot-Mac branch of Step 3, that launch is the one before the reading. Microsoft's deploy preferences page says "Depending on which preferences you're configuring and how you deploy those preferences, the user might need to quit all Office apps and restart the device for the preferences to take effect." If the dialogs show, quit all Office apps, restart the Mac and read again. If the pilot Mac also hosts other pilot tests, agree the restart with their owners first.
6. **The Microsoft AutoUpdate configuration.** Run `./msupdate --config` from the msupdate folder that Step 3 names. Microsoft's msupdate page says "-c | --config Display current AutoUpdate configuration". It also says "you might see a privacy prompt when running msupdate for the first time." and "If an update is pending for MAU itself, that update must be applied before any applications can be updated."
7. **An activated sign-in.** The user signs in and activates Office, as Step 1 says, and Office isn't in reduced functionality mode.

~~~~

#### After

~~~~
4. **About in an Office app.** The same page says "open any Office app and select the app name in the menu bar."
5. **Read the profiles, then a setting.** Run `sudo profiles show -type configuration`. At the user's first launch of each Office app, read whether the first-run dialogs are absent (`OfficeAutoSignIn`, `[PILOT]`). On the pilot-Mac branch of Step 3, that launch is the one before the reading. Microsoft's deploy preferences page says "Depending on which preferences you're configuring and how you deploy those preferences, the user might need to quit all Office apps and restart the device for the preferences to take effect." If the dialogs show, quit all Office apps, restart the Mac and read again. If the pilot Mac also hosts other pilot tests, agree the restart with their owners first.
6. **The Microsoft AutoUpdate configuration.** Run `./msupdate --config` from the msupdate folder that Step 3 names. Microsoft's msupdate page says "-c | --config Display current AutoUpdate configuration". It also says "you might see a privacy prompt when running msupdate for the first time." and "If an update is pending for MAU itself, that update must be applied before any applications can be updated." On a Mac in `<PROFILES_GROUP>`, read whether Defender's record and the five Office records are present. On a Mac in `<OFFICE_PROFILES_GROUP>`, read whether the five Office records are present and Defender's record is absent (`[PILOT]`, because the page doesn't say that the configuration lists the records).
7. **An activated sign-in.** The user signs in and activates Office, as Step 1 says, and Office isn't in reduced functionality mode.

~~~~

### 21. R21 docs/recipes/20-mac-microsoft-365-apps.md -- Rung 4: which Macs an edit to each MAU profile reaches

#### Before

~~~~
- **What you lose:** the redirect of Documents and Desktop to OneDrive. Of enabling `KFMBlockOptIn`, Microsoft says "If the user previously moved their Desktop and Documents folders, the files in those folders remain in OneDrive." Whether value 2 brings the files back to the Mac is `[PILOT]`, because the page doesn't say. Tell users where their files are before you push the change.

**Rung 4: Unassign a profile.** Whether unassigning a profile returns its keys to Microsoft's defaults is `[ASSUMED]`, because the deploy preferences page says only that "the preferences you deploy might overwrite existing preference settings configured by the user." An edit to the Microsoft AutoUpdate profile reaches every Mac in `<PROFILES_GROUP>` and `<OFFICE_APP_GROUP>`, Defender Macs included (reasoning, not a Microsoft statement). Before the cutover, roll back the copy by unassigning it and then removing the exclusion. After the cutover, re-upload the previous file (`[PILOT]`). A re-upload doesn't turn off a deadline; use rung 2 first.

- **What you lose:** the keys that profile set on the Macs it no longer reaches, and the user values they overwrote may not return.
~~~~

#### After

~~~~
- **What you lose:** the redirect of Documents and Desktop to OneDrive. Of enabling `KFMBlockOptIn`, Microsoft says "If the user previously moved their Desktop and Documents folders, the files in those folders remain in OneDrive." Whether value 2 brings the files back to the Mac is `[PILOT]`, because the page doesn't say. Tell users where their files are before you push the change.

**Rung 4: Unassign a profile.** Whether unassigning a profile returns its keys to Microsoft's defaults is `[ASSUMED]`, because the deploy preferences page says only that "the preferences you deploy might overwrite existing preference settings configured by the user." An edit to the combined Microsoft AutoUpdate profile reaches every Mac in `<PROFILES_GROUP>`, and an edit to the Office-only profile reaches every Mac in `<OFFICE_PROFILES_GROUP>` that isn't in `<PROFILES_GROUP>` (reasoning, not a Microsoft statement). Before the cutover, roll back the copy by unassigning it and then removing the exclusion. After the cutover, re-upload the previous file (`[PILOT]`). A re-upload doesn't turn off a deadline; use rung 2 first.

- **What you lose:** the keys that profile set on the Macs it no longer reaches, and the user values they overwrote may not return.
~~~~

### 22. R22 docs/recipes/20-mac-microsoft-365-apps.md -- failure row: one profile per domain on each Mac, the exclusion and single membership

#### Before

~~~~
| Misconfiguration | Symptom | Runbook or fix |
|---|---|---|
| Two profiles write one preference domain (`[ASSUMED]`, because no Microsoft text says how macOS or Intune treats them). | One profile's keys win, or neither's do. | Keep one profile per domain, as Step 8 says, and use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |
| A managed `Applications` dictionary lists only Defender. Microsoft says "If an app isn't listed and the user never launched the app, the app never updates." Whether it masks Office is `[PILOT]`. | The Office apps never update, and they might be absent from `./msupdate --config` (`[PILOT]`). | Read it as Step 3 says, then add the Office records as Step 4 says. |
| Delta updates fail beside a security agent. Microsoft says "File Delta and Binary Delta updates might cause issues if a security app on the end user's device modifies installed apps." | An Office update fails on a Mac that runs a security agent. | Set `GuardAgainstAppModification`, which Microsoft's MAU page says is "Needed as some security apps were modifying installed apps under /Applications folder, causing updates to fail." The [configuration guide](../admin-setup-macos/14-microsoft-365-apps-configuration.md) explains it. |
~~~~

#### After

~~~~
| Misconfiguration | Symptom | Runbook or fix |
|---|---|---|
| Two profiles write one preference domain (`[ASSUMED]`, because no Microsoft text says how macOS or Intune treats them). | One profile's keys win, or neither's do. | Keep one profile per domain on each Mac, as Step 8 says: the Office-only Microsoft AutoUpdate profile excludes `<PROFILES_GROUP>`, and each Mac is in only one of `<PROFILES_GROUP>` and `<OFFICE_PROFILES_GROUP>`. Then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |
| A managed `Applications` dictionary lists only Defender. Microsoft says "If an app isn't listed and the user never launched the app, the app never updates." Whether it masks Office is `[PILOT]`. | The Office apps never update, and they might be absent from `./msupdate --config` (`[PILOT]`). | Read it as Step 3 says, then add the Office records as Step 4 says. |
| Delta updates fail beside a security agent. Microsoft says "File Delta and Binary Delta updates might cause issues if a security app on the end user's device modifies installed apps." | An Office update fails on a Mac that runs a security agent. | Set `GuardAgainstAppModification`, which Microsoft's MAU page says is "Needed as some security apps were modifying installed apps under /Applications folder, causing updates to fail." The [configuration guide](../admin-setup-macos/14-microsoft-365-apps-configuration.md) explains it. |
~~~~

### 23. R23 docs/recipes/20-mac-microsoft-365-apps.md -- Version History row for this change

#### Before

~~~~
| Date | Change | Author |
|------|--------|--------|
| 2026-11-28 | Quick 261128-ajp: Step 2 opens by saying it checks existing installs and installs nothing, with a link to Step 10, and its existing-installs decision block gives an action for an App Store copy and for a volume-licensed copy, quoting Microsoft's two in-place upgrade steps; Step 3 adds a note for a tenant whose only Intune-managed Mac is the pilot Mac | — |

~~~~

#### After

~~~~
| Date | Change | Author |
|------|--------|--------|
| 2026-11-28 | Quick 261128-ajp: Step 2 opens by saying it checks existing installs and installs nothing, with a link to Step 10, and its existing-installs decision block gives an action for an App Store copy and for a volume-licensed copy, quoting Microsoft's two in-place upgrade steps; Step 3 adds a note for a tenant whose only Intune-managed Mac is the pilot Mac | — |
| 2026-11-28 | Quick 261128-bel: two Microsoft AutoUpdate profiles that never reach the same Mac, the combined profile for Macs that run Defender and an Office-only profile for Macs that don't, with a third group, `<OFFICE_PROFILES_GROUP>`, and the order for a Mac that starts or stops running Defender | — |

~~~~

### 24. G01 docs/admin-setup-macos/14-microsoft-365-apps-configuration.md -- one profile per domain on each Mac; the two MAU profiles and their groups; pilot copy exclusions

#### Before

~~~~
### One profile for each domain

Two profiles that write one preference domain have an undefined outcome `[ASSUMED]`, so the build creates one profile for each domain and edits the Microsoft AutoUpdate profile in place on a Mac that already has recipe 17's (whether Intune replaces the uploaded file in place is `[PILOT]`). On a Mac with recipe 17's profile, the combined profile is piloted as a copy on `<OFFICE_APP_GROUP>`, the pilot group that [recipe 20's Prerequisites](../recipes/20-mac-microsoft-365-apps.md#prerequisites) define, which the existing profile excludes, so no Mac holds two profiles for one domain (reasoning, not a Microsoft statement). A `WDAV00` record on a Mac without Defender is `[ASSUMED]` harmless. The five domains are `com.microsoft.autoupdate2`, `com.microsoft.office`, `com.microsoft.Outlook`, `com.microsoft.OneDrive` and `com.apple.servicemanagement` for OneDrive's background services.

### Profiles before the app
~~~~

#### After

~~~~
### One profile for each domain

Two profiles that write one preference domain have an undefined outcome `[ASSUMED]`, so the build gives each Mac one profile for each domain and edits the Microsoft AutoUpdate profile in place on a Mac that already has recipe 17's (whether Intune replaces the uploaded file in place is `[PILOT]`). The Microsoft AutoUpdate domain has two profiles: the combined profile reaches `<PROFILES_GROUP>`, the Macs that run Defender, and an Office-only profile without Defender's record reaches `<OFFICE_PROFILES_GROUP>` with `<PROFILES_GROUP>` excluded, so each Mac gets one of the two. [Recipe 20's Prerequisites](../recipes/20-mac-microsoft-365-apps.md#prerequisites) define both groups, and its Step 10 says how a Mac moves between the two profiles when it starts or stops running Defender. On a Mac with recipe 17's profile, the combined profile is piloted as a copy on `<OFFICE_APP_GROUP>`, the pilot group: the existing profile excludes that group and the copy excludes `<OFFICE_PROFILES_GROUP>`, so no Mac holds two profiles for one domain (reasoning, not a Microsoft statement). A `WDAV00` record on a Mac without Defender is `[ASSUMED]` harmless. The five domains are `com.microsoft.autoupdate2`, `com.microsoft.office`, `com.microsoft.Outlook`, `com.microsoft.OneDrive` and `com.apple.servicemanagement` for OneDrive's background services.

### Profiles before the app
~~~~

### 25. G02 docs/admin-setup-macos/14-microsoft-365-apps-configuration.md -- MAU section intro: per Mac, combined with Defender record or Office-only without it

#### Before

~~~~
## Configuration: Microsoft AutoUpdate

One `com.microsoft.autoupdate2` profile holds the global keys, Defender's record unchanged and one record for each of five Office apps. Microsoft's [Defender updates](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) page (page date 2026-09-18) says "To configure a global channel and a Defender-specific override, combine both settings in one managed profile." A deadline sits inside the Office records only, because Microsoft's [deadline](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-deadline) page (page date 2025-05-12) says "The default is for the deadline to apply to all applications that receive updates from MAU." The [MAU preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-preferences) page (page date 2026-10-08) defines every other key here.

| Key | Value in this build | Default | Why | Source |
~~~~

#### After

~~~~
## Configuration: Microsoft AutoUpdate

On each Mac, one `com.microsoft.autoupdate2` profile holds the global keys and one record for each of five Office apps. On a Mac that runs Defender it's the combined profile, which also holds Defender's record unchanged, because Microsoft's [Defender updates](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) page (page date 2026-09-18) says "To configure a global channel and a Defender-specific override, combine both settings in one managed profile." On a Mac without Defender it's the Office-only profile, which leaves Defender's record out (this guide's design, from recipe 20). A deadline sits inside the Office records only, because Microsoft's [deadline](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-deadline) page (page date 2025-05-12) says "The default is for the deadline to apply to all applications that receive updates from MAU." The [MAU preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-preferences) page (page date 2026-10-08) defines every other key here.

| Key | Value in this build | Default | Why | Source |
~~~~

### 26. G03 docs/admin-setup-macos/14-microsoft-365-apps-configuration.md -- Applications row: Defender record in the combined profile only

#### Before

~~~~
| `DisableInsiderCheckbox` | `true`, a departure | `FALSE` | Microsoft's global profile prints false, and the page's description of the global examples says "Allow users to select an update channel." This build sets true, and the page says the key "Should be used to disable channel selection by end users." | MAU preferences; Defender updates |
| `AcknowledgedDataCollectionPolicy` | `RequiredDataOnly` | Unset | It is the one accepted value, and the key sits in this domain. The two pages disagree about it, as the disagreement section shows. | MAU preferences; privacy preferences |
| `Applications` | A record for Defender and one for each Office app | Unset | The page says "If an app isn't listed and the user never launched the app, the app never updates." | MAU preferences |
| `App Domain` | `com.microsoft.office` on the Excel record in Microsoft's example; the same value on the other Office records is `[ASSUMED]` | Unset | Microsoft's license page says "Microsoft Office Apps Version 16.78 writes out applicable license info to respective application preferences." and "the following entry is required in the application registry within the Microsoft AutoUpdate preferences." | Set Office License Info |
| `UpdateDeadline.DaysBeforeForcedQuit` | 5 inside each Office record, by default | No default value | The deadline page says "There's no default value." and gives 5 as its example. | Deadline |
~~~~

#### After

~~~~
| `DisableInsiderCheckbox` | `true`, a departure | `FALSE` | Microsoft's global profile prints false, and the page's description of the global examples says "Allow users to select an update channel." This build sets true, and the page says the key "Should be used to disable channel selection by end users." | MAU preferences; Defender updates |
| `AcknowledgedDataCollectionPolicy` | `RequiredDataOnly` | Unset | It is the one accepted value, and the key sits in this domain. The two pages disagree about it, as the disagreement section shows. | MAU preferences; privacy preferences |
| `Applications` | One record for each Office app, plus Defender's record in the combined profile only | Unset | The page says "If an app isn't listed and the user never launched the app, the app never updates." | MAU preferences |
| `App Domain` | `com.microsoft.office` on the Excel record in Microsoft's example; the same value on the other Office records is `[ASSUMED]` | Unset | Microsoft's license page says "Microsoft Office Apps Version 16.78 writes out applicable license info to respective application preferences." and "the following entry is required in the application registry within the Microsoft AutoUpdate preferences." | Set Office License Info |
| `UpdateDeadline.DaysBeforeForcedQuit` | 5 inside each Office record, by default | No default value | The deadline page says "There's no default value." and gives 5 as its example. | Deadline |
~~~~

### 27. G04 docs/admin-setup-macos/14-microsoft-365-apps-configuration.md -- failure row: one profile per domain on each Mac

#### Before

~~~~
| The Mac can't contact the licensing service, or an administrator deactivated the installation. Microsoft says "If the device can't contact the Office Licensing Service after 30 days, Office goes into reduced functionality mode." and "Deactivating an installation doesn't remove Office from the device. Instead, the installation goes into reduced functionality mode." | Office runs in reduced functionality mode, or updates leave it in read-only mode | Check the license and the Mac's network. A sign-in problem goes to [macOS Platform SSO Sign-In Failure](../l1-runbooks/35-macos-sso-sign-in-failure.md), and an L1 runbook for activation is on the backlog. |
| Delta updates fail beside a security agent. Microsoft says "File Delta and Binary Delta updates might cause issues if a security app on the end user's device modifies installed apps." | An Office update fails on a Mac that runs a security agent | Set `GuardAgainstAppModification`, then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) to confirm the profile reached the Mac. |
| Two profiles write one preference domain (`[ASSUMED]`) | One profile's keys win, or neither's do | Keep one profile per domain, then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |
| A managed `Applications` dictionary lists only Defender (`[PILOT]`) | The Office apps never update | Read the dictionary as recipe 20's Step 3 says, then add the Office records. |
| A Cloud Policy setting overlaps a profile setting. Microsoft says Cloud Policy takes precedence over preference settings, and whether that reaches a Mac is `[PILOT]`. | A profile value doesn't take effect | Set each overlapping setting in one place only. |
~~~~

#### After

~~~~
| The Mac can't contact the licensing service, or an administrator deactivated the installation. Microsoft says "If the device can't contact the Office Licensing Service after 30 days, Office goes into reduced functionality mode." and "Deactivating an installation doesn't remove Office from the device. Instead, the installation goes into reduced functionality mode." | Office runs in reduced functionality mode, or updates leave it in read-only mode | Check the license and the Mac's network. A sign-in problem goes to [macOS Platform SSO Sign-In Failure](../l1-runbooks/35-macos-sso-sign-in-failure.md), and an L1 runbook for activation is on the backlog. |
| Delta updates fail beside a security agent. Microsoft says "File Delta and Binary Delta updates might cause issues if a security app on the end user's device modifies installed apps." | An Office update fails on a Mac that runs a security agent | Set `GuardAgainstAppModification`, then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) to confirm the profile reached the Mac. |
| Two profiles write one preference domain (`[ASSUMED]`) | One profile's keys win, or neither's do | Keep one profile per domain on each Mac: the Office-only Microsoft AutoUpdate profile excludes `<PROFILES_GROUP>`, and each Mac is in only one of `<PROFILES_GROUP>` and `<OFFICE_PROFILES_GROUP>`. Then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |
| A managed `Applications` dictionary lists only Defender (`[PILOT]`) | The Office apps never update | Read the dictionary as recipe 20's Step 3 says, then add the Office records. |
| A Cloud Policy setting overlaps a profile setting. Microsoft says Cloud Policy takes precedence over preference settings, and whether that reaches a Mac is `[PILOT]`. | A profile value doesn't take effect | Set each overlapping setting in one place only. |
~~~~

### 28. G05 docs/admin-setup-macos/14-microsoft-365-apps-configuration.md -- renewal row: both MAU profiles

#### Before

~~~~
|---|---|---|---|
| The supported macOS list | At each `review_by` | Microsoft's list moves with each major release, and this guide covers macOS 15, 26 and 27 only. | Re-read the certificate update and overview pages before you assign the build to a Mac on a later release. |
| The Microsoft AutoUpdate profile | At each `review_by` | Microsoft changes the keys or the application identifiers on the MAU preferences and msupdate pages (reasoning, not a Microsoft statement). | Re-read both pages and compare the profile with them. |
| The license plan | When the plan changes | A plan without the desktop apps leaves the user with nothing to activate. | Re-read the plan against the deploy-from-the-App-Store page. |
| The Microsoft pages behind the ledger | At each `review_by` | A page changes a quoted statement, and this guide quotes the older text (reasoning, not a Microsoft statement). | Re-read the pages named in this guide and record the result in the Version History. |
~~~~

#### After

~~~~
|---|---|---|---|
| The supported macOS list | At each `review_by` | Microsoft's list moves with each major release, and this guide covers macOS 15, 26 and 27 only. | Re-read the certificate update and overview pages before you assign the build to a Mac on a later release. |
| The two Microsoft AutoUpdate profiles | At each `review_by` | Microsoft changes the keys or the application identifiers on the MAU preferences and msupdate pages (reasoning, not a Microsoft statement). | Re-read both pages and compare both profiles with them. |
| The license plan | When the plan changes | A plan without the desktop apps leaves the user with nothing to activate. | Re-read the plan against the deploy-from-the-App-Store page. |
| The Microsoft pages behind the ledger | At each `review_by` | A page changes a quoted statement, and this guide quotes the older text (reasoning, not a Microsoft statement). | Re-read the pages named in this guide and record the result in the Version History. |
~~~~

### 29. G06 docs/admin-setup-macos/14-microsoft-365-apps-configuration.md -- Version History row

#### Before

~~~~
| Date | Change | Author |
|------|--------|--------|
| 2026-11-27 | Phase 161.8: initial guide (RE-256) | — |

~~~~

#### After

~~~~
| Date | Change | Author |
|------|--------|--------|
| 2026-11-27 | Phase 161.8: initial guide (RE-256) | — |
| 2026-11-28 | Quick 261128-bel: the Microsoft AutoUpdate sections describe two profiles that never reach the same Mac, the combined profile for Macs that run Defender and an Office-only profile for Macs that don't | — |

~~~~

### 30. K01 docs/recipes/17-mac-defender-for-endpoint.md -- pointer: a Mac without Defender gets recipe 20's Office-only profile

#### Before

~~~~
### Step 3: Check for an existing Microsoft AutoUpdate profile

Microsoft's [updates page](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) (page date 2026-09-18) gives a Defender-specific profile that sets `ChannelName` to `Current` for Defender only. Microsoft states that `Current` is the default and that each version of Defender for Endpoint on macOS expires automatically after six months, so, as reasoning, MAU has to keep updating Defender. Microsoft states that the global `ChannelName` setting changes the channel for all applications that MAU updates, which is why this recipe on its own sets Defender's record only and not the global setting. [Recipe 20](20-mac-microsoft-365-apps.md) combines the global keys and the Office records with this record in the same profile. The sample `com.microsoft.autoupdate2.mobileconfig` file in the `mdatp-xplat` repository sets the global `ChannelName` to `Production`, and Microsoft states that before Microsoft AutoUpdate version 4.29 (November 2020), the channels used different names, and `Current` was named `Production`.

The Defender-specific profile reuses the global profile's outer `PayloadUUID` and its `PayloadIdentifier`, `com.microsoft.autoupdate2`. Microsoft states that you use the Defender-specific profile "instead of the preceding global profile", and that to configure a global channel and a Defender-specific override, you "combine both settings in one managed profile". How macOS or Intune treats two profiles that carry one `PayloadIdentifier` isn't in Microsoft's text, and one profile replacing the other is `[ASSUMED]`.
~~~~

#### After

~~~~
### Step 3: Check for an existing Microsoft AutoUpdate profile

Microsoft's [updates page](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) (page date 2026-09-18) gives a Defender-specific profile that sets `ChannelName` to `Current` for Defender only. Microsoft states that `Current` is the default and that each version of Defender for Endpoint on macOS expires automatically after six months, so, as reasoning, MAU has to keep updating Defender. Microsoft states that the global `ChannelName` setting changes the channel for all applications that MAU updates, which is why this recipe on its own sets Defender's record only and not the global setting. [Recipe 20](20-mac-microsoft-365-apps.md) combines the global keys and the Office records with this record in the same profile. A Mac that doesn't run Defender gets recipe 20's Office-only profile instead, which leaves this record out and excludes `<PROFILES_GROUP>`. The sample `com.microsoft.autoupdate2.mobileconfig` file in the `mdatp-xplat` repository sets the global `ChannelName` to `Production`, and Microsoft states that before Microsoft AutoUpdate version 4.29 (November 2020), the channels used different names, and `Current` was named `Production`.

The Defender-specific profile reuses the global profile's outer `PayloadUUID` and its `PayloadIdentifier`, `com.microsoft.autoupdate2`. Microsoft states that you use the Defender-specific profile "instead of the preceding global profile", and that to configure a global channel and a Defender-specific override, you "combine both settings in one managed profile". How macOS or Intune treats two profiles that carry one `PayloadIdentifier` isn't in Microsoft's text, and one profile replacing the other is `[ASSUMED]`.
~~~~

### 31. H01 docs/admin-setup-macos/13-defender-for-endpoint-configuration.md -- pointer: a Mac without Defender gets recipe 20's Office-only profile

#### Before

~~~~
**The Defender-specific profile.** Microsoft's updates page gives a profile whose `Applications` dictionary sets, for `/Applications/Microsoft Defender.app`, the `App Domain` `com.microsoft.wdav`, the `Application ID` `WDAV00` and the `ChannelName` `Current`. Microsoft states that you use it to leave other Microsoft applications on their existing channels, and that you deploy it as a device-channel custom profile. `Current` is the default, and MAU uses it if `ChannelName` is missing or invalid. Microsoft states that before Microsoft AutoUpdate version 4.29 (November 2020), the channels used different names, and `Current` was named `Production`.

**The global file.** The `com.microsoft.autoupdate2.mobileconfig` file in the mdatp-xplat repository sets the global `ChannelName` to `Production` and `HowToCheck` to `AutomaticDownload`. Microsoft states that the global `ChannelName` setting changes the channel for all applications updated through MAU. On its own, [recipe 17](../recipes/17-mac-defender-for-endpoint.md) uses Defender's record with no global key and doesn't upload the xplat file, so MAU's default of automatic download and install applies (reasoning from the default). When [recipe 20](../recipes/20-mac-microsoft-365-apps.md) runs, the same Microsoft AutoUpdate profile also carries the global keys from Microsoft's global Intune profile, which [guide 14](14-microsoft-365-apps-configuration.md) lists, and neither recipe uploads the xplat file.

**A shared identifier.** The Defender-specific profile reuses the global profile's outer `PayloadUUID` and its `PayloadIdentifier`, `com.microsoft.autoupdate2`, and its inner payload type is `com.microsoft.autoupdate2`. Microsoft states that you use the Defender-specific profile "instead of the preceding global profile", and that to configure a global channel and a Defender-specific override, you combine both settings in one managed profile. How macOS or Intune treats two profiles that carry one `PayloadIdentifier` isn't in Microsoft's text, and one profile replacing the other is `[ASSUMED]`. Recipe 17's Ask the admin block routes a Mac that already has a MAU profile to the combine instruction.
~~~~

#### After

~~~~
**The Defender-specific profile.** Microsoft's updates page gives a profile whose `Applications` dictionary sets, for `/Applications/Microsoft Defender.app`, the `App Domain` `com.microsoft.wdav`, the `Application ID` `WDAV00` and the `ChannelName` `Current`. Microsoft states that you use it to leave other Microsoft applications on their existing channels, and that you deploy it as a device-channel custom profile. `Current` is the default, and MAU uses it if `ChannelName` is missing or invalid. Microsoft states that before Microsoft AutoUpdate version 4.29 (November 2020), the channels used different names, and `Current` was named `Production`.

**The global file.** The `com.microsoft.autoupdate2.mobileconfig` file in the mdatp-xplat repository sets the global `ChannelName` to `Production` and `HowToCheck` to `AutomaticDownload`. Microsoft states that the global `ChannelName` setting changes the channel for all applications updated through MAU. On its own, [recipe 17](../recipes/17-mac-defender-for-endpoint.md) uses Defender's record with no global key and doesn't upload the xplat file, so MAU's default of automatic download and install applies (reasoning from the default). When [recipe 20](../recipes/20-mac-microsoft-365-apps.md) runs, the same Microsoft AutoUpdate profile also carries the global keys from Microsoft's global Intune profile, which [guide 14](14-microsoft-365-apps-configuration.md) lists, and neither recipe uploads the xplat file. A Mac without Defender gets recipe 20's Office-only profile instead, with those global keys and the Office records but no Defender record.

**A shared identifier.** The Defender-specific profile reuses the global profile's outer `PayloadUUID` and its `PayloadIdentifier`, `com.microsoft.autoupdate2`, and its inner payload type is `com.microsoft.autoupdate2`. Microsoft states that you use the Defender-specific profile "instead of the preceding global profile", and that to configure a global channel and a Defender-specific override, you combine both settings in one managed profile. How macOS or Intune treats two profiles that carry one `PayloadIdentifier` isn't in Microsoft's text, and one profile replacing the other is `[ASSUMED]`. Recipe 17's Ask the admin block routes a Mac that already has a MAU profile to the combine instruction.
~~~~

### 32. H02 docs/admin-setup-macos/13-defender-for-endpoint-configuration.md -- Version History row

#### Before

~~~~
|------|--------|--------|
| 2026-11-25 | Phase 161.5: initial guide (RE-252) | — |
| 2026-11-27 | Phase 161.8: the Microsoft AutoUpdate lines describe one profile shared with recipe 20 (RE-255) | — |

~~~~

#### After

~~~~
|------|--------|--------|
| 2026-11-25 | Phase 161.5: initial guide (RE-252) | — |
| 2026-11-27 | Phase 161.8: the Microsoft AutoUpdate lines describe one profile shared with recipe 20 (RE-255) | — |
| 2026-11-28 | Quick 261128-bel: the global file paragraph points a Mac without Defender to recipe 20's Office-only Microsoft AutoUpdate profile | — |

~~~~

