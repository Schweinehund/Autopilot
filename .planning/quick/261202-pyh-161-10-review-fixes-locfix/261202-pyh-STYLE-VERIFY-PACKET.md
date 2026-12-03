# Style-verify packet for quick 261202-pyh

PYH_BASE = c61413f160b14c23c6b61882fccd72b67b834bb3
HEAD = 18b3915f1291ba9bc0b84e6753d631854f7994b9
Assembled: 2026-12-03T01:25:43Z

Assembly (recorded verbatim; bash with set -o pipefail; the full script follows):

```bash
#!/bin/bash
set -o pipefail
cd /d/claude/Autopilot || exit 1
BASE=c61413f160b14c23c6b61882fccd72b67b834bb3
SCR=C:/Users/JOANDE~1/AppData/Local/Temp/claude/330aaa5ff5bef919/b19144ed-dc93-453d-84b9-da03d0729641/scratchpad/before-pyh
OUT=.planning/quick/261202-pyh-161-10-review-fixes-locfix/261202-pyh-STYLE-VERIFY-PACKET.md
SELF=C:/Users/JOANDE~1/AppData/Local/Temp/claude/330aaa5ff5bef919/b19144ed-dc93-453d-84b9-da03d0729641/scratchpad/pyh-build-packet.sh
R22=docs/recipes/22-mac-location-services.md
FILES="docs/admin-setup-macos/00-overview.md docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md docs/index.md docs/recipes/21-mac-secure-baseline.md $R22"
LABELS=(
 "WR-02 and M4: the recipe 22 See Also entry says the script aims to turn on Location Services and automatic time zone, instead of stating that it turns them on"
 "WR-02 and M4: Version History gains one new first row"
 "WR-02 and M4: the Location Services bullet says that a Mac your organization has set up for it may turn it back on, instead of stating that the Mac is set up so that it turns it back on"
 "WR-02 and M4: Version History gains one new first row"
 "WR-02 and M4: the RE-259 row says the script aims to turn on Location Services and automatic time zone, instead of stating that it turns them on"
 "WR-02 and M4: Version History gains one new first row"
 "WR-02 and M4: See Also says the recipe aims to turn on Location Services and automatic time zone, instead of stating that it turns them on"
 "IN-01 and PT-1: What the checks cover says seven cases and names each timed file with its owner case, instead of six cases and one timed file"
 "WR-01 and PT-3: Step 7 says tztimed reads both timed items and both owners, and that the attribute covers all four items that the Step 5 script enforces"
 "PT-5: Step 9 names the Mac group for the route report only that receives the Step 7 attribute without the Step 6 script"
 "WR-01: Verification adds one sentence on what tztimed=1 means"
 "WR-01: the tztimed=0 row names either timed file and either timed item, instead of one timed file"
)
mkdir -p "$SCR" || exit 1
for f in $FILES; do git show "$BASE:$f" > "$SCR/$(basename $f)" || { echo "git show failed for $f" >&2; exit 1; }; done
HEADSHA=$(git rev-parse HEAD) || exit 1
NOW=$(date -u +%Y-%m-%dT%H:%M:%SZ)
for f in $FILES; do git diff -U0 "$BASE" -- "$f" | grep '^@@' | sed "s#^#$f|#"; done > "$SCR/hunks.txt" || exit 1
# line ranges of the sh fences in the working copy of recipe 22 (hunks inside them are proven by the leaf's stubbed runs)
awk '/^```sh$/{s=NR} /^```$/{if(s){print s" "NR; s=0}}' "$R22" > "$SCR/fences.txt" || exit 1
# before and after of the custom attribute script, for the context section
awk '/^```sh$/{k++} k==2{print} /^```$/{if(k==2)exit}' "$SCR/$(basename $R22)" > "$SCR/report-before.txt" || exit 1
awk '/^```sh$/{k++} k==2{print} /^```$/{if(k==2)exit}' "$R22" > "$SCR/report-after.txt" || exit 1
{
cat <<EOF
# Style-verify packet for quick 261202-pyh

PYH_BASE = $BASE
HEAD = $HEADSHA
Assembled: $NOW

Assembly (recorded verbatim; bash with set -o pipefail; the full script follows):

EOF
echo '```bash'
cat "$SELF"
echo '```'
cat <<'EOF'

## Rubric

You are an independent reviewer who did not write these edits. Each hunk below is a deliberate change to developer documentation, and the intended change is named in the hunk's header with its finding ID. For each hunk, compare the Before block with the After block and answer four questions.

1. Did anything beyond the named change move: a dropped condition, a changed actor, number, platform or group, a lost qualifier, a quote that no longer matches itself?
2. Was any hedge strengthened, was any `[PILOT]` tag or any "(reasoning, not a Microsoft or Apple statement)" label dropped or flattened into a bare assertion, or did a new `must` appear?
3. Did any subject-verb agreement break?
4. Is every added sentence an instruction, a quotation, a statement that carries a `[PILOT]` tag or a reasoning label, or (for the recipe 22 hunks that describe the custom attribute script) a statement that matches the script shown in the context section?

Two rules specific to this packet. First, the hunks that name WR-02 and M4 are deliberate hedges: the recipe is Draft and pilot-gated, so the change moves a statement of fact ("turns on", "the Mac is set up so that it turns it back on") to a statement of intent or possibility ("aims to turn on", "a Mac that your organization has set up for it may turn it back on"). A lowered certainty that matches the named change is PRESERVED. Flag only movement beyond it: a lost fact, a changed actor or group, a dropped `[PILOT]` tag or reasoning label, a new `must`, or a hedge that now says something different from what the header names. Second, the recipe 22 hunks that name WR-01, PT-3, IN-01 and PT-1 describe the custom attribute script and the repository check, and an added sentence that matches the script shown in the context section counts as supported, the same as an instruction or a quotation.

Judge only what changed. Text outside the named change that is identical in Before and After is not under review, and the named change itself is intended, so do not flag it for being a change. Flag it only if it says more than, or something different from, what the header names. Hunks inside the two `sh` fences of recipe 22 are not in this packet.

Verdicts: PRESERVED (only the named change moved), STRENGTHENED, INVERTED, WEAKENED, or DRIFT (something else moved).

Output format: a table with the columns | # | File:lines | Verdict | Reason | listing only the hunks whose verdict is not PRESERVED (write the table header and no rows if every hunk is PRESERVED), then a final line exactly of the form TOTALS: hunks=N preserved=P not_preserved=K, where N is the number of hunks below.

## Context only (not judged): the custom attribute script

The second `sh` fence of recipe 22 before the change:

EOF
echo '```sh'
sed '1d;$d' "$SCR/report-before.txt" | tr -d '\r'
echo '```'
echo
echo 'The same fence after the change:'
echo
echo '```sh'
sed '1d;$d' "$SCR/report-after.txt" | tr -d '\r'
echo '```'
echo
echo '## Hunks'
echo
n=0
while IFS='|' read -r f h; do
  spec=$(echo "$h" | sed -E 's/^@@ -([0-9]+)(,([0-9]+))? \+([0-9]+)(,([0-9]+))? @@.*/\1 \3 \4 \6/')
  a=$(echo "$spec" | cut -d' ' -f1); b=$(echo "$spec" | cut -d' ' -f2); c=$(echo "$spec" | cut -d' ' -f3); d=$(echo "$spec" | cut -d' ' -f4)
  [ -z "$b" ] && b=1
  [ -z "$d" ] && d=1
  if [ "$f" = "$R22" ]; then
    skip=0
    while read -r fs fe; do
      if [ "$c" -gt "$fs" ] && [ "$c" -lt "$fe" ]; then skip=1; fi
    done < "$SCR/fences.txt"
    [ $skip -eq 1 ] && continue
  fi
  n=$((n+1))
  if [ "$b" -eq 0 ]; then bs=$((a-2)); be=$((a+3)); else bs=$((a-3)); be=$((a+b-1+3)); fi
  if [ "$d" -eq 0 ]; then as=$((c-2)); ae=$((c+3)); else as=$((c-3)); ae=$((c+d-1+3)); fi
  [ $bs -lt 1 ] && bs=1
  [ $as -lt 1 ] && as=1
  echo "### $f:$c-$((c+d-1)) -- ${LABELS[$((n-1))]}"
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

You are an independent reviewer who did not write these edits. Each hunk below is a deliberate change to developer documentation, and the intended change is named in the hunk's header with its finding ID. For each hunk, compare the Before block with the After block and answer four questions.

1. Did anything beyond the named change move: a dropped condition, a changed actor, number, platform or group, a lost qualifier, a quote that no longer matches itself?
2. Was any hedge strengthened, was any `[PILOT]` tag or any "(reasoning, not a Microsoft or Apple statement)" label dropped or flattened into a bare assertion, or did a new `must` appear?
3. Did any subject-verb agreement break?
4. Is every added sentence an instruction, a quotation, a statement that carries a `[PILOT]` tag or a reasoning label, or (for the recipe 22 hunks that describe the custom attribute script) a statement that matches the script shown in the context section?

Two rules specific to this packet. First, the hunks that name WR-02 and M4 are deliberate hedges: the recipe is Draft and pilot-gated, so the change moves a statement of fact ("turns on", "the Mac is set up so that it turns it back on") to a statement of intent or possibility ("aims to turn on", "a Mac that your organization has set up for it may turn it back on"). A lowered certainty that matches the named change is PRESERVED. Flag only movement beyond it: a lost fact, a changed actor or group, a dropped `[PILOT]` tag or reasoning label, a new `must`, or a hedge that now says something different from what the header names. Second, the recipe 22 hunks that name WR-01, PT-3, IN-01 and PT-1 describe the custom attribute script and the repository check, and an added sentence that matches the script shown in the context section counts as supported, the same as an instruction or a quotation.

Judge only what changed. Text outside the named change that is identical in Before and After is not under review, and the named change itself is intended, so do not flag it for being a change. Flag it only if it says more than, or something different from, what the header names. Hunks inside the two `sh` fences of recipe 22 are not in this packet.

Verdicts: PRESERVED (only the named change moved), STRENGTHENED, INVERTED, WEAKENED, or DRIFT (something else moved).

Output format: a table with the columns | # | File:lines | Verdict | Reason | listing only the hunks whose verdict is not PRESERVED (write the table header and no rows if every hunk is PRESERVED), then a final line exactly of the form TOTALS: hunks=N preserved=P not_preserved=K, where N is the number of hunks below.

## Context only (not judged): the custom attribute script

The second `sh` fence of recipe 22 before the change:

```sh
#!/bin/sh
# Report Location Services and automatic time zone as one line. Runs from Intune as a custom attribute.
LS=/var/db/locationd/Library/Preferences/ByHost/com.apple.locationd
TZA=/Library/Preferences/com.apple.timezone.auto
TIMED=/private/var/db/timed/Library/Preferences/com.apple.timed.plist

on() { [ "$(/usr/bin/defaults read "$1" "$2" 2>/dev/null)" = 1 ]; }
flag() { if "$1" "$2" "$3"; then echo 1; else echo 0; fi; }
timed_ok() { on "$TIMED" TMAutomaticTimeZoneEnabled && [ "$(/usr/bin/stat -f %Su:%Sg "$TIMED" 2>/dev/null)" = "_timed:_timed" ]; }

zone=$(/usr/bin/readlink /etc/localtime 2>/dev/null | /usr/bin/sed 's#.*/zoneinfo/##')
echo "ls=$(flag on "$LS" LocationServicesEnabled) tzauto=$(flag on "$TZA" Active) tztimed=$(flag timed_ok) zone=${zone:-unknown}"
```

The same fence after the change:

```sh
#!/bin/sh
# Report Location Services and automatic time zone as one line. Runs from Intune as a custom attribute.
LS=/var/db/locationd/Library/Preferences/ByHost/com.apple.locationd
TZA=/Library/Preferences/com.apple.timezone.auto
TIMED=/private/var/db/timed/Library/Preferences/com.apple.timed.plist
DTP=/private/var/db/timed/Library/Preferences/com.apple.preferences.datetime.plist

on() { [ "$(/usr/bin/defaults read "$1" "$2" 2>/dev/null)" = 1 ]; }
flag() { if "$1" "$2" "$3"; then echo 1; else echo 0; fi; }
on_owned() { on "$1" "$2" && [ "$(/usr/bin/stat -f %Su:%Sg "$1" 2>/dev/null)" = "_timed:_timed" ]; }
timed_ok() { on_owned "$TIMED" TMAutomaticTimeZoneEnabled && on_owned "$DTP" timezoneset; }

zone=$(/usr/bin/readlink /etc/localtime 2>/dev/null | /usr/bin/sed 's#.*/zoneinfo/##')
echo "ls=$(flag on "$LS" LocationServicesEnabled) tzauto=$(flag on "$TZA" Active) tztimed=$(flag timed_ok) zone=${zone:-unknown}"
```

## Hunks

### docs/admin-setup-macos/00-overview.md:85-85 -- WR-02 and M4: the recipe 22 See Also entry says the script aims to turn on Location Services and automatic time zone, instead of stating that it turns them on

#### Before

```
- [Mac with Microsoft 365 Apps: Intune Deployment and Configuration](../recipes/20-mac-microsoft-365-apps.md) -- recipe: install the Microsoft 365 apps on ADE-enrolled, Intune-managed single-user Macs after five Custom preference profiles that configure Microsoft AutoUpdate, the Office suite, Outlook and OneDrive
- [macOS Microsoft 365 Apps Configuration](14-microsoft-365-apps-configuration.md) -- guide: the install routes, the key reference, activation, Cloud Policy, the places where Microsoft's pages disagree and the failure table for the Microsoft 365 apps build
- [Mac Secure Baseline: Firewall, Gatekeeper, Screen Lock and Restrictions through Intune](../recipes/21-mac-secure-baseline.md) -- recipe: set a firewall with stealth mode, Gatekeeper, screen lock, a login-window message, restrictions and external storage on ADE-enrolled, Intune-managed Macs with four independently assignable Intune objects
- [Mac Location Services and Automatic Time Zone through Intune](../recipes/22-mac-location-services.md) -- recipe: keep the time zone right on ADE-enrolled, Intune-managed Macs with a root shell script that turns on Location Services and automatic time zone and a custom attribute that reports the state, or with the Time Server payload for one fixed zone, assigned to a location pilot group and then a location group, with verification, rollback and a failure table
- [Set up your new work Mac: Setup Assistant and first sign-in](../end-user-guides/macos-setup-assistant-and-first-sign-in.md) -- end-user guide: what the user does from first power-on through Setup Assistant to the desktop, and day to day

---
```

#### After

```
- [Mac with Microsoft 365 Apps: Intune Deployment and Configuration](../recipes/20-mac-microsoft-365-apps.md) -- recipe: install the Microsoft 365 apps on ADE-enrolled, Intune-managed single-user Macs after five Custom preference profiles that configure Microsoft AutoUpdate, the Office suite, Outlook and OneDrive
- [macOS Microsoft 365 Apps Configuration](14-microsoft-365-apps-configuration.md) -- guide: the install routes, the key reference, activation, Cloud Policy, the places where Microsoft's pages disagree and the failure table for the Microsoft 365 apps build
- [Mac Secure Baseline: Firewall, Gatekeeper, Screen Lock and Restrictions through Intune](../recipes/21-mac-secure-baseline.md) -- recipe: set a firewall with stealth mode, Gatekeeper, screen lock, a login-window message, restrictions and external storage on ADE-enrolled, Intune-managed Macs with four independently assignable Intune objects
- [Mac Location Services and Automatic Time Zone through Intune](../recipes/22-mac-location-services.md) -- recipe: keep the time zone right on ADE-enrolled, Intune-managed Macs with a root shell script that aims to turn on Location Services and automatic time zone and a custom attribute that reports the state, or with the Time Server payload for one fixed zone, assigned to a location pilot group and then a location group, with verification, rollback and a failure table
- [Set up your new work Mac: Setup Assistant and first sign-in](../end-user-guides/macos-setup-assistant-and-first-sign-in.md) -- end-user guide: what the user does from first power-on through Setup Assistant to the desktop, and day to day

---
```

### docs/admin-setup-macos/00-overview.md:106-106 -- WR-02 and M4: Version History gains one new first row

#### Before

```

| Date | Change | Author |
|------|--------|--------|
| 2026-12-02 | Phase 161.10: added recipe 22 (the macOS Location Services and automatic time zone recipe) to See Also | -- |
| 2026-12-02 | Quick 261202-cua: added the macOS end-user setup guide (RE-258) to See Also | -- |
| 2026-11-28 | Quick 261128-cfx: the Configuration Profiles entry now names the Settings Catalog, template, and endpoint security routes that guide 03's sections give | -- |
```

#### After

```

| Date | Change | Author |
|------|--------|--------|
| 2026-12-02 | Quick 261202-pyh: the recipe 22 entry says that the script aims to turn on Location Services and automatic time zone | -- |
| 2026-12-02 | Phase 161.10: added recipe 22 (the macOS Location Services and automatic time zone recipe) to See Also | -- |
| 2026-12-02 | Quick 261202-cua: added the macOS end-user setup guide (RE-258) to See Also | -- |
| 2026-11-28 | Quick 261128-cfx: the Configuration Profiles entry now names the Settings Catalog, template, and endpoint security routes that guide 03's sections give | -- |
```

### docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md:80-80 -- WR-02 and M4: the Location Services bullet says that a Mac your organization has set up for it may turn it back on, instead of stating that the Mac is set up so that it turns it back on

#### Before

```

You might also see these screens, and the order can vary.

- Location Services: Turn it on and keep it on, so that the Mac sets its time zone. If Location Services is turned off, the Mac is set up so that it turns it back on, and apps that had access before may get it back.
- Apple Account: Sign in with your work email address, or skip the screen.
- Touch ID: Set it up if your Mac has Touch ID. Your organization recommends setting it up.
- Accessibility: Choose any options that you need, or continue.
```

#### After

```

You might also see these screens, and the order can vary.

- Location Services: Turn it on and keep it on, so that the Mac sets its time zone. If Location Services is turned off, a Mac that your organization has set up for it may turn it back on, and apps that had access before may get it back.
- Apple Account: Sign in with your work email address, or skip the screen.
- Touch ID: Set it up if your Mac has Touch ID. Your organization recommends setting it up.
- Accessibility: Choose any options that you need, or continue.
```

### docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md:201-201 -- WR-02 and M4: Version History gains one new first row

#### Before

```

| Date | Change | Author |
|------|--------|--------|
| 2026-12-02 | Phase 161.10: the Location Services bullet says the Mac is set up to turn it back on | -- |
| 2026-12-02 | Ponytail pass: removed duplicate troubleshooting rows and repeated statements; OneDrive section rewritten to match the build (auto start, automatic folder move with a notification, work account only) | -- |
| 2026-12-02 | Google style pass: list punctuation, optional-step format, procedure intros, active voice, UI element bolding, task-based heading for software updates | -- |
```

#### After

```

| Date | Change | Author |
|------|--------|--------|
| 2026-12-02 | Quick 261202-pyh: the Location Services bullet says that a Mac your organization has set up for it may turn it back on | -- |
| 2026-12-02 | Phase 161.10: the Location Services bullet says the Mac is set up to turn it back on | -- |
| 2026-12-02 | Ponytail pass: removed duplicate troubleshooting rows and repeated statements; OneDrive section rewritten to match the build (auto start, automatic folder move with a notification, work account only) | -- |
| 2026-12-02 | Google style pass: list punctuation, optional-step format, procedure intros, active voice, UI element bolding, task-based heading for software updates | -- |
```

### docs/index.md:297-297 -- WR-02 and M4: the RE-259 row says the script aims to turn on Location Services and automatic time zone, instead of stating that it turns them on

#### Before

```
| [Mac with FileVault: Intune Enforcement and Recovery Key Escrow](recipes/19-mac-filevault.md) | Turn on FileVault on ADE-enrolled, Intune-managed Macs in Setup Assistant with one Settings Catalog policy and an enrollment-profile filter, escrow the personal recovery key to Intune, set rotation, give the help desk and the user their key retrieval paths, and cover Macs already encrypted without an escrowed key (not yet pilot-tested) |
| [Mac with Microsoft 365 Apps: Intune Deployment and Configuration](recipes/20-mac-microsoft-365-apps.md) | Install Word, Excel, PowerPoint, Outlook, OneNote, Teams and OneDrive on ADE-enrolled, Intune-managed single-user Macs with Intune's Microsoft 365 Apps for macOS app type, after five Custom preference profiles that configure Microsoft AutoUpdate, the Office suite, Outlook and OneDrive, with an update deadline, activation and verification, rollback and a failure table (not yet pilot-tested) |
| [Mac Secure Baseline: Firewall, Gatekeeper, Screen Lock and Restrictions through Intune](recipes/21-mac-secure-baseline.md) | Set a firewall with stealth mode, Gatekeeper, screen lock, a login-window message, restrictions and external storage on ADE-enrolled, Intune-managed Macs with four independently assignable Intune objects, after an inventory of existing settings, assigned to a baseline pilot group and then a baseline group and paired with the macOS compliance policy, with verification, rollback and a failure table |
| [Mac Location Services and Automatic Time Zone through Intune](recipes/22-mac-location-services.md) | Keep the time zone right on ADE-enrolled, Intune-managed Macs with a root shell script that turns on Location Services and automatic time zone and a custom attribute that reports the state, or with the Time Server payload for one fixed zone, assigned to a location pilot group and then a location group, with verification, rollback and a failure table |

---

```

#### After

```
| [Mac with FileVault: Intune Enforcement and Recovery Key Escrow](recipes/19-mac-filevault.md) | Turn on FileVault on ADE-enrolled, Intune-managed Macs in Setup Assistant with one Settings Catalog policy and an enrollment-profile filter, escrow the personal recovery key to Intune, set rotation, give the help desk and the user their key retrieval paths, and cover Macs already encrypted without an escrowed key (not yet pilot-tested) |
| [Mac with Microsoft 365 Apps: Intune Deployment and Configuration](recipes/20-mac-microsoft-365-apps.md) | Install Word, Excel, PowerPoint, Outlook, OneNote, Teams and OneDrive on ADE-enrolled, Intune-managed single-user Macs with Intune's Microsoft 365 Apps for macOS app type, after five Custom preference profiles that configure Microsoft AutoUpdate, the Office suite, Outlook and OneDrive, with an update deadline, activation and verification, rollback and a failure table (not yet pilot-tested) |
| [Mac Secure Baseline: Firewall, Gatekeeper, Screen Lock and Restrictions through Intune](recipes/21-mac-secure-baseline.md) | Set a firewall with stealth mode, Gatekeeper, screen lock, a login-window message, restrictions and external storage on ADE-enrolled, Intune-managed Macs with four independently assignable Intune objects, after an inventory of existing settings, assigned to a baseline pilot group and then a baseline group and paired with the macOS compliance policy, with verification, rollback and a failure table |
| [Mac Location Services and Automatic Time Zone through Intune](recipes/22-mac-location-services.md) | Keep the time zone right on ADE-enrolled, Intune-managed Macs with a root shell script that aims to turn on Location Services and automatic time zone and a custom attribute that reports the state, or with the Time Server payload for one fixed zone, assigned to a location pilot group and then a location group, with verification, rollback and a failure table |

---

```

### docs/index.md:404-404 -- WR-02 and M4: Version History gains one new first row

#### Before

```

| Date | Change | Author |
|------|--------|--------|
| 2026-12-02 | Phase 161.10: registered RE-259 (the macOS Location Services and automatic time zone recipe) in the Device Configuration Recipes table | -- |
| 2026-11-27 | Phase 161.9: registered RE-257 (the macOS secure baseline recipe) in the Device Configuration Recipes table | -- |
| 2026-11-27 | Phase 161.8: registered RE-255 (the macOS Microsoft 365 apps recipe) in the Device Configuration Recipes table and linked RE-256 (guide 14) from the macOS Admin Setup Guides row | -- |
```

#### After

```

| Date | Change | Author |
|------|--------|--------|
| 2026-12-02 | Quick 261202-pyh: the RE-259 row says that the script aims to turn on Location Services and automatic time zone | -- |
| 2026-12-02 | Phase 161.10: registered RE-259 (the macOS Location Services and automatic time zone recipe) in the Device Configuration Recipes table | -- |
| 2026-11-27 | Phase 161.9: registered RE-257 (the macOS secure baseline recipe) in the Device Configuration Recipes table | -- |
| 2026-11-27 | Phase 161.8: registered RE-255 (the macOS Microsoft 365 apps recipe) in the Device Configuration Recipes table and linked RE-256 (guide 14) from the macOS Admin Setup Guides row | -- |
```

### docs/recipes/21-mac-secure-baseline.md:432-432 -- WR-02 and M4: See Also says the recipe aims to turn on Location Services and automatic time zone, instead of stating that it turns them on

#### Before

```
- [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md)—the help desk runbook for profile failures
- [macOS Compliance Failure / Access Blocked](../l1-runbooks/14-macos-compliance-access-blocked.md)—the help desk runbook for a compliance failure
- [macOS Compliance Evaluation Investigation](../l2-runbooks/13-macos-compliance.md)—the escalation runbook for compliance evaluation
- [Mac Location Services and Automatic Time Zone through Intune](22-mac-location-services.md)—the recipe that turns on Location Services and automatic time zone with a root script
```

#### After

```
- [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md)—the help desk runbook for profile failures
- [macOS Compliance Failure / Access Blocked](../l1-runbooks/14-macos-compliance-access-blocked.md)—the help desk runbook for a compliance failure
- [macOS Compliance Evaluation Investigation](../l2-runbooks/13-macos-compliance.md)—the escalation runbook for compliance evaluation
- [Mac Location Services and Automatic Time Zone through Intune](22-mac-location-services.md)—the recipe that aims to turn on Location Services and automatic time zone with a root script
```

### docs/recipes/22-mac-location-services.md:181-181 -- IN-01 and PT-1: What the checks cover says seven cases and names each timed file with its owner case, instead of six cases and one timed file

#### Before

```

What the exit code means. The script reads every item back, value and owner, and exits 1 on any mismatch or failed owner change, so Intune retries. Microsoft says "Select how many times the script should run if it returns a non-zero exit code (zero means success)." and "A script run status of Failed indicates that the script returned a non-zero exit code or the script is malformed." The script echoes one line per action. The read-back reads the files the script wrote, so it can't show that macOS honors them.

What the checks cover. The script passed `sh -n` and `bash -n`, and a run against stand-in commands in six cases: everything on, everything off, a write that macOS ignores, a `timed` file owned by `root:wheel`, a failed owner change and a failed Location Services write. The check for this recipe in the repository reruns those cases every time it runs. No pilot has run the script on a Mac. The owner read `stat -f %Su:%Sg` is `[ASSUMED]`, and so is the way `defaults` adds `.plist` to a path that has no suffix.

Microsoft's page says "Shell scripts begin with `#!` and are in a valid location such as `#!/bin/sh` or `#!/usr/bin/env zsh`." The script starts with `#!/bin/sh`.

```

#### After

```

What the exit code means. The script reads every item back, value and owner, and exits 1 on any mismatch or failed owner change, so Intune retries. Microsoft says "Select how many times the script should run if it returns a non-zero exit code (zero means success)." and "A script run status of Failed indicates that the script returned a non-zero exit code or the script is malformed." The script echoes one line per action. The read-back reads the files the script wrote, so it can't show that macOS honors them.

What the checks cover. The script passed `sh -n` and `bash -n`, and a run against stand-in commands in seven cases: everything on, everything off, a write that macOS ignores, `com.apple.timed.plist` owned by `root:wheel`, `com.apple.preferences.datetime.plist` owned by `root:wheel`, a failed owner change and a failed Location Services write. The check for this recipe in the repository reruns those cases every time it runs. No pilot has run the script on a Mac. The owner read `stat -f %Su:%Sg` is `[ASSUMED]`, and so is the way `defaults` adds `.plist` to a path that has no suffix.

Microsoft's page says "Shell scripts begin with `#!` and are in a valid location such as `#!/bin/sh` or `#!/usr/bin/env zsh`." The script starts with `#!/bin/sh`.

```

### docs/recipes/22-mac-location-services.md:228-228 -- WR-01 and PT-3: Step 7 says tztimed reads both timed items and both owners, and that the attribute covers all four items that the Step 5 script enforces

#### Before

```
echo "ls=$(flag on "$LS" LocationServicesEnabled) tzauto=$(flag on "$TZA" Active) tztimed=$(flag timed_ok) zone=${zone:-unknown}"
```

The script prints one line, `ls=<0|1> tzauto=<0|1> tztimed=<0|1> zone=<zone>`. Microsoft says "The output echoed by the script is reported in the Result column." The field `tztimed` is 1 only when the value reads 1 and the owner reads `_timed:_timed`, the same "on" as in Step 5, so a `root:wheel` owner shows as 0 across the fleet (this recipe's choice). The field `zone` comes from `readlink /etc/localtime` `[ASSUMED]`, and it is the only field not read from the files the Step 5 script wrote. Microsoft's saved page doesn't say what account a custom attribute script runs as, so root is `[ASSUMED]`. At the pilot, compare the attribute with the same readings taken by hand.

### Step 8: Run the pilot test on each macOS version

```

#### After

```
echo "ls=$(flag on "$LS" LocationServicesEnabled) tzauto=$(flag on "$TZA" Active) tztimed=$(flag timed_ok) zone=${zone:-unknown}"
```

The script prints one line, `ls=<0|1> tzauto=<0|1> tztimed=<0|1> zone=<zone>`. Microsoft says "The output echoed by the script is reported in the Result column." The field `tztimed` is 1 only when both `timed` items are on in the Step 5 sense: `TMAutomaticTimeZoneEnabled` in `com.apple.timed.plist` and `timezoneset` in `com.apple.preferences.datetime.plist` each read 1, and each of those two files has the owner `_timed:_timed`. So a `root:wheel` owner on either file shows as 0 across the fleet (this recipe's choice). The attribute covers all four items that the Step 5 script enforces: `ls` and `tzauto` report one item each, and `tztimed` reports the two `timed` items together. The field `zone` comes from `readlink /etc/localtime` `[ASSUMED]`, and it is the only field not read from the files the Step 5 script wrote. Microsoft's saved page doesn't say what account a custom attribute script runs as, so root is `[ASSUMED]`. At the pilot, compare the attribute with the same readings taken by hand.

### Step 8: Run the pilot test on each macOS version

```

### docs/recipes/22-mac-location-services.md:250-250 -- PT-5: Step 9 names the Mac group for the route report only that receives the Step 7 attribute without the Step 6 script

#### Before

```

Before you assign `<LOCATION_GROUP>`, run the Step 8 test on a pilot Mac on each macOS version in your fleet. If it fails on a version, don't assign the script to Macs on that version. Use the Time Server route or report only. The Step 3 groups have no version filter, so add to `<LOCATION_GROUP>` only the Macs on a version that passed, and check that membership again after a Mac upgrades macOS (reasoning, not a Microsoft statement).

Report only means that you assign the Step 7 custom attribute without the Step 5 script, so Intune shows the state and changes nothing. Assign `<LOCATION_GROUP>` to the Step 6 script and the Step 7 attribute for the macOS versions that passed.

### Step 10: Use the Time Server route for one fixed zone

```

#### After

```

Before you assign `<LOCATION_GROUP>`, run the Step 8 test on a pilot Mac on each macOS version in your fleet. If it fails on a version, don't assign the script to Macs on that version. Use the Time Server route or report only. The Step 3 groups have no version filter, so add to `<LOCATION_GROUP>` only the Macs on a version that passed, and check that membership again after a Mac upgrades macOS (reasoning, not a Microsoft statement).

Report only means that you assign the Step 7 custom attribute without the Step 5 script, so Intune shows the state and changes nothing. Assign the Step 7 attribute, without the Step 6 script, to the Mac group that you recorded for the route "report only" in Step 1. Assign `<LOCATION_GROUP>` to the Step 6 script and the Step 7 attribute for the macOS versions that passed.

### Step 10: Use the Time Server route for one fixed zone

```

### docs/recipes/22-mac-location-services.md:279-279 -- WR-01: Verification adds one sentence on what tztimed=1 means

#### Before

```

- [ ] Under **Devices** > **By platform** > **macOS** > **Manage devices** > **Scripts**, select the script and open **Device status**. A Success means only that the values were written: Microsoft says "A script run status of Success indicates that the script returned zero as the exit code." A Failed means a non-zero exit code or a malformed script. Microsoft says the agent collects logs from `/Library/Logs/Microsoft/Intune` and `~/Library/Logs/Microsoft/Intune`.
- [ ] If the script never runs, check that the agent is installed at `/Library/Intune/Microsoft Intune Agent.app`, as Microsoft's page says.
- [ ] Under **Devices** > **By platform** > **macOS** > **Organize devices** > **Custom attributes for macOS**, open the attribute. Microsoft says "The output echoed by the script is reported in the Result column." The Result reads `ls=1 tzauto=1 tztimed=1` and the expected zone.
- [ ] On the Mac, take the Step 8 command-line readings: the zone, `sudo defaults read` of each item and the owner of each file. They show what the script wrote, not that macOS honors it. The Step 8 pass condition is the test of that.

## Rollback/Recovery
```

#### After

```

- [ ] Under **Devices** > **By platform** > **macOS** > **Manage devices** > **Scripts**, select the script and open **Device status**. A Success means only that the values were written: Microsoft says "A script run status of Success indicates that the script returned zero as the exit code." A Failed means a non-zero exit code or a malformed script. Microsoft says the agent collects logs from `/Library/Logs/Microsoft/Intune` and `~/Library/Logs/Microsoft/Intune`.
- [ ] If the script never runs, check that the agent is installed at `/Library/Intune/Microsoft Intune Agent.app`, as Microsoft's page says.
- [ ] Under **Devices** > **By platform** > **macOS** > **Organize devices** > **Custom attributes for macOS**, open the attribute. Microsoft says "The output echoed by the script is reported in the Result column." The Result reads `ls=1 tzauto=1 tztimed=1` and the expected zone. Here `tztimed=1` means that both `timed` items read 1 and both `timed` files have the `_timed:_timed` owner.
- [ ] On the Mac, take the Step 8 command-line readings: the zone, `sudo defaults read` of each item and the owner of each file. They show what the script wrote, not that macOS honors it. The Step 8 pass condition is the test of that.

## Rollback/Recovery
```

### docs/recipes/22-mac-location-services.md:303-303 -- WR-01: the tztimed=0 row names either timed file and either timed item, instead of one timed file

#### Before

```
| The script never runs | Microsoft says "Shell scripts require that the Microsoft Intune management agent is successfully installed on the macOS device." Check the agent at `/Library/Intune/Microsoft Intune Agent.app`. | -- |
| The script's status reads Failed | The script exits 1 when a read-back mismatches or an owner change fails. Microsoft says "A script run status of Failed indicates that the script returned a non-zero exit code or the script is malformed." Intune retries up to the Step 6 count. Run the Step 8 readings by hand. | -- |
| The status reads Success but the Location Services toggle is off | A Success means only that the values were written, and a frequency script reports status only the first time it runs. Run the Step 8 test on that macOS version `[PILOT]`, and use the Step 9 gate. | -- |
| The attribute reports `tztimed=0` | The `timed` file reads `root:wheel` or its value isn't 1. A May 2022 reply in the forced-check thread says a root write leaves `root:wheel` (a community report, not a Microsoft or Apple statement `[PILOT]`). The next run of the script writes the value and changes the owner. | -- |
| The attribute reports `ls=0 tzauto=0 tztimed=0` | The custom attribute script may not run as root (`[ASSUMED]`). Compare the attribute with the same readings taken by hand. | -- |
| The zone is wrong on an Ethernet-only Mac | A community report, not a Microsoft or Apple statement `[PILOT]`, says "Doesn't work with Ethernet." Move the Mac group to the Time Server route in Step 10. | -- |
| A Time Server profile changed the time server | Apple's file says the last payload installed wins, and a payload with only `timeZone` might leave the time server as it is `[PILOT]`. Compare the Step 2 inventory. | [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
```

#### After

```
| The script never runs | Microsoft says "Shell scripts require that the Microsoft Intune management agent is successfully installed on the macOS device." Check the agent at `/Library/Intune/Microsoft Intune Agent.app`. | -- |
| The script's status reads Failed | The script exits 1 when a read-back mismatches or an owner change fails. Microsoft says "A script run status of Failed indicates that the script returned a non-zero exit code or the script is malformed." Intune retries up to the Step 6 count. Run the Step 8 readings by hand. | -- |
| The status reads Success but the Location Services toggle is off | A Success means only that the values were written, and a frequency script reports status only the first time it runs. Run the Step 8 test on that macOS version `[PILOT]`, and use the Step 9 gate. | -- |
| The attribute reports `tztimed=0` | One of the two `timed` files reads `root:wheel`, or `TMAutomaticTimeZoneEnabled` or `timezoneset` doesn't read 1. A May 2022 reply in the forced-check thread says a root write leaves `root:wheel` (a community report, not a Microsoft or Apple statement `[PILOT]`). The next run of the script writes the value and changes the owner. | -- |
| The attribute reports `ls=0 tzauto=0 tztimed=0` | The custom attribute script may not run as root (`[ASSUMED]`). Compare the attribute with the same readings taken by hand. | -- |
| The zone is wrong on an Ethernet-only Mac | A community report, not a Microsoft or Apple statement `[PILOT]`, says "Doesn't work with Ethernet." Move the Mac group to the Time Server route in Step 10. | -- |
| A Time Server profile changed the time server | Apple's file says the last payload installed wins, and a payload with only `timeZone` might leave the time server as it is `[PILOT]`. Compare the Step 2 inventory. | [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
```

Hunk count: 12
