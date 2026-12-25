---
quick_id: 261224-w7b
status: complete
completed: 2026-12-24
base: 77a362c19903ced4ad657f3b5e87e76719c3551c
files_modified:
  - docs/recipes/18-mac-ddm-software-updates.md
  - docs/recipes/13-macos-zero-trust-compliant-device-access.md
  - docs/recipes/21-mac-secure-baseline.md
  - docs/recipes/22-mac-location-services.md
  - scripts/validation/check-phase-161.20.mjs
  - scripts/docs-style/_DISPOSITIONS.tsv
  - .planning/phases/161.20-macos-baseline-gap-build-icloud-analytics-off-mac-app-store/161.20-CONTEXT.md
---

# Quick 261224-w7b: fixes from the phase-wide adversarial review of 161.20 (round 3)

**Five A-disposition findings (F1, F6, F10, F13 and F14) and the owner's F3 ruling are applied in one commit. Each recipe changes one or two lines, the leaf gains one pinned banner phrase, and D-20 is amended. Nothing is pushed, and STATE.md and ROADMAP.md aren't touched.**

## Edits

- **F1, recipe 18 Step 3.** One sentence is appended after "(these three sentences are this recipe's rule, not a Microsoft or Apple statement)". It tags as `[PILOT]` whether a Mac that joins the group later, or a Minimum OS version raised on a policy already assigned, gets a later deadline. No other wording in the paragraph changed.
- **F6, `check-phase-161.20.mjs`.** A new `R21_LATER_PHRASE = 'tags added later weren\'t read'` sits beside `R21_BANNER_PHRASE`, with one more `problems.push` in `docsProblems`. The phrase pins the form, not the count word. The self-test fixture banner holds the phrase, so the "quiet" case still passes and `EXPECT_CASES` stays at 36. In a negative control (scratch script, not committed), the live recipe 21 gives `[]`, and recipe 21 with the phrase removed gives the new problem.
- **F10, recipe 22 CIS Level 1 note.** The "one copy" gloss on `multiple: false` is deleted, and the sentence now ends "Set `timeServer` beside the zone in this same payload." The following paragraph is unchanged.
- **F13, recipe 13 Step 6 item 4.** One sentence is appended: "The second policy also carries its own email action, so repeat items 2 and 3 for it if you want its users to get the email (reasoning, not a Microsoft statement `[ASSUMED]`)."
- **F14, recipe 21 `applies_to`.** It now names "an App Store profile, a Recovery Lock profile for supervised Macs with Apple silicon". The `check-phase-161.12.mjs:594` substring is still present exactly once.
- **F3 (owner ruling 2026-12-24).** Recipe 22's `[PILOT]` sign-off line keeps its 2026-12-18 date and "with no separate privacy review". It no longer cites a direction to apply every CIS Level 1 setting. It now says Location Services on is a CIS Level 2 item, adopted ahead of the organization's planned move to CIS Level 2 (owner ruling 2026-12-24). CONTEXT D-20 gains an "Amended 2026-12-24" sentence recording the same ruling. Its bold lead-in still has one colon. No CIS text is copied.

## Gates

Base `77a362c1`. All gates were read before the edits and after them, before the commit.

| Gate | Before | After |
|------|--------|-------|
| leaf 161.1 | 11/0/0 | 11/0/0 |
| leaf 161.6 | 6/0/0 | 6/0/0 |
| leaf 161.7 | 6/0/0 | 6/0/0 |
| leaf 161.9 | 7/0/0 | 7/0/0 |
| leaf 161.10 | 8/0/0 | 8/0/0 |
| leaf 161.12 | 11/0/0 | 11/0/0 |
| leaf 161.15 | 5/0/0 | 5/0/0 |
| leaf 161.16 | 8/0/0 | 8/0/0 |
| leaf 161.20 | 5/0/0 | 5/0/0 (FIXTURES 36 cases) |
| check-phase-54 | 32/0/0 | 32/0/0 |
| C17 | 265 files, 0 violations | 265 files, 0 violations |
| nav-hub | 0 total | 0 total |
| apex check-phase-159 | 117/0/0 | 117/0/0 |

| Other check | Reading |
|-------------|---------|
| google-style `check.py --no-headings` on the changed lines | The only new hit was `should` (word-list AVOID) in the F13 sentence. It now reads "if you want its users to get the email". All other hits on these lines are in older text. |
| verify-meaning vs `77a362c1`, `--dispositions scripts/docs-style/_DISPOSITIONS.tsv` | 5 changed .md. The first run had 1 finding, `[frontmatter]` recipe 21 `id=275e066c817b` (F14, intended). With a KEEP row added, it reads `PASS: no undispositioned findings.` (1 dispositioned). The JUDGE WORKLIST has 0 hunks. No docs/recipes/27-* file was in the diff. |
| verify-meaning `--self-test` | `PASS: 10/10 self-test assertions` (the script isn't touched) |
| judge-packets vs `77a362c1` | `[]` |
| recipe 22 `sh` fences | 2 fences, byte-identical to the pre-edit copy (CR stripped on both sides) |
| Approved status | recipes 18, 21 and 22 read Approved in frontmatter and the visible Status line. RE-253, RE-257 and RE-259 read Approved in RE-index. |
| needle scan (161.11 tool, both configured ledgers, files staged) | `needles=43 files=4917 hits=0 hitFiles=0` and `needles=727 files=4917 hits=0 hitFiles=0` |
| local-path grep of the staged added lines | 1 hit: the word "scratchpad" in the orchestrator-written PLAN's source line, not a path. It's committed as written. |

## Deviations

1. **[google-style] F13 wording.** The plan's "if its users should get the email" became "if you want its users to get the email", because the word list says to avoid *should*. The meaning is the same.
2. **[F3 wording] Two sentences, not one.** Recipe 22's sign-off line now has two sentences: the 2026-12-18 sign-off and the 2026-12-24 ruling. That way the Level 2 basis reads as the later ruling, not as what was said on 12-18.
3. **[Scope] Not done here.** These are outside this plan: the referee's D-backlog appends (999.97, 999.98, 999.118 and 999.120) and any update to ROADMAP or STATE. They are ROADMAP and STATE edits, which this quick must not stage.

## Self-Check: PASSED

Six content files and `_DISPOSITIONS.tsv` were changed. `git diff --numstat` showed 1/1 for recipes 13, 18 and 21 and for CONTEXT, 2/2 for recipe 22, and 3/1 for the leaf, so no line-ending churn. The commit was made by path. STATE.md and ROADMAP.md weren't staged, and nothing is pushed.
