---
type: quick
quick_id: 261202-cua
phase: quick-261202-cua
plan: 01
wave: 1
depends_on: []
autonomous: true
requirements: []   # flip control: a quick task flips no requirement
files_modified:
  - docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md
  - docs/_registry/RE-index.md
  - scripts/pipeline/build-filename-map.mjs
  - scripts/pipeline/filename-map.md
  - docs/admin-setup-macos/00-overview.md
  - docs/admin-setup-macos/02-enrollment-profile.md
  - docs/l1-runbooks/11-macos-setup-assistant-failed.md
  - .planning/quick/261202-cua-draft-the-macos-end-user-guide-this-shou/261202-cua-BASELINE.md
  - .planning/quick/261202-cua-draft-the-macos-end-user-guide-this-shou/261202-cua-CLAIMS.md

estimate:
  tokens: 90000
  raw_tokens: 90000
  tasks: 3
  confidence: low   # estimate-calibration: factor 1, applied false, sample_count 0, min_samples 3

must_haves:
  truths:
    - "A user setting up a company-owned Mac can follow one Draft end-user guide, docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md (RE-258), from first power-on through Setup Assistant, the desktop, and daily use. Its H2 order is Summary, Before you start, Turn on your Mac and start setup, At the desktop, Day-to-day, Troubleshooting, Get help, Version History."
    - "The guide holds for both security builds. It names no security product as the only one, and it mentions the VPN only conditionally (F-02, F-18, F-19)."
    - "Every factual sentence in the guide traces to a build fact F-01..F-23 or to a named corpus section in 261202-cua-CLAIMS.md. The guide carries no bracketed evidence tags and no angle-bracket tokens, and it bolds only the UI strings that this plan lists as supported."
    - "The guide contains no tenant, group, policy, device, or person name. The six base64-encoded needles count 0 across the guide, the quick-directory artifacts, and every line added to an edited file, and the guide holds 0 GUIDs."
    - "RE-258 is registered as Draft right after RE-257. filename-map.md is regenerated, not hand-edited, and holds the slug set-up-your-new-work-mac-setup-assistant-and-first-sign-in.docx. The build-filename-map.mjs canary reads 252 at all three sites and has one bump-history line. The publish-bundle Approved canary stays 239."
    - "The guide is linked from the same kinds of surfaces as the Linux and Android guides: the macOS admin overview See Also list, the guide 02 See Also list, and L1 runbook 11. Each surface gets a Version History row. docs/index.md does not link the guide (the V-59-09 end-user-guide not-surfaced rule)."
    - "Every gate equals its 261202-cua-BASELINE.md value except the explained deltas: C17 checks one more file, registry rows and map rows each grow by one, and the canary grows by one. The apex reads 117 PASS, 0 FAIL, 0 SKIPPED. Recipes 08 and 11, which hold uncommitted owner edits, are in no commit from this task."
  artifacts:
    - path: docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md
      provides: "the macOS end-user setup guide, RE-258, Draft"
    - path: docs/_registry/RE-index.md
      provides: "the RE-258 Draft row"
    - path: scripts/pipeline/build-filename-map.mjs
      provides: "the filename-map row-count canary at 252"
    - path: .planning/quick/261202-cua-draft-the-macos-end-user-guide-this-shou/261202-cua-CLAIMS.md
      provides: "the claim trace: each guide claim mapped to its basis"
  key_links:
    - from: "RE-index RE-258 row"
      to: "the guide's frontmatter status and visible-block Status, and the regenerated filename-map row"
      via: "the 161.7, 161.8, and 161.9 leaves compare the canary literals to the registry row count at run time, so the row, the map, and the canary must land in one commit"
    - from: "docs/admin-setup-macos/00-overview.md, 02-enrollment-profile.md, and l1-runbooks/11"
      to: "docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md"
      via: "relative links that check-nav-hub-links.mjs resolves, with no anchor fragments"
---

<objective>
Draft the macOS end-user guide. It walks a user from first power-on through Setup Assistant to the desktop, then covers
what they do at the desktop and day to day. The guide is registered as RE-258 (Draft) and wired from the same kinds of
surfaces as the Linux and Android end-user guides.

Purpose: users of the company-owned, ADE-enrolled Macs, and the service desk that supports them, get one plain-language
walkthrough of what the user sees and must do. The guide holds for both security-agent builds.

Output:
- docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md (RE-258, Draft)
- its registry and filename-map rows, and the canary bump
- three inbound links
- a claim trace and a gate baseline in the quick directory
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
Read with these limits, and never re-read a range already in context.
- CLAUDE.md "Documentation Authoring": author new docs/ documents against the project copy of the google-style skill, .claude/skills/google-style/SKILL.md. Read its references/ pages before you apply a rule that you aren't sure of.
- docs/_standards/EEE-SOP-standard.md: "Required Frontmatter Schema", "Visible Header Block Format", "C17 Assertion List", and "Prose Style Authoring Standard". Grep each heading, then Read with offset and limit.
- The shape analogs are docs/end-user-guides/linux-intune-portal-enrollment.md and docs/end-user-guides/android-work-profile-setup.md. Read each once.
- These corpus sources are user-facing only. Grep the heading, then Read that section only.
  - docs/recipes/11-mac-platform-sso-secure-enclave-key.md: "Path A2: Register during Setup Assistant", "Path A1: Register after the desktop appears", and "What the User Sees". The "At first sign-in to a Microsoft 365 app" block exists only in the uncommitted working copy. Read it, but never stage this file.
  - docs/admin-setup-macos/07-platform-sso-setup.md: "End-User Sign-In Experience (Secure Enclave)".
  - docs/admin-setup-macos/02-enrollment-profile.md: the "Account Settings: Local Admin and Local User Accounts" password note, and "Step 3: Configure Setup Assistant Screens".
  - docs/recipes/19-mac-filevault.md: "What the User Sees".
  - docs/recipes/18-mac-ddm-software-updates.md: the Step 5 bullets that quote Apple on the deadline, force quit, and restart. Grep for "force quits". Also the Verification "The settings lock" bullet.
  - docs/recipes/20-mac-microsoft-365-apps.md: the Folder Backup Ask-the-admin block. Grep for "Folder Backup".
  - docs/recipes/14-mac-sentinelone-agent.md, docs/recipes/15-mac-palo-alto-globalprotect-vpn.md, and docs/recipes/17-mac-defender-for-endpoint.md: the Summary paragraph only.
  - docs/l1-runbooks/11-macos-setup-assistant-failed.md: "Await Configuration Stuck", for the entry condition.
</context>

## Build facts (the guide states only these, or a named corpus section)

These facts come from the owner's live build, written generically. Never write a tenant, group, policy, device, or person
name into docs/ or into the quick directory. In CLAIMS.md, cite an owner fact as `owner fact F-NN`. Cite a corpus fact by
its path and heading.

- F-01: The Macs are company-owned, in Apple Business Manager, enrolled through Automated Device Enrollment (ADE),
  supervised, and managed by Intune. They run macOS 26 or 27 on Apple silicon. (owner)
- F-02: Two builds share one user experience and differ only in the security agent: one uses Microsoft Defender for
  Endpoint, and the other uses SentinelOne plus a GlobalProtect VPN app. Write "your security software" and mention the
  VPN only conditionally. (owner)
- F-03: The Setup Assistant sign-in uses modern authentication: the user's Microsoft Entra work account plus
  multifactor authentication (MFA). Await final configuration is on. (owner; guide 02 Step 2 table)
- F-04: The enrollment profile creates an IT administrator account that users don't use. Don't describe it in the
  guide. The owner confirms the omission at Draft review. (owner)
- F-05: Setup Assistant shows these panes: Location Services, Apple Account, Touch ID, Accessibility, Software Update,
  and Software Update completed. Every other pane is hidden. The transfer pane (Restore, or Migration Assistant) can't be
  hidden on macOS 15.4 or later (guide 02 Step 3 table). A pilot user got stuck on its spinner. Tell users to choose not
  to transfer anything, and to contact IT if the pane hangs. Invent no fix. (owner)
- F-06: The organization uses federated Managed Apple Accounts. On the Apple Account pane, users sign in with their work
  email address or skip the pane. They never use a personal Apple Account. (owner)
- F-07: Platform SSO uses the Secure Enclave key, registered during Setup Assistant (path A2). The user signs in with
  their Entra credentials at least twice. While Company Portal downloads, an **Unable to sign-in** message can appear,
  and the user selects **Try again** until the download finishes. Setup Assistant pauses before the desktop. The user
  arrives signed in to Microsoft Entra resources. The user must already be registered for some form of Entra MFA on
  their mobile device. If a **Registration required** notification appears at the desktop (path A1), the user selects
  it and signs in. If they cancel, they sign out and back in to see the notification again. (recipe 11 Path A2, Path A1,
  What the User Sees)
- F-08: The Mac account password is the local password. It is the login and FileVault unlock password. It doesn't sync
  with the Entra password, and the two drift apart after an Entra password change. Setup Assistant can prefill the
  account and its password from a password-based sign-in. Otherwise it asks the user to create a password. After a
  restart, the user enters the local password, and Touch ID can unlock the Mac after that first unlock. Recommend that
  users set up Touch ID. (guide 07 End-User Sign-In Experience; guide 02 Account Settings password note; recipe 11
  lock-screen block)
- F-09: Company Portal installs automatically. (owner; recipe 11 Path A2)
- F-10: Policy turns FileVault on, and the recovery key is stored with the organization (escrowed to Intune). Users might
  be asked to enter their password to turn on FileVault when they log in or log out. Apple says FileVault turns on during
  Setup Assistant by default on macOS 26.4 or later, so the prompt might not appear. (owner; recipe 19 What the User
  Sees)
- F-11: Software updates are enforced with a deadline. A notification informs the user of the deadline, and the user can
  install at a convenient time before it. At the deadline, macOS force quits all open apps, even with unsaved documents,
  and restarts if necessary. The Mac might ask for the user's password to authorize the update. The automatic update
  settings are locked so users can't change them. (owner; recipe 18 Step 5 bullets and Verification "The settings lock")
- F-12: The Microsoft 365 apps install automatically, including Word, Excel, PowerPoint, Outlook, Teams, and OneDrive.
  (owner; recipe 20 Summary)
- F-13: Depending on the organization's choice, OneDrive can move the Desktop and Documents folders silently, offer a
  wizard, or leave them alone. Word this conditionally. (recipe 20 Folder Backup Ask-the-admin)
- F-14: The first time Teams asks for the microphone and the camera, the user must allow it, because Apple doesn't let
  MDM pre-approve those two. If Teams asks for screen recording permission when the user shares their screen, the user
  can allow it. Describe this, and quote no System Settings pane name. This fact rests on the owner alone. Don't cite
  recipe 20 for it, because recipe 20 builds no Teams privacy profile. Omit the macOS 27 one-time consent prompt.
  (owner)
- F-15: At the first sign-in to a Microsoft 365 app, a prompt asks to allow **Company Portal** to provide passwords and
  passkeys. Tell users to allow it. If they decline, they can turn it on later: open **System Settings**, go to
  **Passwords** > **Password options**, find **Use passwords and passkeys from**, and turn on **Company Portal**. (owner;
  recipe 11 working-copy block)
- F-16: iCloud Keychain sync is turned off, so Passwords and Keychain sync is unavailable in the iCloud settings. (owner;
  recipe 21 Restrictions, the allowCloudKeychainSync key)
- F-17: Location Services can't be forced on. Ask users to keep it on so that the Mac sets its time zone. Don't mention
  Find My. (owner)
- F-18: The security software installs automatically. Profiles pre-approve its system extensions and permissions, so
  users shouldn't see an approval prompt. If one appears, the user contacts IT and approves nothing on their own.
  (owner; recipe 14 and recipe 17 Summaries)
- F-19: Only where the organization uses a VPN app: GlobalProtect installs already set up with the organization's
  address, so the user types no server address and approves no extension. The user connects the way IT instructs.
  (owner; recipe 15 Summary)
- F-20: If the screen that says the Mac is being configured doesn't advance for more than 30 minutes, contact IT. (L1
  runbook 11, Await Configuration Stuck entry condition)
- F-21: A user who forgets the Mac password contacts IT, who can help them recover access. (L1 runbook 37 Summary)
- F-22: For help, contact the IT service desk. Name no specific contact; use generic wording, as the Linux guide does.
  (Linux guide pattern)
- F-23: The serial number is under **Apple menu** > **About This Mac** > **System Report**, or on the device label.
  (decision-trees/06-macos-triage.md; L1 runbook 10)

Supported bold UI strings:
- **Unable to sign-in**, **Try again**, and **Registration required** (recipe 11).
- **Continue** on the Remote Management screen (owner).
- **System Settings**, **Passwords** > **Password options**, **Use passwords and passkeys from**, and **Company Portal**
  (F-15).
- **Apple menu** > **About This Mac** > **System Report** (F-23).

Describe every other screen, button, and notification instead of quoting it. That includes the transfer choice, the
update notification, the Apple Account skip option, and the configuring screen. Setup Assistant can show panes in a
different order, so never promise an order for the F-05 panes.

Fixed names:
- doc_id: `RE-258`
- file: `docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md`
- H1 and registry title: `Set up your new work Mac: Setup Assistant and first sign-in`
- generator output filename: `set-up-your-new-work-mac-setup-assistant-and-first-sign-in.docx`

Heading casing is Claude's discretion. This guide uses sentence case, like its two end-user siblings and Google style.
`## Summary` and `## Version History` stay exact.

Task 1 touches six files, one over the advisory five. The tracer must cross every layer in one commit, because the
leaves compare the canary with the registry at run time and a split commit lands red. The 161.9-02 plan made the same
ruling.

Six tenant needles are base64-encoded in the needle check command (Task 1 verify). Never decode them into any file,
commit message, or SUMMARY. Report counts only.

<tasks>

<task type="tracer">
  <name>Task 1: Tracer: baseline, then the guide header, the RE-258 row, the regenerated map, the canary bump, and one inbound link in one commit</name>
  <files>.planning/quick/261202-cua-draft-the-macos-end-user-guide-this-shou/261202-cua-BASELINE.md, docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md, docs/_registry/RE-index.md, scripts/pipeline/build-filename-map.mjs, scripts/pipeline/filename-map.md, docs/admin-setup-macos/00-overview.md</files>
  <action>
Step 1, baseline, before any edit. Write 261202-cua-BASELINE.md in the quick directory. Give it a line `BASE: <full 40-char HEAD SHA>`, and record each of these as name plus its result or tally line:
- node scripts/validation/c17-eee-contract.mjs (the files-checked count)
- node scripts/validation/check-nav-hub-links.mjs
- python scripts/validation/check-prose-style.py
- node scripts/pipeline/build-filename-map.mjs --self-test
- node scripts/pipeline/build-publish-bundle.mjs --self-test
- node scripts/validation/check-phase-NN.mjs for NN in 161.1, 161.2, 161.3, 161.5, 161.6, 161.7, 161.8, 161.9, 54, 59, and 121
- the registry row count, the Approved count, and the filename-map row count. Count lines that start with `| RE-`.
- the apex: env -u CHECK_PHASE_NESTED node scripts/validation/check-phase-159.mjs. Run it in the foreground with a 600000 ms Bash timeout, because a background run dies at a turn boundary.

At plan time (2026-12-02, dirty tree), every gate that this plan chains with `&&` was green:
- C17 checked 257 files.
- The 161.1 through 161.9 leaves, check-phase-54, 59, and 121, nav-hub, check-prose-style, and both self-tests all
  passed.

If any chained gate is red at baseline, stop and report it to the orchestrator before you edit anything. A red gate
makes the `&&` verifies unsatisfiable. Run `git status --porcelain`, and record that
docs/recipes/08-knox-manage-ca-ndes-scc.md and docs/recipes/11-mac-platform-sso-secure-enclave-key.md hold uncommitted
owner edits. They stay out of every commit in this task. Stage by explicit path only, never `git add -A` or `git add .`.

Step 2, the guide header. Create the guide file with these parts:
- Frontmatter, in the recipe 21 key order: doc_id RE-258, status Draft, owner Intune Admin Lead, doc_type Guide, platform macOS, last_verified 2026-12-02, review_by 2027-03-02, applies_to (one line: company-owned Macs with Apple silicon on macOS 26 or later, enrolled through Automated Device Enrollment and set up through Setup Assistant), and audience end-user.
- A blank line, then the visible block. It is exactly one inline paragraph: Platform macOS, Doc Type Guide, Doc ID RE-258, Status Draft, in the EEE format with U+00B7 separators.
- The H1 from Fixed names.
- `## Summary`. Write 30 to 80 words of real prose in second person. Say what the guide covers, in user order: turning on the Mac, Setup Assistant and signing in with the work account, what installs at the desktop, the two passwords and update deadlines, and what to do if a step fails. Use no product jargon such as "Platform SSO". Write nothing between the H1 and `## Summary` except a blank line.
- One top-level blockquote after the Summary paragraph, at most 200 characters, because C17 assertion 12 scans every top-level blockquote. It starts `**For administrators:**` and points to ../admin-setup-macos/02-enrollment-profile.md with descriptive link text.
- `## Version History`, as a Date, Change, and Author table with the row `| 2026-12-02 | Quick 261202-cua: initial Draft of the macOS end-user setup guide | -- |`. Use `--` in the Author cell, never a spaced em dash.

This is a production Draft header. Task 2 inserts the body between the blockquote and `## Version History`.

Step 3, the registry. Insert this row in docs/_registry/RE-index.md directly after the RE-257 row:
`| RE-258 | docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md | Set up your new work Mac: Setup Assistant and first sign-in | Guide | Draft |`

Step 4, the canary. In scripts/pipeline/build-filename-map.mjs, change 251 to 252 at its three sites: the `(c)` comment line that reads "yields exactly 251 rows", the stAssert message string, and the `rows.length === 251` comparison. Then insert one history line after the "bumped 250 -> 251 in Phase 161.9" line:
`//      bumped 251 -> 252 in quick 261202-cua: RE-258 macOS end-user setup guide registered (Draft);`

Leave build-publish-bundle.mjs alone. Its canary counts Approved rows, and this guide is Draft.

Step 5, the map. Run node scripts/pipeline/build-filename-map.mjs --dry-run, then run it without the flag to regenerate scripts/pipeline/filename-map.md. Never hand-edit the map.

Step 6, the inbound link. In docs/admin-setup-macos/00-overview.md, add one See Also bullet after the recipe 21 bullet. Use the H1 as the link text to ../end-user-guides/macos-setup-assistant-and-first-sign-in.md, then ` -- end-user guide: what the user does from first power-on through Setup Assistant to the desktop, and day to day`. Also add a Version History row at the top of its table: `| 2026-12-02 | Quick 261202-cua: added the macOS end-user setup guide (RE-258) to See Also | -- |`.

Don't link the guide from docs/index.md. No end-user guide is surfaced there, and check-phase-59 V-59-09 encodes that rule.

Step 7, gate and commit. Run every verify command. Stage the six files by explicit path, and commit with
`docs(quick-261202-cua): register the macOS end-user setup guide (RE-258, Draft) with its header and overview link`.
  </action>
  <verify>
    <automated>node -e 'const fs=require("fs");const src=fs.readFileSync("scripts/pipeline/build-filename-map.mjs","utf8");const lit=[...src.matchAll(/rows\.length === (\d{3})\b/g)].map(m=>m[1]);const reg=fs.readFileSync("docs/_registry/RE-index.md","utf8").split(/\r?\n/);const rows=reg.filter(l=>l.startsWith("| RE-")).length;const map=fs.readFileSync("scripts/pipeline/filename-map.md","utf8").split(/\r?\n/);const mapRows=map.filter(l=>l.startsWith("| RE-")).length;const row=reg.filter(l=>l==="| RE-258 | docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md | Set up your new work Mac: Setup Assistant and first sign-in | Guide | Draft |").length;const mrow=map.filter(l=>l==="| RE-258 | docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md | set-up-your-new-work-mac-setup-assistant-and-first-sign-in.docx |").length;const hist=(src.match(/251 -> 252 in quick 261202-cua: RE-258 /g)||[]).length;const y252=(src.match(/yields exactly 252 rows/g)||[]).length;const y251=(src.match(/yields exactly 251 rows/g)||[]).length;console.log(JSON.stringify({lit,rows,mapRows,row,mrow,hist,y252,y251}));process.exit(lit.length===1&&lit[0]==="252"&&rows===252&&mapRows===252&&row===1&&mrow===1&&hist===1&&y252===2&&y251===0?0:1)'</automated>
    <automated>node -e 'const fs=require("fs");const c=fs.readFileSync("docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md","utf8").replace(/\r\n/g,"\n");const fm=(c.match(/^---\n([\s\S]*?)\n---\n/)||[])[1]||"";const get=k=>((fm.match(new RegExp("^"+k+": (.*)$","m"))||[])[1]||"").trim();const days=(Date.parse(get("review_by"))-Date.parse(get("last_verified")))/864e5;const block=c.includes("\n**Platform:** macOS \u00b7 **Doc Type:** Guide \u00b7 **Doc ID:** RE-258 \u00b7 **Status:** Draft\n");const h1=c.match(/^# .+$/gm)||[];const h2=(c.match(/^## .+$/gm)||[]).map(s=>s.slice(3).trim());const o={id:get("doc_id"),st:get("status"),dt:get("doc_type"),pf:get("platform"),au:get("audience"),ow:!!get("owner"),ap:!!get("applies_to"),days,block,h1,first:h2[0],last:h2[h2.length-1]};console.log(JSON.stringify(o));process.exit(o.id==="RE-258"&&o.st==="Draft"&&o.dt==="Guide"&&o.pf==="macOS"&&o.au==="end-user"&&o.ow&&o.ap&&days>=1&&days<=90&&block&&h1.length===1&&h1[0]==="# Set up your new work Mac: Setup Assistant and first sign-in"&&o.first==="Summary"&&o.last==="Version History"?0:1)'</automated>
    <automated>node scripts/pipeline/build-filename-map.mjs --self-test && node scripts/pipeline/build-publish-bundle.mjs --self-test && node scripts/validation/c17-eee-contract.mjs && node scripts/validation/check-nav-hub-links.mjs && node scripts/validation/check-phase-161.7.mjs && node scripts/validation/check-phase-161.8.mjs && node scripts/validation/check-phase-161.9.mjs && node scripts/validation/check-phase-59.mjs</automated>
    <automated>grep -c 'macos-setup-assistant-and-first-sign-in' docs/admin-setup-macos/00-overview.md && node -e 'const c=require("fs").readFileSync("docs/index.md","utf8");const n=(c.match(/end-user-guides\//g)||[]).length;console.log("index end-user-guides links: "+n);process.exit(n===0?0:1)'</automated>
    <automated>node -e 'const fs=require("fs"),cp=require("child_process");const N=Buffer.from("U2dfQVpSQXxBWlJ8RGVhbmV8VjMuMXxNYWNPU19QU1NPfG1hY09TIFBPQw==","base64").toString().split("|").map(s=>s.toLowerCase());const Q=".planning/quick/261202-cua-draft-the-macos-end-user-guide-this-shou/";const base=((fs.readFileSync(Q+"261202-cua-BASELINE.md","utf8").match(/^BASE: ([0-9a-f]{40})\s*$/m))||[])[1];if(!base){console.log("no BASE line");process.exit(1)}const guide="docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md";if(!fs.existsSync(guide)){console.log("guide missing");process.exit(1)}const added=cp.execFileSync("git",["diff","-U0",base,"--","docs/_registry/RE-index.md","scripts/pipeline/build-filename-map.mjs","scripts/pipeline/filename-map.md","docs/admin-setup-macos/00-overview.md","docs/admin-setup-macos/02-enrollment-profile.md","docs/l1-runbooks/11-macos-setup-assistant-failed.md"],{encoding:"utf8"}).split(/\r?\n/).filter(l=>l.startsWith("+")&&!l.startsWith("+++")).join("\n");const texts=[fs.readFileSync(guide,"utf8"),added];for(const f of ["261202-cua-BASELINE.md","261202-cua-CLAIMS.md"])if(fs.existsSync(Q+f))texts.push(fs.readFileSync(Q+f,"utf8"));const all=texts.join("\n").toLowerCase();const counts=N.map(n=>all.split(n).length-1);const guid=(fs.readFileSync(guide,"utf8").match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi)||[]).length;console.log(JSON.stringify({counts,guid}));process.exit(counts.every(x=>x===0)&&guid===0?0:1)'</automated>
    <automated>git add docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md && python scripts/validation/check-prose-style.py</automated>
  </verify>
  <done>
- One commit carries the baseline file, the guide header, the RE-258 row, the regenerated map, the canary at 252 with one history line, and the overview bullet and its Version History row.
- The consistency check exits 0, both pipeline self-tests pass, and C17 reports 0 violations over the baseline file count plus one.
- Nav-hub, the 161.7, 161.8, and 161.9 leaves, check-phase-59, and check-prose-style (with the guide staged) equal their baselines.
- Every needle count and the GUID count are 0.
- docs/recipes/08 and docs/recipes/11 are absent from the commit.
  </done>
</task>

<task type="auto">
  <name>Task 2: Write the guide body in user order from the build facts, with a claim trace</name>
  <files>docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md, .planning/quick/261202-cua-draft-the-macos-end-user-guide-this-shou/261202-cua-CLAIMS.md</files>
  <action>
Load the project google-style skill first: read .claude/skills/google-style/SKILL.md, then references/procedures.md, person.md, voice.md, ui-elements.md, and word-list.md as needed.

Insert the six H2 sections between the administrators blockquote and `## Version History`, in this order. Use these exact headings: Before you start, Turn on your Mac and start setup, At the desktop, Day-to-day, Troubleshooting, Get help. Every factual sentence comes from a build fact or the corpus section that the fact names.

Write for the user:
- second person, present tense, active voice, short sentences
- numbered steps, one action each, in the imperative
- no "we", "our", or "will"
- no "above" or "below"
- no Latin abbreviations, no spaced em dashes, and no jargon such as ADE, MDM, Platform SSO, or Entra without a plain gloss. "Your work account (your Microsoft Entra account)" is fine once.

Carry none of the recipes' bracketed evidence tags, no angle-bracket tokens, and no admin-only detail such as setting names, keys, or policy names.

Before you start (F-03, F-07, F-06):
- Your work email address and password.
- Your phone with the sign-in method you already use for MFA. The user must already be registered for MFA.
- A Wi-Fi network you can join.
- Don't use a personal Apple Account on this Mac.

Add no advice that has no basis, such as keeping the Mac on power. The CLAIMS gate can't hold it.

Turn on your Mac and start setup. Open with one sentence that adds context, then use H3 subsections at your discretion.
- Numbered steps for the fixed start: press the power button, choose a language and a country or region, and join Wi-Fi.
- The transfer screen: choose not to transfer anything now. Describe the choice, and note that the screen is called Migration Assistant (F-05).
- The Remote Management screen says that your organization can manage this Mac. Select **Continue** (owner).
- Sign in with the work account and approve MFA. Expect to sign in at least twice. Tell the user to select **Try again** whenever **Unable to sign-in** appears, until the download finishes (F-07).
- Create the Mac account, worded conditionally (F-08): Setup Assistant might fill in your name and password from your work sign-in, or it asks you to create a password. Explain that this password unlocks the Mac and the disk after a restart, and that it doesn't change when the work password changes.
- A list introduced with "You might also see these screens, and the order can vary." Give one instruction per pane:
  - Location Services: turn it on and keep it on so the Mac sets its time zone (F-17).
  - Apple Account: use your work email address or skip it, and never a personal account (F-06).
  - Touch ID: set it up, recommended, if your Mac has Touch ID (F-08).
  - Accessibility: choose any options you need, or continue.
  - Software Update and the update-completed screen: follow the prompts, and the Mac might restart (F-05).
- Waiting for final configuration: the Mac pauses while it finishes setting up, so wait. If the screen doesn't advance for more than 30 minutes, contact the IT service desk (F-07, F-20). Don't tell users not to turn the Mac off, because no source says so.

At the desktop:
- You arrive signed in to work resources.
- If a **Registration required** notification appears, select it and sign in. If you cancel, sign out and back in (F-07).
- Company Portal is already installed (F-09).
- Your Mac might ask for your Mac password to turn on FileVault when you log in or log out. The organization stores the recovery key (F-10).
- Apps arrive on their own over time: the Microsoft 365 apps and your security software (F-12, F-18). Where your organization uses a VPN app, it arrives already set up (F-19).
- First sign-in to a Microsoft 365 app: when asked to allow Company Portal to provide passwords and passkeys, allow it. Give the later route exactly as F-15 states (F-15).
- Teams: allow the microphone and the camera when Teams asks, and allow screen recording if Teams asks when you share your screen (F-14).
- OneDrive, conditionally: it might move or offer to move Desktop and Documents (F-13).
- If an approval prompt for security software appears, approve nothing and contact the IT service desk (F-18).
- Keep this section only as long as its facts. Invent no steps for Company Portal or the OneDrive sign-in.

Day-to-day:
- The two passwords, Mac password versus work password, as a short table or list (F-08).
- Touch ID after the first unlock (F-08).
- Apps and websites sign you in automatically (guide 07 table).
- Passwords and Keychain sync with iCloud is turned off (F-16).
- Keep Location Services on (F-17).
- Software updates: read the deadline in the notification, install before it at a time that suits you, and save your work, because at the deadline the Mac closes open apps without saving and restarts. You might be asked for your password, and you can't change the automatic update settings (F-11).

Troubleshooting, in the Android guide's problem-then-action shape:
- Stuck on the Migration Assistant transfer screen: contact the IT service desk and tell them the screen. Give no fix (F-05).
- **Unable to sign-in** keeps appearing: keep selecting **Try again**. If it doesn't stop, contact IT (F-07).
- The configuring screen doesn't advance for more than 30 minutes (F-20).
- You forgot your Mac password: contact IT (F-21).
- A security-software approval prompt appears (F-18).
- Signing in to apps fails or keeps asking: contact IT.

Get help:
- Contact your IT service desk, generic as in the Linux guide (F-22). Say what to tell them: the step, the exact message, a photo of the screen if possible, and the serial number from F-23.
- Then a `### For IT help desk agents` subsection of three to five bullets. Link ../l1-runbooks/11-macos-setup-assistant-failed.md, ../l1-runbooks/15-macos-company-portal-sign-in.md, ../l1-runbooks/35-macos-sso-sign-in-failure.md, ../l1-runbooks/37-macos-local-password-reset.md, and ../decision-trees/06-macos-triage.md. Use plain relative links with no anchor fragments, and descriptive link text.

Keep every top-level blockquote at most 200 characters, or use none. Use no Mermaid. Leave the Version History row unchanged.

Then run python .claude/skills/google-style/check.py --no-headings on the guide. Resolve every hit for person-first, anthropomorphism, directional, em-dash-spaced, latin-abbrev, future-tense, and vague-link. Treat word-list and passive hits as candidates: fix them, or keep them with a one-line reason recorded for the SUMMARY. Never change a UI string to satisfy a rule.

Write 261202-cua-CLAIMS.md in the quick directory as a table, `| ID | Guide claim (short) | Basis |`, with rows `| C-01 | ... |` onward, one per factual sentence or step in the guide. Each Basis cell starts with `owner fact F-NN` or names a `docs/...md` path plus the heading. Mixed cells are allowed, such as `owner fact F-05; docs/admin-setup-macos/02-enrollment-profile.md Step 3`. Every cited path must exist. Write no tenant names.

Commit both files by explicit path with `docs(quick-261202-cua): write the macOS end-user setup guide body and its claim trace`.
  </action>
  <verify>
    <automated>node -e 'const fs=require("fs");const c=fs.readFileSync("docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md","utf8").replace(/\r\n/g,"\n");const h2=(c.match(/^## .+$/gm)||[]).map(s=>s.slice(3).trim());const want=["Summary","Before you start","Turn on your Mac and start setup","At the desktop","Day-to-day","Troubleshooting","Get help","Version History"];const need=["**Unable to sign-in**","**Try again**","**Registration required**","Company Portal","FileVault","Touch ID","Location Services","Apple Account","Migration Assistant","OneDrive","Teams","microphone","camera","Use passwords and passkeys from","deadline","30 minutes","IT service desk","../l1-runbooks/11-macos-setup-assistant-failed.md","../l1-runbooks/35-macos-sso-sign-in-failure.md","../l1-runbooks/37-macos-local-password-reset.md","../admin-setup-macos/02-enrollment-profile.md"];const miss=need.filter(s=>!c.includes(s));const tags=(c.match(/\[(PILOT|ASSUMED)\]/g)||[]).length;const ph=(c.match(/<[A-Z_]{3,}>/g)||[]).length;const anchors=(c.match(/\]\([^)#]*\.md#/g)||[]).length;console.log(JSON.stringify({h2,miss,tags,ph,anchors}));process.exit(JSON.stringify(h2)===JSON.stringify(want)&&!miss.length&&tags===0&&ph===0&&anchors===0?0:1)'</automated>
    <automated>node -e 'const cp=require("child_process");const out=cp.execFileSync("python",[".claude/skills/google-style/check.py","--no-headings","docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md"],{encoding:"utf8"});const rules=["person-first","anthropomorphism","directional","em-dash-spaced","latin-abbrev","future-tense","vague-link"];const c={};for(const r of rules)c[r]=(out.match(new RegExp("\\["+r+"\\]","g"))||[]).length;console.log(JSON.stringify({c,total:(out.match(/(\d+) candidate\(s\) total/)||[])[1]}));process.exit(Object.values(c).every(x=>x===0)?0:1)'</automated>
    <automated>node -e 'const fs=require("fs");const p=".planning/quick/261202-cua-draft-the-macos-end-user-guide-this-shou/261202-cua-CLAIMS.md";const L=fs.readFileSync(p,"utf8").split(/\r?\n/).filter(l=>/^\| C-\d+ \|/.test(l));const bad=[];for(const l of L){const cells=l.split("|").map(s=>s.trim());const basis=cells[3]||"";const paths=basis.match(/docs\/[\w.\/-]+\.md/g)||[];if(!/^owner fact F-\d+/i.test(basis)&&!paths.length)bad.push(cells[1]);for(const q of paths)if(!fs.existsSync(q))bad.push(cells[1]+":"+q)}console.log(JSON.stringify({rows:L.length,bad}));process.exit(L.length>=25&&!bad.length?0:1)'</automated>
    <automated>node scripts/validation/c17-eee-contract.mjs && node scripts/validation/check-nav-hub-links.mjs && python scripts/validation/check-prose-style.py</automated>
    <automated>node -e 'const fs=require("fs"),cp=require("child_process");const N=Buffer.from("U2dfQVpSQXxBWlJ8RGVhbmV8VjMuMXxNYWNPU19QU1NPfG1hY09TIFBPQw==","base64").toString().split("|").map(s=>s.toLowerCase());const Q=".planning/quick/261202-cua-draft-the-macos-end-user-guide-this-shou/";const base=((fs.readFileSync(Q+"261202-cua-BASELINE.md","utf8").match(/^BASE: ([0-9a-f]{40})\s*$/m))||[])[1];if(!base){console.log("no BASE line");process.exit(1)}const guide="docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md";if(!fs.existsSync(guide)){console.log("guide missing");process.exit(1)}const added=cp.execFileSync("git",["diff","-U0",base,"--","docs/_registry/RE-index.md","scripts/pipeline/build-filename-map.mjs","scripts/pipeline/filename-map.md","docs/admin-setup-macos/00-overview.md","docs/admin-setup-macos/02-enrollment-profile.md","docs/l1-runbooks/11-macos-setup-assistant-failed.md"],{encoding:"utf8"}).split(/\r?\n/).filter(l=>l.startsWith("+")&&!l.startsWith("+++")).join("\n");const texts=[fs.readFileSync(guide,"utf8"),added];for(const f of ["261202-cua-BASELINE.md","261202-cua-CLAIMS.md"])if(fs.existsSync(Q+f))texts.push(fs.readFileSync(Q+f,"utf8"));const all=texts.join("\n").toLowerCase();const counts=N.map(n=>all.split(n).length-1);const guid=(fs.readFileSync(guide,"utf8").match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi)||[]).length;console.log(JSON.stringify({counts,guid}));process.exit(counts.every(x=>x===0)&&guid===0?0:1)'</automated>
  </verify>
  <done>
- The guide has the eight H2s in order and every required string and link, with 0 evidence tags, 0 angle-bracket tokens, and 0 anchor links.
- check.py reports 0 hits for the seven gated rules. Each remaining candidate is fixed or has its reason recorded.
- CLAIMS.md has 25 or more rows, each with a valid basis.
- C17 shows 0 violations, nav-hub shows 0 failures, and check-prose-style passes.
- Every needle count is 0.
- The commit holds only the two files.
  </done>
</task>

<task type="auto">
  <name>Task 3: Wire guide 02 and L1 runbook 11, then run the full gate comparison against the baseline</name>
  <files>docs/admin-setup-macos/02-enrollment-profile.md, docs/l1-runbooks/11-macos-setup-assistant-failed.md</files>
  <action>
Make these edits:
- docs/admin-setup-macos/02-enrollment-profile.md: add one See Also bullet after the macOS Provisioning Glossary bullet. Link to ../end-user-guides/macos-setup-assistant-and-first-sign-in.md with the H1 as the link text, then ` -- end-user guide: the Setup Assistant screens and sign-ins this profile produces, from the user's side`. Add one row at the top of the table under `## Version History`, above the 2026-07-05 row: `| 2026-12-02 | Quick 261202-cua: linked the macOS end-user setup guide from See Also | -- |`. Leave the unheaded table before that heading untouched. This makes 2 added lines.
- docs/l1-runbooks/11-macos-setup-assistant-failed.md: in "How to Use This Runbook", after the Network / Connectivity Issue bullet, add one blank line and then one plain paragraph, not a blockquote: `**End-user flow reference:** For the user-facing steps from power-on to the desktop, see` followed by the link with text `Set up your new work Mac (end-user guide)` to ../end-user-guides/macos-setup-assistant-and-first-sign-in.md and a period. This mirrors the Android and Linux L1 runbooks. Add one row at the top of its Version History table: `| 2026-12-02 | Quick 261202-cua: linked the macOS end-user setup guide | -- |`. This makes 3 added lines.

Change no other line. These files are CRLF in the working tree, and .gitattributes normalizes them to LF, so keep the edits as pure insertions.

Stage the two files by explicit path and commit with `docs(quick-261202-cua): link the macOS end-user setup guide from guide 02 and L1 runbook 11`.

Then run the full comparison and record each "after" line beside its baseline in the SUMMARY:
- C17 (files checked equals baseline plus 1, 0 violations)
- nav-hub
- check-prose-style
- both pipeline self-tests
- the 161.1, 161.2, 161.3, 161.5, 161.6, 161.7, 161.8, and 161.9 leaves
- check-phase-54, 59, and 121
- the apex in the foreground with a 600000 ms timeout, which reads 117 PASS, 0 FAIL, 0 SKIPPED, equal to the baseline
- the numstat check, after the commit
- the needle check

Explain every delta. The expected deltas are C17 plus one file, registry and map rows plus one, and the canary plus one. Anything else is a defect to fix or a baseline-red to attribute.

Make no ROADMAP.md, REQUIREMENTS.md, or STATE.md edits, and run no state.* command. The quick orchestrator owns those.

In the SUMMARY, list:
- the remaining check.py candidates and their reasons
- the owner-only facts that rest on no corpus source (F-04, F-06, F-14, F-17, and the owner part of F-15)
- that the guide is Draft until the owner reviews it

Report needle counts only.
  </action>
  <verify>
    <automated>node scripts/validation/c17-eee-contract.mjs && node scripts/validation/check-nav-hub-links.mjs && python scripts/validation/check-prose-style.py && node scripts/pipeline/build-filename-map.mjs --self-test && node scripts/pipeline/build-publish-bundle.mjs --self-test</automated>
    <automated>for n in 161.1 161.2 161.3 161.5 161.6 161.7 161.8 161.9 54 59 121; do node scripts/validation/check-phase-$n.mjs > /dev/null || { echo "FAIL check-phase-$n"; exit 1; }; done && echo "leaves and pinned checks: exit 0"</automated>
    <automated>env -u CHECK_PHASE_NESTED node scripts/validation/check-phase-159.mjs | tail -3 | grep -E "Result: [0-9]+ PASS, 0 FAIL, 0 SKIPPED"</automated>
    <automated>node -e 'const fs=require("fs"),cp=require("child_process");const Q=".planning/quick/261202-cua-draft-the-macos-end-user-guide-this-shou/";const base=((fs.readFileSync(Q+"261202-cua-BASELINE.md","utf8").match(/^BASE: ([0-9a-f]{40})\s*$/m))||[])[1];if(!base){console.log("no BASE line");process.exit(1)}const want={"docs/_registry/RE-index.md":"1 0","scripts/pipeline/filename-map.md":"1 0","scripts/pipeline/build-filename-map.mjs":"4 3","docs/admin-setup-macos/00-overview.md":"2 0","docs/admin-setup-macos/02-enrollment-profile.md":"2 0","docs/l1-runbooks/11-macos-setup-assistant-failed.md":"3 0"};const out=cp.execFileSync("git",["diff","--numstat",base,"HEAD"],{encoding:"utf8"}).trim().split(/\r?\n/);const got={};for(const l of out){const p=l.split("\t");got[p[2]]=p[0]+" "+p[1]}const bad=Object.keys(want).filter(f=>got[f]!==want[f]);const extra=Object.keys(got).filter(f=>/^(docs|scripts)\//.test(f)&&!(f in want)&&f!=="docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md");console.log(JSON.stringify({got,bad,extra}));process.exit(!bad.length&&!extra.length?0:1)'</automated>
    <automated>node -e 'const fs=require("fs"),cp=require("child_process");const N=Buffer.from("U2dfQVpSQXxBWlJ8RGVhbmV8VjMuMXxNYWNPU19QU1NPfG1hY09TIFBPQw==","base64").toString().split("|").map(s=>s.toLowerCase());const Q=".planning/quick/261202-cua-draft-the-macos-end-user-guide-this-shou/";const base=((fs.readFileSync(Q+"261202-cua-BASELINE.md","utf8").match(/^BASE: ([0-9a-f]{40})\s*$/m))||[])[1];if(!base){console.log("no BASE line");process.exit(1)}const guide="docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md";if(!fs.existsSync(guide)){console.log("guide missing");process.exit(1)}const added=cp.execFileSync("git",["diff","-U0",base,"--","docs/_registry/RE-index.md","scripts/pipeline/build-filename-map.mjs","scripts/pipeline/filename-map.md","docs/admin-setup-macos/00-overview.md","docs/admin-setup-macos/02-enrollment-profile.md","docs/l1-runbooks/11-macos-setup-assistant-failed.md"],{encoding:"utf8"}).split(/\r?\n/).filter(l=>l.startsWith("+")&&!l.startsWith("+++")).join("\n");const texts=[fs.readFileSync(guide,"utf8"),added];for(const f of ["261202-cua-BASELINE.md","261202-cua-CLAIMS.md"])if(fs.existsSync(Q+f))texts.push(fs.readFileSync(Q+f,"utf8"));const all=texts.join("\n").toLowerCase();const counts=N.map(n=>all.split(n).length-1);const guid=(fs.readFileSync(guide,"utf8").match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi)||[]).length;console.log(JSON.stringify({counts,guid}));process.exit(counts.every(x=>x===0)&&guid===0?0:1)'</automated>
    <automated>node -e 'const c=require("fs").readFileSync("docs/index.md","utf8");const n=(c.match(/end-user-guides\//g)||[]).length;console.log("index end-user-guides links: "+n);process.exit(n===0?0:1)'</automated>
  </verify>
  <done>
- Guide 02 and L1 runbook 11 each link the guide, and nav-hub resolves the links. Numstat matches exactly: registry 1/0, map 1/0, .mjs 4/3, overview 2/0, guide 02 2/0, and runbook 11 3/0. No docs/ or scripts/ path is changed outside these files and the guide, so recipes 08 and 11 are untouched by any commit.
- C17 checks the baseline count plus one with 0 violations.
- Every leaf and pinned check exits 0, equal to baseline. The apex reads 117 PASS, 0 FAIL, 0 SKIPPED.
- The needle and GUID counts are 0, and docs/index.md has 0 end-user-guide links.
- The SUMMARY records the before and after table, the deltas, the check.py dispositions, and the owner-only facts.
  </done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| owner's live tenant -> docs/ | Build facts come from a live tenant. Its object and person names must not cross into the corpus that the knowledge base indexes. |
| guide -> end user | Users act on the guide without IT present. A wrong instruction can cause an unsafe action, such as using a personal account or approving an unknown extension. |
| registry and canary -> pipeline | The row count is pinned by canaries that several leaves compare at run time. |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-261202cua-01 | Information disclosure | guide, quick-dir artifacts, added lines in edited files | high | mitigate | Build facts are written generically. The needle check decodes six base64 needles in-process, counts them case-insensitively across the guide, BASELINE, CLAIMS, and every added line since BASE, prints counts only, and exits 1 on any hit. The GUID regex count on the guide is 0. Needles never appear decoded in any file. |
| T-261202cua-02 | Tampering | build-filename-map.mjs canary, RE-index, filename-map.md | medium | mitigate | One tracer commit carries the row, the regenerated map, and the canary bump. The Task 1 consistency check asserts literal = rows = map rows = 252, the exact row strings, and one history line. The 161.7 to 161.9 leaves and both self-tests run. |
| T-261202cua-03 | Tampering | docs/recipes/08 and 11 (uncommitted owner edits) | high | mitigate | Staging is by explicit path only. The Task 3 numstat check fails on any changed docs/ or scripts/ path outside the six edited files and the guide. |
| T-261202cua-04 | Spoofing / elevation (user-level) | guide instructions | medium | mitigate | The guide tells users never to use a personal Apple Account (F-06) and to approve nothing for security software but contact IT (F-18). It invents no fix for the transfer-screen hang (F-05). The claim trace ties every claim to a build fact or a corpus section. |
| T-261202cua-05 | Repudiation | factual drift in user guidance | low | accept | The guide is Draft. Owner-only facts are listed in the SUMMARY for owner review before any promotion. A fresh-context judge is not run for this quick task. |
| T-261202cua-SC | Tampering | npm/pip/cargo installs | low | accept | This task installs no package, so the package-legitimacy gate does not apply. |
</threat_model>

<verification>
- The guide exists as RE-258 Draft with frontmatter, block, H1, and Summary that pass C17, and its H2s are in the planned order.
- The registry, filename map, and canary agree at 252. The publish-bundle Approved canary is unchanged at 239.
- The overview, guide 02, and L1 runbook 11 link the guide. docs/index.md doesn't.
- The needle and GUID counts are 0. The claim trace has 25 or more rows with valid bases.
- Every gate equals its 261202-cua-BASELINE.md value except the explained deltas, and the apex reads 117/0/0.
</verification>

<success_criteria>
- A user can follow the guide from power-on to daily use on either security build.
- No tenant or person name enters the repository.
- All validators are green at baseline-equal tallies, with only the explained deltas.
- Three commits, all made by explicit-path staging.
</success_criteria>

<output>
Create `.planning/quick/261202-cua-draft-the-macos-end-user-guide-this-shou/261202-cua-SUMMARY.md` when done.
</output>
