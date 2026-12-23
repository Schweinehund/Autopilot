# Phase 161.22 audit findings and dispositions

Sources: two ponytail audits of the phase range (2026-12-22) and `161.22-REVIEW.md` (WR and IN IDs). P = `.planning/phases/161.22-windows-11-cis-l1-settings-catalog-delivery-and-compliance-p`; WRITE = `P/research-tools/161.22-policy-write.mjs`; READ = `P/research-tools/161.22-tenant-read.mjs`; GEN = `scripts/cis-delivery/generate-cis-policies.mjs`; V21, V22 = `scripts/validation/check-phase-161.21.mjs`, `161.22.mjs`; R27, R28 = recipes 27 and 28.

No finding is a wrong live policy value. The check script on the pilot is not changed by this task.

## Fix now

| ID | Where | Problem | Fix |
|---|---|---|---|
| T1 | WRITE `ciswAssign` | `/assign` replaces the whole assignment list; other groups are lost and `buildAOnly` then reads true | Read the assignments first; refuse if the read is blocked or any target is not the build A group |
| T2 | WRITE `updatePolicy` | A body can replace a different policy and still read back as a match | Look up `body.name`; refuse unless exactly one policy has that name and its ID is the one being written |
| T3 | WRITE `findObject` | A lookup that finds zero or two objects, or is blocked, keeps the old ID under the key | Delete `ids[key]` at the start |
| T4 | WRITE `addAppAssignment`, `ciswHasGroup` callers | An existing `uninstall` or `available` assignment counts as the required one | `existing` only when the intent is `required`; otherwise refuse with `other-intent` |
| T5 | WRITE `patchRing` | Accepts an ID the page never looked up | Use `ciswKnown` and refuse when empty |
| T6 | WRITE and READ paging | An unreadable 200 reply, a next link outside the base, a dropped page and a missing device count all read as "none found" | Return `blocked` in all four cases |
| T7 | WRITE custom-profile functions | Never needed (evidence: `not-needed`) and loses the created ID when the reply is filtered | Delete both functions, their test, the `omaSettings` exception and the POST allow entry for `deviceConfigurations` |
| T8 | READ `probeStatus` | Hides the status that `readCatalog` needs | Default `readCatalog` to treat 400 and 404 as missing; delete `probeStatus` |
| G1 | GEN `--keys` (also IN-04) | Overwrites the committed row map with a partial one; an unknown key writes a header only | Delete the option |
| G2 | GEN `floorProblem` (also WR-06) | A choice value that contradicts the ledger is accepted, and rows with pair `-` are skipped | Compare `rule.choice` and `true`/`false` with a numeric expected value for every row whose store is not `backing`; drop the pair skip; keep `backing` rows out for choices (ADMX polarity) |
| G3 | GEN `setScalar` (WR-05) | Two rows that set different strings on one node are resolved silently | Refuse, as the choice and int branches do |
| G4 | GEN line 528 and `--build-fixture` (IN-04) | Two identical branches; the value after `--d27` is read as an input file | One branch; skip the value |
| G5 | GEN row map (WR-01) | Lists 104.4 as delivered through the ring although it is not | Emit a ring row only when the ledger routes it to recipe 28; drop 104.4 from the R28 Step 15 table and say in prose that it is not delivered |
| V1 | V21 `postBuildProblems` | The next re-read with a later date fails, because OC-7, OC-8 and SA rows keep their own dates | Require one date for the scored rows and OC-4 to OC-6 only |
| V2 | V21 `routesProblems` | A row can link to the wrong recipe 28 step | Check that the linked step's table lists the row (or the step's text names it, for steps without a table) |
| V3 | V22 `REG_ROW`, `frontmatterProblems`; V21 for recipe 27 | A correct promotion to Approved fails | Accept Draft or Approved, and require the frontmatter, banner and registry row to agree (see `check-phase-161.9.mjs`) |
| V4 | V22 lines 140 to 170 (also IN-03) | Dead check, discarded walk, an empty-string "No One" form that fails on the device is allowed, Entra SIDs not matched | Delete the dead lines and the exception; widen the SID pattern |
| V5 | V21 (also IN-05) | "Of the N scored rows" accepts any number, and Projected is never compared with the post-build cell of the same row | Compare N with pass plus fail; compare the two cells row by row |
| R1 | R28 Step 6 or Prerequisites (WR-08) | No warning about third-party disk encryption | Add it, quoting the BitLocker CSP page |
| R2 | R28 Step 6 | No warning that extra internal drives are encrypted without a required key backup (rows 4.11.7.1.6 and 4.11.7.1.8) | Add a warning: don't add a PC with more than one internal drive until backlog 999.111 is settled. Owner ruling 2026-12-22: warn now, test later |
| R3 | R28 Step 12 (WR-07) | The trusted server list is inert, because its check box is off | Say so, and tell the reader to leave it empty; say that `<PRINT_SERVER_LIST>` takes one item for each server |
| R4 | R27 and R28 per-user wording (WR-02) | "every user on the device" is wider than the check | "every user who has a policy store on the device" |
| R5 | R27 read classes (WR-03) | A service row proves delivery, not the service's start type | Say so |

## Backlog

| Item | Findings |
|---|---|
| 999.110: next revision of the CIS check script, before a wider rollout (needs one new upload) | WR-02 users without a policy store; WR-03 service `Start` value; WR-04 SYSVOL path of 4.6.11.1; IN-01 large DWORD reads negative; IN-02 empty `secedit` export passes; one leftover user entry can keep the per-user rows failing |
| 999.111: BitLocker on PCs with a second internal drive | Find out whether any exist, test one, then rule on rows 4.11.7.1.6 and 4.11.7.1.8 |
| 999.112: tidy the CIS delivery generator | One setting per line in `catalog-fixture.json` (8,785 to about 419 lines); delete `--d27`, `--ring-mode`, `--ring-schedule`, `buildSetting` and the empty `owned_25_rows`; keep `--compliance-av` until design item 6 |

Already recorded elsewhere: 999.101 (weak reads and undelivered service rows), 999.103 (print), 999.107 (LAPS), 999.108 (firewall compliance error), 999.109 (180-day deferral).
