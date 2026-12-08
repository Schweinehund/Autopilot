---
phase: quick
plan: 261207-kg8
status: complete
subsystem: docs/recipes
tags: [recipe-24, restore, rollback, backlog]
key-files:
  modified:
    - docs/recipes/24-mac-cis-level-1-remediation.md
    - .planning/ROADMAP.md
commits: 1
commit: 52612fc4
plan_head_before: 2ab00e90
note: Tasks 1 and 2 by the executor; Task 3 run by the orchestrator on 2026-12-08.
---

# Quick 261207-kg8: Phase 161.13 close-review fixes for recipe 24

The Restore fence now refuses when a second complete capture exists, both Bluetooth write branches and the console-mismatch branch set the failure status, Rung 2 opens with Rung 1, and the stale prose is fixed. Backlog 999.67 to 999.71 is appended to ROADMAP.md. No fence other than Restore changed.

Task 3 ran in the orchestrator: mutants alone, the apex once, then the needle scan over the staged index, and one commit (52612fc4, unpushed).

## Edits

- Restore fence: CR-01 `caps=(...)` plus the `(( $#caps < 2 ))` refusal after the complete-capture test; WR-08 `|| restore_status=1` on the two Bluetooth write branches and `[[ -s console-uid.txt ]] && restore_status=1` in the else branch.
- Rung 2: WR-07 opening sentences (Rung 1 first), CR-01 sentence naming the earlier-capture case.
- WR-05 failures row (prose only), ponytail 4 hint sentence, W4 callout row and In-Scope intro, W3 reasoning markers (Rollout row 45 sentence, What the User Sees sudo sentence).
- ROADMAP.md: `cat BACKLOG >> ROADMAP.md`; cmp proves it equals the 2ab00e90 bytes plus BACKLOG.

## Gate results (each alone, foreground, CHECK_PHASE_NESTED unset)

- Task 1 verify: `FENCES-SAME 10 RESTORE-EXACT`, `ANCHORS-OK 6`, `T1-OK` (includes the scratch-zsh probe: one complete capture beside an incomplete earlier folder passes with exit 0; two complete captures exit 1 with the `restore:` message; path with a space).
- Task 2 needle/numstat/ROADMAP-cmp block: `T2-NEEDLES-OK`.
- Leaf: `Result: 8 PASS, 0 FAIL, 1 SKIPPED`
- Leaf with scratch zsh on PATH: `Result: 9 PASS, 0 FAIL, 0 SKIPPED`
- C17: `C17 summary: 261 files checked, 0 with violations, 0 total violations`
- check-prose-style: `check-prose-style summary: all assertions PASS -- 0 findings across the gated slice`
- verify-meaning from BASE: `PASS: no undispositioned findings.` with `JUDGE WORKLIST: 3 hunks where a modal was removed (2 high-risk: a 'should' was dropped)`
- verify-meaning from 2ab00e90: `PASS: no undispositioned findings.` with `JUDGE WORKLIST: 0 hunks where a modal was removed (0 high-risk: a 'should' was dropped)`
- check-phase-54: `Summary: 32 passed, 0 failed, 0 skipped`
- Mutants (alone, background, about 29 min; log first line `8958811e3d58ed57acdcffb3858bdf06c3c1382d` = recipe 24's committed blob): `MUTANTS-OK killed=193 survived=0 broken=0 control=pass`
- Apex (once, foreground, 130 s): `Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117)`
- Needle scan (staged index): `needle-scan: needles=35 excluded=5 corpusFiles=661 files=4410 hits=0 hitFiles=0`

## Diff stat against 2ab00e90

```
64	0	.planning/ROADMAP.md
12	9	docs/recipes/24-mac-cis-level-1-remediation.md
```

`_DISPOSITIONS.tsv` unchanged. Leaf and mutant script unchanged. No other docs file changed.

## Decisions

- WR-05 is prose only: a sudoers-only script would be a 12th fence, which fails V-161.13-FENCES (closed role list).
- The CR-01 stopgap counts complete captures only, so an incomplete earlier folder does not block the restore. D-32 is kept.
- The W3 markers use recipe 24's own `(reasoning from ..., not ...)` family, because VERIFICATION's quoted form occurs 0 times in the recipe.
- The leaf and the mutants were not extended, because no changed line is pinned.

## Deviations from Plan

None. Every planned text was used verbatim; no gate forced a prose change.

## Hand-back to the orchestrator

The orchestrator's actions on 2026-12-08: IN-02, IN-03, IN-04 and the full CR-01 fix are filed as backlog 999.72 to 999.75; the Phase 161.14 items and the 999.68/999.69 re-labels go into the STATE carry-forwards; /gsd-secure-phase 161.13 is re-run for the changed Restore fence.


- **Phase 161.14 routing** (no ROADMAP home; the only one is the STATE.md `Phase 161.14` carry-forward bullet). (a) Recipe 23's two sentences that say no pilot has run recipe 24's route (`23-mac-cis-level-1-compliance.md`, about lines 33 and 491; REVIEW WR-06, VERIFICATION W2) should say it's piloted on one Mac and was assigned to the baseline group on 2026-12-07. Each region keeps exactly one recipe 24 link (the leaf's `inboundAnalyze` requires it). (b) A `pending CISO` row for row 45 goes in recipe 23's Exceptions and Deviations register (REVIEW WR-06, ponytail 5); its count line moves to 11 rules and 6 `pending CISO`. Append both to that STATE bullet. The STATE `Backlog` bullet (about line 447) still calls the attribute-lag and `PT1H` entries owed; they are now 999.68 and 999.69.
- **Not filed, for an orchestrator ruling:** REVIEW IN-02 (the leaf's dead `??` fallback). IN-03 (option letters in the wave 1 tail's comment, a frozen fence). IN-04 (a capture copy that keeps `uchg` can wedge every later run, a frozen fence). CR-01's full fix: restore from the earliest capture, which needs a Capture change. Until then, Rung 2 can't run on a Mac that took a macOS update after its first fix run.
- **Left as is:** Step 8's re-capture sentence; the Bluetooth else message ("differs from the captured one" on a Mac with no console user at capture, status stays 0); the W1 not-pilot-tested blockquote.
- **google-style-verify** did not run (CLAUDE.md pairs it with bulk multi-file rewrites; this edits nine lines of one recipe).
- **VERIFICATION's covered_digest** includes recipe 24, so it is now stale for `/gsd-verify-work 161.13` and `/gsd-secure-phase 161.13`.
- **The new Restore lines** are unpinned (noted in 999.67).
