---
quick_id: 261223-wrk
type: quick
files_modified:
  - docs/recipes/13-macos-zero-trust-compliant-device-access.md
  - docs/recipes/18-mac-ddm-software-updates.md
  - .planning/phases/161.20-macos-baseline-gap-build-icloud-analytics-off-mac-app-store/161.20-CONTEXT.md
  - .planning/quick/261223-szu-161-20-close-fixes/261223-szu-SUMMARY.md
  - .planning/ROADMAP.md
  - scripts/docs-style/_DISPOSITIONS.tsv
---

# Quick 261223-wrk: corrections from the adversarial review of the 161.20 close rulings

Source: the adversarial review (Finder, Adversary and Referee) of the three rulings auto-picked at the 161.20 close (R1 8a87f47a, R2 and R3 33b63645), plus two owner rulings on 2026-12-23: (O1) the Target Date Time branch is APPROVED, REFINED; (O2) recipe 13 records the pilot reading (the POC tenant marks noncompliant Immediately) and keeps its 1-day guidance, with no tenant write. DS base = HEAD before this quick. Docs and planning only; no tenant, no push.

## Task 1: Recipes 13 and 18, the minimum-OS schedule (R2-2..R2-6, R2-9; owner O1)

Rewrite the 33b63645 sentence in recipe 13 Step 4 item 3 (about line 133) and recipe 18 (about line 96) so that it:
- measures the schedule as **longer than the time until** the deadline (days compared with days, not with a date);
- names the deadline: on a group with an Enforce Latest policy, the first Install Time after its Delay in Days (recipe 18 Steps 3-4); on a group that holds a release, the Target Date Time of its Targeted policy (Step 7 for a minor release, Step 8 for a major one);
- says a held group gets the minimum-OS-only policy only once that Targeted policy exists;
- adds a check-in margin (cite Microsoft's check-in sentence the recipes already quote, or label it this recipe's rule);
- says that when the policy covers several groups, the schedule runs past the latest of their deadlines.
Keep it to two or three sentences per recipe. Label it as this recipe's rule, matching recipe 18's existing label "(this recipe's rule, not a Microsoft or Apple statement)". Remove the doubled "(reasoning, not a Microsoft statement)" in recipe 13. Recipe 13 line 133 stays scoped to a major version; recipe 18 line 96 covers both.

## Task 2: Recipe 13 pilot line (owner O2, 999.117 item 3)

In recipe 13 where its POC compliance policy's 1-day schedule is given, add one dated **[PILOT]** line: on 2026-12-22 the POC tenant's policy read "Immediately", not the recipe's 1 day; the recipe's guidance stays 1 day. (The owner ruled this value may be published.)

## Task 3: Records

- `161.20-CONTEXT.md` D-35 (line 77): after the existing amendment add that the owner's RV-3 ruling is "longer than" only, that the deadline definitions (Install Time after Delay in Days, or the Targeted policy's Target Date Time) were an orchestrator auto-pick from ponytail finding 1, and that the owner approved them refined on 2026-12-23. Keep exactly ONE colon in the bold lead-in.
- ROADMAP 999.117: reword the DONE prefix to cover items 1-4: item 1 RV-3 "longer than" (quick 261223-szu); item 2 wording kept; item 3 recipe 13 records the Immediately pilot reading (this quick); item 4 the Target Date Time branch approved refined by the owner (this quick).
- ROADMAP 999.114 Goal: append that recipe 22's callouts-table cell (about line 41, "Test the per-host file only as a fallback") also contradicts the pilot and is part of the rewrite, together with the awkward "isn't only a fallback" sentence at about line 246; and that recipe 22 stays Approved while 999.114 is open (orchestrator auto-pick at the 161.20 close, confirmed by adversarial review: the leaf requires Approved on a passing VERDICT R22).
- ROADMAP 999.120 Goal: append R1-5 (plan_head_before equals plan_head_after beside a nonzero `commits:` in 161.20 SUMMARYs 03-08) and R1-6 (record the needle scan before each commit).
- `261223-szu-SUMMARY.md`: replace its Self-Check / blocked text with what happened: the records went in 8a87f47a by the orchestrator; the PLAN is tracked; verify-meaning read FAIL on `[frontmatter] dd1999be5e60` at that commit; and correct the ruling note: verify-meaning checks every changed `.md` except STATE.md, so planning files are in scope; b42b70e9 was never gated; quick 261223-wrk added the KEEP row.
- `scripts/docs-style/_DISPOSITIONS.tsv`: add a KEEP row for `dd1999be5e60` (161.20-08-SUMMARY frontmatter recount) in the shape of the row with id `813cb5e1a006`. Run verify-meaning with base `b42b70e9^` to derive the ids for the 03-07 recounts and add KEEP rows for them in the same shape.

## Gates

- verify-meaning with base = HEAD before this quick must read PASS at the end; give a KEEP row only to planning-file frontmatter findings this quick causes. Recipe findings get fixed, not dispositioned. Also run the rest of the docs-style set as plan 12 ran it.
- check-phase-161.20 5 PASS; check-phase-161.10 and 161.16 8/0/0; check-phase-54 32/0/0 before and after the ROADMAP edits; evcheck outside=0 guid=0 mail=0.
- Needle scan with every file staged, before each commit: `node .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs "$HOME/.claude/projects/D--claude-Autopilot/memory/project_macos_poc_tenant_group_ledger.md"` hits=0.

## Rules

- No committed text carries a tenant, group, device, serial, user, host, GUID, e-mail or workbook row ID. The only tenant value allowed is the owner-approved "Immediately" in recipe 13.
- Do not touch STATE.md. Commit with explicit paths (`git commit -m ... -- <paths>`); another session shares the index. Never stage .claude/skills/, .planning/debug/, .gitkeep, assets/recipes/06-walk-up-avd-kiosk.zip, .playwright-mcp/, docs/recipes/27-*, docs/recipes/28-*. New commits only, no amend. No push.
- Write `261223-wrk-SUMMARY.md` here with `status: complete`, the commits and each gate reading; commit it and this PLAN too.
