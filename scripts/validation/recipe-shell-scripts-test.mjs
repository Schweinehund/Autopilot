#!/usr/bin/env node
// scripts/validation/recipe-shell-scripts-test.mjs
//
// Backlog 999.5 WR-04 and PT-13, and 999.14 (quick 261203-bui): re-checks the shell scripts embedded in recipes 14, 15
// and 16 on every run, so an edit to a fence is caught. Row 1 parses each script with the shell its shebang names, row 2
// proves the parse check can fail, and row 3 runs recipe 16's script against stand-in ioreg and scutil commands.
//
// STANDALONE CLI SCRIPT -- NOT a phase leaf and in no apex chain. No package.json script or workflow runs it; run it by
// hand, like frozen-read-negative-test.mjs. It reads the recipes and never writes to the repository; it writes only to
// temporary directories that it removes.
//
// Shell note: Git Bash's sh is bash in POSIX mode, and ubuntu's sh is dash. Neither is the Mac's /bin/sh or macOS's
// bash 3.2, so a pass here approximates a Mac parse. Ubuntu behaviour: pending CI dispatch.
// shortcut: -n parses with this host's bash and sh, not macOS bash 3.2 or the Mac's /bin/sh; upgrade by running it on a macOS runner.
//
// Usage: node scripts/validation/recipe-shell-scripts-test.mjs   (from the repository root, in Git Bash)
// Exit code: 0 when every check passes; 1 on any FAIL.

import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, chmodSync, rmSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

// Pinned fence counts stop a zero-match extraction from passing.
const RECIPES = [
  { n: 14, file: 'docs/recipes/14-mac-sentinelone-agent.md', pin: 2 },
  { n: 15, file: 'docs/recipes/15-mac-palo-alto-globalprotect-vpn.md', pin: 2 },
  { n: 16, file: 'docs/recipes/16-mac-device-name-from-serial.md', pin: 1 },
];
const SHELL_OF = { '#!/bin/bash': 'bash', '#!/bin/sh': 'sh' };

// A script fence opens at column 0 tagged bash or sh, starts #! on the next line, and closes at the next column-0 fence.
// Indented fences are admin snippets with <placeholders>, not scripts. CRLF is normalised: a CR breaks -n and heredocs.
const FENCE_RE = /^```(?:bash|sh)\n(#![^\n]*\n[\s\S]*?)^```/gm;
const fences = RECIPES.map((r) => {
  const text = readFileSync(join(ROOT, r.file), 'utf8').replace(/\r\n/g, '\n');
  return { ...r, bodies: [...text.matchAll(FENCE_RE)].map((m) => m[1]) };
});

// Runs one script text in a fresh temp directory; the temp directory is always removed.
function inTemp(prefix, fn) {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  try { return fn(dir); } finally { rmSync(dir, { recursive: true, force: true }); }
}
const spawnIn = (dir, shell, args, env = process.env) =>
  spawnSync(shell, args, { cwd: dir, encoding: 'utf8', timeout: 30000, env });
const syntax = (shell, text) => inTemp('rss-', (dir) => {
  writeFileSync(join(dir, 'script.sh'), text);
  const r = spawnIn(dir, shell, ['-n', 'script.sh']);
  return { err: r.error ? r.error.code : null, rc: r.status, first: (r.stderr ?? '').split('\n')[0] };
});

const shellFor = (body) => SHELL_OF[body.split('\n')[0].trim()];
const ok = (d) => ({ pass: true, detail: d });
const bad = (ps) => ({ pass: false, detail: ps.join('; ') });
const usedShells = new Set();

const checks = [];
const check = (name, fn) => checks.push({ name, fn });

check('SYNTAX: every column-0 script fence in recipes 14, 15 and 16 parses with the shell its shebang names', () => {
  const problems = [];
  let total = 0, parsed = 0;
  for (const f of fences) {
    if (f.bodies.length !== f.pin) { problems.push('recipe ' + f.n + ': expected ' + f.pin + ' fences, found ' + f.bodies.length); continue; }
    f.bodies.forEach((body, i) => {
      total++;
      const where = 'recipe ' + f.n + ' fence ' + (i + 1);
      const shell = shellFor(body);
      if (!shell) return problems.push(where + ': unsupported shebang ' + body.split('\n')[0]);
      usedShells.add(shell);
      const r = syntax(shell, body);
      if (r.err) return problems.push(where + ': ' + shell + ' spawn error ' + r.err);
      if (r.rc !== 0) return problems.push(where + ': ' + shell + ' -n exit ' + r.rc + ': ' + r.first);
      parsed++;
    });
  }
  if (problems.length) return bad(problems);
  return ok(total + ' fences (' + fences.map((f) => f.n + ': ' + f.bodies.length).join(', ') + '); ' + parsed + ' of ' + total + ' parse');
});

check('NEGATIVE: an unterminated if appended to a fence makes both bash -n and sh -n fail', () => {
  const problems = [];
  const shells = ['bash', 'sh'];
  for (const shell of shells) {
    const body = fences.flatMap((f) => f.bodies).find((b) => shellFor(b) === shell);
    if (!body) { problems.push('no ' + shell + ' fence to plant an error in'); continue; }
    const r = syntax(shell, body + '\nif true; then\n');
    if (r.err) problems.push(shell + ': spawn error ' + r.err);
    else if (r.rc === 0) problems.push(shell + ' -n accepted a planted unterminated if');
  }
  return problems.length ? bad(problems) : ok('planted error rejected by ' + shells.join(' and '));
});

// Recipe 16 runs against stand-in ioreg and scutil. The serial ABC123 is synthetic; the repository is public.
const STUBS = {
  ioreg: String.raw`#!/bin/sh
PATH=$HOST_PATH
printf '    "IOPlatformSerialNumber" = "%s"\n' "$STUB_SERIAL"
`,
  scutil: String.raw`#!/bin/sh
PATH=$HOST_PATH
case "$1" in
  --get) [ -f "$STORE/$2" ] && cat "$STORE/$2" || exit 1 ;;
  --set) echo "set $2" >> "$STORE/calls.log"; printf '%s\n' "$3" > "$STORE/$2" ;;
esac
`,
};
const PREAMBLE = 'HOST_PATH=$PATH; export HOST_PATH; PATH="$PWD/stubs"\n';
const toStubs = (t) => t.replace(/\/usr\/sbin\/(ioreg|scutil)\b/g, './stubs/$1');
// After the rewrite only /usr/bin/awk may stay absolute; anything else could reach a real command on a Mac (T-bui-01).
const STRAY_ABS_RE = /(?<![A-Za-z0-9._\/-])\/(?:usr|bin|sbin|opt|System|Applications)\//;
const strayLines = (t) => toStubs(t).split('\n')
  .filter((l, i) => i > 0 && !/^\s*#/.test(l) && STRAY_ABS_RE.test(l.split('/usr/bin/awk').join('')));

function stubRun(body, store, serial) {
  return inTemp('rss16-', (dir) => {
    mkdirSync(join(dir, 'stubs'));
    for (const [n, b] of Object.entries(STUBS)) { writeFileSync(join(dir, 'stubs', n), b); chmodSync(join(dir, 'stubs', n), 0o755); }
    writeFileSync(join(dir, 'copy.sh'), PREAMBLE + toStubs(body));
    const log = join(store, 'calls.log');
    rmSync(log, { force: true });
    const r = spawnIn(dir, 'sh', ['copy.sh'], { ...process.env, STORE: store.split('\\').join('/'), STUB_SERIAL: serial });
    const sets = existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter((l) => l.startsWith('set ')) : [];
    return { err: r.error ? r.error.code : null, rc: r.status, out: r.stdout ?? '', errOut: r.stderr ?? '', sets };
  });
}

check('RENAME16: recipe 16 runs against stand-in ioreg and scutil under a stub-only PATH', () => {
  const body = fences.find((f) => f.n === 16).bodies[0];
  if (!body) return bad(['no recipe 16 fence']);
  const rewritten = toStubs(body);
  if (!rewritten.includes('./stubs/ioreg') || !rewritten.includes('./stubs/scutil')) return bad(['refused: the stub rewrite is missing for ioreg or scutil']);
  const stray = strayLines(body);
  if (stray.length) return bad(['refused: ' + stray.length + ' line(s) still name an absolute command path other than /usr/bin/awk']);
  const stores = [mkdtempSync(join(tmpdir(), 'rss-st1-')), mkdtempSync(join(tmpdir(), 'rss-st3-')), mkdtempSync(join(tmpdir(), 'rss-st4-'))];
  try {
    const cases = [
      ['case 1 first run', stores[0], 'ABC123', (r) => {
        const names = ['ComputerName', 'LocalHostName', 'HostName'];
        const stored = names.every((k) => existsSync(join(stores[0], k)) && readFileSync(join(stores[0], k), 'utf8').trim() === 'Mac-ABC123');
        return r.rc === 0 && r.sets.length === 3 && names.every((k) => r.sets.includes('set ' + k)) && r.out.includes('Named Mac-ABC123') && stored;
      }],
      ['case 2 rerun', stores[0], 'ABC123', (r) => r.rc === 0 && r.sets.length === 0],
      ['case 3 empty serial', stores[1], '', (r) => r.rc === 1 && r.sets.length === 0],
      ['case 4 spaced serial', stores[2], 'AB C123', (r) => r.rc === 1 && r.sets.length === 0],
    ];
    const problems = [];
    for (const [name, store, serial, expect] of cases) {
      const r = stubRun(body, store, serial);
      if (r.err) problems.push(name + ': spawn error ' + r.err);
      else if (r.errOut.includes('not found')) problems.push(name + ': a bare host command hit the PATH limit: ' + r.errOut.split('\n')[0]);
      else if (!expect(r)) problems.push(name + ': unexpected result (exit ' + r.rc + ', ' + r.sets.length + ' set lines)');
    }
    return problems.length ? bad(problems) : ok('4 stand-in cases: first run sets 3 names, rerun sets 0, empty and spaced serials exit 1');
  } finally {
    stores.forEach((s) => rmSync(s, { recursive: true, force: true }));
  }
});

let pass = 0, fail = 0;
checks.forEach((c, i) => {
  let res;
  try { res = c.fn(); } catch (e) { res = bad(['threw: ' + e.message]); }
  res.pass ? pass++ : fail++;
  console.log('[' + (i + 1) + '/' + checks.length + '] ' + c.name + ' .... ' + (res.pass ? 'PASS' : 'FAIL') + ' -- ' + res.detail);
});
console.log('\nResult: ' + pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
