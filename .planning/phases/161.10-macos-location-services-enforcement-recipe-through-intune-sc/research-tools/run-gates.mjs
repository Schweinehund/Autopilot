// Scratchpad: runs the 161.9 gate set at the current HEAD and records exit code + last tally line.
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
const REPO = 'D:/claude/Autopilot';
const base = JSON.parse(readFileSync(REPO + '/.planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee/161.9-GATE-BASELINE.json', 'utf8')).phase_baseline;
const names = Object.keys(base.structural_gate).filter((n) => n !== 'check-phase-159');
const extra = ['check-phase-161.9'];
const jobs = names.map((n) => ({ name: n, script: base.structural_gate[n].script }));
jobs.push({ name: 'check-phase-161.9', script: 'scripts/validation/check-phase-161.9.mjs' });
const out = {};
function run(job) {
  return new Promise((res) => {
    const t0 = Date.now();
    const isPy = job.script.endsWith('.py');
    const p = spawn(isPy ? 'python' : 'node', [job.script], { cwd: REPO, env: { ...process.env } });
    let buf = '';
    p.stdout.on('data', (d) => (buf += d)); p.stderr.on('data', (d) => (buf += d));
    p.on('close', (code) => {
      const lines = buf.split(/\r?\n/).filter(Boolean);
      const tally = [...lines].reverse().find((l) => /Result:|Summary|summary|passed|PASS/.test(l)) || lines[lines.length - 1] || '';
      out[job.name] = { exitCode: code, tallyLine: tally.slice(0, 200), ms: Date.now() - t0 };
      res();
    });
  });
}
const q = [...jobs]; let active = 0;
await new Promise((done) => { const next = () => { while (active < 6 && q.length) { active++; run(q.shift()).then(() => { active--; if (!q.length && !active) done(); else next(); }); } }; next(); });
writeFileSync(process.argv[2] || 'gates-baseline.json', JSON.stringify(out, null, 1));
console.log('done', Object.keys(out).length);
