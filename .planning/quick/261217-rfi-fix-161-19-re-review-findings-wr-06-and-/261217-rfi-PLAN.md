---
phase: quick
plan: 261217-rfi
type: quick
quick_id: 261217-rfi
wave: 1
depends_on: []
autonomous: true   # no pre-planned checkpoint; a needle hit, a failed gate or a failed content check halts a task (dynamic stop, counts and paths only)
requirements: []   # 161.19 re-review residue (161.19-REVIEW-DISPOSITION.md rows WR-06 and IN-05); no REQ id flips at this boundary
files_modified:
  - docs/recipes/25-windows-11-autopilot-build.md
  - docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md
  - .planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md
estimate:
  tokens: 35000
  raw_tokens: 35000
  tasks: 2
  confidence: low   # estimate-calibration: factor 1, applied false, sample_count 0
must_haves:
  truths:
    - "Recipe 25's Step 4 ESP row tells the reader to choose Selected with the unassigned app and to add the GlobalProtect app when recipe 26 assigns it, so the instruction can be followed in recipe order; the row still names GlobalProtect and links recipe 26 (WR-06, D-24)"
    - "Every other recipe 25 line equals QB byte for byte, including the line-21 scope note, the line-110 Selected-list paragraph and the 10 PILOT lines"
    - "Recipe 26's dsregcmd Verification box says that on a build before Windows 11 version 23H2 the single on-premises field reads CloudTGT and that this recipe didn't pilot that case; the prerequisite floor stays at 22H2, and every other recipe 26 line, this line's PILOT tail and the 15 PILOT lines equal QB (IN-05)"
    - "The disposition ledger reads IN-05 fixed citing this quick's recipe commit, WR-06 fixed citing the 261217-mah commits and this quick's recipe commit, open 0, total 12, and the ten other rows unchanged"
    - "G, the apex (117/0/0), the style-verify tools and both needle scans hold before and after; nothing is pushed; no tenant value enters any file or commit message"
  artifacts:
    - path: docs/recipes/25-windows-11-autopilot-build.md
      provides: "the order-safe ESP cell (WR-06)"
    - path: docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md
      provides: "the pre-23H2 clause in the dsregcmd Verification box (IN-05)"
    - path: .planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md
      provides: "WR-06 and IN-05 fixed, open 0"
  key_links:
    - from: docs/recipes/25-windows-11-autopilot-build.md
      to: docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md
      via: "the ESP cell links recipe 26, whose Step 7 substep 4 adds the GlobalProtect app to the build ESP's blocking list"
    - from: docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md
      to: docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md
      via: "the `CloudTgt` failure row's 'check the field names in Verification first' now lands on a box that names the pre-23H2 field"
    - from: .planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md
      to: docs/recipes/25-windows-11-autopilot-build.md
      via: "the WR-06 and IN-05 Source cells name this quick's recipe commit SHA"
---

<objective>
Fix the two findings the 161.19 re-review left (`P/161.19-REVIEW.md`), then record both as fixed in `P/161.19-REVIEW-DISPOSITION.md`. The owner closed the phase with WR-06 as it stood and has now asked for this fix.

1. **Task 1 (tracer): one line in each recipe.** WR-06: recipe 25's Step 4 ESP cell becomes order-safe. IN-05: recipe 26's dsregcmd Verification box gains the pre-23H2 clause. Then every gate, the needle scans and one commit.
2. **Task 2: the disposition ledger.** IN-05 becomes fixed, WR-06's Source cell cites this quick, then the gates and one commit.

The cell edit supersedes two planning-artifact pins on purpose. Neither one is a validator, and neither is edited: the 161.19-08 truth and verify (`P/161.19-08-PLAN.md` lines 85, 103 and 117, `P/161.19-08-SUMMARY.md` line 52), and quick 261217-mah's "Recipe 25 keeps its ESP cell" truth and Task 2 check. D-24 still holds: the cell names GlobalProtect as a blocking app and links recipe 26. `P/161.19-VERIFICATION.md` was fingerprinted against the old text and goes stale. This plan does not re-run the verifier; the orchestrator reports that.

Checked at planning and left unchanged: recipe 25 line 21 (the scope note saying the VPN client belongs to other recipes). With the new cell, recipe 25 only points to recipe 26 for the app, so the two agree. The reviewer's other WR-06 option (keep the cell, amend line 21) is not taken. Recipe 26 Step 7 substep 4 (line 180) already tells the reader to add the GlobalProtect app to the build ESP's blocking list, so the cell's deferral lands. IN-05's alternative fix (raise the 22H2 floor at recipe 26 line 29) is a scope change and is not taken.

No fresh `claude -p` judge runs. 261217-mah ran one over 12 hunks. Here there are two single-line hunks, their text is fixed verbatim below, the IN-05 text is the reviewer's own fix, and judge-packets selects 0 hunks. The CLAUDE.md pairing rule covers bulk rewrites, and this is not one. The deterministic google-style-verify tools still run.

Out of scope: recipe 25 line 21, the 22H2 floor, the `CloudTgt` failure row, any PILOT line, registry row, canary or filename map, `last_verified` and status (both recipes stay Draft), STATE, ROADMAP, Jira and the push.

Output: two commits, nothing pushed.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@./CLAUDE.md
@.planning/STATE.md
@.planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW.md
@.planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md
@.planning/quick/261217-mah-161-19-review-fixes-for-recipes-25-and-2/261217-mah-PLAN.md

**Short names.** `P` = `.planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr`; `R25` = `docs/recipes/25-windows-11-autopilot-build.md`; `R26` = `docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md`; `DISP` = `P/161.19-REVIEW-DISPOSITION.md`. `QB` is this quick's base. Before Task 1, run `mkdir -p logs && { [ -f logs/261217-rfi-base.txt ] || printf 'BASE = %s\nORIGIN = %s\n' "$(git rev-parse HEAD)" "$(git rev-parse origin/master)" > logs/261217-rfi-base.txt; }` (`logs/` is gitignored). Every later step reads `QB=$(sed -n 's/^BASE = //p' logs/261217-rfi-base.txt)`.

**Privacy and commit protocol (the repository is PUBLIC).** No tenant, group, policy, app, device, user, account, domain or server name, and no GUID, UPN, e-mail, SID, serial or tenant value, in any file, commit message or the SUMMARY. The two recipe edits add only public product names and version numbers.
- `git add` by explicit path, never `-A`. These untracked paths stay untracked: `.claude/skills/fireworks-tech-graph/`, `.planning/debug/`, the `.gitkeep` files in the 161.8, 161.18 and 161.19 phase directories, and `assets/recipes/06-walk-up-avd-kiosk.zip`.
- Run **NS** after staging and before every commit (the scan reads the git index). The `autopilot.needleLedger` config values start with `~` and end with a CR, and a raw value makes the scan print `ledger unreadable`. The command strips the CR, expands the `~`, prints only the count lines and never the ledger path. It is fail-closed: it needs exactly two count lines with `needles>0`, `hits=0` and `hitFiles=0`.
  `cd "$(git rev-parse --show-toplevel)" && NST=.planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs && OUT=$(git config --get-all autopilot.needleLedger | tr -d '\r' | while IFS= read -r L; do L="${L/#\~/$HOME}"; node "$NST" "$L" | grep -E '^needle-scan: '; done); printf '%s\n' "$OUT"; [ "$(printf '%s\n' "$OUT" | grep -cE '^needle-scan: needles=[1-9][0-9]* .*hits=0 hitFiles=0$')" = 2 ] && echo NS-OK` [HEAD=0 EXPECT==0] (NS-OK; at HEAD the count lines read needles=37 and needles=689, each with hits=0 hitFiles=0)
- **If NS doesn't print NS-OK:** STOP. Unstage. Don't print, reword or retry the hit text. Return to the orchestrator with only the two count lines and the repo-relative hit paths (from `node "$NST" "$L" | grep -v '^needle-scan: '`). A hit on a public product or setting name is a ledger defect for the orchestrator to fix, never a prose reword.
- **Working rules.** Work sequentially on master with no worktree. Never run `git push` in any form, and use no `gsd-tools state.*` verb. Use `mktemp -d` for scratch. Use the Edit tool only, one change per edit, and keep LF. Keep each paragraph and table row on one line, with no raw `|` inside a table cell. Commit messages use the `(quick-261217-rfi)` scope, hold no tenant value, and end with a blank line and `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

**Gate set G (regression; same as 261217-mah).** A failure is fixed in the prose, never by editing a validator.
`cd "$(git rev-parse --show-toplevel)" && f=0; node scripts/validation/c17-eee-contract.mjs | tail -1 | grep -qxF 'C17 summary: 263 files checked, 0 with violations, 0 total violations' || { echo C17; f=1; }; node scripts/validation/check-nav-hub-links.mjs | tail -1 | grep -qxF 'check-nav-hub-links summary: 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total' || { echo nav-hub; f=1; }; node scripts/pipeline/build-filename-map.mjs --self-test | tail -1 | grep -qxF '8 passed, 0 failed' || { echo filename-map; f=1; }; node scripts/pipeline/build-publish-bundle.mjs --self-test | tail -1 | grep -qxF '15 passed, 0 failed' || { echo publish-bundle; f=1; }; python scripts/validation/check-prose-style.py | tail -1 | grep -qF 'all assertions PASS -- 0 findings across the gated slice' || { echo prose-style; f=1; }; node scripts/validation/check-phase-54.mjs | tail -1 | grep -qxF 'Summary: 32 passed, 0 failed, 0 skipped' || { echo check-phase-54; f=1; }; node .planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/research-tools/161.19-evcheck.mjs | tail -1 | grep -qE 'outside=0 guid=0 mail=0.?$' || { echo evcheck; f=1; }; [ $f = 0 ] && echo G-OK` [HEAD=0 EXPECT==0] (G-OK at HEAD and after)

**Apex A (new for this quick; 261217-mah didn't run it).** Run it in the foreground with a Bash timeout of at least 300000 ms. It took 1m50s at planning time.
`cd "$(git rev-parse --show-toplevel)" && node scripts/validation/check-phase-159.mjs 2>&1 | tr -d '\r' | tail -1 | grep -qxF 'Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117)' && echo APEX-OK` [HEAD=0 EXPECT==0] (APEX-OK at HEAD and after)

**Style-verify V (the google-style-verify deterministic tools, as 261217-mah ran them).**
`cd "$(git rev-parse --show-toplevel)" && QB=$(sed -n 's/^BASE = //p' logs/261217-rfi-base.txt) && D=$(mktemp -d) && trap 'rm -rf "$D"' EXIT && f=0; python scripts/docs-style/verify2.py "$QB" 2>&1 | grep -qF 'INTRODUCED by the sweep: 0' || { echo verify2; f=1; }; python scripts/docs-style/pins2.py scripts/validation docs > "$D/pins" 2>/dev/null; [ "$(grep -vxF -f "$D/pins" scripts/docs-style/_CONTENT-PINS.txt | tr -d '\r')" = '## Prose Style Authoring Standard' ] || { echo pins2; f=1; }; python scripts/docs-style/verify-meaning.py "$QB" --dispositions scripts/docs-style/_DISPOSITIONS.tsv 2>&1 | tr -d '\r' | tail -1 | grep -qxF 'PASS: no undispositioned findings.' || { echo verify-meaning; f=1; }; python scripts/docs-style/judge-packets.py "$QB" . --chunk-file "$D/chunk" --chunks 4 2>&1 | tail -1; [ $f = 0 ] && echo STYLE-VERIFY-OK` [HEAD=0 EXPECT==0] (STYLE-VERIFY-OK at QB with no diff yet, and after the edits; judge-packets prints `0 hunks` both times)

**Measured at planning time (2026-12-17, HEAD b6623884).** In the real tree, G's seven lines and the apex all passed (`Result: 117 PASS, 0 FAIL, 0 SKIPPED`, 1m50s), and the NS command as written printed NS-OK. Then every command in this plan, extracted verbatim from this file, ran on a scratch clone of HEAD with the final text of both Task 1 edits. The base command wrote BASE and ORIGIN. At QB, V printed STYLE-VERIFY-OK and judge-packets `0 hunks`, and both Task 1 checks exited 1. After the two edits, the Task 1 check printed T1-CONTENT-OK, then SCOPE-OK, G-OK, STYLE-VERIFY-OK with judge-packets `0 hunks`, and APEX-OK (2m08s after G and V). NS over the staged recipes printed NS-OK. After a scratch commit, the Task 2 check exited 1 and listed lines 12, 54, 63 and 64. With the four Task 2 edits it printed T2-CONTENT-OK, and SCOPE-OK, G-OK and NS-OK over the staged ledger followed. After a second scratch commit, both content checks still passed and `git rev-list --count QB..HEAD` read 2. The clone was deleted, and no base file was written in the real `logs/`. A fresh fetch of the dsregcmd Learn page (`?accept=text/markdown`) holds "Prior to Windows 11 version 23H2, this setting was named **CloudTGT**" under the `OnPremTGT` entry of the NGC prerequisite section. R26 already cites that page with page date 2025-06-27, and the IN-05 clause adds no new citation.
</context>

<tasks>

<task type="tracer">
  <name>Task 1 (tracer): recipe 25's ESP cell becomes order-safe, and recipe 26's dsregcmd box names the pre-23H2 field (161.19 WR-06, IN-05)</name>
  <files>docs/recipes/25-windows-11-autopilot-build.md, docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md</files>
  <precondition>`git status --porcelain -- docs/recipes/25-windows-11-autopilot-build.md docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md .planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md` prints nothing, and at QB, G prints G-OK, A prints APEX-OK and NS prints NS-OK. Otherwise STOP and report.</precondition>
  <read_first>
- `P/161.19-REVIEW.md` WR-06 and IN-05, each with its Fix.
- R25 lines 17-21 (Summary and scope notes) and 96-110 (Step 4 table and Selected-list paragraph).
- R26 lines 29 (22H2 floor), 173-182 (Step 7) and 200-212 (Verification).
- `.claude/skills/google-style/SKILL.md` (invoke the `google-style` skill before editing; Option 1, every rule except sentence-case headings).
  </read_first>
  <action>
Write the QB base file first (context). In the edits below, the outer backtick pair delimits each new text, and backticks inside it are literal Markdown code spans. Apply exactly two edits with the Edit tool, one each. The text is final: the dry run passed every gate with it. Keep every other byte of both files unchanged.

(1) WR-06, per D-24, in the R25 Step 4 settings table (line 105). Find the row whose first cell is `**Block device use until these required apps are installed if they are assigned to the user/device**`. Replace only its second cell, so that the cell reads exactly: `**Selected**, with the unassigned app. Add the GlobalProtect app when [recipe 26](26-windows-11-hello-for-business-cloud-kerberos-trust.md) assigns it.` The first cell and the third cell (`See the following note.`) stay as they are. The row still names GlobalProtect and links recipe 26, which D-24 requires. Leave line 21, the line-110 paragraph, the failure row and every PILOT line untouched (see the objective).

(2) IN-05, in the R26 Verification list (line 206). In the item that starts `- [ ] After a sign-in with the PIN, `dsregcmd /status` reads`, insert this text between the sentence that ends `which `klist get krbtgt` below does.` and the ` **[PILOT]**` tag: ` On a build before Windows 11 version 23H2, the single on-premises field reads `CloudTGT`. This recipe didn't pilot that case.` (it starts with one space, so exactly one space remains before `**[PILOT]**`). Don't touch the PILOT tail, the 22H2 floor or the `CloudTgt` failure row.

Then, before staging, run the two automated checks below, G, V and A (foreground, timeout at least 300000). Stage R25 and R26 by path. `git diff --cached --name-only` must list exactly those two. Run NS. Commit as `docs(quick-261217-rfi): recipe 25's ESP cell adds GlobalProtect once recipe 26 assigns it, and recipe 26's dsregcmd box names the pre-23H2 field (161.19 WR-06, IN-05)`. Note the first 8 characters of the new commit's SHA as T1 for Task 2.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && QB=$(sed -n 's/^BASE = //p' logs/261217-rfi-base.txt) && git cat-file -e "$QB^{commit}" && node -e 'const fs=require("fs"),cp=require("child_process");const QB=process.argv[1];const bad=[];const rd=p=>fs.readFileSync(p,"utf8").replace(/\r\n/g,"\n").split("\n");const old=p=>cp.execFileSync("git",["show",QB+":"+p],{encoding:"utf8"}).replace(/\r\n/g,"\n").split("\n");const one=(p,start,want)=>{const N=rd(p),O=old(p);if(N.length!==O.length){bad.push(p+": line count changed");return}const d=N.map((l,i)=>l===O[i]?-1:i).filter(i=>i>=0);if(d.length!==1){bad.push(p+": "+d.length+" changed lines, want 1");return}const i=d[0];if(!O[i].startsWith(start))bad.push(p+": the changed line is not the named one");if(N[i]!==want(O[i]))bad.push(p+": the changed line differs from the planned text")};const R25="docs/recipes/25-windows-11-autopilot-build.md",R26="docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md";const LBL="| **Block device use until these required apps are installed if they are assigned to the user/device** |";one(R25,LBL,()=>LBL+" **Selected**, with the unassigned app. Add the GlobalProtect app when [recipe 26](26-windows-11-hello-for-business-cloud-kerberos-trust.md) assigns it. | See the following note. |");const INS=" On a build before Windows 11 version 23H2, the single on-premises field reads `CloudTGT`. This recipe didn\u0027t pilot that case.";one(R26,"- [ ] After a sign-in with the PIN, `dsregcmd /status` reads",o=>{const k=o.indexOf(" **[PILOT]**");return k<0?"":o.slice(0,k)+INS+o.slice(k)});const cnt=(p,n)=>{const c=rd(p).filter(l=>l.includes("**[PILOT]**")).length;if(c!==n)bad.push(p+": PILOT lines "+c+", want "+n)};cnt(R25,10);cnt(R26,15);for(const p of [R25,R26])if(!rd(p).includes("status: Draft"))bad.push(p+": not Draft");if(bad.length){console.log(bad.join("\n"));process.exit(1)}console.log("T1-CONTENT-OK");' "$QB" # [HEAD=error:1 EXPECT==0]</automated>
    <fails_when>Non-zero exit. Each file must differ from QB in exactly one line, that line must be the named row or item, and it must equal the planned text byte for byte. So line 21, the line-110 paragraph, the front matter, every PILOT line and the PILOT tail of the changed item all equal QB. PILOT counts must be 10 and 15, and both recipes must stay Draft.</fails_when>
    <automated>cd "$(git rev-parse --show-toplevel)" && CH=$(git diff --name-only HEAD) || exit 1; [ "$(printf '%s\n' "$CH" | sort | tr '\n' ' ')" = "docs/recipes/25-windows-11-autopilot-build.md docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md " ] && echo SCOPE-OK # [HEAD=error:1 EXPECT==0]</automated>
    <fails_when>R25 and R26 aren't exactly the changed tracked files. This is checked before the commit, because it can't hold afterward. Run G, V and A alongside: G-OK, STYLE-VERIFY-OK (judge-packets `0 hunks`) and APEX-OK.</fails_when>
  </verify>
  <done>
- T1-CONTENT-OK, SCOPE-OK, G-OK, STYLE-VERIFY-OK and APEX-OK print before the commit.
- NS prints NS-OK over the staged index. The commit holds R25 and R26 only, and T1 is recorded.
  </done>
</task>

<task type="auto">
  <name>Task 2: the disposition ledger records IN-05 fixed and cites this quick for WR-06</name>
  <files>.planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md</files>
  <precondition>Task 1 is committed: `git rev-list "$QB"..HEAD -- docs/recipes/25-windows-11-autopilot-build.md docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md` lists exactly one commit, and T1 is its first 8 characters.</precondition>
  <read_first>
- DISP in full (79 lines): the front matter `findings` list, `open: 1`, `total: 12`, and the table.
  </read_first>
  <action>
Make four edits with the Edit tool, one each, and leave every other byte of DISP unchanged. That covers `titles: json`, every `title:` line, `total: 12`, `recorded:`, the footer, and the ten other table rows with their "(not in the current review)" flags.
- Front matter: change IN-05's `    disposition: open` (the only `open` disposition in the file) to `    disposition: fixed`.
- Front matter: change `open: 1` to `open: 0`.
- Table: the WR-06 row becomes exactly `| WR-06 | warning | fixed | 97a38ba1, fa86a64c and <T1> (quick 261217-mah reconciled the Selected-list sentence and the failure rows; quick 261217-rfi made the recipe 25 ESP cell order-safe) |`. WR-06 stays fixed, and its reason now cites this quick.
- Table: the IN-05 row becomes exactly `| IN-05 | info | fixed | <T1> (quick 261217-rfi) |`.

`<T1>` is the 8-character short SHA from Task 1. Write no `|` inside a Source cell and no tenant value. Don't re-run the code-review gate or the verifier: either would rewrite this file or `P/161.19-VERIFICATION.md`, and the orchestrator reports the stale verification fingerprint.

Then run the automated checks below and G. Stage DISP alone, run NS, and commit as `docs(quick-261217-rfi): record 161.19 WR-06 and IN-05 fixed (open 0)`.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && QB=$(sed -n 's/^BASE = //p' logs/261217-rfi-base.txt) && git cat-file -e "$QB^{commit}" && node -e 'const fs=require("fs"),cp=require("child_process");const QB=process.argv[1];const bad=[];const g=a=>cp.execFileSync("git",a,{encoding:"utf8"});const F=".planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md";const t1=g(["rev-list",QB+"..HEAD","--","docs/recipes/25-windows-11-autopilot-build.md","docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md"]).trim().split("\n").filter(Boolean);if(t1.length!==1)bad.push("want exactly one recipe commit since QB, got "+t1.length);const T1=(t1[0]||"").slice(0,8);const N=fs.readFileSync(F,"utf8").replace(/\r\n/g,"\n").split("\n"),O=g(["show",QB+":"+F]).replace(/\r\n/g,"\n").split("\n");const W6="| WR-06 | warning | fixed | 97a38ba1, fa86a64c and "+T1+" (quick 261217-mah reconciled the Selected-list sentence and the failure rows; quick 261217-rfi made the recipe 25 ESP cell order-safe) |";const I5="| IN-05 | info | fixed | "+T1+" (quick 261217-rfi) |";const E=O.map(l=>l==="    disposition: open"?"    disposition: fixed":l==="open: 1"?"open: 0":l.startsWith("| WR-06 |")?W6:l.startsWith("| IN-05 |")?I5:l);const moved=E.filter((l,i)=>l!==O[i]).length;if(moved!==4)bad.push("QB ledger does not hold the four expected lines ("+moved+")");if(N.length!==E.length||N.some((l,i)=>l!==E[i]))bad.push("ledger differs from the planned edit: "+N.map((l,i)=>l===E[i]?"":(i+1)).filter(Boolean).join(","));if(bad.length){console.log(bad.join("\n"));process.exit(1)}console.log("T2-CONTENT-OK");' "$QB" # [HEAD=error:1 EXPECT==0]</automated>
    <fails_when>Non-zero exit. DISP must equal QB with exactly the four planned lines changed: IN-05 `disposition: fixed`, `open: 0`, and the WR-06 and IN-05 rows naming T1. Any other byte change fails.</fails_when>
    <automated>cd "$(git rev-parse --show-toplevel)" && CH=$(git diff --name-only HEAD) || exit 1; [ "$CH" = ".planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md" ] && echo SCOPE-OK # [HEAD=error:1 EXPECT==0]</automated>
    <fails_when>A file other than DISP changed. This is checked before the commit only. Run G alongside: it prints G-OK, and EVC still reads `outside=0 guid=0 mail=0` over the phase directory.</fails_when>
  </verify>
  <done>
- T2-CONTENT-OK, SCOPE-OK and G-OK print before the commit, and NS prints NS-OK.
- DISP reads IN-05 fixed, WR-06 fixed citing T1, `open: 0` and `total: 12`, and it is committed alone.
  </done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| local repo -> public GitHub remote | every committed line, this plan, the SUMMARY and both commit messages become public at the owner's next push |
| pilot records -> public recipe prose | the IN-05 clause must not claim a reading the pilot didn't take |
| Microsoft Learn -> recipe paraphrase | the pre-23H2 naming must stay within what the cited dsregcmd page states |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-rfi-01 | Information disclosure | R25, R26, DISP, commit messages, SUMMARY | high | mitigate | both edits add only public product names and versions; NS over both private ledgers after staging and before each commit, fail-closed (two count lines, needles>0, hits=0), hit text and ledger path never printed; EVC in G |
| T-rfi-02 | Tampering | R25's 10 PILOT lines, scope note and Selected-list paragraph; R26's 15 PILOT lines and front matter | medium | mitigate | the Task 1 content check allows exactly one changed line per recipe, equal to the planned text, so every other line equals QB byte for byte |
| T-rfi-03 | Repudiation | the IN-05 clause | medium | mitigate | the clause is the reviewer's fix text, says this recipe didn't pilot the case, and restates only the rename the dsregcmd page states (re-fetched at planning); the floor is not raised and no pass criterion beyond the field name is added |
| T-rfi-04 | Tampering | DISP rows for the ten other findings | low | mitigate | the Task 2 content check rebuilds DISP from QB with exactly four planned lines changed and requires byte equality |
| T-rfi-SC | Tampering | npm/pip/cargo installs | low | accept | nothing is installed; Node built-ins, the repo's Python scripts and git only |
</threat_model>

<verification>
After both commits:
- Rerun the Task 1 and Task 2 content checks. Each still prints its CONTENT-OK line (the SCOPE lines pass only before each commit).
- G prints G-OK, and A prints APEX-OK (foreground, timeout at least 300000).
- `git rev-list --count "$QB"..HEAD` is 2, and `git rev-parse origin/master` equals the `ORIGIN =` value in `logs/261217-rfi-base.txt`: nothing was pushed.
</verification>

<success_criteria>
- Recipe 25's ESP cell can be followed in recipe order and still names GlobalProtect and links recipe 26 (WR-06, D-24). Line 21 and every other recipe 25 line are unchanged.
- Recipe 26's dsregcmd box states the pre-23H2 `CloudTGT` field and that the case wasn't piloted (IN-05). The 22H2 floor and every other recipe 26 line are unchanged.
- DISP reads IN-05 fixed and WR-06 citing this quick, with `open: 0`. Every gate holds, nothing is pushed, and no tenant value appears anywhere.
</success_criteria>

<output>
Create `.planning/quick/261217-rfi-fix-161-19-re-review-findings-wr-06-and-/261217-rfi-SUMMARY.md`. It records:
- QB, the two commit SHAs and their subjects.
- Each task's CONTENT-OK line, G-OK, APEX-OK before and after, the STYLE-VERIFY-OK line with the judge-packets hunk count, and each commit's two NS count lines (counts only).
- The superseded planning pins, which were left unedited: the 161.19-08 truth and verify on the old cell, and 261217-mah's "keeps its ESP cell" truth and check. Also that `P/161.19-VERIFICATION.md`'s fingerprint is now stale and the verifier wasn't re-run (for the orchestrator).
- What was checked and left alone: recipe 25 line 21, recipe 26 Step 7 substep 4, the reviewer's alternative fixes not taken (amend line 21; raise the 22H2 floor), and the fresh judge not run, with the reason from the objective.
The SUMMARY never records a server, alias, device or user name, a ledger path or any needle text.
</output>
