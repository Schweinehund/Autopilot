---
phase: quick
plan: 261202-pyh
subsystem: docs
tags: [recipe-22, location-services, validation-leaf, google-style-verify, review-fixes]

requires:
  - phase: 161.10
    provides: recipe 22 (RE-259), the check-phase-161.10 leaf, the review and disposition files this quick applies
provides:
  - custom attribute that reads all four items the Step 5 script enforces (tztimed covers both timed files and owners)
  - leaf with a stub-only PATH, an absolute-path allowlist, a PATH-limit probe, 30 s spawn timeouts and whole-copy community scanning
  - four hub lines hedged to the Draft, pilot-gated design
  - 161.10 needle list re-measured for Phase 167
affects: [167 HARN-04 apex wiring, backlog 999.41]

actuals:
  tokens: 28600
  tasks: 3
  commits: 6

plan_head_before: c61413f160b14c23c6b61882fccd72b67b834bb3
plan_head_after: 191cb4a820fe057e6820e63b85f56072211ab54e
commits: 6

tech-stack:
  added: []
  patterns:
    - "stub-only PATH preamble with HOST_PATH restored only inside the harness stubs"
    - "present-to-mutate harness negatives and a committed-leaf mutation proof for every guard"

key-files:
  created:
    - .planning/quick/261202-pyh-161-10-review-fixes-locfix/261202-pyh-BRACKET.md
    - .planning/quick/261202-pyh-161-10-review-fixes-locfix/261202-pyh-STYLE-VERIFY-PACKET.md
    - .planning/quick/261202-pyh-161-10-review-fixes-locfix/261202-pyh-style-verify-r1.txt
  modified:
    - docs/recipes/22-mac-location-services.md
    - docs/recipes/21-mac-secure-baseline.md
    - docs/index.md
    - docs/admin-setup-macos/00-overview.md
    - docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md
    - scripts/validation/check-phase-161.10.mjs
    - scripts/docs-style/_DISPOSITIONS.tsv
    - scripts/docs-style/verify-meaning.py
    - .planning/phases/161.10-macos-location-services-enforcement-recipe-through-intune-sc/161.10-RESEARCH.md
    - .planning/phases/161.10-macos-location-services-enforcement-recipe-through-intune-sc/161.10-EVIDENCE.md
    - .planning/phases/161.10-macos-location-services-enforcement-recipe-through-intune-sc/161.10-REVIEW-DISPOSITION.md
  deleted:
    - .planning/phases/161.10-macos-location-services-enforcement-recipe-through-intune-sc/research-tools/mac-location-enforce.sh
    - .planning/phases/161.10-macos-location-services-enforcement-recipe-through-intune-sc/research-tools/mac-location-report.sh
    - .planning/phases/161.10-macos-location-services-enforcement-recipe-through-intune-sc/research-tools/fixture.md

key-decisions:
  - "End-user hedge ('a Mac that your organization has set up for it may turn it back on') accepted as an owner-delegated wording change to the D-19 sentence; D-19 and CONTEXT are not amended"
  - "PT-6 widened: research-tools/fixture.md deleted because nothing reads it"
  - "verify-meaning.py skips a deleted file instead of crashing (Rule 3)"

requirements-completed: []

coverage:
  - id: D1
    description: "Custom attribute reads timezoneset and both timed owners (WR-01, PT-3); leaf proves it with a seventh enforcement case, four report states and a third harness negative (IN-01, PT-1)"
    verification:
      - kind: unit
        ref: "node scripts/validation/check-phase-161.10.mjs#V-161.10-SCRIPTS (7 cases; 3 harness negatives caught; report 4 states)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Fence copies run under a stub-only PATH with an absolute-path allowlist (WR-03, PT-4); every spawn times out after 30 s (IN-02)"
    verification:
      - kind: unit
        ref: "node scripts/validation/check-phase-161.10.mjs#V-161.10-SCRIPTS (1 PATH-limit probe held) plus the committed-leaf mutation proof (leaf FAILs and exits 1 with the limit removed)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Community-copy guard scans every line and pins lines 4 and 5 to exact literals (WR-04); hazard case and UUID placeholder removed (PT-7)"
    verification:
      - kind: unit
        ref: "node scripts/validation/check-phase-161.10.mjs#V-161.10-FIXTURES and #V-161.10-COMMUNITY and #V-161.10-NOSECRETS"
        status: pass
    human_judgment: false
  - id: D4
    description: "Stale script drafts removed from research-tools; RESEARCH names recipe 22 and the leaf as the source of truth (IN-04, PT-6)"
    verification:
      - kind: other
        ref: "git ls-files research-tools (13 tracked), quote checker 126/0, line check 126/0"
        status: pass
    human_judgment: false
  - id: D5
    description: "Four hub lines hedged to Draft and pilot-gated wording and the leaf needle moved to 'back on' (WR-02, M4); Step 9 names the report-only group (PT-5)"
    verification:
      - kind: other
        ref: "verify-meaning against PYH_BASE (no undispositioned finding) and one fresh claude -p style judge, 12 of 12 hunks PRESERVED"
        status: pass
    human_judgment: true
    rationale: "Whether a hedge matches the owner's intent for a Draft recipe is a wording judgment; the independent judge checked meaning preservation only"

duration: 25min
completed: 2026-12-02
status: complete
---

# Phase quick Plan 261202-pyh: 161.10 review fixes (locfix) Summary

**Recipe 22's custom attribute now reports both `timed` files and owners, and the 161.10 leaf runs the fences under a stub-only PATH with a mutation-proven PATH-limit probe, whole-copy community scanning and 30 s spawn timeouts; the four hub lines are hedged to the Draft design.**

## Performance

- **Duration:** about 25 min (start taken from the base-SHA scratch file, approximate)
- **Started:** 2026-12-03T01:10Z (approx.)
- **Completed:** 2026-12-03T01:35Z (local date 2026-12-02)
- **Tasks:** 3 (one tracer, two auto)
- **Files changed:** 17 (14 modified or created, 3 deleted), 6 commits

## Accomplishments

- WR-01 / PT-3: the report fence adds the `DTP=` line and an `on_owned` helper; `timed_ok` needs `TMAutomaticTimeZoneEnabled` and `timezoneset` both 1 and both files owned by `_timed:_timed`. The enforcement fence is byte-identical to the base; the echo line is unchanged. Step 5, Step 7, Verification and the `tztimed=0` row say what the attribute covers.
- IN-01 / PT-1: the leaf runs 7 enforcement cases, 4 report states and a third harness negative (dropping the datetime clause changes the root-owned datetime report).
- WR-03 / PT-4: every fence copy starts with a fixed preamble that limits PATH to the stub directory; only the four stubs that need `tr`, `cat` or `sed` restore the host PATH. `strayAbs` fails any absolute path under /usr, /bin, /sbin, /opt, /System or /Applications outside the six stubs. A probe (`touch` before the fence text) must print `not found`. Mutation proof on the committed leaf: appending the host PATH to the preamble makes V-161.10-SCRIPTS FAIL and the leaf exit 1; the leaf was restored byte-identical.
- WR-04: lines 4 and 5 of each community copy must equal two literals; every other line is scanned for `@`, handle-bearing hosts and email; 8 community fixtures (header host on line 2 and trailing text after the line-5 pointer added). IN-02: every `spawnSync` carries `timeout: 30000`. PT-7: hazard case and `UUID` placeholder gone.
- IN-04 / PT-6: the two `.sh` drafts and `research-tools/fixture.md` are removed; RESEARCH carries one ASCII pointer naming recipe 22's fences and the leaf as the source of truth.
- WR-02 / M4 / PT-5: end-user bullet, recipe 21 See Also, the index RE-259 row and the macOS overview entry are hedged (three Version History rows added); the leaf needle reads `back on`; Step 9 names the report-only group; the 9 disposition rows name 261202-pyh.

## Task Commits

1. **Task 1 (tracer): before bracket, attribute and leaf datetime coverage** - `4800cc94` (docs)
2. **Task 2: leaf hardening** - `7cca78ff` (docs); **stale drafts removed** - `66223cdd` (docs)
3. **Task 3: hub hedges, needle, Step 9, disposition id** - `18b3915f` (docs); **style-verify packet** - `6c174c2b` (docs); **dispositions, EVIDENCE re-measure, after bracket** - `191cb4a8` (docs)

**Plan metadata:** the SUMMARY commit follows this file (docs: complete plan).

## Gate bracket (hand-back data)

Every one of the 21 gates equals its before line (full table in `261202-pyh-BRACKET.md`):

| Gate | Before and after |
|---|---|
| check-phase-122, 161.1, 161.2, 161.3, 161.5, 161.6, 161.7, 161.8, 161.9, 161.10 | `6`, `11`, `12`, `8`, `8`, `6`, `6`, `7`, `7`, `8` PASS, each with `0 FAIL, 0 SKIPPED` |
| C17 | 259 files checked, 0 with violations, 0 total violations |
| nav-hub | 0 total |
| prose | all assertions PASS, 0 findings across the gated slice |
| quote / line check | found 126, missing 0 / 126 rows, 0 bad |
| pins | {"pins":563,"zero":0} |
| self-tests | map 8 passed, bundle 15 passed, verify-meaning PASS 10/10 |
| check-phase-54 | 32 passed, 0 failed, 0 skipped |
| apex | 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117); 107 s before, 106 s after, and 104 s on the last run |

Leaf seconds (backlog 999.41 PT-2 data): 22 s before, 33 s after (single runs, so the 11 s rise is the new cases and probe plus machine noise, not a measured per-check cost).

## Style verify

- verify-meaning self-test PASS 10/10. First run crashed on the deleted `research-tools/fixture.md`; after the Rule 3 guard it reported 1 finding (quotation change in the report fence: the new `on_owned` helper holds the `stat` owner read) with 1 disposition row added (id 1fa47c9f56c5) and ended `PASS: no undispositioned findings.`
- One fresh `claude -p` judge (STYLE JUDGE: RUN; output `261202-pyh-style-verify-r1.txt`, sha256 in the BRACKET file): `TOTALS: hunks=12 preserved=12 not_preserved=0`. The output was the bare table header and the totals line with no per-hunk reasoning, so it proves "no flagged drift", nothing more.

## Decisions Made

- The end-user hedge ("may turn it back on", scoped to a Mac that the organization has set up for it) is accepted as an owner-delegated wording change to the D-19 sentence under the /goal delegation. D-19 and CONTEXT were not amended.
- PT-6 widened by the orchestrator ruling; grep found no validator, pipeline script or gate reading `research-tools/fixture.md` or the two `.sh` drafts (the only hit is a listing of file names in `161.10-GATE-BASELINE.json`, a recorded history file that no script reads, and a self-test string in `verify-meaning.py` that is unrelated), so the whole file was deleted rather than patched with a pointer.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] verify-meaning.py crashed on a deleted .md file**
- **Found during:** Task 3 Step A
- **Issue:** the tool read every file in `git diff --name-only`; the PT-6 deletion of `research-tools/fixture.md` made it raise FileNotFoundError before any check ran.
- **Fix:** two lines in `run()` skip a path that no longer exists (a deleted file has no after-state to compare); self-test still PASS 10/10.
- **Files modified:** `scripts/docs-style/verify-meaning.py`
- **Commit:** `191cb4a8`

**2. [Orchestrator ruling] PT-6 scope widened to `research-tools/fixture.md`**
- The plan named only the two `.sh` drafts. Per the ruling the third copy was removed after a grep. Consequences: tracked `research-tools` files are 13, not the planned 14 (the plan's DRAFTS-OK check counts 14, so a literal run of it would fail); the NOSECRETS file count reads 36, not the planned 37; the RESEARCH pointer also names `fixture.md`. Commit `66223cdd`.

**Total deviations:** 1 auto-fixed (Rule 3), 1 owner-directed scope widening. **Impact:** none on the gates; the tool fix is a robustness change.

## Known Stubs

None.

## Left as is, with reasons

- PT-6's remaining drafts: `research-tools/stubbed-run-sim.mjs` and the six files under `research-tools/stubs/`; PT-7's tracked `.gitkeep`. The disposition rows name only the two `.sh` drafts (plus the ruling's `fixture.md`), the hazard case and the `UUID` entry.
- The leaf needle `back on` pins the bullet's presence, not its hedge, and no guard keeps the four hub hedges from reverting; the style judge is a one-time check (T-pyh-08, accepted).
- Recipe 22 Step 7 still names only the pilot and location groups for the attribute; Step 9 now names the report-only group.
- Commit c82748eb's message keeps the placeholder id (history is not rewritten). `161.10-REVIEW.md`, `161.10-PONYTAIL-REVIEW.md`, `161.10-GATE-BASELINE.json` and `161.10-PATTERNS.md` still name the removed drafts or the old counts as history.
- The PATH-limit behavior is proven on Git Bash (`touch: command not found`); dash prints `touch: not found`, which the same `not found` test covers, but no `ubuntu-latest` run has happened, and a CI runner needs `tr`, `cat` and `sed` on PATH.
- IN-03 (declined), PT-2 and PT-8 (backlog 999.41) are untouched.

## Issues Encountered

None beyond the deviations above.

## Authentication Gates

None. `claude auth status` reported loggedIn true and the one-word `claude -p` round trip answered before the judge dispatch.

## Threat Flags

None. No new network endpoint, auth path or trust-boundary file access; the leaf's spawn surface is narrower than before.

## Next Phase Readiness

- Phase 167 HARN-04: the needle list in `161.10-EVIDENCE.md` (section `Quick 261202-pyh: Needle list re-measured`) supersedes the leaf rows; check IDs stay 8, so the ROADMAP and REQUIREMENTS scope notes need no edit.
- The orchestrator owns the STATE.md Quick Tasks row; this executor did not touch STATE.md or ROADMAP.md.

## Self-Check: PASSED

All created files exist on disk, the three deleted files are gone from disk and git, and the six task commits (`4800cc94`, `7cca78ff`, `66223cdd`, `18b3915f`, `6c174c2b`, `191cb4a8`) are ancestors of HEAD. The only deletions in commit `66223cdd` are the three intended files.

---
*Quick: 261202-pyh*
*Completed: 2026-12-02*
