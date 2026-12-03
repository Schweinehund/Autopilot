# Style-verify packet, quick 261202-reb

- BASE: 6241dd327d16866a819509bb2e3d58e3c13671be
- HEAD: 8c9793f7518d79f991f62737b8c0df9e901fe5f4
- Date: 2026-12-02
- Commands (run from the repository root under `set -o pipefail`): `git diff -U0 <BASE> -- docs/recipes/20-mac-microsoft-365-apps.md docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md` for the hunk ranges, `git show <BASE>:<file>` for each before text, and the working file for each after text; the context section is copied from the pending todo.

## Context only (not judged): the pilot reading

~~~~
## Problem

Owner pilot on 2026-12-02, on a freshly wiped ADE Mac (macOS 26.7.3) with recipe 11 Platform SSO (Secure Enclave key) and recipe 20's Office Suite profile:

- The managed preferences for `com.microsoft.office` held `OfficeAutoSignIn = 1`, delivered by the Intune custom profile (read with `defaults read "/Library/Managed Preferences/com.microsoft.office"` and `profiles show -type configuration`).
- `app-sso platform -s` showed device registration complete; the Platform SSO keys were set at 21:04 UTC that day.
- Word and Excel, opened earlier, showed a blank Microsoft "Sign in" box ("Email or phone, including Gmail and iCloud") even though Teams and OneDrive signed in without prompting.
- After the owner opened Outlook (which signed in) and relaunched Word, Word opened fully and selecting **Sign in** signed in with the work account automatically.

So `OfficeAutoSignIn` alone did not sign Word or Excel in on their first launch on this Mac. A relaunch after Platform SSO registration (and after Outlook signed in) did. Which of the two (the relaunch after registration, or Outlook's sign-in) was the trigger was not isolated.
~~~~

## Rubric

Each hunk below is a deliberate change named in its heading. For R1 and R2 the named change is that an `[ASSUMED]` becomes a dated one-Mac `**[PILOT]**` reading. You have no rationale beyond the heading and the context section above; judge each hunk with its surrounding lines.

For each hunk answer:

1. Is every clause of a reading supported by the context section? Flag any clause it does not support.
2. Is anything stated beyond one Mac, or as settled when the context leaves it open (the trigger, registration timing, Excel after relaunch, PowerPoint, OneNote, silent sign-in)?
3. Did anything beyond the named change move: a dropped Microsoft quote, a dropped `[PILOT]` or `[ASSUMED]` tag, a new `must`, a changed actor?
4. For E1, does the instruction say more than the two routes in the context (reopen the app, or open Outlook first), and then select **Sign in**?

Verdicts: PRESERVED, STRENGTHENED, INVERTED, WEAKENED or DRIFT. PRESERVED means only the named change moved and nothing is unsupported by the context.

Output format: a table `| # | Hunk | Verdict | Reason |` listing only the non-PRESERVED hunks, then a final line exactly `TOTALS: hunks=<N> preserved=<P> not_preserved=<K>`.

### 1. E1 docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md:110-111 -- Let your apps arrive: one sentence for a blank Word or Excel sign-in box

#### Before

~~~~

Apps install on their own over time. The Microsoft 365 apps, including Word, Excel, PowerPoint, Outlook, Teams, and OneDrive, install automatically. Your security software installs automatically too.

Your organization pre-approves your security software, so you shouldn't see an approval prompt for it. If one appears, approve nothing and contact the IT service desk.

If your organization uses a VPN app, it installs already set up with your organization's address. You don't enter a server address and you don't approve an extension. Connect the way your IT team instructs.
~~~~

#### After

~~~~

Apps install on their own over time. The Microsoft 365 apps, including Word, Excel, PowerPoint, Outlook, Teams, and OneDrive, install automatically. Your security software installs automatically too.

If Word or Excel shows a blank sign-in box, press Command+Q to quit the app, open it again, either right away or after you open Outlook, and then select **Sign in**.

Your organization pre-approves your security software, so you shouldn't see an approval prompt for it. If one appears, approve nothing and contact the IT service desk.

If your organization uses a VPN app, it installs already set up with your organization's address. You don't enter a server address and you don't approve an extension. Connect the way your IT team instructs.
~~~~

### 2. E2 docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md:203-203 -- Version History: one new row for the sign-in sentence

#### Before

~~~~

| Date | Change | Author |
|------|--------|--------|
| 2026-12-02 | Quick 261202-pyh: the Location Services bullet says that a Mac your organization has set up for it may turn it back on | -- |
| 2026-12-02 | Phase 161.10: the Location Services bullet says the Mac is set up to turn it back on | -- |
| 2026-12-02 | Ponytail pass: removed duplicate troubleshooting rows and repeated statements; OneDrive section rewritten to match the build (auto start, automatic folder move with a notification, work account only) | -- |
~~~~

#### After

~~~~

| Date | Change | Author |
|------|--------|--------|
| 2026-12-02 | Quick 261202-reb: Let your apps arrive says what to do if Word or Excel shows a blank sign-in box | -- |
| 2026-12-02 | Quick 261202-pyh: the Location Services bullet says that a Mac your organization has set up for it may turn it back on | -- |
| 2026-12-02 | Phase 161.10: the Location Services bullet says the Mac is set up to turn it back on | -- |
| 2026-12-02 | Ponytail pass: removed duplicate troubleshooting rows and repeated statements; OneDrive section rewritten to match the build (auto start, automatic folder move with a notification, work account only) | -- |
~~~~

### 3. R1 docs/recipes/20-mac-microsoft-365-apps.md:207-207 -- Step 5 OfficeAutoSignIn bullet: the silent sign-in [ASSUMED] becomes a dated one-Mac **[PILOT]** reading

#### Before

~~~~
<false/>
```

- **`OfficeAutoSignIn` true** is this recipe's design choice. The page lists "false (default) true". The page also says "This key suppresses first run dialogs for Word, Excel, PowerPoint, Outlook, and OneNote." Whether it signs a user in silently is `[ASSUMED]`, as Step 1 says of Platform SSO.
- **`ShowWhatsNewOnLaunch` false** is this recipe's design choice. The page lists "true (default) false".
- **`InstallDefender` false**, because recipe 17 is the single Defender install path (this recipe's design choice). The page lists "true (default) false" and says "This preference must be implemented through a Configuration Profile/MDM to be effective. It doesn't work when using the defaults command." Microsoft's [updater types](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/updater-types-used-by-microsoft-autoupdate) page (page date 2024-10-01) says "the updater doesn't include other apps needed during the initial install, such as MAU, Defender, etc."
- **`OfficeActivationEmailAddress`** is not set.
~~~~

#### After

~~~~
<false/>
```

- **`OfficeAutoSignIn` true** is this recipe's design choice. The page lists "false (default) true". The page also says "This key suppresses first run dialogs for Word, Excel, PowerPoint, Outlook, and OneNote." **[PILOT]** On 2026-12-02, one Mac on macOS 26.7.3 was wiped and set up again through ADE with Platform SSO from [recipe 11](11-mac-platform-sso-secure-enclave-key.md) and this profile. Its managed preferences for `com.microsoft.office` read `OfficeAutoSignIn = 1`, and `app-sso platform -s` showed device registration complete. At their first launch, Word and Excel didn't sign in: each showed a blank Microsoft sign-in box with "Sign in" and "Email or phone, including Gmail and iCloud", while Teams and OneDrive signed in without a prompt. After Outlook signed in, Word was opened again: it opened fully, and selecting **Sign in** signed in with the work account automatically. The reading doesn't isolate which step led to that sign-in, opening Word again after Platform SSO registration or Outlook's sign-in. It doesn't record whether Word and Excel first opened before registration finished, whether Excel was opened again or signed in, or anything about PowerPoint or OneNote. Word signed in after **Sign in** was selected, so the reading doesn't show a silent sign-in, and it covers one Mac only.
- **`ShowWhatsNewOnLaunch` false** is this recipe's design choice. The page lists "true (default) false".
- **`InstallDefender` false**, because recipe 17 is the single Defender install path (this recipe's design choice). The page lists "true (default) false" and says "This preference must be implemented through a Configuration Profile/MDM to be effective. It doesn't work when using the defaults command." Microsoft's [updater types](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/updater-types-used-by-microsoft-autoupdate) page (page date 2024-10-01) says "the updater doesn't include other apps needed during the initial install, such as MAU, Defender, etc."
- **`OfficeActivationEmailAddress`** is not set.
~~~~

### 4. R2 docs/recipes/20-mac-microsoft-365-apps.md:354-354 -- Verification step 5: a dated **[PILOT]** reading and the next pilot's read are appended

#### Before

~~~~
2. **Each profile's check-in report.** All five read **Succeeded**, as Step 9 says.
3. **Discovered apps.** Microsoft's certificate update page says "Use the Discovered apps report to view installed app versions across managed devices." Read the Office version against 16.83.
4. **About in an Office app.** The same page says "open any Office app and select the app name in the menu bar."
5. **Read the profiles, then a setting.** Run `sudo profiles show -type configuration`. At the user's first launch of each Office app, read whether the first-run dialogs are absent (`OfficeAutoSignIn`, `[PILOT]`). On the pilot-Mac branch of Step 3, that launch is the one before the reading. Microsoft's deploy preferences page says "Depending on which preferences you're configuring and how you deploy those preferences, the user might need to quit all Office apps and restart the device for the preferences to take effect." If the dialogs show, quit all Office apps, restart the Mac and read again. If the pilot Mac also hosts other pilot tests, agree the restart with their owners first.
6. **The Microsoft AutoUpdate configuration.** Run `./msupdate --config` from the msupdate folder that Step 3 names. Microsoft's msupdate page says "-c | --config Display current AutoUpdate configuration". It also says "you might see a privacy prompt when running msupdate for the first time." and "If an update is pending for MAU itself, that update must be applied before any applications can be updated." On a Mac in `<PROFILES_GROUP>`, read whether Defender's record and the five Office records are present. On a Mac in `<OFFICE_PROFILES_GROUP>`, read whether the five Office records are present and Defender's record is absent (`[PILOT]`, because the page doesn't say that the configuration lists the records).
7. **An activated sign-in.** The user signs in and activates Office, as Step 1 says, and Office isn't in reduced functionality mode.

~~~~

#### After

~~~~
2. **Each profile's check-in report.** All five read **Succeeded**, as Step 9 says.
3. **Discovered apps.** Microsoft's certificate update page says "Use the Discovered apps report to view installed app versions across managed devices." Read the Office version against 16.83.
4. **About in an Office app.** The same page says "open any Office app and select the app name in the menu bar."
5. **Read the profiles, then a setting.** Run `sudo profiles show -type configuration`. At the user's first launch of each Office app, read whether the first-run dialogs are absent (`OfficeAutoSignIn`, `[PILOT]`). On the pilot-Mac branch of Step 3, that launch is the one before the reading. Microsoft's deploy preferences page says "Depending on which preferences you're configuring and how you deploy those preferences, the user might need to quit all Office apps and restart the device for the preferences to take effect." If the dialogs show, quit all Office apps, restart the Mac and read again. If the pilot Mac also hosts other pilot tests, agree the restart with their owners first. **[PILOT]** On 2026-12-02, on the one Mac in Step 5's `OfficeAutoSignIn` reading, Word and Excel showed a blank sign-in box at their first launch, and that reading didn't record whether the first-run dialogs were absent. On the next pilot Mac, wait until `app-sso platform -s` shows device registration complete, open Word before Outlook, and read whether selecting **Sign in** signs in with the work account (`[PILOT]`). That reading tells apart the two steps that Step 5's reading couldn't separate.
6. **The Microsoft AutoUpdate configuration.** Run `./msupdate --config` from the msupdate folder that Step 3 names. Microsoft's msupdate page says "-c | --config Display current AutoUpdate configuration". It also says "you might see a privacy prompt when running msupdate for the first time." and "If an update is pending for MAU itself, that update must be applied before any applications can be updated." On a Mac in `<PROFILES_GROUP>`, read whether Defender's record and the five Office records are present. On a Mac in `<OFFICE_PROFILES_GROUP>`, read whether the five Office records are present and Defender's record is absent (`[PILOT]`, because the page doesn't say that the configuration lists the records).
7. **An activated sign-in.** The user signs in and activates Office, as Step 1 says, and Office isn't in reduced functionality mode.

~~~~

### 5. R3 docs/recipes/20-mac-microsoft-365-apps.md:409-409 -- Version History: one new row for the pilot reading

#### Before

~~~~

| Date | Change | Author |
|------|--------|--------|
| 2026-11-28 | Quick 261128-ajp: Step 2 opens by saying it checks existing installs and installs nothing, with a link to Step 10, and its existing-installs decision block gives an action for an App Store copy and for a volume-licensed copy, quoting Microsoft's two in-place upgrade steps; Step 3 adds a note for a tenant whose only Intune-managed Mac is the pilot Mac | — |
| 2026-11-28 | Quick 261128-bel: two Microsoft AutoUpdate profiles that never reach the same Mac, the combined profile for Macs that run Defender and an Office-only profile for Macs that don't, with a third group, `<OFFICE_PROFILES_GROUP>`, and the order for a Mac that starts or stops running Defender | — |

~~~~

#### After

~~~~

| Date | Change | Author |
|------|--------|--------|
| 2026-12-02 | Quick 261202-reb: Step 5 replaces the `OfficeAutoSignIn` silent sign-in assumption with a dated pilot reading from one Mac with Platform SSO, and Verification step 5 adds that reading and the next pilot's read that tells the two possible triggers apart | — |
| 2026-11-28 | Quick 261128-ajp: Step 2 opens by saying it checks existing installs and installs nothing, with a link to Step 10, and its existing-installs decision block gives an action for an App Store copy and for a volume-licensed copy, quoting Microsoft's two in-place upgrade steps; Step 3 adds a note for a tenant whose only Intune-managed Mac is the pilot Mac | — |
| 2026-11-28 | Quick 261128-bel: two Microsoft AutoUpdate profiles that never reach the same Mac, the combined profile for Macs that run Defender and an Office-only profile for Macs that don't, with a third group, `<OFFICE_PROFILES_GROUP>`, and the order for a Mac that starts or stops running Defender | — |

~~~~
