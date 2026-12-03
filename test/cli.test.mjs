// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/songbook-md/scripts/songbook-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'songbook-md.mjs');
const ENGINE = path.join(root, 'skills', 'songbook-md', 'scripts', 'songbook-md.mjs');
const ex = (f) => path.join(root, 'examples', f);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'songbook-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.deepEqual(list.map((t) => t.id), ['campfire', 'realbook', 'worship', 'zine', 'minimal']);
});

test('validate: songs, JSON songs and songbooks; bad files exit 1 and list every problem', () => {
  for (const f of ['amazing-grace.cho', 'arroz-con-leche.json']) {
    const ok = run(['validate', ex(f)]);
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(ok.stdout, /is valid/);
  }
  assert.match(run(['validate', ex('porch-songbook.json')]).stdout, /a songbook of 7 songs/);
  const bad = run(['validate', write('bad.json', { title: '', theme: 'neon', extra: 1, sections: [{ lines: ['x'] }] })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /3 problems/);
  const nokey = run(['validate', write('nokey.cho', '{title: T}\n{key: H}\n[G]x')]);
  assert.equal(nokey.status, 1);
  assert.match(nokey.stderr, /not a key/);
  const warn = run(['validate', write('warn.cho', '{title: T}\n{key: G}\n{foo: bar}\n[G]x')]);
  assert.equal(warn.status, 0);
  assert.match(warn.stderr, /warning: line 3: unknown directive \{foo\}; kept as a comment/);
  assert.match(run(['validate', write('broken.json', '{ "title": ')]).stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.cho']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + '{"chordpro":"{title: T}\\n[G]x"}')]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render a song: theme, paper, key, capo, diagrams flags apply', () => {
  const out = path.join(tmp, 'out', 'sheet.html');
  const r = run(['render', ex('shenandoah.cho'), '--theme', 'zine', '--paper', 'letter', '--key', 'E', '--diagrams', 'ukulele', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme zine, paper US Letter, key D \(capo 2, sounds in E\)/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="page sheet theme-zine"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  assert.match(html, /<figure class="dg uke">/);
  const n = run(['render', ex('amazing-grace.cho'), '--nashville', '--out', path.join(tmp, 'n.html')]);
  assert.equal(n.status, 0, n.stderr);
  assert.match(fs.readFileSync(path.join(tmp, 'n.html'), 'utf8'), /Numbers in/);
});

test('render defaults the output next to the input; a songbook renders as a book', () => {
  const input = write('song.cho', '{title: T}\n{key: G}\n[G]Hello');
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'song.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
  const out = path.join(tmp, 'book.html');
  const b = run(['render', ex('porch-songbook.json'), '--theme', 'realbook', '--out', out]);
  assert.equal(b.status, 0, b.stderr);
  assert.match(b.stdout, /songbook of 7 songs, theme realbook/);
  assert.match(fs.readFileSync(out, 'utf8'), /class="page cover theme-realbook"/);
  assert.equal(run(['render', ex('porch-songbook.json'), '--key', 'D']).status, 2);
});

test('preview renders three themes by default, or the chosen ones', () => {
  const out = path.join(tmp, 'prev.html');
  assert.equal(run(['preview', ex('amazing-grace.cho'), '--out', out]).status, 0);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure class="preview"/g) || []).length, 3);
  assert.equal(run(['preview', ex('amazing-grace.cho'), '--themes', 'all', '--out', out]).status, 0);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure class="preview"/g) || []).length, 5);
  assert.equal(run(['preview', ex('amazing-grace.cho'), '--themes', 'zine,worship', '--out', out]).status, 0);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure class="preview"/g) || []).length, 2);
});

test('web writes a phone view for a song and for a songbook', () => {
  const out = path.join(tmp, 'w.html');
  const r = run(['web', ex('indo-eu.cho'), '--theme', 'worship', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /<html lang="pt"/);
  assert.match(html, /id="play"/);
  assert.equal(run(['web', ex('porch-songbook.json'), '--out', out]).status, 0);
  assert.match(fs.readFileSync(out, 'utf8'), /web-toc/);
});

test('transpose prints ChordPro in the new key, or writes it', () => {
  const r = run(['transpose', ex('amazing-grace.cho'), '--key', 'Bb']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /\{key: Bb\}/);
  assert.match(r.stdout, /A\[Bb\]mazing grace, how \[Bb7\]sweet the \[Eb\]sound/);
  const cap = run(['transpose', ex('shenandoah.cho'), '--capo', '0']);
  assert.match(cap.stdout, /\{key: D\}/);
  assert.doesNotMatch(cap.stdout, /\{capo/);
  assert.match(cap.stdout, /\[D\/A\]bound/);
  const out = path.join(tmp, 'down.cho');
  assert.equal(run(['transpose', ex('amazing-grace.cho'), '--transpose', '-2', '--out', out]).status, 0);
  assert.match(fs.readFileSync(out, 'utf8'), /\{key: F\}/);
  assert.equal(run(['validate', out]).status, 0);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', ex('amazing-grace.cho'), '--theme', 'neon']).status, 2);
  assert.equal(run(['render', ex('amazing-grace.cho'), '--paper']).status, 2);
  assert.equal(run(['render', ex('amazing-grace.cho'), '--transpose', '15']).status, 2);
  assert.equal(run(['render', ex('amazing-grace.cho'), '--key', 'H']).status, 2);
  assert.equal(run(['render', ex('amazing-grace.cho'), '--diagrams', 'banjo']).status, 2);
  assert.equal(run(['transpose', ex('amazing-grace.cho')]).status, 2);
  assert.equal(run(['preview', ex('porch-songbook.json')]).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
