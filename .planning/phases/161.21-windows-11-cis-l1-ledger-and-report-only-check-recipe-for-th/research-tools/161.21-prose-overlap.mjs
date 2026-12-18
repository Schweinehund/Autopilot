#!/usr/bin/env node
// 161.21 research tool: a phase-local, count-only check that no CIS sentence entered recipe 27's prose. It is not a validator.
// The benchmark text is licensed and stays outside the repo, so the only test that can see a copied sentence runs locally
// against the private PDF extract, given as an argument. It prints counts and never any matched text.
//
// Method: both texts are normalised (lowercase, letters and digits only, single spaces). The extract becomes a set of
// eight-word shingles. The recipe's prose units are each cut into eight-word shingles, and the tool counts those in the set.
// Prose units: every line outside the frontmatter, fences and tables, and the cells of every table row except the columns
// named Setting, Read, Expected and Rule (Microsoft setting names and read strings legitimately appear in CIS text). That
// is wider than the Notes cell alone, so a Why or Recorded-as cell is checked too.
//
// Usage:
//   node 161.21-prose-overlap.mjs <recipe.md> <extract.txt> [--lines]   prints "prose-overlap: lines=<n> shingles=<n>"; exit 1 when shingles > 0
//                                                                        (--lines adds the recipe line numbers that hold a hit, numbers only)
//   node 161.21-prose-overlap.mjs --self-test
import { readFileSync } from 'node:fs';

const K = 8;
const SKIP_COLS = new Set(['setting', 'read', 'expected', 'rule']);

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const wordsOf = (s) => { const n = norm(s); return n === '' ? [] : n.split(' '); };

export function shinglesOf(words) {
  const out = [];
  for (let i = 0; i + K <= words.length; i++) out.push(words.slice(i, i + K).join(' '));
  return out;
}

// Cells of a table line; a pipe inside a code span or after a backslash does not split.
export function splitCells(line) {
  const cells = [];
  let cur = '', tick = false;
  const body = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === '\\' && body[i + 1] === '|') { cur += '|'; i++; continue; }
    if (c === '`') tick = !tick;
    if (c === '|' && !tick) { cells.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  cells.push(cur.trim());
  return cells;
}

// [{ line, text }] for every prose unit of a recipe.
export function proseUnits(text) {
  const lines = text.split(/\r?\n/);
  const units = [];
  let i = 0;
  if (lines[0] === '---') { i = 1; while (i < lines.length && lines[i] !== '---') i++; i++; }
  let fence = null;
  let head = null; // lower-cased header cells of the table being read
  for (; i < lines.length; i++) {
    const l = lines[i];
    const f = l.match(/^ {0,3}(`{3,}|~{3,})/);
    if (fence) { if (f && f[1][0] === fence[0] && f[1].length >= fence.length) fence = null; continue; }
    if (f) { fence = f[1]; head = null; continue; }
    if (/^\s*\|/.test(l)) {
      const cells = splitCells(l);
      if (head === null) { head = cells.map((c) => c.toLowerCase()); continue; }
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;
            cells.forEach((c, k) => {
        const name = head[k] ?? '';
        const prose = !SKIP_COLS.has(name);
        if (prose && c !== '') units.push({ line: i + 1, text: c });
      });
      continue;
    }
    head = null;
    if (l.trim() !== '') units.push({ line: i + 1, text: l });
  }
  return units;
}

export function overlap(recipeText, extractText) {
  const set = new Set(shinglesOf(wordsOf(extractText)));
  const units = proseUnits(recipeText);
  let shingles = 0;
  const hitLines = new Set();
  for (const u of units) {
    for (const s of shinglesOf(wordsOf(u.text))) if (set.has(s)) { shingles++; hitLines.add(u.line); }
  }
  return { lines: units.length, shingles, hitLines: [...hitLines] };
}

function selfTest() {
  const run = 'the quick brown fox jumps over the lazy';
  const extract = 'Intro words. ' + run + ' dog again, then more filler words here.';
  const head = '| # | CIS | Setting | Notes |\n|---|---|---|---|\n';
  const cases = [
    ['a copied eight-word run in a prose line counts 1', overlap('Text. ' + run + '.', extract).shingles === 1],
    ['a seven-word run counts 0', overlap('the quick brown fox jumps over the', extract).shingles === 0],
    ['a run inside a Setting cell counts 0', overlap(head + '| 1 | 1.1 | ' + run + ' | - |', extract).shingles === 0],
    ['a run inside a Notes cell counts 1', overlap(head + '| 1 | 1.1 | x | ' + run + ' |', extract).shingles === 1],
    ['a run inside a fence counts 0', overlap('```sh\n' + run + '\n```', extract).shingles === 0],
    ['a run inside the frontmatter counts 0', overlap('---\napplies_to: ' + run + '\n---\nBody.', extract).shingles === 0],
    ['a run in a Why cell of a table with a Setting column counts 1', overlap('| Setting | Value | Why |\n|---|---|---|\n| s | v | ' + run + ' |', extract).shingles === 1],
    ['a run in a table without a Setting column counts 1', overlap('| A | B |\n|---|---|\n| ' + run + ' | y |', extract).shingles === 1],
    ['a pipe inside a code span does not split a cell', splitCells('| a | `b|c` | d |').length === 3],
    ['the result carries counts and line numbers only', Object.keys(overlap('x', extract)).join() === 'lines,shingles,hitLines'],
  ];
  const failed = cases.filter(([, ok]) => !ok);
  for (const [name] of failed) console.error('self-test failed: ' + name);
  console.log('prose-overlap self-test: ' + (cases.length - failed.length) + ' passed, ' + failed.length + ' failed');
  process.exit(failed.length ? 1 : 0);
}

const args = process.argv.slice(2);
if (args.includes('--self-test')) selfTest();
else {
  const [recipe, extract] = args.filter((a) => !a.startsWith('--'));
  if (!recipe || !extract) { console.error('usage: 161.21-prose-overlap.mjs <recipe.md> <extract.txt> [--lines] | --self-test'); process.exit(2); }
  let r;
  try { r = overlap(readFileSync(recipe, 'utf8'), readFileSync(extract, 'utf8')); }
  catch (e) { console.error('prose-overlap: cannot read an input (' + e.code + ')'); process.exit(2); }
  console.log('prose-overlap: lines=' + r.lines + ' shingles=' + r.shingles);
  if (args.includes('--lines') && r.hitLines.length) console.log('hit lines: ' + r.hitLines.join(','));
  process.exit(r.shingles > 0 ? 1 : 0);
}
