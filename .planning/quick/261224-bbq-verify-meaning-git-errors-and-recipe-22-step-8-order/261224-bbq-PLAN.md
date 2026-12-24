---
quick_id: 261224-bbq
type: quick
files_modified:
  - scripts/docs-style/verify-meaning.py
  - scripts/docs-style/_DISPOSITIONS.tsv
  - docs/recipes/22-mac-location-services.md
---

# Quick 261224-bbq: ponytail findings on quicks 261224-0uq/0vl and the recipe 22 Step 8 order (owner)

Source: ponytail review 2026-12-24 (report ponytail-161.20-final.md in the session scratchpad), verdict Ship, findings 1-6; owner answer 2026-12-24 on recipe 22 Step 8 item 2: in the 12-19 pilot the owner turned Location Services off FIRST; the automatic time zone switch was then greyed out, and the wrong zone was set by command.

## Task 1: verify-meaning.py (findings 1 and 2)

- Add `check=True` (or an explicit return-code check that exits non-zero with a clear message) to both git `subprocess.run` calls, so a bad BASE or a run outside a repo fails instead of passing.
- Frontmatter evidence: when the changed-lines list is empty (lines only moved), fall back to the full new frontmatter, e.g. `" | ".join(changed) or " | ".join(b)`, so no change gets the old empty-evidence id.
- Delete the frontmatter KEEP rows in `_DISPOSITIONS.tsv` that can only match the old empty-evidence id (the review counts 17, including 05792dee4438 and 79dc20d1f428). Identify them by recomputing: a frontmatter row is dead if its id equals fingerprint("frontmatter", file, "") for its file. Leave every other row.
- Self-test must still print 10/10 (check-phase-154.mjs:176): new checks go into `failed` asserts, not `cases`.

## Task 2: recipe 22 (findings 3-6 and the owner's order)

- Step 8 item 2: Location Services off first; note the automatic time zone switch is then greyed out; set the wrong zone by command (the command form recorded in the 161.20-05 SUMMARY). Mark the order as the 2026-12-19 pilot's (**[PILOT]**, dated).
- Name the per-host file path pattern once, at the Step 8 owner check (~line 246), from the 161.20-05 pilot record, with the hardware UUID as a placeholder (no real UUID). Prose only.
- Keep the per-host pilot fact at the Step 8 owner check and the pilot line (~252); replace the other repeats (~lines 41, 185, 238, 241, 296) with short pointers to Step 8, keeping each sentence's instruction.
- Fix the Step 8 item 1 fragment "(the owner check after these steps)." and the line 169 "plain-file" wording.
- Step 5 and Step 7 `sh` fences byte-identical (check-phase-161.10 forbids `com.apple.locationd.<x>` inside fences; prose is fine). No frontmatter change; recipe 22 stays Approved.

## Gates

- `python scripts/docs-style/verify-meaning.py --self-test` 10/10; `verify-meaning.py nosuchrev` exits non-zero; check-phase-154 13/0/0 and 158 12/0/0.
- From the repo root: `python scripts/docs-style/verify-meaning.py <base>` PASS (base = HEAD before this quick); a KEEP row only for an intended label change, with its reason.
- google-style paired with google-style-verify on recipe 22.
- check-phase-161.10, 161.20, 161.15 green; check-phase-54 32/0/0; C17 0 violations; nav-hub 0; apex check-phase-159 117/0/0.
- Needle scan hits=0 with files staged.

## Rules

- No tenant/group/device/serial/user/host/GUID/e-mail/file-owner value or real hardware UUID in committed text.
- Commit only by path: `git commit -m ... -- <files> .planning/quick/261224-bbq-verify-meaning-git-errors-and-recipe-22-step-8-order/261224-bbq-PLAN.md .planning/quick/261224-bbq-verify-meaning-git-errors-and-recipe-22-step-8-order/261224-bbq-SUMMARY.md`. Never stage .planning/STATE.md or ROADMAP.md. No push. Write 261224-bbq-SUMMARY.md (status: complete, gate readings).
