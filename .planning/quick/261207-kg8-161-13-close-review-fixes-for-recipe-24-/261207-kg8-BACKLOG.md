
### Phase 999.67: Phase 161.13 leaf hardening and the ten surviving recipe 24 mutants (BACKLOG)

**Goal:** [Captured for future planning] Code review of Phase 161.13 at HEAD 2ab00e90 (WR-01 to WR-04). `scripts/validation/check-phase-161.13.mjs` pins recipe 24's safety fences by structure only, so their failure behavior can be deleted with every check green. Each of these ten ad-hoc mutants of recipe 24 survived with the leaf at 8/0/1:

- M1 (WR-02): delete Prepare's `same_value 'expire-after:[^/]*' 'expire-after:'` line, because no Prepare case gives the fix and the report different `expire-after:` values.
- M2 (WR-01): delete the wave 2 guard's restore copy loop.
- M3 (WR-01): change `exit $guard_status` to `exit 0`.
- M4 (WR-01): delete `guard_status=1`.
- M5 (WR-04): add `| /usr/bin/tee /etc/x` to the audit file read fence. The read-fence write pattern also misses `defaults delete`, `pmset -a`, `sed -i` and `chflags`, and it fires on `ls x > /dev/null`.
- M6 (WR-01): delete the restore's copy loop.
- M7 (WR-03): rewrite the wave 2 rollout line as `4 rules, rows 22, 44, 88 and 92`, a shape that `ROLLOUT_SCRIPT_RE` skips. `rolloutAnalyze` also returns early on the hasn't-happened sentence even beside wave lines.
- M8 (WR-01): change `exit $restore_status` to `exit 0`.
- M9 (WR-01): delete the capture's `|| { ...; exit 1; }` after `cp -p`.
- M10 (WR-01): change the wave 1 tail's condition to `if false &&`.

Fix: static rules over `codeLines` for the guard (its second `visudo -c`, its copy line and `guard_status=1` inside the failed-check block, and a last line of exactly `exit $guard_status`), the restore (the copy loop that sets `restore_status=1` on failure, and a last line of exactly `exit $restore_status`), the capture (each `cp -p` line ends in a non-zero exit) and the tail (the `run_fix; run_scan` line under a condition that names `extra_pass`); one Prepare case for a changed `expire-after:` value; a wave-line count that must equal the `ROLLOUT_SCRIPT_RE` matches; and an allowlist of read-fence commands with an anchored redirect pattern. Quick 261207-kg8 added two restore behaviors that no check pins either: the refusal when a capture from an earlier macOS version exists, and the Bluetooth failure statuses. Only a one-time zsh probe measured them. Give each new rule a FIXTURES case, and add each mutant above to the `INPUT` list of `161.13-mutants.mjs`.
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd-review-backlog when ready)

### Phase 999.68: Recipe 23's custom attribute lags the report script (BACKLOG)

**Goal:** [Captured for future planning] Phase 161.13 plan 09: on the pilot Mac, recipe 23's custom attribute lagged the report script. At its 14:10:22Z run state on 2026-12-07 it still read `checked=2026-12-07T03:52:39Z`. After the restart its `checked=` read 15:09:03Z, 57 seconds before the 15:10:00Z boot, while the report script's own scan began at 15:15:31Z, so recipe 24's wave 2 after-restart line came from that scan, a stated departure from recipe 24 Step 7 item 5. This is recorded as observed, with no cause claimed. Find whether the lag comes from the attribute's 8-hour schedule, from reporting delay or from the plist that the attribute reads, and then decide whether recipe 23 Step 5 and recipe 24 Step 7 item 5 say how to tell a stale attribute reading from a current one.
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd-review-backlog when ready)

### Phase 999.69: The report script's unexplained PT1H frequency (BACKLOG)

**Goal:** [Captured for future planning] Phase 161.13 plan 09: recipe 23's report script read an `executionFrequency` of `PT1H` (every 1 hour) at about 16:18Z on 2026-12-07, although wave 1's checkpoint 3 record says that it was set back to every 1 day. The orchestrator set it to `P1D` with one Graph PATCH (HTTP 200, read back) at about 16:22Z. When and by whom it became hourly is unknown. Read the Intune audit log for that window, record the actor class and the change but never a name, and read the frequency of recipe 23's report script and of both recipe 24 fix scripts again.
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd-review-backlog when ready)

### Phase 999.70: Phase 161.13 ponytail close review nice-to-haves (BACKLOG)

**Goal:** [Captured for future planning] Ponytail close review of Phase 161.13 at HEAD 2ab00e90, nice-to-have items 6 to 9 and 11. Item 5, the row 45 entry in recipe 23's exceptions register, goes to Phase 161.14, and item 10 is 999.71.

- Item 6: `rolloutAnalyze` in `scripts/validation/check-phase-161.13.mjs` returns early on the hasn't-happened sentence even beside a wave script line (overlaps 999.67 M7). Fix: return early only when the section holds no wave script line, add one fixture, and raise `EXPECT_ROLLOUT`.
- Item 7: no check guards the owner's 2026-12-07 hold of row 45 (`os_sudo_timeout_configure`) out of the rollout. Fix: a `HELD` list that the rollout loop rejects with its own problem, one fixture, and one input mutant that lists row 45 in the wave 2 rollout line. Remove the list when the CISO decides.
- Item 8: `WAVE.pilot` is a global that V-161.13-SCOPE writes and then reads back. Fix: a local `const pilot = pc.pilot;`.
- Item 9: the leaf's branches for the declined checkpoint, the unrun pilots and the unhappened rollout can't fire any more (about 30 leaf lines, 8 fixtures and 8 LINE mutants). Fix: delete them, after checking that no milestone-close frozen-blob gate pins the leaf's blob.
- Item 11: the recipe 24 rows in `docs/index.md` and `docs/admin-setup-macos/00-overview.md` still describe one run on a pilot Mac. Fix: describe the daily rollout to the baseline group, and change any hub-validator pin on that row text in the same commit.
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd-review-backlog when ready)

### Phase 999.71: Owner decision on moving recipe 24's pilot and rollout records out of the recipe (BACKLOG)

**Goal:** [Captured for future planning] Ponytail close review of Phase 161.13, item 10. Recipe 24's Pilot Choices table (about 21 lines) and its Wave 1 Pilot Reading, Wave 2 Pilot Reading and Rollout records (about 84 lines) are history that 161.13-EVIDENCE.md already holds, so an admin reads about 105 lines that the route doesn't need. The owner asked for the readings in the recipe, so nothing moves without the owner's decision. If the owner agrees, keep a short Rollout summary and the Pilot cells, move the rest to EVIDENCE, and in the same commit delete the leaf's `pilotAnalyze`, `readingAnalyze` and `rolloutAnalyze` with their 41 fixtures and mutants I44 to I55.
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd-review-backlog when ready)
