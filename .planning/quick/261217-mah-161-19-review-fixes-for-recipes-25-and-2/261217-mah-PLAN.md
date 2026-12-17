---
phase: quick
plan: 261217-mah
type: quick
quick_id: 261217-mah
wave: 1
depends_on: []
autonomous: true   # no pre-planned checkpoint; a needle hit, a failed quote fetch, a non-KEEP judge verdict that cannot be fixed, or claude -p unauthenticated halts a task (dynamic stop, counts and paths only)
requirements: []   # 161.19 close-review residue (161.19-REVIEW-DISPOSITION.md rows WR-01..WR-07, IN-01..IN-04); no REQ id flips at this boundary
files_modified:
  - docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md
  - docs/index.md
  - docs/recipes/25-windows-11-autopilot-build.md
  - scripts/pipeline/build-filename-map.mjs
  - .planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md
estimate:
  tokens: 80000
  raw_tokens: 80000
  tasks: 3
  confidence: low   # estimate-calibration: factor 1, applied false, sample_count 0
must_haves:
  truths:
    - "Recipe 26's Summary claims PIN sign-in off the corporate network through GlobalProtect and says the pilot didn't test a biometric gesture or sign-in on the corporate network; the docs index row claims a PIN only; the ESS row quotes the PassportForWork CSP's value-1 blocking sentence verbatim with its page date (WR-01)"
    - "Recipe 26 drops the klist get error-code clause, tells the reader to run `klist get cifs/<FILE_SERVER_FQDN>` with the fully qualified name, marks the NTLM fallback 'As reasoning, not a Microsoft statement' and softens the alias blockquote to 'might hide' (WR-02)"
    - "Recipe 26 Step 8 and its Verification preamble disclose that the pilot's Intune Wipe reported \"There was a problem resetting your PC. No changes were made.\", that the cause isn't confirmed and that the owner reset the device by hand from the OEM recovery before Autopilot ran; recipe 25 carries a plain-paragraph Draft note beside Step 8 saying a later wipe of the same device failed; neither names CIS, and recipe 25's Step 8 procedure and every recipe 25 PILOT line are byte-identical to the quick base (WR-03, D-24, owner ruling)"
    - "Recipe 26 describes OnPremTgt and CloudTgt as the dsregcmd page does, records the pre-23H2 CloudTGT naming with a dated citation, and marks the retrieval-setting-to-CloudTgt link as reasoning in the Step 5 note and the failure row (WR-04)"
    - "Rollback Rung 4 uses the Step 3 UPN form with no undefined variable, says removal wasn't piloted, names module version 2.6.269.0 and tells the admin to confirm with Get-Help first (WR-05)"
    - "Recipe 25 keeps its ESP cell, replaces the nothing-blocks sentence, and its ESP failure row keeps GlobalProtect in the Selected list; recipe 26 gains a failure row for an ESP that blocks after Step 7 (WR-06)"
    - "The two WR-07 claims, Rung 1's PIN-retention clause, the IN-03 citations and Step 6's elevation note read as the review and owner facts allow; the canary heading comment reads 257 (WR-07, IN-01 to IN-04)"
    - "Every Learn quote in recipe 26 is a verbatim substring of freshly fetched page bytes; recipe 26 keeps 15 dated PILOT lines; a fresh-context judge returns KEEP for every changed hunk of recipes 25 and 26; all 11 rows of the disposition ledger read fixed with quick commit SHAs; every gate holds; nothing is pushed; no tenant value enters any file or commit message"
  artifacts:
    - path: docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md
      provides: "the WR-01..WR-07 and IN-02..IN-04 fixes, the ESP failure row, the wipe disclosure"
    - path: docs/recipes/25-windows-11-autopilot-build.md
      provides: "the reconciled Selected-list sentence, the ESP failure row, the Step 8 Draft note"
    - path: scripts/pipeline/build-filename-map.mjs
      provides: "canary heading comment at 257"
    - path: .planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md
      provides: "11 rows fixed, open 0"
  key_links:
    - from: docs/recipes/25-windows-11-autopilot-build.md
      to: docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md
      via: "the Step 8 Draft note links #step-8-wipe-the-device-and-sign-in"
    - from: docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md
      to: docs/recipes/25-windows-11-autopilot-build.md
      via: "Step 7 and the new ESP failure row agree with recipe 25's Selected list (GlobalProtect stays in it)"
    - from: .planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md
      to: docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md
      via: "each Source cell names the quick commit SHA that fixed the finding"
---

<objective>
Fix every finding in `P/161.19-REVIEW.md` (WR-01 to WR-07, IN-01 to IN-04) under the owner rulings below, then set each finding's disposition to `fixed` in `P/161.19-REVIEW-DISPOSITION.md`.

1. **Task 1 (tracer): recipe 26 and the index row.** All recipe 26 fixes (WR-01 to WR-07, IN-02 to IN-04, including recipe 26's halves of WR-03 and WR-06), the one-line docs index fix that WR-01 implies, the Learn quote re-check, every gate, needle scans and a commit.
2. **Task 2: recipe 25 and the canary comment, then the google-style-verify pass.** WR-06 and WR-03 in recipe 25, IN-01, then the deterministic verify tools and a fresh-context judge over every changed hunk of both recipes against the quick base, and a commit.
3. **Task 3: the disposition ledger.** All 11 rows `fixed` with the quick commit SHAs, then the final gates and a commit.

Extension beyond the three named files, labelled for the orchestrator: `docs/index.md` line 301 repeats the recipe 26 Summary's "PIN or biometric gesture" claim, so Task 1 changes that one line as part of WR-01. Strike it if unwanted; nothing else depends on it.

Out of scope: rewriting recipe 25 Step 8's procedure (owner ruling: it follows the WinRE check, deferred until the build delivers local admin or LAPS); recipe 25's ESP table cell (pinned by the 161.19-08 truth and D-24, so the review's rewording of it is not taken); any `last_verified` or status change (both recipes stay Draft); STATE and ROADMAP (the orchestrator's quick bookkeeping); the push and Jira.

Output: three commits, nothing pushed.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@./CLAUDE.md
@.planning/STATE.md
@.planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW.md
@.planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md
@docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md
@docs/recipes/25-windows-11-autopilot-build.md

**Short names.** `P` = `.planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr`; `R26` = `docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md`; `R25` = `docs/recipes/25-windows-11-autopilot-build.md`; `IX` = `docs/index.md`; `FM` = `scripts/pipeline/build-filename-map.mjs`; `DISP` = `P/161.19-REVIEW-DISPOSITION.md`; `EVC` = `P/research-tools/161.19-evcheck.mjs`; `NST` = `.planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs`; `QD` = `.planning/quick/261217-mah-161-19-review-fixes-for-recipes-25-and-2`. `QB` is this quick's base: before Task 1 run `mkdir -p logs && { [ -f logs/261217-mah-base.txt ] || echo "BASE = $(git rev-parse HEAD)" > logs/261217-mah-base.txt; }` (`logs/` is gitignored); every later step reads `QB=$(cut -d' ' -f3 logs/261217-mah-base.txt)`.

**Privacy and commit protocol (the repository is PUBLIC; binds every file, commit message and the SUMMARY).** `P/161.19-01-PLAN.md` "Shared conventions" apply: no tenant, group, policy, app, device, user, account, domain or server name, no GUID, UPN, e-mail, SID, serial or tenant value. Placeholders only (`<FILE_SERVER_FQDN>`, `<TENANT_ID>`, `<HIA_UPN>`, `<BUILD_A_GROUP>`). Never write a file-server name, alias or short name seen in any session into any file, prompt or commit message.
- **Before every commit:** `git add` the task's files by explicit path, never `-A`. These untracked paths stay untracked: `.claude/skills/fireworks-tech-graph/`, `.planning/debug/`, the `.gitkeep` files of the 161.8, 161.18 and 161.19 directories, `assets/recipes/06-walk-up-avd-kiosk.zip`. Then run **NS** (both ledgers, after staging, because NST scans the git index): `for L in project_windows_build_tenant_group_ledger.md project_macos_poc_tenant_group_ledger.md; do node "$NST" "$HOME/.claude/projects/D--claude-Autopilot/memory/$L" | tail -1; done` and both lines must end `hits=0 hitFiles=0`.
- **On any NS hit:** STOP. Unstage, never print, reword or retry the hit text, and return to the orchestrator with only the ledger file's basename, `hits=`, `hitFiles=` and the hit paths. A hit on a public product or setting name is a ledger defect for the orchestrator to fix (161.19-08 deviation 1), never a prose reword.
- **Working rules.** Sequential on master, no worktree. Never run `git push` in any form. Do NOT run the apex (check-phase-159); the orchestrator may run it afterward. Use no `gsd-tools state.*` verb. Use `mktemp -d` for scratch, never a fixed absolute path. Edit tool only, one change per edit; keep LF; keep each paragraph and table row on one line; no raw `|` inside a table cell. Commit messages use the `(quick-261217-mah)` scope, hold no tenant value, and end with a blank line and `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

**Gate set G (regression gates: every line already holds at HEAD a2dab5d9 and must still hold after each task's edits, before staging).**
`cd "$(git rev-parse --show-toplevel)" && f=0; node scripts/validation/c17-eee-contract.mjs | tail -1 | grep -qxF 'C17 summary: 263 files checked, 0 with violations, 0 total violations' || { echo C17; f=1; }; node scripts/validation/check-nav-hub-links.mjs | tail -1 | grep -qxF 'check-nav-hub-links summary: 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total' || { echo nav-hub; f=1; }; node scripts/pipeline/build-filename-map.mjs --self-test | tail -1 | grep -qxF '8 passed, 0 failed' || { echo filename-map; f=1; }; node scripts/pipeline/build-publish-bundle.mjs --self-test | tail -1 | grep -qxF '15 passed, 0 failed' || { echo publish-bundle; f=1; }; python scripts/validation/check-prose-style.py | tail -1 | grep -qF 'all assertions PASS -- 0 findings across the gated slice' || { echo prose-style; f=1; }; node scripts/validation/check-phase-54.mjs | tail -1 | grep -qxF 'Summary: 32 passed, 0 failed, 0 skipped' || { echo check-phase-54; f=1; }; node .planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/research-tools/161.19-evcheck.mjs | tail -1 | grep -qE 'outside=0 guid=0 mail=0.?$' || { echo evcheck; f=1; }; [ $f = 0 ] && echo G-OK` [HEAD=0 EXPECT==0] (regression: exit 0 with G-OK at HEAD and after). A failure is fixed in the prose, never by editing a validator.

**Owner facts and rulings (public-safe; the fixes may claim nothing beyond these and the Learn bytes below).**
- F1. The pilot proved PIN sign-in only, from private Wi-Fi with GlobalProtect connected, off the corporate network. No on-network reading exists.
- F2. The pilot device had a fingerprint sensor and no face sensor. No biometric enrollment or biometric sign-in was read.
- F3. The owner first opened the share through a DNS alias: the share opened, no `cifs` ticket showed, and a short-name `klist get` returned an error status. Opened by the server's real name, a `cifs` ticket was issued across a referral to a server in another domain of the forest.
- F4. The Intune Wipe on the build A pilot reported "There was a problem resetting your PC. No changes were made." Intune then removed the managed record. The cause is not confirmed (a disabled or broken recovery environment is a suspect only). The owner reset the device by hand from the OEM recovery before Autopilot ran, and the recipe 26 pilot readings taken after the build come from that run (the Step 6 key readings and the directory read came earlier). The same device wiped fine the day before, at the start of the recipe 25 (161.18) pilot. No CIS policy reaches the build, so CIS is never named in a wipe note.
- F5. The build has no local administrator group and no LAPS policy yet, so a build device has no elevated prompt. Owner ruling: the WinRE check waits until the build delivers one, and recipe 25 Step 8's wording follows that check, so its procedure is not rewritten now.
- F6. The cmdlet key-match read wasn't taken. Removal of the Kerberos object and removal of the policy weren't piloted.
- F7. Module `AzureADHybridAuthenticationManagement` 2.6.269.0 (PowerShell Gallery), read at planning time from the module's cmdlet metadata (reflection-only, nothing executed): `Remove-AzureADKerberosServer` has parameter sets `cred_object` (`-CloudCredential`, mandatory) and `cred_upn` (`-UserPrincipalName`, mandatory), with `-Domain` mandatory and `-DomainCredential` optional in both, the same as `Set-` and `Get-`. The Learn page's removal example uses `-CloudCredential` only, so the UPN form is never attributed to Learn.
- F8. Learn bytes fetched at planning time (`?accept=text/markdown`; page dates from each page's HTML `<meta name="ms.date">`, never the markdown `updated_at`):
  - dsregcmd page `https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd`, ms.date 2025-06-27: `OnPremTgt` is YES "if a Cloud Kerberos ticket to access on-premises resources is present"; `CloudTgt` "...to access cloud resources..."; the NGC prerequisite section says that before Windows 11 version 23H2 the `OnPremTGT` setting was named `CloudTGT`. The bytes carry markup (`*YES*`, bold names), so paraphrase these with the link and date; never quote them.
  - PassportForWork CSP `https://learn.microsoft.com/en-us/windows/client-management/mdm/passportforwork-csp`, ms.date 2026-10-14: `EnableESSwithSupportedPeripherals` value 1 (default) enables ESS "on systems with capable software and hardware when the user's first biometric enrollment is created using an ESS biometric device", and "Authentication operations of any non-ESS biometric device will be blocked and not available for Windows Hello." (that second sentence is markup-free and is quoted verbatim). `UseCloudTrustForOnPremAuth` lists Windows 10 21H2 with KB5010415, Windows 11 21H2 with KB5010414, and Windows 11 22H2 and later.
  - Passwordless security key sign-in to on-premises resources `https://learn.microsoft.com/en-us/entra/identity/authentication/howto-authentication-passwordless-security-key-on-premises`, ms.date 2025-07-13: domain controllers on Windows Server 2016 or later with patches, and AES256_HMAC_SHA1 enabled when the Kerberos encryption-types policy is configured on them (markup in bytes: paraphrase); create the object "in each domain and forest in your organization that contain Microsoft Entra users".
  - Windows Hello for Business policy settings `https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/policy-settings`, ms.date 2026-03-29: PIN expiration and PIN history are not supported on devices with ESS enabled, and, starting with Windows 11 version 24H2, on all devices that have VBS enabled.

**Repo facts measured at planning time (2026-12-17, HEAD a2dab5d9).**
- G prints G-OK. NS reads `needles=689 ... hits=0 hitFiles=0` (Windows ledger) and `needles=37 ... hits=0 hitFiles=0` (macOS ledger). EVC reads `lines=106 outside=0 guid=0 mail=0`.
- No validator under `scripts/` pins recipe 25 or 26 text; only `FM` and `scripts/pipeline/filename-map.md` name the files. The canary heading comment is `FM` line 274; the assertion at lines 305-306 already reads 257 and the self-test passes.
- R26 holds 15 `**[PILOT]** On <date>,` lines (161.19-07 EV pins `PILOT LINES: tags=15`); its `## Exceptions for the CISO` section holds 0 double-quote characters (161.19-07 Task 3 verify). R25 holds 10 `**[PILOT]**` lines (D-24, byte-identical). The R25 ESP cell `**Selected**, with the unassigned app and the GlobalProtect app` is pinned by the 161.19-08 truth and verify.
- C17 #12 caps only column-0 `>` blockquotes at 200 characters (adjacent `>` lines merge). R26 lines 21, 23 and 197 and R25 line 163 are capped; the indented "What breaks" notes inside lists are not. Every new disclosure is a plain paragraph.
- The Learn quote check (Task 1, second automated) reads `QUOTES: quoted=7 found=7 allowed=0` at HEAD over the 5 pages it fetches.
- A dry run of every edit below, on a scratch clone of HEAD, read G-OK, Task 1 and Task 2 content checks OK, `QUOTES: quoted=8 found=8 allowed=1`, verify-meaning PASS, verify2 `INTRODUCED by the sweep: 0`, pins2 only `## Prose Style Authoring Standard`, `judge-packets: 0 hunks`, and 12 diff hunks across R25 and R26 (so the Task 2 fresh judge sees about 12 hunks).
</context>

<tasks>

<task type="tracer">
  <name>Task 1 (tracer): recipe 26 claims only what the pilot and Microsoft support, discloses the failed wipe, and corrects the klist, dsregcmd, rollback and elevation guidance; the index row drops the biometric claim (WR-01 to WR-07 in recipe 26, IN-02 to IN-04)</name>
  <files>docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md, docs/index.md</files>
  <precondition>`git status --porcelain -- docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md docs/recipes/25-windows-11-autopilot-build.md docs/index.md scripts/pipeline/build-filename-map.mjs .planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md` prints nothing, both ledger files under `$HOME/.claude/projects/D--claude-Autopilot/memory/` are readable, and `claude -p "Reply with the single word OK"` prints OK (the Task 2 judge needs it; probing here finds a dead CLI before the first commit); otherwise STOP and report.</precondition>
  <read_first>
- `R26` in full (299 lines).
- `P/161.19-REVIEW.md` WR-01 to WR-07 and IN-02 to IN-04, each with its Fix.
- `IX` line 301 only.
- `.claude/skills/google-style/SKILL.md` (invoke the `google-style` skill before editing; Option 1, every rule except sentence-case headings).
  </read_first>
  <action>
Write the QB base file first (context). In the edits below, the outer backtick pair delimits each new text; backticks inside it are literal Markdown code spans. Then apply these edits to R26, each with one Edit call, in this order. The new text is given in full; it was dry-run against every gate. Keep everything outside the named spans byte-identical, and keep every `**[PILOT]**` tail byte-identical except the share line in (14).

(1) WR-01, Summary (line 19). Replace the span from "signs in with a PIN" through the end of the first sentence with: `signs in with a PIN that a TPM protects, and opens on-premises file shares without a password through cloud Kerberos trust, off the corporate network through GlobalProtect. The pilot didn't test a biometric gesture or a sign-in on the corporate network.` The rest of the paragraph stays.

(2) IN-03, the 22H2 prerequisite (line 29). Replace its second sentence up to the opening parenthesis of the CSP link with `This recipe requires version 22H2 or later. The Use Cloud Trust For On Prem Auth node also lists earlier builds with an update (`, keeping the link, page date and the 25H2 sentence.

(3) IN-03, the domain controller prerequisite (line 30). Replace its closing period with ` ([Passwordless security key sign-in to on-premises resources](https://learn.microsoft.com/en-us/entra/identity/authentication/howto-authentication-passwordless-security-key-on-premises), page date 2025-07-13).` (that page states both the server version and the AES256 requirement, F8).

(4) WR-07 (b), the Step 2 note (line 80, an indented blockquote). Its sentence after the bold label becomes `A user in a refused group, or with an expired password, is refused or blocked, falls back to a password and gets no full ticket.`

(5) WR-07 (a), the Step 3 intro (line 84). Replace its fourth sentence (the file-server-domain sentence) with two sentences: `Microsoft's page says to create the object in each domain and forest that contains Microsoft Entra users. As reasoning, not a Microsoft statement, a file-server domain that holds no Microsoft Entra users needs the object only when triage of a failed share points to it.`

(6) WR-01, the ESS table row (line 140). After `It adds no peripheral sign-in.` append, inside the same cell: ` On capable hardware, once a user's first biometric enrollment uses an ESS device, Microsoft states for this value: "Authentication operations of any non-ESS biometric device will be blocked and not available for Windows Hello." ([PassportForWork CSP](https://learn.microsoft.com/en-us/windows/client-management/mdm/passportforwork-csp), page date 2026-10-14)`. The quoted sentence must stay byte-exact.

(7) WR-04, the Step 5 note (line 147, indented). Its second sentence becomes `As reasoning, not a Microsoft statement, a missing ticket retrieval setting leaves `CloudTgt` at NO.`

(8) IN-04, Step 6. Append to the intro paragraph (line 151): ` The build gives its user no elevated prompt, because no local administrator group or LAPS policy reaches it yet. Whether the registry reads in substeps 1 and 2 work without elevation wasn't tested and is an open item. The device status in substep 3 needs no prompt on the device.` Then substep 1 (line 153) becomes `1. In a command prompt, elevated where the device has one, read the Hello keys.` (F5: never claim the unelevated read works.)

(9) WR-03, Step 8. After the paragraph that links recipe 25 Step 8 (line 187), insert one blank line and this plain paragraph (not a blockquote): `On the build A pilot, the Intune Wipe reported "There was a problem resetting your PC. No changes were made." The cause isn't confirmed. The owner reset the device by hand from the OEM recovery before Autopilot ran, so the Intune Wipe route of this step isn't verified on that device.` Name no suspect and never CIS (F4).

(10) WR-02, the alias paragraph (line 195). Keep its first sentence. Replace the rest with: `Without one, the client gets no Kerberos ticket for the alias. As reasoning, not a Microsoft statement, the share then likely opens over NTLM. To check, run `klist get cifs/<FILE_SERVER_FQDN>` with the server's fully qualified name, not a short name or an alias, or run `klist` after the share opens: it lists a `cifs` ticket for the server when Kerberos was used.`

(11) WR-02, the Step 8 blockquote (line 197, column 0, C17-capped). Its sentence becomes `A share opened through an alias with no SPN can open with no error and no Kerberos ticket, which might hide a failed trust.` (157 characters after the `> ` strip).

(12) WR-03 and WR-01, the Verification preamble (line 201). Keep its second sentence. After it insert `The readings taken after the build come from the Autopilot run that followed a manual reset: the pilot's Intune Wipe failed at the reset step, and the owner reset the device by hand from the OEM recovery (see Step 8).` (The Step 6 key readings and the directory read were taken before the wipe, so the sentence is scoped to the post-build readings.) After the GlobalProtect sentence insert `Only PIN sign-in was tested: no biometric enrollment was read, and sign-in on the corporate network wasn't piloted.` The printing sentence stays last.

(13) WR-04, the ticket item (line 206). Replace the sentence between `OnPremTgt : YES`. and the `**[PILOT]**` tag with: `Microsoft's dsregcmd page describes `OnPremTgt` as a cloud Kerberos ticket to access on-premises resources and `CloudTgt` as one to access cloud resources, and its NGC prerequisite section states that before Windows 11 version 23H2 the `OnPremTGT` setting was named `CloudTGT` ([Troubleshoot devices by using the dsregcmd command](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd), page date 2025-06-27). Neither reading proves the domain controller exchange, which `klist get krbtgt` below does.` The PILOT tail stays. Don't generalize the rename to the SSO State section (F8).

(14) WR-02, the share item's PILOT tail (line 210). Keep the tail's first sentence. Replace its DNS-alias sentence with: `The first test used a DNS alias with no `cifs` SPN: the share opened and no `cifs` ticket showed. As reasoning, not a Microsoft statement, the alias likely fell back to NTLM.` The error-status clause goes entirely (it isn't evidence about the alias).

(15) WR-03, the Rollback intro (line 223). Its closing clause becomes `which the wipe, or a manual reset, already erased.`

(16) IN-02, Rung 1's "What you lose" line (line 227). Keep `Hello setup and cloud trust on the build.` and replace the PIN-retention sentence with `Policy removal wasn't piloted, so this recipe doesn't record whether a device that already set up Hello keeps its PIN.`

(17) WR-05, Rung 4 (line 237). Replace the sentence that starts "Removing it is the domain admin's call" (its inline command uses a credential variable no step defines) with: `Removing it is the domain admin's call and wasn't piloted. Run it from a session that sets `$domain`, `$userPrincipalName` and `$domainCred` as Step 3 does: `Remove-AzureADKerberosServer -Domain $domain -UserPrincipalName $userPrincipalName -DomainCredential $domainCred`. In module version 2.6.269.0, the removal cmdlet takes the same `-UserPrincipalName` parameter set as the create, although Microsoft's page shows only a `-CloudCredential` form for removal. Confirm the parameter set with `Get-Help Remove-AzureADKerberosServer -Full` on the Entra Connect server first.` (F7.)

(18) WR-06, Configuration-Caused Failures. Insert a row directly above the "No Hello prompt at first sign-in" row: `| The ESP times out or blocks after Step 7 | GlobalProtect didn't install. Check the app's install status for the device in Intune, and don't remove the app from the ESP's blocking list as the fix. |`

(19) WR-04 and IN-04, the `CloudTgt` failure row (line 249). Its cause cell becomes `As reasoning, not a Microsoft statement, the ticket retrieval setting isn't applied. Read the Kerberos Parameters value in Step 6, or the policy's device status in Step 6, which needs no prompt on the device. Before Windows 11 version 23H2, check the field names in Verification first.` (No causal clause: the rename is documented for the NGC prerequisite section only.)

(20) WR-01, the biometric failure row (line 252). Its cause cell becomes `**Allow Use of Biometrics** isn't set to **Enabled**, the device has no sensor, or ESS blocks a sensor that isn't an ESS device (see the ESS row in Step 5). The pilot didn't test a biometric gesture.`

(21) IN-03, the VBS note (line 288, inside `## Exceptions for the CISO`, which must keep zero double quotes). Its second sentence becomes `PIN expiry and history can't be enforced on devices with ESS on, or from Windows 11 version 24H2 on any device with virtualization-based security on, which row 23.3 turns on ([Windows Hello for Business policy settings](https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/policy-settings), page date 2026-03-29).` Link and date only, no quotation.

(22) WR-01, IX line 301. Change `a PIN or biometric gesture and opens` to `a PIN and opens`. Nothing else in IX changes.

Wording inside each span may be tuned under google-style only where a gate fails; every literal the first automated check names must survive, and no sentence may claim more than F1 to F8 allow.

Then run the three automated checks below and G. Stage R26 and IX by path; `git diff --cached --name-only` lists exactly those two. Run NS. Commit as `docs(quick-261217-mah): recipe 26 scopes its claims to the pilot, discloses the failed remote wipe and corrects the klist, dsregcmd, rollback and elevation guidance (161.19 WR-01 to WR-07, IN-02 to IN-04)`.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && QB=$(cut -d' ' -f3 logs/261217-mah-base.txt) && git cat-file -e "$QB^{commit}" && node -e 'const fs=require("fs"),cp=require("child_process");const QB=process.argv[1];const bad=[];const rd=p=>fs.readFileSync(p,"utf8").replace(/\r\n/g,"\n");const old=p=>cp.execFileSync("git",["show",QB+":"+p],{encoding:"utf8"}).replace(/\r\n/g,"\n");const F="docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md";const T=rd(F),L=T.split("\n"),OL=old(F).split("\n");const ln=s=>L.find(l=>l.startsWith(s))||"";const sec=(h,end)=>{const i=L.findIndex(l=>l.startsWith(h));if(i<0)return "";const j=L.findIndex((l,k)=>k>i&&end.test(l));return L.slice(i,j<0?L.length:j).join("\n")};const has=(s,w,n)=>{if(!s.includes(w))bad.push(n+" lacks: "+w)};const lacks=(s,w,n)=>{if(s.includes(w))bad.push(n+" still holds: "+w)};const re=(s,r,n)=>{if(!r.test(s))bad.push(n+" lacks /"+r.source+"/")};if(L.slice(0,11).join("\n")!==OL.slice(0,11).join("\n"))bad.push("front matter changed");const S=ln("Following this recipe yields ");has(S,"signs in with a PIN that a TPM protects","Summary");has(S,"off the corporate network through GlobalProtect","Summary");if(/PIN or a biometric|on or off/.test(S))bad.push("Summary keeps the biometric or on-network claim");const ess=ln("| **Enable ESS with Supported Peripherals** |");has(ess,"\"Authentication operations of any non-ESS biometric device will be blocked and not available for Windows Hello.\"","ESS row");has(ess,"page date 2026-10-14","ESS row");const bio=ln("| The Hello prompt asks for no biometric gesture |");has(bio,"ESS","biometric row");re(bio,/wasn.t piloted|didn.t test/,"biometric row");const pre=ln("Check one device before you widen the group.");for(const w of ["OEM recovery","PIN sign-in","biometric","corporate network"])has(pre,w,"Verification preamble");const IX=rd("docs/index.md").split("\n").find(l=>l.includes("](recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md)"))||"";if(!IX)bad.push("index row missing");if(/biometric/.test(IX))bad.push("index row keeps biometric");has(IX,"signs in with a PIN and opens","index row");const s8=sec("### Step 8:",/^## /);for(const w of ["\"There was a problem resetting your PC. No changes were made.\"","OEM recovery","klist get cifs/<FILE_SERVER_FQDN>","As reasoning, not a Microsoft statement","might hide"])has(s8,w,"Step 8");re(s8,/cause isn.t confirmed/,"Step 8");if(/0xc0+18b/i.test(T))bad.push("the klist get error code remains");for(const l of L)if(/resetting your PC|OEM recovery/.test(l)&&/\bCIS\b/.test(l))bad.push("a wipe note names CIS");const tg=ln("- [ ] After a sign-in with the PIN, `dsregcmd /status` reads");for(const w of ["23H2","`CloudTGT`","troubleshoot-device-dsregcmd","page date 2025-06-27"])has(tg,w,"ticket item");lacks(tg,"These readings show the partial ticket","ticket item");const crow=ln("| `CloudTgt` reads NO");has(crow,"As reasoning, not a Microsoft statement","CloudTgt row");has(crow,"23H2","CloudTgt row");has(crow,"device status","CloudTgt row");const s5=L.find(l=>/What breaks if misconfigured/.test(l)&&/ticket retrieval setting/.test(l))||"";has(s5,"As reasoning, not a Microsoft statement","Step 5 note");if(T.includes("$cloudCred"))bad.push("recipe still holds $cloudCred");const r4=ln("**Rung 4:");for(const w of ["Remove-AzureADKerberosServer -Domain $domain -UserPrincipalName $userPrincipalName -DomainCredential $domainCred","Get-Help Remove-AzureADKerberosServer -Full","2.6.269.0"])has(r4,w,"Rung 4");re(r4,/wasn.t piloted/,"Rung 4");const esp=ln("| The ESP times out or blocks after Step 7 |");has(esp,"install status","ESP row");has(esp,"blocking list","ESP row");const s3=ln("Skip this step in a domain that already holds the object");has(s3,"As reasoning, not a Microsoft statement","Step 3 intro");has(s3,"holds no Microsoft Entra users","Step 3 intro");const s2=L.find(l=>/What breaks if misconfigured/.test(l)&&/refused group/.test(l))||"";lacks(s2,"at the share","Step 2 note");has(s2,"falls back to a password","Step 2 note");const i1=L.findIndex(l=>l.startsWith("**Rung 1:"));const w1=(i1<0?[]:L.slice(i1)).find(l=>l.startsWith("- **What you lose:**"))||"";lacks(w1,"until the next policy refresh","Rung 1");re(w1,/wasn.t piloted/,"Rung 1");const p29=ln("- **Windows 11 version 22H2 or later on the device.**");has(p29,"also lists earlier builds","22H2 prerequisite");const p30=ln("- **Domain controllers on a supported Windows Server version");has(p30,"howto-authentication-passwordless-security-key-on-premises","DC prerequisite");has(p30,"page date 2025-07-13","DC prerequisite");const vbs=ln("Enhanced Sign-in Security stays at the Windows default");for(const w of ["hello-for-business/policy-settings","page date 2026-03-29","24H2"])has(vbs,w,"VBS note");const s6=sec("### Step 6:",/^### Step 7:/);lacks(s6,"In an elevated command prompt","Step 6");for(const w of ["LAPS","device status"])has(s6,w,"Step 6");re(s6,/wasn.t tested/,"Step 6");if(sec("## Exceptions for the CISO",/^## /).includes("\""))bad.push("Exceptions section holds a quotation mark");const tails=A=>A.filter(l=>l.includes("**[PILOT]**")).map(l=>l.slice(l.indexOf("**[PILOT]**")));const tn=tails(L),to=tails(OL);if(tn.length!==15||to.length!==15)bad.push("PILOT tags not 15");const ch=tn.filter((t,i)=>t!==to[i]);if(ch.length!==1||!ch[0].includes("the share opened with no password prompt")||!ch[0].includes("As reasoning, not a Microsoft statement"))bad.push("PILOT tails: only the share line may change, and it carries the reasoning marker");if((T.match(/\*\*\[PILOT\]\*\* On \d{4}-\d{2}-\d{2}, /g)||[]).length!==15)bad.push("dated PILOT lines not 15");if(/[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}/.test(T))bad.push("GUID shape");if(new RegExp("[A-Za-z0-9._%+-]+"+String.fromCharCode(64)+"[A-Za-z0-9.-]+\\.[A-Za-z]{2,}").test(T))bad.push("e-mail shape");if(!/^status: Draft$/m.test(T))bad.push("status not Draft");has(ln("Rolling back removes this recipe"),"manual reset","Rollback intro");if(bad.length){console.log(bad.join("\n"));process.exit(1)}console.log("T1-CONTENT-OK");' "$QB" # [HEAD=error:1 EXPECT==0]</automated>
    <fails_when>non-zero exit; each printed line names the span and the missing or forbidden literal</fails_when>
    <automated>cd "$(git rev-parse --show-toplevel)" && Q=$(mktemp -d) && trap 'rm -rf "$Q"' EXIT && for u in https://learn.microsoft.com/en-us/entra/identity/authentication/kerberos https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/configure https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/deploy/hybrid-cloud-kerberos-trust https://learn.microsoft.com/en-us/entra/identity/authentication/howto-authentication-passwordless-security-key-on-premises https://learn.microsoft.com/en-us/windows/client-management/mdm/passportforwork-csp; do curl -sL "$u?accept=text/markdown" -o "$Q/${u##*/}.md"; done; node -e 'const fs=require("fs"),path=require("path");const dir=process.argv[1];const norm=s=>s.replace(/\s+/g," ");const pages=fs.readdirSync(dir).filter(f=>f.endsWith(".md")).map(f=>norm(fs.readFileSync(path.join(dir,f),"utf8")));if(pages.length!==5||pages.some(p=>p.length<5000)){console.log("FETCH FAILED");process.exit(1)}const ALLOW=["There was a problem resetting your PC. No changes were made."];const t=fs.readFileSync("docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md","utf8").replace(/\r\n/g,"\n").replace(/^[ \t]*```[\s\S]*?^[ \t]*```/gm,"").replace(/`[^`\n]*`/g,"");const all=[...t.matchAll(/"([^"\n]+)"/g)].map(m=>m[1]);const q=all.filter(s=>!ALLOW.includes(s));const miss=q.filter(s=>!pages.some(p=>p.includes(norm(s))));console.log("QUOTES: quoted="+q.length+" found="+(q.length-miss.length)+" allowed="+(all.length-q.length));miss.forEach(m=>console.log("MISSING: "+m));process.exit(miss.length===0&&q.length>=8&&all.length-q.length===1?0:1)' "$Q" # [HEAD=error:1 EXPECT==0]</automated>
    <fails_when>non-zero exit; `FETCH FAILED` (rerun once, then STOP and report: never skip the check), any `MISSING:` line (restore the quote byte-exact from the fetched bytes or paraphrase it with link and date), fewer than 8 Learn quotes, or the reset message not present exactly once as the only allowlisted quote</fails_when>
    <automated>cd "$(git rev-parse --show-toplevel)" && CH=$(git diff --name-only HEAD) || exit 1; [ "$(printf '%s\n' "$CH" | sort | tr '\n' ' ')" = "docs/index.md docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md " ] && echo SCOPE-OK # [HEAD=error:1 EXPECT==0]</automated>
    <fails_when>R26 and IX are not exactly the changed files (checked before the commit; it cannot hold afterward). Run G (context) alongside: it must print G-OK.</fails_when>
  </verify>
  <done>
- T1-CONTENT-OK, `QUOTES: quoted=8 found=8 allowed=1` (or more quoted, all found), G-OK and SCOPE-OK print before the commit.
- R26 keeps 15 dated PILOT lines with only the share line's tail changed, zero double quotes in its Exceptions section, Draft status and its front matter.
- Both NS lines end `hits=0 hitFiles=0`; committed with R26 and IX only.
  </done>
</task>

<task type="auto">
  <name>Task 2: recipe 25 reconciles its Selected list with GlobalProtect and notes the later failed wipe beside Step 8, the canary heading reads 257, and a fresh-context judge clears every changed hunk of both recipes (WR-03 and WR-06 in recipe 25, IN-01, google-style-verify)</name>
  <files>docs/recipes/25-windows-11-autopilot-build.md, scripts/pipeline/build-filename-map.mjs, docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md (only if the judge requires a fix)</files>
  <precondition>Task 1's commit is HEAD, and `logs/261217-mah-base.txt` holds `BASE = <sha>`.</precondition>
  <read_first>
- `R25` lines 90-118 (Step 4) and 154-163 (Step 8), and the Configuration-Caused Failures table.
- `FM` lines 270-308.
- `.claude/skills/google-style-verify/SKILL.md` (the protocol; step 0 is for sweep3 runs and doesn't apply).
  </read_first>
  <action>
Apply with the Edit tool, under google-style:

(1) WR-06, R25 Selected-list paragraph (line 110). Replace its third sentence (the one that ends "and nothing blocks") with `An app in the list that isn't assigned to the build device or its user blocks nothing, and an assigned Required app in the list, such as the GlobalProtect app, blocks until it installs.` Leave line 105's table cell byte-identical (161.19-08 pin, D-24: recipe 25 documents the final list, GlobalProtect included).

(2) WR-06, R25 failure row "The ESP times out or blocks" (line 212). Its last sentence becomes `Switch to **Selected** with an unassigned app (plus the GlobalProtect app when recipe 26 is applied) and set quality updates to **No**.`

(3) WR-03, R25 Step 8 Draft note. After the column-0 "What breaks" blockquote that closes Step 8 (line 163), insert one blank line and this plain paragraph: `A later Intune Wipe of the same pilot device, for [recipe 26](26-windows-11-hello-for-business-cloud-kerberos-trust.md#step-8-wipe-the-device-and-sign-in), reported "There was a problem resetting your PC. No changes were made." The cause isn't confirmed, and the owner reset the device by hand from the OEM recovery. Checking the recovery environment needs a local administrator or LAPS, which the build doesn't deliver yet, so this step stays as written until that check runs.` Recipe 25's own readings came from the earlier wipe that worked (F4), so the note never says its readings come from the manual reset; it names no suspect and never CIS. Step 8's heading, substeps and blockquote stay byte-identical, and so does every PILOT line.

(4) IN-01, FM line 274. Change the heading comment's row count from the stale value to `exactly 257 rows`, matching the assertion. Change nothing else in FM.

(5) google-style-verify over both recipes against QB (CLAUDE.md pairing rule). Run, from the repo root:
- `python scripts/docs-style/verify2.py "$QB"` prints `INTRODUCED by the sweep: 0`.
- `python scripts/docs-style/pins2.py scripts/validation docs > "$D/pins"` then `grep -vxF -f "$D/pins" scripts/docs-style/_CONTENT-PINS.txt` prints only `## Prose Style Authoring Standard`.
- `python scripts/docs-style/verify-meaning.py "$QB" --dispositions scripts/docs-style/_DISPOSITIONS.tsv` ends `PASS: no undispositioned findings.` A new finding is fixed in the prose; it is never silenced.
- `python scripts/docs-style/judge-packets.py "$QB" . --chunk-file "$D/chunk" --chunks 4` prints its hunk count (dry run: 0).
- Fresh judge, regardless of that count, because these hunks are deliberate claim changes that judge-packets does not select. First probe auth: `claude -p "Reply with the single word OK"` prints OK; if not, STOP and return to the orchestrator (never skip the judge). Build `$D/packet.txt` (`D=$(mktemp -d)`) from: (a) this instruction block, verbatim: "Judge each hunk of the DIFF below. For each hunk decide: OVERCLAIM if the after-text claims more than the before-text and the FACTS allow; STRENGTHENED if a hedge or expectation became a mandate or a bare fact; INVERTED if it now says the opposite of the before-text or the FACTS; GRAMMAR if it breaks grammar or subject-verb agreement; otherwise KEEP. Removing a claim is never OVERCLAIM. Output exactly one line per hunk and nothing else: VERDICT: <KEEP|OVERCLAIM|STRENGTHENED|INVERTED|GRAMMAR> <file>:<first new-side line number of the hunk> <one-clause reason>"; (b) a `FACTS` heading followed by this plan's F1 to F8 block, copied from the plan file; (c) a `FINDINGS` heading followed by the `## Warnings` and `## Info` sections of `P/161.19-REVIEW.md`; (d) a `DIFF` heading followed by `git diff "$QB" -- docs/recipes/25-windows-11-autopilot-build.md docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md`. Give the judge no rewrite rationale beyond that. Run `claude -p "Follow the instructions at the top of the input exactly." < "$D/packet.txt" | grep '^VERDICT: ' > logs/261217-mah-judge.txt`. Every hunk must read KEEP. On any other verdict, fix the prose (R25 or R26), rerun G and both content checks, and rerun the judge on the new diff. An OVERCLAIM, STRENGTHENED or INVERTED verdict is never kept. After two judge rounds that still hold a non-KEEP verdict, or a verdict count that differs from the hunk count, STOP and return the verdict lines to the orchestrator.

Then run the automated checks below and G. Stage R25 and FM (and R26 only if the judge forced a fix) by path. Run NS. Commit as `docs(quick-261217-mah): recipe 25 reconciles its ESP text with GlobalProtect and notes the later failed wipe; the filename-map canary heading reads 257 (161.19 WR-03, WR-06, IN-01)`.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && QB=$(cut -d' ' -f3 logs/261217-mah-base.txt) && node -e 'const fs=require("fs"),cp=require("child_process");const QB=process.argv[1];const bad=[];const rd=p=>fs.readFileSync(p,"utf8").replace(/\r\n/g,"\n");const old=p=>cp.execFileSync("git",["show",QB+":"+p],{encoding:"utf8"}).replace(/\r\n/g,"\n");const F="docs/recipes/25-windows-11-autopilot-build.md";const T=rd(F),L=T.split("\n"),OL=old(F).split("\n");const ln=(A,s)=>A.find(l=>l.startsWith(s))||"";const has=(s,w,n)=>{if(!s.includes(w))bad.push(n+" lacks: "+w)};if(L.slice(0,11).join("\n")!==OL.slice(0,11).join("\n"))bad.push("front matter changed");if(!/^status: Draft$/m.test(T))bad.push("status not Draft");const P=A=>A.filter(l=>l.includes("**[PILOT]**"));const pn=P(L),po=P(OL);if(pn.length!==10||po.length!==10||pn.some((l,i)=>l!==po[i]))bad.push("a PILOT line changed (D-24)");const cell=A=>ln(A,"| **Block device use until these required apps are installed");if(cell(L)!==cell(OL)||!cell(L).includes("with the unassigned app and the GlobalProtect app"))bad.push("the ESP cell changed (161.19-08 pin)");const sel=ln(L,"The **Selected** list is a filter.");if(sel.includes("Pick an app that isn"))bad.push("the nothing-blocks sentence remains");has(sel,"blocks nothing","Selected paragraph");has(sel,"blocks until it installs","Selected paragraph");has(ln(L,"| The ESP times out or blocks |"),"plus the GlobalProtect app when recipe 26 is applied","ESP failure row");const span=A=>{const i=A.findIndex(l=>l.startsWith("### Step 8:"));const j=A.findIndex((l,k)=>k>i&&l.startsWith("> **What breaks if misconfigured:** A wipe before"));return i<0||j<0?null:A.slice(i,j+1).join("\n")};if(span(L)===null||span(L)!==span(OL))bad.push("the Step 8 procedure changed");const i8=L.findIndex(l=>l.startsWith("### Step 8:")),j8=L.findIndex((l,k)=>k>i8&&/^## /.test(l));const note=L.slice(i8,j8).find(l=>l.includes("resetting your PC"))||"";has(note,"\"There was a problem resetting your PC. No changes were made.\"","wipe note");has(note,"](26-windows-11-hello-for-business-cloud-kerberos-trust.md#step-8-wipe-the-device-and-sign-in)","wipe note");has(note,"LAPS","wipe note");if(!/cause isn.t confirmed/.test(note))bad.push("wipe note lacks the unconfirmed cause");if(/^>/.test(note)||/\bCIS\b/.test(note)||/readings come from/.test(note))bad.push("wipe note is a blockquote, names CIS or claims recipe 25 readings");const M=rd("scripts/pipeline/build-filename-map.mjs");if(M.includes("exactly 254 rows")||!M.includes("docs/_registry/RE-index.md yields exactly 257 rows"))bad.push("canary heading not 257");if(/[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}/.test(T))bad.push("GUID shape");if(bad.length){console.log(bad.join("\n"));process.exit(1)}console.log("T2-CONTENT-OK");' "$QB" # [HEAD=error:1 EXPECT==0]</automated>
    <fails_when>non-zero exit; each printed line names the span and the missing or forbidden literal</fails_when>
    <automated>cd "$(git rev-parse --show-toplevel)" && QB=$(cut -d' ' -f3 logs/261217-mah-base.txt) && D=$(mktemp -d) && trap 'rm -rf "$D"' EXIT && f=0; python scripts/docs-style/verify2.py "$QB" 2>&1 | grep -qF 'INTRODUCED by the sweep: 0' || { echo verify2; f=1; }; python scripts/docs-style/pins2.py scripts/validation docs > "$D/pins" 2>/dev/null; [ "$(grep -vxF -f "$D/pins" scripts/docs-style/_CONTENT-PINS.txt | tr -d '\r')" = '## Prose Style Authoring Standard' ] || { echo pins2; f=1; }; python scripts/docs-style/verify-meaning.py "$QB" --dispositions scripts/docs-style/_DISPOSITIONS.tsv 2>&1 | tr -d '\r' | tail -1 | grep -qxF 'PASS: no undispositioned findings.' || { echo verify-meaning; f=1; }; DF=$(git diff "$QB" -- docs/recipes/25-windows-11-autopilot-build.md docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md) || { echo git-diff; f=1; }; H=$(printf '%s\n' "$DF" | grep -c '^@@'); K=$(grep -c '^VERDICT: KEEP ' logs/261217-mah-judge.txt 2>/dev/null); N=$(grep -c '^VERDICT: ' logs/261217-mah-judge.txt 2>/dev/null); [ "$H" -gt 0 ] && [ "$K" = "$H" ] && [ "$N" = "$H" ] || { echo "judge: $H hunks, $K KEEP of $N verdicts"; f=1; }; [ $f = 0 ] && echo T2-VERIFY-OK # [HEAD=error:1 EXPECT==0]</automated>
    <fails_when>verify2 introduced a broken link or anchor, a content pin broke, verify-meaning reports an undispositioned finding, or the judge file does not hold exactly one KEEP verdict per diff hunk and no other verdict</fails_when>
    <automated>cd "$(git rev-parse --show-toplevel)" && CH=$(git diff --name-only HEAD) || exit 1; { printf '%s\n' "$CH" | grep -qx 'docs/recipes/25-windows-11-autopilot-build.md' && printf '%s\n' "$CH" | grep -qx 'scripts/pipeline/build-filename-map.mjs'; } || { echo SCOPE-MISSING; exit 1; }; if printf '%s\n' "$CH" | grep -vxE 'docs/recipes/25-windows-11-autopilot-build\.md|scripts/pipeline/build-filename-map\.mjs|docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust\.md' | grep -q .; then echo SCOPE-BAD; exit 1; fi; echo SCOPE-OK # [HEAD=error:1 EXPECT==0]</automated>
    <fails_when>R25 or FM unchanged (SCOPE-MISSING), or a file outside R25, FM and R26 changed (SCOPE-BAD); checked before the commit only. Run G (context) and the Task 1 content and quote checks alongside (R26 must still pass after any judge fix): G-OK, T1-CONTENT-OK and a clean QUOTES line.</fails_when>
  </verify>
  <done>
- T2-CONTENT-OK, T2-VERIFY-OK, G-OK, T1-CONTENT-OK, the QUOTES line and SCOPE-OK print before the commit.
- `logs/261217-mah-judge.txt` holds one `VERDICT: KEEP` line per hunk of `git diff QB` over R25 and R26.
- R25's ESP cell, Step 8 procedure and 10 PILOT lines equal QB; both NS lines end `hits=0 hitFiles=0`; committed with R25 and FM (plus R26 only after a judge fix).
  </done>
</task>

<task type="auto">
  <name>Task 3: the disposition ledger records all 11 findings fixed, with the quick commit that fixed each</name>
  <files>.planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md</files>
  <precondition>Tasks 1 and 2 are committed: `git rev-list "$QB"..HEAD` lists at least two commits.</precondition>
  <read_first>
- `DISP` in full (74 lines): the front matter `findings` list, `open: 11`, `total: 11`, and the table.
- `.planning/phases/161.1-macos-platform-sso-recipes-and-zero-trust-configuration/161.1-REVIEW-DISPOSITION.md` lines 13-22 (the Source-cell form `<sha> (<note>)`).
  </read_first>
  <action>
With the Edit tool, set every finding to `fixed` in both places, keeping the `title:` lines, `titles: json`, `total: 11`, `recorded:` and the footer text untouched:
- Front matter: each `    disposition: open` becomes `    disposition: fixed` (11 lines), and `open: 11` becomes `open: 0`.
- Table: each row's Disposition cell becomes `fixed`, and its Source cell becomes the 8-character short SHA of the quick commit that fixed it, then a short note in parentheses. T1 = Task 1's SHA, T2 = Task 2's SHA (plus the judge-fix commit if one exists and touched that finding):
  - WR-01, WR-02, WR-04, WR-05, WR-07, IN-02, IN-03, IN-04: `<T1> (quick 261217-mah)`.
  - WR-03: `<T1> and <T2> (disclosure in recipes 26 and 25; recipe 25 Step 8 procedure waits for the WinRE check, owner ruling)`.
  - WR-06: `<T1> and <T2> (recipe 25 ESP cell kept per D-24; sentence and failure row reconciled; recipe 26 failure row added)`.
  - IN-01: `<T2> (quick 261217-mah)`.
  No `|` inside a Source cell, and no tenant value.

Run the check below, G (EVC scans this file) and NS after staging DISP alone. Commit as `docs(quick-261217-mah): record the 161.19 review dispositions (11 fixed)`.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && QB=$(cut -d' ' -f3 logs/261217-mah-base.txt) && node -e 'const fs=require("fs"),cp=require("child_process");const QB=process.argv[1];const bad=[];const f=".planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md";const t=fs.readFileSync(f,"utf8").replace(/\r\n/g,"\n");const range=cp.execFileSync("git",["rev-list",QB+"..HEAD"],{encoding:"utf8"}).trim().split("\n").filter(Boolean);if(range.length<2)bad.push("fewer than two quick commits before the ledger commit");const ids=["WR-01","WR-02","WR-03","WR-04","WR-05","WR-06","WR-07","IN-01","IN-02","IN-03","IN-04"];for(const id of ids){const m=t.match(new RegExp("^\\| "+id+" \\| (warning|info) \\| fixed \\| ([^|\\n]+)\\|$","m"));if(!m){bad.push(id+" row is not fixed");continue}const shas=m[2].match(/\b[0-9a-f]{8}\b/g)||[];if(!shas.length||shas.some(s=>!range.some(r=>r.startsWith(s))))bad.push(id+" Source cell does not name only quick commits")}if((t.match(/^    disposition: fixed$/gm)||[]).length!==11)bad.push("front matter does not hold 11 fixed");if(/disposition: open|\| open \|/.test(t))bad.push("an open disposition remains");if(!/^open: 0$/m.test(t)||!/^total: 11$/m.test(t))bad.push("open or total count wrong");if(bad.length){console.log(bad.join("\n"));process.exit(1)}console.log("T3-CONTENT-OK");' "$QB" # [HEAD=error:1 EXPECT==0]</automated>
    <fails_when>non-zero exit: a row not fixed, a Source SHA outside the quick range, front matter not 11 fixed, an open disposition left, or open/total wrong</fails_when>
    <automated>cd "$(git rev-parse --show-toplevel)" && CH=$(git diff --name-only HEAD) || exit 1; [ "$CH" = ".planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md" ] && echo SCOPE-OK # [EXPECT=SCOPE-OK, before the commit only]</automated>
    <fails_when>a file other than DISP changed (checked before the commit only). Run G (context) alongside: G-OK, with EVC still reading outside=0 guid=0 mail=0 over the phase directory.</fails_when>
  </verify>
  <done>
- T3-CONTENT-OK, G-OK and SCOPE-OK print before the commit; both NS lines end `hits=0 hitFiles=0`.
- DISP reads 11 `fixed` rows and `open: 0`; committed alone.
  </done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| local repo -> public GitHub remote | every committed line, this plan, the SUMMARY and every commit message become public at the owner's next push |
| pilot and session records -> public recipe prose | pilot facts move into recipes 25 and 26; server, alias, user and device names must not cross |
| Microsoft Learn -> recipe quotes | a misquoted or remembered sentence becomes a false citation |
| this quick's diff -> a `claude -p` judge | the packet leaves the session for a fresh model context |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-mah-01 | Information disclosure | R26, R25, IX, DISP and commit messages | high | mitigate | placeholders only (`<FILE_SERVER_FQDN>`); NS over both private ledgers after staging and before every commit, hit text never printed; GUID and e-mail shape checks in the Task 1 content check; EVC over the phase directory in G |
| T-mah-02 | Repudiation | Learn quotes in R26 | medium | mitigate | the Task 1 quote check fetches 5 pages fresh and requires every quoted string (bar the one allowlisted device message) as a verbatim substring; markup-bearing sentences are paraphrased with link and ms.date |
| T-mah-03 | Tampering | recipe 25's PILOT lines, ESP cell and Step 8 procedure | medium | mitigate | the Task 2 content check compares all three with QB byte for byte (D-24, owner ruling) |
| T-mah-04 | Repudiation | a fix that claims more than the pilot proved, or blames CIS for the wipe | high | mitigate | every new sentence is bounded by F1 to F8; the content checks forbid CIS on any wipe line and require the reasoning markers; a fresh `claude -p` judge returns KEEP per hunk, with OVERCLAIM, STRENGTHENED and INVERTED never kept |
| T-mah-05 | Information disclosure | the judge packet | low | mitigate | the packet holds only the public diff, this plan's public-safe facts and the review text; no ledger, needle or session output enters it |
| T-mah-06 | Tampering | 161.19-07 pins (15 dated PILOT lines, no quote in the Exceptions section) | low | mitigate | the Task 1 content check asserts both |
| T-mah-SC | Tampering | npm/pip/cargo installs | low | accept | nothing is installed; Node built-ins, the repo's Python scripts, curl, git and the claude CLI only |
</threat_model>

<verification>
After the three commits:
- Rerun the Task 1 content and quote checks, the Task 2 content check and the Task 3 content check: each still passes (their SCOPE lines pass only before each commit).
- G prints G-OK.
- `git rev-list --count "$QB"..HEAD` is 3 (4 if Task 2 needed a separate judge-fix commit), and `git rev-parse origin/master` is unchanged from the start of the run; nothing was pushed.
- The orchestrator may run the apex (check-phase-159) once afterward; this plan does not.
</verification>

<success_criteria>
- Recipe 26 claims PIN sign-in off the corporate network only, quotes the ESS blocking sentence, discloses the failed wipe without naming a cause, uses the FQDN `klist get` check, describes the dsregcmd fields as Microsoft does, removes the undefined variable, marks every unpiloted inference, and keeps its 15 dated PILOT lines.
- Recipe 25 keeps its ESP cell, Step 8 procedure and PILOT lines, reconciles its Selected-list sentence and failure row with GlobalProtect, and carries the plain-paragraph wipe note.
- The canary heading reads 257; all 11 ledger rows read fixed; every gate holds; the judge kept every hunk; nothing pushed; no tenant value anywhere.
</success_criteria>

<output>
Create `.planning/quick/261217-mah-161-19-review-fixes-for-recipes-25-and-2/261217-mah-SUMMARY.md`. It records:
- QB, the commit SHAs and subjects;
- each task's CONTENT-OK line, the QUOTES line, G-OK, the google-style-verify results (verify2, pins2, verify-meaning, judge-packets count) and the judge's hunk count and verdict tally;
- each commit's two NS lines (counts only);
- the `docs/index.md` extension (labelled, so the orchestrator can strike it), the review's recipe 25 ESP-cell rewording not taken (D-24 pin), and the open items carried: the WinRE check and recipe 25 Step 8 wording (owner ruling, waits for local admin or LAPS), whether the Step 6 registry reads work unelevated, and the unpiloted biometric, on-network, policy-removal and object-removal cases.
The SUMMARY never records a server, alias, short name, device or user name, or any needle text.
</output>
