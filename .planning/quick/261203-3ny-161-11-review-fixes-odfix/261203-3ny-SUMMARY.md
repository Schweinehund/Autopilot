---
phase: quick
plan: 261203-3ny
subsystem: docs
tags: [recipe-20, guide-14, validation-leaf, google-style-verify, review-fixes, tenant-guard]

requires:
  - phase: 161.11
    provides: recipe 20 (RE-255), guide 14 (RE-256), the check-phase-161.11 leaf, the review and ponytail files this quick applies
provides:
  - guide 14 carries recipe 20's four new checks, four new failure rows and one Apple-declaration Renewal row, plus the multiple:false rule
  - recipe 20 start-script failure row that no longer points admins at a 60-minute timeout that cannot fire
  - V-161.11-NOSECRETS with a run-time tenant derivation from the 161.8 todo (4 fixtures, mutation-proven)
  - leaf without guards that cannot fail; cleanup that cannot mask a run result
  - backlog 999.49 and the 161.11 review disposition file
  - 161.11 needle list re-measured for Phase 167
affects: [167 HARN-04 apex wiring, backlog 999.44, backlog 999.49]

actuals:
  tokens: 31000
  tasks: 3
  commits: 6

plan_head_before: 214375b65a319864b38bbf50bcddfe821ac247c3
plan_head_after: 2aa156750884c313edcdc285a3a2d501c6f8ab8f
commits: 6

key-files:
  created:
    - .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/161.11-REVIEW-DISPOSITION.md
    - .planning/quick/261203-3ny-161-11-review-fixes-odfix/261203-3ny-BRACKET.md
    - .planning/quick/261203-3ny-161-11-review-fixes-odfix/261203-3ny-STYLE-VERIFY-PACKET.md
    - .planning/quick/261203-3ny-161-11-review-fixes-odfix/261203-3ny-style-verify-r1.txt
  modified:
    - docs/recipes/20-mac-microsoft-365-apps.md
    - docs/admin-setup-macos/14-microsoft-365-apps-configuration.md
    - scripts/validation/check-phase-161.11.mjs
    - .planning/ROADMAP.md
    - .planning/REQUIREMENTS.md
    - .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/161.11-RESEARCH.md
    - .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/161.11-EVIDENCE.md
    - .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/sources/161.11-SOURCES-INDEX.md
  deleted:
    - .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-stubbed-run-proto.mjs
    - .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-edit-sites.mjs
    - .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/factcheck/161.11-adversarial-smoke.txt

key-decisions:
  - "IN-02 probe passed every gate, so recipe 20's dates moved to 2026-12-03 and 2027-03-03 (bump branch)"
  - "Judge hunk 7 accepted: the start-script Symptom now says Intune retries as many times as its retry setting allows (the build sets three) instead of asserting a count"
  - "Judge hunk 13 rejected: recipe 20's Step 7 and Step 8 each name commit 9e7fdbe2, which the judge could not see"

requirements-completed: []

status: complete
---

# Quick 261203-3ny: 161.11 review fixes (odfix) Summary

**Guide 14 now carries recipe 20's File Provider, notifications, start-script and Outlook checks and rows; the start-script row says each run exits 1 after about 45 minutes (so Microsoft's 60-minute stop never applies); and the 161.11 leaf regained a mutation-proven tenant-string scan inside NOSECRETS while losing guards that could not fail.**

## Accomplishments

- Disposition file with 19 rows (15 fix now, 5 naming backlog 999.49) and the 999.49 entry committed with the two review files byte-unchanged (sha256 prefixes recorded in the BRACKET file).
- WR-01 / IN-06: guide 14 gained four Verification bullets, four failure rows, one Renewal row, the `multiple: false` rule in its one-profile row and the `[ASSUMED]` servicemanagement coexistence tag (in both documents). V-161.11-STRUCTURE pins the new guide rows; removing the start-script row makes it FAIL with exit 1 (proof run, guide restored byte-identical).
- WR-02, IN-02, IN-07, PT-6, PT-7: start-script Symptom cell reworded; dates bumped; item 11 names `sudo profiles show -type configuration` with tags; Apple's "Bundle-ID (Team-ID)" format added to Step 7 with ledger row A24 (ledger now 66/66); the sources index says byte-compared. The recipe 20 sh fence is byte-identical to ODF_BASE and to the as-built script (ASBUILT sha unchanged, 377 bytes).
- WR-03: NOSECRETS ports the V-161.8-TENANT derivation with 4 synthetic fixtures; it derives 0 spans at HEAD (as the 161.8 leaf does) and FAILs when the todo gains a qualifying span (proof run, todo restored byte-identical). Both Phase 167 scope notes name the todo dependency.
- WR-04, IN-01/PT-4, PT-3, PT-1, PT-2, IN-05: retrying cleanup that swallows a cleanup error; ASBUILT mutation lines, hazard fixture and loop-bound negative removed; failure rows and Verification items are floors; untouched-phrase counts and the end-user bullet needle removed; comments describe what each block checks.
- PT-8: three dead files removed; `research-tools/` holds only the needle scan; RESEARCH carries one pointer paragraph.

## Task Commits

1. Disposition and backlog 999.49 - `c49c6808`
2. Guide 14 and recipe 20 fixes, ledger row A24, leaf floors and guide needles (tracer) - `1937d9c6`
3. Leaf hardening and scope notes - `54a1bfc0`; dead tools removed - `6d72cd7d`
4. Style-verify packet - `b2e7a66a`; dispositions, EVIDENCE re-measure and after bracket - `2aa15675`

## Gate bracket (hand-back data)

Every gate equals its before line except quote and line check (65 to 66, ledger row A24, explained). Full tables are in `261203-3ny-BRACKET.md`.

| Gate | Before and after |
|---|---|
| check-phase-122, 161.1, 161.2, 161.3, 161.5, 161.6, 161.7, 161.8, 161.9, 161.10, 161.11 | 6, 11, 12, 8, 8, 6, 6, 7, 7, 8, 9 PASS, each with 0 FAIL, 0 SKIPPED |
| C17 / nav-hub / prose | 259 files, 0 violations / 0 total / all assertions PASS |
| quote / line check | 65 to 66 found, 0 missing / 65 to 66 rows, 0 bad |
| pins | {"pins":563,"zero":0} |
| self-tests | map 8 passed, bundle 15 passed, verify-meaning PASS 10/10 |
| check-phase-54 | 32 passed, 0 failed, 0 skipped |
| apex | 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117); 121 s before, 104 s after |

Leaf seconds: 12 before, 7 after (single runs). Every commit's staged needle scan read `hits=0 hitFiles=0` (6 lines recorded).

## Style verify

- verify-meaning self-test PASS 10/10; against ODF_BASE: 0 undispositioned findings, no new TSV rows. It listed 2 judge-worklist hunks in ROADMAP and REQUIREMENTS (scope-note clause lines, outside the docs corpus).
- One fresh `claude -p` judge (STYLE JUDGE: RUN; output `261203-3ny-style-verify-r1.txt`, sha256 `5f3c2be8...75c5`): `TOTALS: hunks=14 preserved=12 not_preserved=2`.
  - Hunk 7 (recipe 20 start-script Symptom, DRIFT: "up to three more times" asserted a retry count): accepted and fixed in both documents.
  - Hunk 13 (guide 14 Renewal row, DRIFT: bare statement that recipe 20 quotes both declarations at 9e7fdbe2): rejected; recipe 20's Step 7 and Step 8 each name that commit.

## Deviations from Plan

**1. [Plan arithmetic] The gate tables hold 22 rows, not 23.** The plan counts 21 FG lines; FG prints 20 (11 leaves, C17, nav-hub, prose, quote, line check, pins, 3 self-tests). With check-phase-54 and the apex each table has 22 gates. The Task 3 record check's `rows>=23` clause therefore fails; every other clause of that check (ASCII, section last, no earlier EVIDENCE line edited, off-limits files unchanged, review file hashes, 22 `yes`/explained rows with exactly 2 explained, 0 GUIDs and e-mails, at least 6 clean needle scans, no backslash-backtick) passes. Noted in the BRACKET file.

**2. [Rule 1 - Bug, from the style judge] Start-script Symptom wording.** Reworded after judge hunk 7 (see above). Commit `2aa15675`.

**3. [Tooling] Python edit script escape.** One edit script held `'\n'` in a non-raw string and aborted before writing; fixed and re-run with no file touched by the failed run.

## Left as is, with reasons

- The tenant derivation finds 0 needles at HEAD (as V-161.8-TENANT does), so live tenant containment is still the out-of-repo needle scan.
- The Step 8 table keeps its exact eight-row needle and recipe 20's named failure rows keep `=== 1`: they are the subject of D-12 and D-17, not shape locks.
- The fence comment ("at first login") and the `pgrep` assumptions wait for 999.44 (IN-03, IN-04).
- REVIEW.md, PONYTAIL-REVIEW.md, the 161.11 plans, PATTERNS and GATE-BASELINE.json still name the removed tools and old counts as history.
- Deferred to 999.49: IN-03, IN-04, IN-05's STATE.md exclusion, PT-5, PT-9.

## Known Stubs

None.

## Authentication Gates

None. `claude auth status` reported loggedIn true, authMethod claude.ai, and a one-word `claude -p` probe answered before the judge dispatch.

## Threat Flags

None. No new endpoint, auth path or trust-boundary access; the leaf now reads the 161.8 todo (a repository file) and prints counts and relative paths only.

## Next Phase Readiness

- Phase 167 HARN-04: the section `Quick 261203-3ny: Needle list re-measured` in `161.11-EVIDENCE.md` supersedes the leaf rows (check IDs stay 9; the 161.8 todo must stay under `.planning/todos/pending/` or `completed/`).
- The orchestrator owns the PLAN, SUMMARY and STATE.md commit; this executor did not touch STATE.md.

## Self-Check: PASSED

The six task commits (`c49c6808`, `1937d9c6`, `54a1bfc0`, `6d72cd7d`, `b2e7a66a`, `2aa15675`) are ancestors of HEAD; the disposition, BRACKET, packet and judge files exist; the three PT-8 files are gone from disk and git, and the only deletions in commit `6d72cd7d` are those three.
