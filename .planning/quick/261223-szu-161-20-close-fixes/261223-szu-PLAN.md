---
quick_id: 261223-szu
type: quick
files_modified:
  - .planning/phases/161.20-macos-baseline-gap-build-icloud-analytics-off-mac-app-store/161.20-CONTEXT.md
  - .planning/phases/161.20-macos-baseline-gap-build-icloud-analytics-off-mac-app-store/161.20-08-SUMMARY.md
  - .planning/phases/161.20-macos-baseline-gap-build-icloud-analytics-off-mac-app-store/161.20-REVIEW.md
  - .planning/phases/161.20-macos-baseline-gap-build-icloud-analytics-off-mac-app-store/161.20-VERIFICATION.md
  - docs/recipes/13-macos-zero-trust-compliant-device-access.md
  - docs/recipes/18-mac-ddm-software-updates.md
  - docs/recipes/21-mac-secure-baseline.md
  - docs/recipes/22-mac-location-services.md
  - .planning/ROADMAP.md
---

# Quick 261223-szu: phase 161.20 close fixes

Sources: owner rulings 2026-12-23 (RV-3: D-35 reads "longer than"; the SUMMARY schedule wording stays because it matches public CIS documentation), the ponytail review of plans 08-12 (findings 1-5, report at C:\Users\joanderson\AppData\Local\Temp\claude\s\966808175947\scratchpad\ponytail-161.20-08-12.md) and the phase code review 161.20-REVIEW.md. DS base = HEAD before this quick. No tenant, no Mac, no push.

## Task 1: D-35 amendment and the "longer than" wording (RV-3, ponytail finding 1)

- `161.20-CONTEXT.md` D-35: append one sentence after the existing text (the bold lead-in keeps exactly ONE colon): `Amended 2026-12-23 by owner ruling on review finding RV-3: the schedule is longer than the group's update deadline, not equal to it.`
- Recipe 13 Step 4 item 3 (about line 133) and recipe 18 (about line 96): replace "at least the group's Delay in Days" (or the recipe 13 equivalent) with "longer than the group's update deadline: the Delay in Days on a group with an Enforce Latest policy, or the Target Date Time of the Step 8 Targeted policy on a group that holds a major release". Label the major-release clause as reasoning in the label style the recipe already uses. Keep each recipe's existing links.

## Task 2: Recipe 21 Step 11 and Recovery Lock on Intel (ponytail findings 2 and 3)

- Step 11's read gate (about line 601): add one sentence that the 2026-12-22 reading, from a scan more than three days after a restart, still failed `os_mail_smart_reply_disable` (backlog 999.105), and point to Verification.
- Step 6 Recovery Lock subsection: add one sentence quoting the saved Microsoft source `sources/ms-configure-recovery-lock-macos.md` line 41 exactly ("Recovery Lock isn't available for macOS devices with Intel chips."), with the result on Intel Macs marked `[PILOT]` as not read. Verify the quote byte-for-byte against the source file first.
- ROADMAP 999.119 Goal: append "Read the Recovery Lock policy result on an Intel Mac (161.20 ponytail finding 3)."

## Task 3: Recipe 22 Step 8 contradiction (ponytail finding 4)

- About line 246, "The per-host UUID file is only a fallback ...": reword so it matches the 2026-12-19 pilot line below it (the setting landed in the per-host file and no plain `com.apple.locationd.plist` was created). One or two sentences; 999.114 keeps the owner-check rewrite. Recipe 22 stays Approved.

## Task 4: Records

- `161.20-08-SUMMARY.md` frontmatter `commits: 0` -> `commits: 3` (6a3d0caa, 4a3df1c0, 729fc6ef). Nothing else.
- ROADMAP 999.117 Goal: prefix after "[Captured for future planning] " with `**[DONE 2026-12-23: item 1 RV-3 changed to "longer than" by quick 261223-szu; item 2 the owner kept the wording because CIS documentation is public.]** `
- New ROADMAP backlog `### Phase 999.120: Phase 161.20 close review deferrals (BACKLOG)` after 999.119, same shape (Goal / Requirements: TBD / Plans: 0 plans / TBD line): one short line each for ponytail nice-to-haves 6-12 and 161.20-REVIEW.md WR-01..WR-12 and IN-01..IN-03, by ID.
- Commit 161.20-REVIEW.md and 161.20-VERIFICATION.md (untracked now) with the records.

## Gates (after every recipe edit, and before each commit)

- docs-style set as plan 12 ran it (see 161.20-12-SUMMARY / EVIDENCE DS lines), base = HEAD before this quick. A frontmatter-only change needs no new _DISPOSITIONS row (13/18 rows exist); do not add per-file rows.
- `node scripts/validation/check-phase-161.20.mjs` 5 PASS; check-phase-161.10 and check-phase-161.16 8/0/0.
- `node scripts/validation/check-phase-54.mjs` 32/0/0 before and after the ROADMAP edits.
- evcheck in the phase research-tools: outside=0 guid=0 mail=0.
- Needle scan hits=0: `node .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs "$HOME/.claude/projects/D--claude-Autopilot/memory/project_macos_poc_tenant_group_ledger.md"`.

## Rules

- No committed text carries a tenant, group, device, serial, user, host, GUID, e-mail, workbook row ID or tenant object name other than a public recipe name.
- Do not touch STATE.md (the orchestrator writes the Quick Tasks row).
- Commit with explicit paths: `git commit -m ... -- <paths>`. Never stage .claude/skills/, .planning/debug/, .gitkeep, assets/recipes/06-walk-up-avd-kiosk.zip, .playwright-mcp/, docs/recipes/27-*, docs/recipes/28-*.
- Two commits: `docs(quick-261223-szu): ...` for recipes + CONTEXT, then one for records (SUMMARY 08, ROADMAP, REVIEW, VERIFICATION, this quick's SUMMARY). End messages with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. No push.
- Write `261223-szu-SUMMARY.md` here with frontmatter `status: complete`, the commits and the gate readings.
