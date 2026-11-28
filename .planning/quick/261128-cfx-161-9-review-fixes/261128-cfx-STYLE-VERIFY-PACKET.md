# Style-verify packet for quick 261128-cfx

CFX_BASE = 7252dcac26b209be7781ce9521c28f75d30b063d
HEAD = cc1491132778ef8522b0d523f2da1ec94b8df510
Assembled: 2026-11-28T15:24:51Z

Assembly (recorded verbatim; bash with set -o pipefail; the full script follows):

```bash
#!/bin/bash
set -o pipefail
cd /d/claude/Autopilot || exit 1
BASE=7252dcac26b209be7781ce9521c28f75d30b063d
SCR=C:/Users/JOANDE~1/AppData/Local/Temp/claude/330aaa5ff5bef919/806a22c4-1fe1-4731-a0bb-f96dd72dd5dc/scratchpad/before-cfx
OUT=.planning/quick/261128-cfx-161-9-review-fixes/261128-cfx-STYLE-VERIFY-PACKET.md
SELF=C:/Users/JOANDE~1/AppData/Local/Temp/claude/330aaa5ff5bef919/806a22c4-1fe1-4731-a0bb-f96dd72dd5dc/scratchpad/cfx-build-packet.sh
FILES="docs/admin-setup-macos/00-overview.md docs/admin-setup-macos/03-configuration-profiles.md docs/recipes/21-mac-secure-baseline.md"
LABELS=(
 "PT-6: overview item 3 names the Settings Catalog, template and endpoint security routes, instead of assigning the Settings Catalog to restrictions and FileVault and endpoint security to the firewall"
 "PT-6: Version History gains one new first row"
 "PT-6: the Settings Catalog blockquote ends with the parenthetical (unless a section of this guide names another route) instead of naming the Firewall as the only exception"
 "PT-6: Version History gains one new first row"
 "PT-1, PT-2 and WR-02: Step 1 Extend row Recorded-as cell now points to a piloted copy; Replace row retires an old object only after Step 8 assigns its replacement (the Firewall compliance consequence is labeled reasoning); a new paragraph and three-step list give the exclude-first copy route with one Microsoft quote"
 "WR-03: Step 5 table, the Screensaver moduleName Value cell adds that the admin keeps the value the settings catalog fills in or lists, tagged PILOT"
 "WR-03 with a routing change: the Screen lock paragraph's last sentence about moduleName is replaced by an instruction to read and record whether the catalog requires moduleName and fills in or lists a value, keep a value the catalog gives, otherwise leave the Screensaver payload out of the object (Gatekeeper and login window settings stay and go forward; a supervised Mac then uses the DDM Passcode fallback that Step 5 names; an unsupervised Mac records the screen lock as not enforced by this recipe), with every reading tagged PILOT and the pilot-group hold applying while the object carries the Screensaver payload"
 "PT-5: the DDM Passcode fallback paragraph gains the sentence quoting the saved range and description of MaximumInactivityInMinutes, says to enter the Step 3 idleTime divided by 60, and states as labeled reasoning that a value over 900 seconds cannot be carried"
 "WR-04 and PT-4: the iCloud Desktop and Documents paragraph gains a PILOT caution for files a user already keeps in iCloud and a pointer to ask users and run the new Verification check; the Block default is unchanged"
 "WR-04 and PT-4: the iCloud document sync paragraph gains one PILOT sentence for documents and data already synced"
 "WR-04 and PT-4: the iCloud Keychain paragraph gains one PILOT sentence for keychain items already synced"
 "PT-3, WR-02 and WR-05: Step 8 keeps pilot-first assignment, gates each object's baseline-group assignment on its Verification checks that name an expected result, and gains a second paragraph that states as labeled reasoning that the pilot stage changes no compliance result outside the pilot group, asks that the baseline group cover every Mac that recipe 13's compliance policy reaches, and handles recipe 13's firewall test-Mac example"
 "PT-4: What the User Sees gains one PILOT sentence for users who keep files or keychain items in iCloud"
 "WR-05: Verification, On the Mac list gains a bullet that reads the Restrictions keys and LoginwindowText in the sudo profiles show output"
 "WR-03: the screen lock check bullet gains the sentence that Step 8 keeps the object on the pilot group until the screen locks and asks for a password, while the object carries the Screensaver payload"
 "WR-05 and PT-4: a new list heading tagged PILOT and three new bullets (each restriction with the AirDrop example, the login window text, files and items already in iCloud) sit between the three-checks list and Rollback/Recovery; the existing three-checks list is unchanged"
 "PT-4: Rung 3 What you lose bullet gains one PILOT sentence on where files and keychain items that users kept in iCloud are after the profile is removed"
)
mkdir -p "$SCR" || exit 1
for f in $FILES; do git show "$BASE:$f" > "$SCR/$(basename $f)" || { echo "git show failed for $f" >&2; exit 1; }; done
HEADSHA=$(git rev-parse HEAD) || exit 1
NOW=$(date -u +%Y-%m-%dT%H:%M:%SZ)
for f in $FILES; do git diff -U0 "$BASE" -- "$f" | grep '^@@' | sed "s#^#$f|#"; done > "$SCR/hunks.txt" || exit 1
{
cat <<EOF
# Style-verify packet for quick 261128-cfx

CFX_BASE = $BASE
HEAD = $HEADSHA
Assembled: $NOW

Assembly (recorded verbatim; bash with set -o pipefail; the full script follows):

EOF
echo '```bash'
cat "$SELF"
echo '```'
cat <<'EOF'

## Rubric

You are an independent reviewer who did not write these edits. Each hunk below is a deliberate correction to developer documentation, and the intended change is named in the hunk's header with its finding ID. For each hunk, compare the Before block with the After block and answer:

1. Did anything beyond the named change move: a dropped condition, a changed actor, number, platform or group, a lost qualifier, a quote that no longer matches itself?
2. Was any hedge strengthened, was any `[PILOT]` tag or any "(reasoning, not a Microsoft or Apple statement)" label dropped or flattened into a bare assertion, or did a new `must` appear?
3. Did any subject-verb agreement break?
4. Is every added sentence an instruction, a quotation, or a statement that carries a `[PILOT]` tag or a reasoning label?

Judge only what changed. Text outside the named change that is identical in Before and After is not under review, and the named change itself is intended, so do not flag it for being a change. Flag it only if it says more than, or something different from, what the header names.

Verdicts: PRESERVED (only the named change moved), STRENGTHENED, INVERTED, WEAKENED, or DRIFT (something else moved).

Output format: a table with the columns | # | File:lines | Verdict | Reason | listing only the hunks whose verdict is not PRESERVED (write the table header and no rows if every hunk is PRESERVED), then a final line exactly of the form TOTALS: hunks=N preserved=P not_preserved=K with the numbers filled in. Output nothing after the TOTALS line.

EOF
n=0
while IFS='|' read -r f h; do
  n=$((n+1))
  spec=$(echo "$h" | sed -E 's/^@@ -([0-9]+)(,([0-9]+))? \+([0-9]+)(,([0-9]+))? @@.*/\1 \3 \4 \6/')
  a=$(echo "$spec" | cut -d' ' -f1); b=$(echo "$spec" | cut -d' ' -f2); c=$(echo "$spec" | cut -d' ' -f3); d=$(echo "$spec" | cut -d' ' -f4)
  [ -z "$b" ] && b=1
  [ -z "$d" ] && d=1
  if [ "$b" -eq 0 ]; then bs=$((a-2)); be=$((a+3)); else bs=$((a-3)); be=$((a+b-1+3)); fi
  if [ "$d" -eq 0 ]; then as=$((c-2)); ae=$((c+3)); else as=$((c-3)); ae=$((c+d-1+3)); fi
  [ $bs -lt 1 ] && bs=1
  [ $as -lt 1 ] && as=1
  echo "### $n. $f:$c-$((c+d-1)) -- ${LABELS[$((n-1))]}"
  echo
  echo "#### Before"
  echo
  echo '```'
  sed -n "${bs},${be}p" "$SCR/$(basename $f)" | tr -d '\r'
  echo '```'
  echo
  echo "#### After"
  echo
  echo '```'
  sed -n "${as},${ae}p" "$f" | tr -d '\r'
  echo '```'
  echo
done < "$SCR/hunks.txt"
echo "Hunk count: $n"
} > "$OUT" || { echo "assembly failed" >&2; exit 1; }
grep -c '^### ' "$OUT"
```

## Rubric

You are an independent reviewer who did not write these edits. Each hunk below is a deliberate correction to developer documentation, and the intended change is named in the hunk's header with its finding ID. For each hunk, compare the Before block with the After block and answer:

1. Did anything beyond the named change move: a dropped condition, a changed actor, number, platform or group, a lost qualifier, a quote that no longer matches itself?
2. Was any hedge strengthened, was any `[PILOT]` tag or any "(reasoning, not a Microsoft or Apple statement)" label dropped or flattened into a bare assertion, or did a new `must` appear?
3. Did any subject-verb agreement break?
4. Is every added sentence an instruction, a quotation, or a statement that carries a `[PILOT]` tag or a reasoning label?

Judge only what changed. Text outside the named change that is identical in Before and After is not under review, and the named change itself is intended, so do not flag it for being a change. Flag it only if it says more than, or something different from, what the header names.

Verdicts: PRESERVED (only the named change moved), STRENGTHENED, INVERTED, WEAKENED, or DRIFT (something else moved).

Output format: a table with the columns | # | File:lines | Verdict | Reason | listing only the hunks whose verdict is not PRESERVED (write the table header and no rows if every hunk is PRESERVED), then a final line exactly of the form TOTALS: hunks=N preserved=P not_preserved=K with the numbers filled in. Output nothing after the TOTALS line.

### 1. docs/admin-setup-macos/00-overview.md:35-35 -- PT-6: overview item 3 names the Settings Catalog, template and endpoint security routes, instead of assigning the Settings Catalog to restrictions and FileVault and endpoint security to the firewall

#### Before

```

2. **[Enrollment Profile](02-enrollment-profile.md)** -- Configure enrollment profile with user affinity, authentication method, Await Configuration, locked enrollment, and Setup Assistant screen customization.

3. **[Configuration Profiles](03-configuration-profiles.md)** -- Deploy Wi-Fi, VPN, email, restrictions, and FileVault profiles through Settings Catalog, and the firewall profile with endpoint security. Configuration profiles enforce settings; compliance policies detect non-compliance.

4. **[App Deployment](04-app-deployment.md)** -- Deploy macOS apps through DMG, PKG (managed and unmanaged), and VPP/Apps and Books with size limits, detection rules, and uninstall capabilities documented per type.

```

#### After

```

2. **[Enrollment Profile](02-enrollment-profile.md)** -- Configure enrollment profile with user affinity, authentication method, Await Configuration, locked enrollment, and Setup Assistant screen customization.

3. **[Configuration Profiles](03-configuration-profiles.md)** -- Deploy Wi-Fi, VPN, email, restrictions, FileVault, and firewall profiles through the Settings Catalog, a template, or endpoint security, as each section of that guide says. Configuration profiles enforce settings; compliance policies detect non-compliance.

4. **[App Deployment](04-app-deployment.md)** -- Deploy macOS apps through DMG, PKG (managed and unmanaged), and VPP/Apps and Books with size limits, detection rules, and uninstall capabilities documented per type.

```

### 2. docs/admin-setup-macos/00-overview.md:104-104 -- PT-6: Version History gains one new first row

#### Before

```

| Date | Change | Author |
|------|--------|--------|
| 2026-11-27 | Phase 161.9: added recipe 21 (the macOS secure baseline recipe) to See Also | -- |
| 2026-11-27 | Phase 161.8: added guide 14 to the guide list and recipe 20 and guide 14 to See Also | -- |
| 2026-11-26 | Phase 161.7: added recipe 19 (the macOS FileVault recipe) to See Also | -- |
```

#### After

```

| Date | Change | Author |
|------|--------|--------|
| 2026-11-28 | Quick 261128-cfx: the Configuration Profiles entry now names the Settings Catalog, template, and endpoint security routes that guide 03's sections give | -- |
| 2026-11-27 | Phase 161.9: added recipe 21 (the macOS secure baseline recipe) to See Also | -- |
| 2026-11-27 | Phase 161.8: added guide 14 to the guide list and recipe 20 and guide 14 to See Also | -- |
| 2026-11-26 | Phase 161.7: added recipe 19 (the macOS FileVault recipe) to See Also | -- |
```

### 3. docs/admin-setup-macos/03-configuration-profiles.md:25-25 -- PT-6: the Settings Catalog blockquote ends with the parenthetical (unless a section of this guide names another route) instead of naming the Firewall as the only exception

#### Before

```

> For macOS provisioning terminology, see the [macOS Glossary](../_glossary-macos.md).

> **Settings Catalog required:** All new macOS configuration profiles must be created through the Settings Catalog in Intune (the Firewall is the exception, see the Firewall section)

> (Devices > Manage devices > Configuration > Create > New policy > Settings catalog).

```

#### After

```

> For macOS provisioning terminology, see the [macOS Glossary](../_glossary-macos.md).

> **Settings Catalog required:** All new macOS configuration profiles must be created through the Settings Catalog in Intune (unless a section of this guide names another route)

> (Devices > Manage devices > Configuration > Create > New policy > Settings catalog).

```

### 4. docs/admin-setup-macos/03-configuration-profiles.md:377-377 -- PT-6: Version History gains one new first row

#### Before

```

| Date | Change | Author |
|------|--------|--------|
| 2026-11-27 | Phase 161.9: corrected the Firewall section (the endpoint security path, the sourced Block all incoming statement, the sharing-services callout and symptom), the Gatekeeper labels and a macOS 15 note, and the firewall failure row; added recipe 21 pointers | — |
| 2026-11-25 | Quick 261125-0yb: moved the Wi-Fi and Email navigation lines from the Settings catalog to the template path used for VPN, because Microsoft lists Wi-Fi and Email among the policies to create with templates | — |
| 2026-11-24 | Phase 161.3: corrected the VPN section's navigation path to Microsoft's template path, replaced its connection-type, server-address and authentication examples with Microsoft's macOS labels, labeled its failure note as reasoning, and added a pointer to the GlobalProtect recipe | — |
```

#### After

```

| Date | Change | Author |
|------|--------|--------|
| 2026-11-28 | Quick 261128-cfx: the Settings Catalog note now points to the sections that name another route, instead of naming the Firewall as the only exception | — |
| 2026-11-27 | Phase 161.9: corrected the Firewall section (the endpoint security path, the sourced Block all incoming statement, the sharing-services callout and symptom), the Gatekeeper labels and a macOS 15 note, and the firewall failure row; added recipe 21 pointers | — |
| 2026-11-25 | Quick 261125-0yb: moved the Wi-Fi and Email navigation lines from the Settings catalog to the template path used for VPN, because Microsoft lists Wi-Fi and Email among the policies to create with templates | — |
| 2026-11-24 | Phase 161.3: corrected the VPN section's navigation path to Microsoft's template path, replaced its connection-type, server-address and authentication examples with Microsoft's macOS labels, labeled its failure note as reasoning, and added a pointer to the GlobalProtect recipe | — |
```

### 5. docs/recipes/21-mac-secure-baseline.md:85-92 -- PT-1, PT-2 and WR-02: Step 1 Extend row Recorded-as cell now points to a piloted copy; Replace row retires an old object only after Step 8 assigns its replacement (the Firewall compliance consequence is labeled reasoning); a new paragraph and three-step list give the exclude-first copy route with one Microsoft quote

#### Before

```
| Option | When to choose | Recorded as |
|---|---|---|
| Leave the existing objects and add the four new ones (this recipe's recommended default; the basis is Apple's union rule) | No existing payload is stricter than the values in Steps 4 to 7. Apple's Firewall declaration says "the system uses the most restrictive union of settings", so an existing Firewall payload with Block all incoming connections on, or with `AllowSignedApp` false, still wins over this recipe's firewall profile. | Existing objects: left unchanged. |
| Extend an existing object | One existing object already carries most of a Step 4 to 7 object's settings, and you want one object per area. A changed value reaches every Mac that the object already targets (reasoning, not a Microsoft or Apple statement). | Existing objects: extended with the Step 4 to 7 values after a pilot on `<BASELINE_PILOT_GROUP>`. |
| Replace an existing object | An existing object is stricter than this recipe or conflicts with it, and you retire it. | Existing objects: replaced by the Step 4 to 7 objects. |

### Step 2: Create the baseline groups

```

#### After

```
| Option | When to choose | Recorded as |
|---|---|---|
| Leave the existing objects and add the four new ones (this recipe's recommended default; the basis is Apple's union rule) | No existing payload is stricter than the values in Steps 4 to 7. Apple's Firewall declaration says "the system uses the most restrictive union of settings", so an existing Firewall payload with Block all incoming connections on, or with `AllowSignedApp` false, still wins over this recipe's firewall profile. | Existing objects: left unchanged. |
| Extend an existing object | One existing object already carries most of a Step 4 to 7 object's settings, and you want one object per area. A changed value reaches every Mac that the object already targets (reasoning, not a Microsoft or Apple statement). | Existing objects: extended through a piloted copy, in the three steps after this table. |
| Replace an existing object | An existing object is stricter than this recipe or conflicts with it, and you retire it. Retire the old object only after Step 8 has assigned the new object to every Mac that the old object reached. A Mac that loses an old Firewall object before then can fail recipe 13's Firewall compliance check, as Rung 1 says (reasoning, not a Microsoft or Apple statement). | Existing objects: replaced by the Step 4 to 7 objects, each old object retired after Step 8 assigns its replacement to every Mac that it reached. |

To extend an existing object, pilot the new values in a copy first, because a changed value reaches every Mac that the object targets at once. Microsoft's [assign device profiles](https://learn.microsoft.com/en-us/intune/device-configuration/assign-device-profile) page (page date 2026-06-10) says "Assigning a policy to a static device group and excluding a different static device group is supported." These steps assume that `<BASELINE_PILOT_GROUP>` and the group that the existing object targets are static device groups. Applying the page to the endpoint security firewall profile is reasoning, not a Microsoft statement.

1. Build a copy of the existing object that also carries the Step 4 to 7 values, and add `<BASELINE_PILOT_GROUP>` to the existing object's excluded groups.
2. Wait until the existing object reads absent on the pilot Macs, and then assign the copy to `<BASELINE_PILOT_GROUP>`. Whether an excluded object leaves a Mac, and how the Mac shows it, is `[PILOT]`.
3. After Verification passes, put the copy's values in the existing object, unassign the copy, wait until the copy reads absent, and then remove the exclusion. No pilot Mac holds both objects at any point. While a pilot Mac holds neither, the Firewall compliance consequence in Rung 1 can apply to it, so keep each wait short (reasoning, not a Microsoft or Apple statement).

### Step 2: Create the baseline groups

```

### 6. docs/recipes/21-mac-secure-baseline.md:196-196 -- WR-03: Step 5 table, the Screensaver moduleName Value cell adds that the admin keeps the value the settings catalog fills in or lists, tagged PILOT

#### Before

```
| Screensaver `com.apple.screensaver` | `askForPassword` | `true` | Not stated in Apple's declaration `[PILOT]` | Apple's Screensaver declaration says "If `true`, the device prompts the user for a password when the screen saver is unlocked or stopped. When you use this prompt, you must also provide `askForPasswordDelay`." |
| Screensaver | `askForPasswordDelay` | The Step 3 value, `0` by default | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "To use this option, you must set `askForPassword` to `true`." |
| Screensaver | `idleTime` | The Step 3 value, `900` by default | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "The number of seconds of inactivity before the screen saver activates (0 = Never activate)." |
| Screensaver | `moduleName` | Required, and this recipe gives no value | Not stated in Apple's declaration `[PILOT]` | Apple's declaration lists `moduleName` with "presence: required" and says "The name of the screen saver module." |
| Login Window `com.apple.loginwindow` | `LoginwindowText` | `<LOGIN_BANNER_TEXT>`, from Step 3 | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "The text to display in the Login Window." |
| Login Window | `SHOWFULLNAME` | Not configured, unless Step 3 chose a value | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "If `true`, the system shows the name and password dialog. If `false`, the system displays a list of users." |

```

#### After

```
| Screensaver `com.apple.screensaver` | `askForPassword` | `true` | Not stated in Apple's declaration `[PILOT]` | Apple's Screensaver declaration says "If `true`, the device prompts the user for a password when the screen saver is unlocked or stopped. When you use this prompt, you must also provide `askForPasswordDelay`." |
| Screensaver | `askForPasswordDelay` | The Step 3 value, `0` by default | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "To use this option, you must set `askForPassword` to `true`." |
| Screensaver | `idleTime` | The Step 3 value, `900` by default | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "The number of seconds of inactivity before the screen saver activates (0 = Never activate)." |
| Screensaver | `moduleName` | Required, and this recipe gives no value. Keep the value that the settings catalog fills in or lists `[PILOT]`. | Not stated in Apple's declaration `[PILOT]` | Apple's declaration lists `moduleName` with "presence: required" and says "The name of the screen saver module." |
| Login Window `com.apple.loginwindow` | `LoginwindowText` | `<LOGIN_BANNER_TEXT>`, from Step 3 | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "The text to display in the Login Window." |
| Login Window | `SHOWFULLNAME` | Not configured, unless Step 3 chose a value | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "If `true`, the system shows the name and password dialog. If `false`, the system displays a list of users." |

```

### 7. docs/recipes/21-mac-secure-baseline.md:202-202 -- WR-03 with a routing change: the Screen lock paragraph's last sentence about moduleName is replaced by an instruction to read and record whether the catalog requires moduleName and fills in or lists a value, keep a value the catalog gives, otherwise leave the Screensaver payload out of the object (Gatekeeper and login window settings stay and go forward; a supervised Mac then uses the DDM Passcode fallback that Step 5 names; an unsupervised Mac records the screen lock as not enforced by this recipe), with every reading tagged PILOT and the pilot-group hold applying while the object carries the Screensaver payload

#### Before

```

**Gatekeeper.** Apple's System Policy Managed declaration describes the key as "If `true`, disables the Finder's contextual menu item." Beside it, Apple's developer news item [Updates to runtime protection in macOS Sequoia](https://developer.apple.com/news/?id=saqachfa) (August 6, 2024) says "In macOS Sequoia, users will no longer be able to Control-click to override Gatekeeper when opening software that isn't signed correctly or notarized. They'll need to visit System Settings > Privacy & Security to review security information for software before allowing it to run." Apple's Gatekeeper page says "users can override Gatekeeper policies to open any software unless restricted by a device management service." This recipe resolves none of these statements. `DisableOverride` is `true`, which matches [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#gatekeeper), and whether it affects the System Settings route on macOS 15, 26 or 27 is `[PILOT]`. The payload's catalog display name is `[PILOT]`. Apple's Gatekeeper page also says "by default, all software in macOS is checked for known malicious content the first time it's opened, regardless of how it arrived on the Mac." This recipe states nothing further about how Gatekeeper treats a package that Intune delivers, and that treatment is `[PILOT]`. `EnableXProtectMalwareUpload` stays Not configured.

**Screen lock.** The Screensaver payload is the device-channel payload, and Apple's declaration lists `multiple: false` for it. The declaration also holds a `loginWindowModulePath` key, which it describes as "The full path to the screen-saver module to use.", and Apple's user screen saver declaration, which is user channel only, says "(Settings for Login Window screen saver use a different payload)". The saved declarations don't say whether `idleTime` in the device-channel payload governs a signed-in session, so its effect on a signed-in session is `[PILOT]`, and Verification reads it. Whether the settings catalog requires `moduleName` or fills it in is `[PILOT]`.

This object carries no passcode key. Microsoft's device restrictions page (page date 2026-05-14) says "Any time the password policy is updated, all users running these macOS versions must change the password, even if the current password is compliant with the new requirements." Microsoft's compliance page says "Requiring a password in a compliance policy will automatically expire the existing password for all accounts on the device, including those created by LAPS and Platform SSO." [Recipe 13's Step 4](13-macos-zero-trust-compliant-device-access.md#step-4-create-the-macos-compliance-policy) leaves every password setting out for the same reason, and [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#local-password-policy-passcode) holds the Local Password Policy section.

```

#### After

```

**Gatekeeper.** Apple's System Policy Managed declaration describes the key as "If `true`, disables the Finder's contextual menu item." Beside it, Apple's developer news item [Updates to runtime protection in macOS Sequoia](https://developer.apple.com/news/?id=saqachfa) (August 6, 2024) says "In macOS Sequoia, users will no longer be able to Control-click to override Gatekeeper when opening software that isn't signed correctly or notarized. They'll need to visit System Settings > Privacy & Security to review security information for software before allowing it to run." Apple's Gatekeeper page says "users can override Gatekeeper policies to open any software unless restricted by a device management service." This recipe resolves none of these statements. `DisableOverride` is `true`, which matches [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#gatekeeper), and whether it affects the System Settings route on macOS 15, 26 or 27 is `[PILOT]`. The payload's catalog display name is `[PILOT]`. Apple's Gatekeeper page also says "by default, all software in macOS is checked for known malicious content the first time it's opened, regardless of how it arrived on the Mac." This recipe states nothing further about how Gatekeeper treats a package that Intune delivers, and that treatment is `[PILOT]`. `EnableXProtectMalwareUpload` stays Not configured.

**Screen lock.** The Screensaver payload is the device-channel payload, and Apple's declaration lists `multiple: false` for it. The declaration also holds a `loginWindowModulePath` key, which it describes as "The full path to the screen-saver module to use.", and Apple's user screen saver declaration, which is user channel only, says "(Settings for Login Window screen saver use a different payload)". The saved declarations don't say whether `idleTime` in the device-channel payload governs a signed-in session, so its effect on a signed-in session is `[PILOT]`, and Verification reads it. No saved source gives a `moduleName` value, so this recipe names none. When you build the object, read whether the settings catalog requires `moduleName` and whether it fills in or lists a value, and record both readings `[PILOT]`. Keep a value that the catalog fills in or lists. If the catalog requires a value that it neither fills in nor lists, leave the Screensaver payload out of the object, record that reading, and don't enter a module name of your own (this recipe's rule). The Gatekeeper and login window settings stay in the same object and go forward. On a supervised Mac, the screen lock then comes from the DDM Passcode fallback that this step names, with the passcode-prompt caution that the fallback carries `[PILOT]`. On an unsupervised Mac, record the screen lock as not enforced by this recipe `[PILOT]`. What a module name that the Mac doesn't have does to the screen lock is `[PILOT]`. While the object carries the Screensaver payload, Step 8 keeps it on `<BASELINE_PILOT_GROUP>` until the screen-lock check in Verification passes.

This object carries no passcode key. Microsoft's device restrictions page (page date 2026-05-14) says "Any time the password policy is updated, all users running these macOS versions must change the password, even if the current password is compliant with the new requirements." Microsoft's compliance page says "Requiring a password in a compliance policy will automatically expire the existing password for all accounts on the device, including those created by LAPS and Platform SSO." [Recipe 13's Step 4](13-macos-zero-trust-compliant-device-access.md#step-4-create-the-macos-compliance-policy) leaves every password setting out for the same reason, and [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#local-password-policy-passcode) holds the Local Password Policy section.

```

### 8. docs/recipes/21-mac-secure-baseline.md:206-206 -- PT-5: the DDM Passcode fallback paragraph gains the sentence quoting the saved range and description of MaximumInactivityInMinutes, says to enter the Step 3 idleTime divided by 60, and states as labeled reasoning that a value over 900 seconds cannot be carried

#### Before

```

This object carries no passcode key. Microsoft's device restrictions page (page date 2026-05-14) says "Any time the password policy is updated, all users running these macOS versions must change the password, even if the current password is compliant with the new requirements." Microsoft's compliance page says "Requiring a password in a compliance policy will automatically expire the existing password for all accounts on the device, including those created by LAPS and Platform SSO." [Recipe 13's Step 4](13-macos-zero-trust-compliant-device-access.md#step-4-create-the-macos-compliance-policy) leaves every password setting out for the same reason, and [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#local-password-policy-passcode) holds the Local Password Policy section.

If the pilot shows that `idleTime` doesn't lock the session on a supervised Mac, the named fallback is a settings catalog DDM Passcode policy. Microsoft's settings catalog reference says it is in the Declarative Device Management category, and this recipe sets only `MaximumInactivityInMinutes`, `MaximumGracePeriodInMinutes` at 0 and `ChangeAtNextAuth` at false. Apple's Passcode declaration (repository commit 9e7fdbe2) says of the inactivity key "When the device reaches this limit, the device locks and the user must enter the passcode to unlock it. In the absence of this key, the user can select any period. In macOS, the system translates this to screensaver settings." It says of the grace key "A value of `0` means no grace period, and the device requires a passcode immediately." and of `ChangeAtNextAuth` "If `true`, the system forces a password reset the next time the user tries to authenticate." Microsoft's compliance page says "We recommend managing device passwords using a settings catalog policy with Change At Next Auth configured to False." The fallback needs a supervised or local enrollment, and the declaration lists "macOS: introduced: '13.0' allowed-enrollments: - supervised - local". The fallback isn't free of a passcode. Apple's declaration says "The presence of this configuration type causes the device to present the user with a passcode entry mechanism. The configuration controls the complexity of the passcode." and, of `RequirePasscode`, "The presence of any other keys implicitly requires a passcode, and overrides this key's value." Whether the fallback prompts a password change on a Platform SSO account is `[PILOT]`. The fallback is pilot-only and never the baseline, and this recipe doesn't use the legacy passcode payload.

**Login window.** Apple's Login Window declaration says "The com.apple.loginwindow payload creates managed preferences on macOS for system/device profiles." This object sets `LoginwindowText` and, if Step 3 chose it, `SHOWFULLNAME`, and nothing else from that payload. The callouts table lists the keys it leaves out. The collision check found no `loginwindow`, `SHOWFULLNAME`, `LoginwindowText` or `screensaver` text in recipes 11 and 12 or the Platform SSO setup guide (0 matches in each), so this object's keys collide with no key those three documents set.

```

#### After

```

This object carries no passcode key. Microsoft's device restrictions page (page date 2026-05-14) says "Any time the password policy is updated, all users running these macOS versions must change the password, even if the current password is compliant with the new requirements." Microsoft's compliance page says "Requiring a password in a compliance policy will automatically expire the existing password for all accounts on the device, including those created by LAPS and Platform SSO." [Recipe 13's Step 4](13-macos-zero-trust-compliant-device-access.md#step-4-create-the-macos-compliance-policy) leaves every password setting out for the same reason, and [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#local-password-policy-passcode) holds the Local Password Policy section.

If the pilot shows that `idleTime` doesn't lock the session on a supervised Mac, the named fallback is a settings catalog DDM Passcode policy. Microsoft's settings catalog reference says it is in the Declarative Device Management category, and this recipe sets only `MaximumInactivityInMinutes`, `MaximumGracePeriodInMinutes` at 0 and `ChangeAtNextAuth` at false. Apple's Passcode declaration (repository commit 9e7fdbe2) says of the inactivity key "When the device reaches this limit, the device locks and the user must enter the passcode to unlock it. In the absence of this key, the user can select any period. In macOS, the system translates this to screensaver settings." It says of the grace key "A value of `0` means no grace period, and the device requires a passcode immediately." and of `ChangeAtNextAuth` "If `true`, the system forces a password reset the next time the user tries to authenticate." The declaration lists `MaximumInactivityInMinutes` with "range: min: 0 max: 15" and describes it as "The maximum period that a user can select, during which the device can be idle before the system automatically locks it." Enter the Step 3 `idleTime` divided by 60, because Step 3 records seconds and the key's name gives minutes. A Step 3 value over 900 seconds is outside that range, so the fallback can't carry it, and a user can still select a shorter period than the value you enter (reasoning, not an Apple statement). Microsoft's compliance page says "We recommend managing device passwords using a settings catalog policy with Change At Next Auth configured to False." The fallback needs a supervised or local enrollment, and the declaration lists "macOS: introduced: '13.0' allowed-enrollments: - supervised - local". The fallback isn't free of a passcode. Apple's declaration says "The presence of this configuration type causes the device to present the user with a passcode entry mechanism. The configuration controls the complexity of the passcode." and, of `RequirePasscode`, "The presence of any other keys implicitly requires a passcode, and overrides this key's value." Whether the fallback prompts a password change on a Platform SSO account is `[PILOT]`. The fallback is pilot-only and never the baseline, and this recipe doesn't use the legacy passcode payload.

**Login window.** Apple's Login Window declaration says "The com.apple.loginwindow payload creates managed preferences on macOS for system/device profiles." This object sets `LoginwindowText` and, if Step 3 chose it, `SHOWFULLNAME`, and nothing else from that payload. The callouts table lists the keys it leaves out. The collision check found no `loginwindow`, `SHOWFULLNAME`, `LoginwindowText` or `screensaver` text in recipes 11 and 12 or the Platform SSO setup guide (0 matches in each), so this object's keys collide with no key those three documents set.

```

### 9. docs/recipes/21-mac-secure-baseline.md:232-232 -- WR-04 and PT-4: the iCloud Desktop and Documents paragraph gains a PILOT caution for files a user already keeps in iCloud and a pointer to ask users and run the new Verification check; the Block default is unchanged

#### Before

```
| Block (this recipe's recommended default; a design choice, not a Microsoft or Apple recommendation) | No Mac in the baseline needs AirDrop. | `allowAirDrop`: `false`. |
| Not configured | Some baseline Macs use AirDrop. | `allowAirDrop`: Not configured. |

Apple's declaration describes `allowCloudDesktopAndDocuments` as "If `false`, the system disables iCloud Desktop and Document services." Apple's description for this key carries no deprecation text. Microsoft's Device restrictions page says "Block iCloud desktop and documents sync: Yes blocks iCloud from syncing the desktop and documents folders to the cloud."

> **Ask the admin:** Should the baseline block iCloud Desktop and Documents?

```

#### After

```
| Block (this recipe's recommended default; a design choice, not a Microsoft or Apple recommendation) | No Mac in the baseline needs AirDrop. | `allowAirDrop`: `false`. |
| Not configured | Some baseline Macs use AirDrop. | `allowAirDrop`: Not configured. |

Apple's declaration describes `allowCloudDesktopAndDocuments` as "If `false`, the system disables iCloud Desktop and Document services." Apple's description for this key carries no deprecation text. Microsoft's Device restrictions page says "Block iCloud desktop and documents sync: Yes blocks iCloud from syncing the desktop and documents folders to the cloud." No saved source says what happens to files that a user already keeps in iCloud Desktop and Documents when this key is `false`, so where those files are on the Mac afterward is `[PILOT]`. Before the Restrictions profile reaches `<BASELINE_GROUP>`, ask your users whether they keep Desktop and Documents in iCloud, and run the Verification check for files and items already in iCloud on a pilot Mac.

> **Ask the admin:** Should the baseline block iCloud Desktop and Documents?

```

### 10. docs/recipes/21-mac-secure-baseline.md:241-241 -- WR-04 and PT-4: the iCloud document sync paragraph gains one PILOT sentence for documents and data already synced

#### Before

```
| Block (this recipe's recommended default; a design choice, not a Microsoft or Apple recommendation) | Corporate files shouldn't sync from the Desktop and Documents folders to iCloud. | `allowCloudDesktopAndDocuments`: `false`. |
| Not configured | You allow iCloud Desktop and Documents on the baseline Macs. | `allowCloudDesktopAndDocuments`: Not configured. |

Apple's declaration describes `allowCloudDocumentSync` as "If `false`, the system disables document and key-value syncing to iCloud." and ends with "Support for this restriction on unsupervised devices and with Managed Apple Accounts is deprecated." Apple's Restrictions for Mac page lists "iCloud Documents and Data OS X 10.11 No Documents and data aren't added to iCloud." Microsoft's Device restrictions page says "Block iCloud Document and Data Sync: Yes prevents iCloud from syncing documents and data. When set to Not configured (default), Intune doesn't change or update this setting. By default, the OS might allow document and key-value synchronization to your iCloud storage space." The effect of this deprecation on unsupervised Macs is `[PILOT]`.

> **Ask the admin:** Should the baseline block iCloud document and key-value sync?

```

#### After

```
| Block (this recipe's recommended default; a design choice, not a Microsoft or Apple recommendation) | Corporate files shouldn't sync from the Desktop and Documents folders to iCloud. | `allowCloudDesktopAndDocuments`: `false`. |
| Not configured | You allow iCloud Desktop and Documents on the baseline Macs. | `allowCloudDesktopAndDocuments`: Not configured. |

Apple's declaration describes `allowCloudDocumentSync` as "If `false`, the system disables document and key-value syncing to iCloud." and ends with "Support for this restriction on unsupervised devices and with Managed Apple Accounts is deprecated." Apple's Restrictions for Mac page lists "iCloud Documents and Data OS X 10.11 No Documents and data aren't added to iCloud." Microsoft's Device restrictions page says "Block iCloud Document and Data Sync: Yes prevents iCloud from syncing documents and data. When set to Not configured (default), Intune doesn't change or update this setting. By default, the OS might allow document and key-value synchronization to your iCloud storage space." The effect of this deprecation on unsupervised Macs is `[PILOT]`. What happens to documents and data that a user already syncs to iCloud when this key is `false` is `[PILOT]` too, and the same Verification check reads it.

> **Ask the admin:** Should the baseline block iCloud document and key-value sync?

```

### 11. docs/recipes/21-mac-secure-baseline.md:250-250 -- WR-04 and PT-4: the iCloud Keychain paragraph gains one PILOT sentence for keychain items already synced

#### Before

```
| Block (this recipe's recommended default; a design choice, not a Microsoft or Apple recommendation) | Documents and data shouldn't sync to iCloud from the baseline Macs. | `allowCloudDocumentSync`: `false`. |
| Not configured | You allow iCloud document sync on the baseline Macs. | `allowCloudDocumentSync`: Not configured. |

Apple's declaration describes `allowCloudKeychainSync` as "If `false`, the system disables iCloud Keychain synchronization." and ends with "Support for this restriction on unsupervised devices and with Managed Apple Accounts is deprecated." Apple's Restrictions for Mac page lists "iCloud Keychain macOS 10.12 No iCloud Keychain can't be used." Microsoft's Device restrictions page says "Block iCloud Keychain sync: Yes disables syncing credentials stored in the Keychain to iCloud. When set to Not configured (default), Intune doesn't change or update this setting. By default, the OS might allow users to sync these credentials." The effect of the deprecation on unsupervised Macs is `[PILOT]`.

> **Ask the admin:** Should the baseline block iCloud Keychain sync?

```

#### After

```
| Block (this recipe's recommended default; a design choice, not a Microsoft or Apple recommendation) | Documents and data shouldn't sync to iCloud from the baseline Macs. | `allowCloudDocumentSync`: `false`. |
| Not configured | You allow iCloud document sync on the baseline Macs. | `allowCloudDocumentSync`: Not configured. |

Apple's declaration describes `allowCloudKeychainSync` as "If `false`, the system disables iCloud Keychain synchronization." and ends with "Support for this restriction on unsupervised devices and with Managed Apple Accounts is deprecated." Apple's Restrictions for Mac page lists "iCloud Keychain macOS 10.12 No iCloud Keychain can't be used." Microsoft's Device restrictions page says "Block iCloud Keychain sync: Yes disables syncing credentials stored in the Keychain to iCloud. When set to Not configured (default), Intune doesn't change or update this setting. By default, the OS might allow users to sync these credentials." The effect of the deprecation on unsupervised Macs is `[PILOT]`. What happens to keychain items that a user already syncs to iCloud Keychain when this key is `false` is `[PILOT]`, and the same Verification check reads it.

> **Ask the admin:** Should the baseline block iCloud Keychain sync?

```

### 12. docs/recipes/21-mac-secure-baseline.md:331-333 -- PT-3, WR-02 and WR-05: Step 8 keeps pilot-first assignment, gates each object's baseline-group assignment on its Verification checks that name an expected result, and gains a second paragraph that states as labeled reasoning that the pilot stage changes no compliance result outside the pilot group, asks that the baseline group cover every Mac that recipe 13's compliance policy reaches, and handles recipe 13's firewall test-Mac example

#### Before

```

### Step 8: Assign the objects

Assign each object to `<BASELINE_PILOT_GROUP>` first. Run Verification on the pilot Macs, and then assign the same objects to `<BASELINE_GROUP>`. Assigning one object at a time is an option, not a rule, and each object can be unassigned on its own. Recipe 13 sets the compliance value Firewall to Enable and checks that a Mac outside the firewall configuration profile's assignment with the firewall off is blocked after the grace period, so assign the firewall object to every Mac that recipe 13's compliance policy reaches (reasoning, not a Microsoft or Apple statement).

| Name | Type | Assign to |
|---|---|---|
```

#### After

```

### Step 8: Assign the objects

Assign each object to `<BASELINE_PILOT_GROUP>` first. Assign an object to `<BASELINE_GROUP>` only after each of its Verification checks that names an expected result reads that result on a pilot Mac, and record what its other checks read. For `macOS Baseline - Gatekeeper, Screen Lock and Login Window`, that includes the screen-lock check while the object carries the Screensaver payload, and for `macOS Baseline - Restrictions`, the check that users can still open the files and items they kept in iCloud. Assigning one object at a time is an option, not a rule, and each object can be unassigned on its own.

Recipe 13 sets the compliance value Firewall to Enable. While `macOS Baseline - Firewall` reaches only `<BASELINE_PILOT_GROUP>`, a Mac outside that group keeps the firewall payloads that reached it before this recipe, because Step 1 retires no object before Step 8 assigns its replacement to that Mac. The pilot stage therefore changes no compliance result outside the pilot group: a Mac outside it that recipe 13's policy marks non-compliant for the Firewall setting was non-compliant before this recipe too (reasoning, not a Microsoft or Apple statement). When you assign `<BASELINE_GROUP>`, make sure that it covers every Mac that recipe 13's compliance policy reaches. Recipe 13's Verification names a Mac outside the firewall configuration profile's assignment as one example of its test Mac, so run that check before you assign `<BASELINE_GROUP>`, or test with another Step 4 setting that no profile enforces on the test Mac (reasoning, not a Microsoft or Apple statement).

| Name | Type | Assign to |
|---|---|---|
```

### 13. docs/recipes/21-mac-secure-baseline.md:352-352 -- PT-4: What the User Sees gains one PILOT sentence for users who keep files or keychain items in iCloud

#### Before

```

## What the User Sees

Each item here is `[PILOT]`, apart from the Sequoia sentence that the Gatekeeper item cites, because no other saved source states what a user sees. The login window can show your `<LOGIN_BANNER_TEXT>` as a message before the login prompt, and where it appears on a Mac with FileVault turned on is `[PILOT]`. After `idleTime` seconds of inactivity, the Mac can show a password prompt, and what a signed-in user sees is `[PILOT]`. A user who opens software that isn't signed correctly or notarized can be sent to System Settings > Privacy & Security, as Apple's macOS Sequoia sentence says in Step 5, and which override route remains is `[PILOT]`. On a supervised Mac, a USB stick can fail to mount when `ExternalStorage` is `Disallowed`, and what the user sees is `[PILOT]`.

## Verification

```

#### After

```

## What the User Sees

Each item here is `[PILOT]`, apart from the Sequoia sentence that the Gatekeeper item cites, because no other saved source states what a user sees. The login window can show your `<LOGIN_BANNER_TEXT>` as a message before the login prompt, and where it appears on a Mac with FileVault turned on is `[PILOT]`. After `idleTime` seconds of inactivity, the Mac can show a password prompt, and what a signed-in user sees is `[PILOT]`. A user who opens software that isn't signed correctly or notarized can be sent to System Settings > Privacy & Security, as Apple's macOS Sequoia sentence says in Step 5, and which override route remains is `[PILOT]`. On a supervised Mac, a USB stick can fail to mount when `ExternalStorage` is `Disallowed`, and what the user sees is `[PILOT]`. What a user who keeps files or keychain items in iCloud sees after the Restrictions profile arrives is `[PILOT]`.

## Verification

```

### 14. docs/recipes/21-mac-secure-baseline.md:365-365 -- WR-05: Verification, On the Mac list gains a bullet that reads the Restrictions keys and LoginwindowText in the sudo profiles show output

#### Before

```
**On the Mac:**

- **The installed profiles.** Run `sudo profiles show`, which [macOS Terminal Commands Reference](../reference/macos-commands.md) lists, and read whether a profile for each of the three profile objects is present. The Disk Management object is a declaration, and whether `sudo profiles show` lists it is `[PILOT]`.
- **The firewall state.** Run `/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate`. [macOS Compliance Evaluation Investigation](../l2-runbooks/13-macos-compliance.md) gives this command with the expected output `Firewall is enabled.`
- **The stealth mode state.** Run `/usr/libexec/ApplicationFirewall/socketfilterfw --getstealthmode` and read whether stealth mode is on (reasoning, not a Microsoft or Apple statement, because no saved source documents the command).
- **The Gatekeeper state.** Run `spctl --status` and read whether assessments are enabled (reasoning, not a Microsoft or Apple statement, because no saved source documents the command).
```

#### After

```
**On the Mac:**

- **The installed profiles.** Run `sudo profiles show`, which [macOS Terminal Commands Reference](../reference/macos-commands.md) lists, and read whether a profile for each of the three profile objects is present. The Disk Management object is a declaration, and whether `sudo profiles show` lists it is `[PILOT]`.
- **The restriction and login window keys.** In the same `sudo profiles show` output, read whether the Restrictions profile lists each key that Step 6 set, with its recorded value, and whether the login window payload lists `LoginwindowText`. The expected result is that each one is listed, and what the command prints for these payloads is `[PILOT]`.
- **The firewall state.** Run `/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate`. [macOS Compliance Evaluation Investigation](../l2-runbooks/13-macos-compliance.md) gives this command with the expected output `Firewall is enabled.`
- **The stealth mode state.** Run `/usr/libexec/ApplicationFirewall/socketfilterfw --getstealthmode` and read whether stealth mode is on (reasoning, not a Microsoft or Apple statement, because no saved source documents the command).
- **The Gatekeeper state.** Run `spctl --status` and read whether assessments are enabled (reasoning, not a Microsoft or Apple statement, because no saved source documents the command).
```

### 15. docs/recipes/21-mac-secure-baseline.md:373-373 -- WR-03: the screen lock check bullet gains the sentence that Step 8 keeps the object on the pilot group until the screen locks and asks for a password, while the object carries the Screensaver payload

#### Before

```
**Three checks only the pilot reads, each `[PILOT]`:**

- **External storage.** Insert a test USB stick into a supervised pilot Mac and read whether it mounts. The expected result for `Disallowed` is that it doesn't.
- **The screen lock.** Leave a signed-in session idle for `idleTime` seconds and read whether the screen locks and asks for a password. If it doesn't, Step 5 names the fallback.
- **The Gatekeeper override route.** On macOS 15 or later, open software that isn't signed correctly or notarized, and read which override route System Settings > Privacy & Security still offers.

## Rollback/Recovery
```

#### After

```
**Three checks only the pilot reads, each `[PILOT]`:**

- **External storage.** Insert a test USB stick into a supervised pilot Mac and read whether it mounts. The expected result for `Disallowed` is that it doesn't.
- **The screen lock.** Leave a signed-in session idle for `idleTime` seconds and read whether the screen locks and asks for a password. If it doesn't, Step 5 names the fallback. While `macOS Baseline - Gatekeeper, Screen Lock and Login Window` carries the Screensaver payload, Step 8 keeps it on `<BASELINE_PILOT_GROUP>` until the screen locks and asks for a password in this check.
- **The Gatekeeper override route.** On macOS 15 or later, open software that isn't signed correctly or notarized, and read which override route System Settings > Privacy & Security still offers.

**Checks for the restrictions, the login window text, and data already in iCloud, each `[PILOT]`:**
```

### 16. docs/recipes/21-mac-secure-baseline.md:376-381 -- WR-05 and PT-4: a new list heading tagged PILOT and three new bullets (each restriction with the AirDrop example, the login window text, files and items already in iCloud) sit between the three-checks list and Rollback/Recovery; the existing three-checks list is unchanged

#### Before

```
- **The screen lock.** Leave a signed-in session idle for `idleTime` seconds and read whether the screen locks and asks for a password. If it doesn't, Step 5 names the fallback.
- **The Gatekeeper override route.** On macOS 15 or later, open software that isn't signed correctly or notarized, and read which override route System Settings > Privacy & Security still offers.

## Rollback/Recovery

Each of the four objects comes off on its own, and no rung touches `<PROFILES_GROUP>`. A baseline rollback never changes `<PROFILES_GROUP>` membership. What macOS restores when a payload is removed is `[PILOT]`, because no saved source states it.
```

#### After

```
- **The screen lock.** Leave a signed-in session idle for `idleTime` seconds and read whether the screen locks and asks for a password. If it doesn't, Step 5 names the fallback. While `macOS Baseline - Gatekeeper, Screen Lock and Login Window` carries the Screensaver payload, Step 8 keeps it on `<BASELINE_PILOT_GROUP>` until the screen locks and asks for a password in this check.
- **The Gatekeeper override route.** On macOS 15 or later, open software that isn't signed correctly or notarized, and read which override route System Settings > Privacy & Security still offers.

**Checks for the restrictions, the login window text, and data already in iCloud, each `[PILOT]`:**

- **Each restriction.** For each key that Step 6 set to `false`, the expected result is that the feature is unavailable on a pilot Mac. For example, with `allowAirDrop` set to `false`, read whether AirDrop is unavailable, as Apple's Restrictions for Mac page says "Users can't use AirDrop."
- **The login window text.** At the login window of a pilot Mac, the expected result is that `<LOGIN_BANNER_TEXT>` appears. Record where it appears on a Mac with FileVault turned on.
- **Files and items already in iCloud.** Before the Restrictions profile reaches a pilot Mac, note whether its user keeps Desktop and Documents in iCloud, syncs documents and data to iCloud, or syncs keychain items to iCloud Keychain. After the profile arrives, record where those files and items are on the Mac. The expected result is that the user can still open them.

## Rollback/Recovery

Each of the four objects comes off on its own, and no rung touches `<PROFILES_GROUP>`. A baseline rollback never changes `<PROFILES_GROUP>` membership. What macOS restores when a payload is removed is `[PILOT]`, because no saved source states it.
```

### 17. docs/recipes/21-mac-secure-baseline.md:396-396 -- PT-4: Rung 3 What you lose bullet gains one PILOT sentence on where files and keychain items that users kept in iCloud are after the profile is removed

#### Before

```

**Rung 3: Unassign or delete `macOS Baseline - Restrictions`.** Remove the assignments or delete the profile.

- **What you lose:** the restrictions that the profile set (reasoning, not a Microsoft or Apple statement).

**Rung 4: Unassign or delete `macOS Baseline - External Storage`.** Remove the assignments or delete the profile.

```

#### After

```

**Rung 3: Unassign or delete `macOS Baseline - Restrictions`.** Remove the assignments or delete the profile.

- **What you lose:** the restrictions that the profile set (reasoning, not a Microsoft or Apple statement). Where files and keychain items that users kept in iCloud are after you remove the profile, and whether iCloud syncs them again, is `[PILOT]`.

**Rung 4: Unassign or delete `macOS Baseline - External Storage`.** Remove the assignments or delete the profile.

```

Hunk count: 17
