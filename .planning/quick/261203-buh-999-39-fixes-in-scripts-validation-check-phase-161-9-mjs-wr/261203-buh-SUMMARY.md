---
phase: quick
plan: 261203-buh
subsystem: validation
tags: [check-phase-161.9, backlog-999.39, WR-01, IN-01, IN-02, IN-03]
status: complete
requirements: []
key-files:
  modified:
    - scripts/validation/check-phase-161.9.mjs
  created:
    - .planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr/261203-buh-BRACKET.md
commits:
  - 6aeb3302 (link pipeline: WR-01, IN-03, IN-01 fence closer)
  - 88304494 (repeated frontmatter keys, widened NOSECRETS scope, digest allowlist: IN-01, IN-02)
  - 2ea0ae5b (after bracket and needle table)
plan_head_before: ca2e32da52c1987c2e325d3b1cdf5579471fda9c
---

# Quick 261203-buh: 161.9 leaf fixes for backlog 999.39 Summary

The 161.9 leaf now resolves every relative link and anchor of recipe 21, ignores links in code spans, fences and HTML comments, pins WIRING to repo-relative paths, reports repeated frontmatter keys, and scans 41 files for GUIDs against a 3-digest allowlist. It still reads `Result: 7 PASS, 0 FAIL, 0 SKIPPED` with the same seven check IDs.

## (a) Review items closed

- WR-01: `linkRefs` masks fenced lines, single-line inline code spans and HTML comments (one line or several). `resolveRef` checks each `#fragment` against the GitHub anchor model copied from `check-phase-161.2.mjs`. V-161.9-WIRING sweeps all 51 relative links of recipe 21 (8 anchored).
- IN-03: the 17 WIRING pairs name repo-relative target paths and `linkHolds` compares the resolved path. The wrong-directory fixture is now a same-named `00-overview.md` that exists under another directory.
- IN-01: `fenceMask` closes a fence only on a bare line, and `frontmatter()` reports repeated keys, which fail V-161.9-FRONTMATTER-SUMMARY by name.
- IN-02: NOSECRETS scans recipe 21, the five other edited docs and the phase directory outside `sources/` (41 files), with a SHA-256 digest allowlist of 3 entries.
- PT-11 was declined by the owner on 2026-12-03, so the two registry canary lines in V-161.9-REGISTRY are untouched (0 diff lines touch them).

## (b) Real-corpus GUID matches under the widened scope

- `factcheck/161.9-FACTCHECK-PACKET.md`: 3 matches (2 distinct), Microsoft Learn page metadata held by the 161.9 `sources/`.
- `docs/recipes/13-macos-zero-trust-compliant-device-access.md`: 1 match, Microsoft's published authenticator id, held by the 161.1 saved Entra source and the public vendor value of 161.9-SECURITY.md Carried Obligation 2.
- All are allowlisted by digest, not by loosening the rule. DIGEST-OK proves the 3 allowlist digests equal the digests of those values and that each value occurs in the named saved source. SERIAL matches: 0.
- The recipe 13 entry goes beyond the review's own wording, which covered only the fact-check packet.
- Report only, no edit: two closed security records now describe the old scope, threat row T-161.9-13 in 161.9-SECURITY.md (it cites the walk skipping sources, factcheck and discuss, at the old line range) and Carried Obligation 2. Both are stronger now, not weaker. A `/gsd-secure-phase 161.9` re-audit can refresh their wording.

## (c) Scratch-path premise did not hold

Commit d1af84a7 had already replaced the session GUID in the two style-verify packet headers. The profile short-name prefix remains on 2 lines of `factcheck/161.9-STYLE-VERIFY-PACKET.md`, which no GUID or serial rule matches. The 2026-11-28 ruling in Carried Obligation 6 keeps it, so no path rule was added. Repo-wide, 13 tracked files hold the user-profile short-name path form (`git grep -l` count), for the owner and the pre-push hook item 261203-buj.

## (d) Controls and results

- Before (BUH_BASE ca2e32da): `Result: 7 PASS, 0 FAIL, 0 SKIPPED`
- After: `Result: 7 PASS, 0 FAIL, 0 SKIPPED`
- Task 1 tokens: LEAF1-OK, LEAF1-SRC-OK, C1-WR01-SWEEP-OK, C2-WR01-MASK-OK, C5-IN01-FENCE-OK, M1-IN03-MUTANT-OK
- Task 2 tokens: LEAF2-OK, LEAF2-SRC-OK, DIGEST-OK, C3-IN01-DUPKEY-OK, C4-IN02-SCOPE-OK (seven planted GUIDs read `GUID=7`, `sources/` not scanned)
- Needle scans: 3, each `hits=0 hitFiles=0`. Needle table: 9 rows, all `yes`.

## Deviations from Plan

None in behavior. One working-tree note: the leaf was CRLF in the working tree (git normalizes to LF via the repo `eol=lf` attribute); it is now LF on disk, with no change to the committed bytes' line-ending convention.

## Known Stubs

None.

## Self-Check: PASSED

The leaf, BRACKET file and three commits exist; no transient `_buh-*` file remains.
