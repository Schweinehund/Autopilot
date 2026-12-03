#!/usr/bin/env node
// 161.11 research prototype (NOT the leaf, never copied into scripts/). Proves the R-N12 (amended) stubbed run of the
// as-built OneDrive start script under sh. Usage: node 161.11-stubbed-run-proto.mjs [path-to-script-or-recipe-md]
// If the argument ends in .md the one ```sh fence is extracted; otherwise the file is the script text.
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, chmodSync, rmSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const arg = process.argv[2] ? resolve(process.argv[2]) : resolve(here, '..', 'discuss', '161.11-as-built-onedrive-start.sh');
let text = readFileSync(arg, 'utf8').replace(/\r\n/g, '\n');
if (arg.endsWith('.md')) {
  const fences = [...text.matchAll(/^```sh\n([\s\S]*?)^```/gm)].map((m) => m[1]);
  if (fences.length !== 1) { console.log('FAIL expected exactly 1 sh fence, found ' + fences.length); process.exit(1); }
  text = fences[0];
}

// Stub bodies. pgrep exits with $STUB_PGREP_RC (default 1 = OneDrive not running). All three log their arguments.
const STUBS = {
  pgrep: '#!/bin/sh\necho "pgrep $*" >> "$STORE/calls.log"\nexit "${STUB_PGREP_RC:-1}"\n',
  open: '#!/bin/sh\necho "open $*" >> "$STORE/calls.log"\n',
  sleep: '#!/bin/sh\necho "sleep $*" >> "$STORE/calls.log"\n',
};
const APP = '/Applications/OneDrive.app';
// Rewrite exactly the two absolute command paths and every occurrence of the app path to relative paths under the temp dir.
const toStubs = (t) => t.replace(/\/usr\/bin\/(pgrep|open)\b/g, './stubs/$1').split(APP).join('./app/OneDrive.app');
const PREAMBLE = 'PATH="$PWD/stubs"\n';

function run(script, { present, pgrepRc }) {
  const dir = mkdtempSync(join(tmpdir(), 'od161-'));
  try {
    mkdirSync(join(dir, 'stubs')); mkdirSync(join(dir, 'store'));
    for (const [n, body] of Object.entries(STUBS)) { writeFileSync(join(dir, 'stubs', n), body); chmodSync(join(dir, 'stubs', n), 0o755); }
    if (present) {
      mkdirSync(join(dir, 'app/OneDrive.app/Contents/MacOS'), { recursive: true });
      const exe = join(dir, 'app/OneDrive.app/Contents/MacOS/OneDrive');
      writeFileSync(exe, '#!/bin/sh\n'); chmodSync(exe, 0o755);
    }
    writeFileSync(join(dir, 'copy.sh'), PREAMBLE + toStubs(script));
    const t0 = Date.now();
    const store = join(dir, 'store').replaceAll(String.fromCharCode(92), '/');
    const r = spawnSync(process.env.SH_BIN || 'sh', ['copy.sh'], { cwd: dir, encoding: 'utf8', timeout: 30000, env: { ...process.env, STORE: store, STUB_PGREP_RC: String(pgrepRc ?? 1) } });
    const log = existsSync(join(dir, 'store/calls.log')) ? readFileSync(join(dir, 'store/calls.log'), 'utf8').split('\n').filter(Boolean) : [];
    return { rc: r.status, err: r.error ? r.error.code : null, out: (r.stdout ?? '') + (r.stderr ?? ''), log, ms: Date.now() - t0,
      n: (p) => log.filter((l) => l.startsWith(p + ' ') || l === p).length };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const results = [];
const check = (label, ok, extra) => { results.push(ok); console.log((ok ? 'PASS ' : 'FAIL ') + label + (extra ? '  ' + extra : '')); };
const c1 = run(text, { present: true, pgrepRc: 1 });
check('case 1: app present, OneDrive not running -> one open, 0 sleeps, exit 0', c1.rc === 0 && c1.n('open') === 1 && c1.n('sleep') === 0 && c1.log.some((l) => l === 'open -a ./app/OneDrive.app'), 'rc=' + c1.rc + ' log=' + JSON.stringify(c1.log) + ' ' + c1.ms + 'ms');
const c2 = run(text, { present: true, pgrepRc: 0 });
check('case 2: app present, OneDrive running -> no open, exit 0', c2.rc === 0 && c2.n('open') === 0 && c2.n('pgrep') === 1, 'rc=' + c2.rc + ' log=' + JSON.stringify(c2.log) + ' ' + c2.ms + 'ms');
const c3 = run(text, { present: false });
check('case 3: app absent -> 90 sleeps, no pgrep, no open, exit 1, message', c3.rc === 1 && c3.n('sleep') === 90 && c3.n('pgrep') === 0 && c3.n('open') === 0 && c3.out.includes('OneDrive not installed after 45 minutes'), 'rc=' + c3.rc + ' sleeps=' + c3.n('sleep') + ' out=' + JSON.stringify(c3.out.trim()) + ' ' + c3.ms + 'ms');
// Harness negatives: each mutation must change an outcome, so the harness can fail.
const m1 = run(text.replace('-gt 90', '-gt 89'), { present: false });
check('negative 1: threshold 89 changes the sleep count (89, not 90)', m1.n('sleep') === 89);
const m2 = run(text.replace(' || /usr/bin/open', ' ; /usr/bin/open'), { present: true, pgrepRc: 0 });
check('negative 2: dropping the pgrep guard makes case 2 call open', m2.n('open') === 1);
const m3 = run('touch od161-probe\n' + text, { present: true, pgrepRc: 1 });
check('negative 3: PATH-limit probe, a bare host command is not found', m3.out.includes('not found'));
// Rewrite coverage: the counts the leaf should assert on the fence before it rewrites.
const count = (re) => (text.match(re) ?? []).length;
check('rewrite coverage: 1 pgrep path, 1 open path, 2 app paths, no other absolute path', count(/\/usr\/bin\/pgrep/g) === 1 && count(/\/usr\/bin\/open/g) === 1 && text.split(APP).length - 1 === 2 && toStubs(text).split('\n').filter((l, i) => i > 0 && !/^\s*#/.test(l) && /(?<![A-Za-z0-9._\/-])\/(usr|bin|sbin|opt|System|Applications)\//.test(l)).length === 0);
check('no clock-based loop (the R-Q10 dormant fallback cannot trigger)', !/\b(date|SECONDS|EPOCHSECONDS)\b/.test(text.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n')));
console.log('Result: ' + results.filter(Boolean).length + ' PASS, ' + results.filter((x) => !x).length + ' FAIL');
process.exit(results.every(Boolean) ? 0 : 1);
