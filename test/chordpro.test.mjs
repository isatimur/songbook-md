// ChordPro parser tests: the edge cases real song files have.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseChordPro, parseLine, songChords, firstLine, toChordPro, sectionsToChordPro } from '../skills/songbook-md/scripts/lib/chordpro.mjs';

const lines = (song, i = 0) => song.sections[i].items.filter((it) => it.kind === 'line');

test('metadata directives and their short forms', () => {
  const s = parseChordPro('{t: Amazing Grace}\n{st:Hymn}\n{artist: Choir}\n{key: G}\n{capo: 2}\n{tempo: 76}\n{time: 3/4}\n{meta: composer Traditional}\n{x_lang: pt}\n[G]A');
  assert.deepEqual(s.meta, { title: 'Amazing Grace', subtitle: 'Hymn', artist: 'Choir', key: 'G', capo: '2', tempo: '76', time: '3/4', composer: 'Traditional', lang: 'pt' });
  assert.deepEqual(s.warnings, []);
});

test('a chord in the middle of a word splits the word, not the line', () => {
  const { pieces } = parseLine('A[G]ma[C]zing grace');
  assert.deepEqual(pieces, [
    { chord: null, text: 'A' },
    { chord: 'G', text: 'ma' },
    { chord: 'C', text: 'zing grace' },
  ]);
});

test('chord-only lines, chords at the end and chords back to back', () => {
  assert.deepEqual(parseLine('[Am] [G] [Am]').pieces, [
    { chord: 'Am', text: ' ' },
    { chord: 'G', text: ' ' },
    { chord: 'Am', text: '' },
  ]);
  assert.deepEqual(parseLine('are. [G]').pieces, [{ chord: null, text: 'are. ' }, { chord: 'G', text: '' }]);
  assert.deepEqual(parseLine('[G][C]word').pieces, [{ chord: 'G', text: '' }, { chord: 'C', text: 'word' }]);
  assert.deepEqual(parseLine('no chords here').pieces, [{ chord: null, text: 'no chords here' }]);
});

test('annotations [*text] are not chords', () => {
  const { pieces } = parseLine('[*Rit.]Slow [D]down');
  assert.equal(pieces[0].annotation, true);
  assert.equal(pieces[0].chord, 'Rit.');
  const s = parseChordPro('{title: T}\n[*Rit.]Slow [D]down');
  assert.deepEqual(songChords(s), ['D']);
});

test('an unclosed [ stays as text and warns', () => {
  const s = parseChordPro('{title: T}\nHello [G world');
  assert.equal(lines(s)[0].pieces[0].text, 'Hello [G world');
  assert.match(s.warnings.join(), /line 2: "\[" is not closed/);
});

test('blank lines split plain verses; inside a section they keep one empty line', () => {
  const s = parseChordPro('{title: T}\n[G]One\n[C]two\n\n\n[D]Three\n{soc}\nA\n\n\nB\n{eoc}');
  assert.deepEqual(s.sections.map((x) => x.type), ['verse', 'verse', 'chorus']);
  assert.deepEqual(s.sections[2].items.map((i) => i.kind), ['line', 'empty', 'line']);
  assert.equal(s.sections[2].label, 'Chorus');
});

test('section labels: plain text and label="..."', () => {
  const s = parseChordPro('{title: T}\n{start_of_verse: Verse 2}\nA\n{end_of_verse}\n{start_of_bridge label="Middle 8"}\nB\n{end_of_bridge}\n{start_of_pre_chorus}\nC\n{end_of_pre_chorus}');
  assert.deepEqual(s.sections.map((x) => [x.type, x.label]), [['verse', 'Verse 2'], ['bridge', 'Middle 8'], ['pre_chorus', 'Pre chorus']]);
});

test('unknown directives are kept as comments and warned about; x_ directives are ignored', () => {
  const s = parseChordPro('{title: T}\n{highlight_box: Watch the key change}\n{x_program_only: 1}\n{foo}\n[G]A');
  const comments = s.sections.flatMap((x) => x.items).filter((i) => i.kind === 'comment');
  assert.deepEqual(comments.map((c) => [c.text, c.style]), [['Watch the key change', 'unknown'], ['foo', 'unknown']]);
  assert.equal(s.warnings.length, 2);
  assert.match(s.warnings[0], /unknown directive \{highlight_box\}; kept as a comment/);
});

test('comments in three styles, inside and between sections', () => {
  const s = parseChordPro('{title: T}\n{c: Gently}\n{soc}\n{ci: softly}\n[G]A\n{eoc}\n{cb: End on G}');
  const all = s.sections.flatMap((x) => x.items).filter((i) => i.kind === 'comment');
  assert.deepEqual(all.map((c) => c.style), ['plain', 'italic', 'box']);
  assert.equal(s.sections[1].type, 'chorus');
});

test('tab and grid blocks are verbatim: brackets and braces stay as written', () => {
  const tab = 'e|--[0]--{1}--|\n\nB|-----3------|';
  const s = parseChordPro(`{title: T}\n{sot: Riff}\n${tab}\n{eot}\n[G]A`);
  assert.equal(s.sections[0].type, 'tab');
  assert.equal(s.sections[0].label, 'Riff');
  assert.deepEqual(s.sections[0].items.map((i) => i.text), ['e|--[0]--{1}--|', '', 'B|-----3------|']);
  assert.deepEqual(songChords(s), ['G']);
});

test('{chorus} repeats the chorus by name; {define} adds a shape; {column_break} breaks', () => {
  const s = parseChordPro('{title: T}\n{define: Bm7 base-fret 1 frets x 2 0 2 0 2}\n{define: Hx frets 1 2}\n[G]A\n{chorus}\n{colb}\n{chorus: Refrão}');
  assert.deepEqual(s.defines, [{ name: 'Bm7', frets: [-1, 2, 0, 2, 0, 2] }]);
  assert.match(s.warnings.join(), /cannot read \{define: Hx frets 1 2\}/);
  const refs = s.sections.filter((x) => x.type === 'ref').map((x) => x.items[0].label);
  assert.deepEqual(refs, ['Chorus', 'Refrão']);
  assert.ok(s.sections.some((x) => x.type === 'break'));
});

test('define with a base fret stores absolute frets', () => {
  const s = parseChordPro('{title: T}\n{define: Bb base-fret 6 frets 1 3 3 2 1 1}\n[Bb]A');
  assert.deepEqual(s.defines[0].frets, [6, 8, 8, 7, 6, 6]);
});

test('mismatched and unclosed sections warn but keep the text', () => {
  const s = parseChordPro('{title: T}\n{sov}\nA\n{eoc}\n{eov}\n{soc}\nB');
  assert.match(s.warnings.join('|'), /closes a verse section/);
  assert.match(s.warnings.join('|'), /no matching start/);
  assert.match(s.warnings.join('|'), /chorus section is not closed/);
  assert.equal(lines(s, 1)[0].pieces[0].text, 'B');
});

test('Windows line ends, a byte order mark and # file comments', () => {
  const s = parseChordPro('﻿{title: T}\r\n# a note for editors\r\n[G]Hello\r\n');
  assert.equal(s.meta.title, 'T');
  assert.equal(s.sections.length, 1);
  assert.equal(lines(s)[0].pieces[0].text, 'Hello');
});

test('first line skips tabs and chord-only lines and drops the chords', () => {
  const s = parseChordPro('{title: T}\n{sot}\ne|--0--|\n{eot}\n[Am] [G]\nA[G]ma[C]zing grace, how sweet');
  assert.equal(firstLine(s), 'Amazing grace, how sweet');
});

test('song JSON sections become the same model as ChordPro text', () => {
  const text = sectionsToChordPro([
    { type: 'verse', label: 'Estrofa', lines: ['[C]Arroz con [G]leche'] },
    { type: 'comment', text: 'En corro' },
    { type: 'chorus-ref', label: 'Estribillo' },
  ]);
  const s = parseChordPro(text);
  assert.deepEqual(s.sections.map((x) => x.type), ['verse', 'comment', 'ref']);
  assert.equal(s.sections[0].label, 'Estrofa');
});

test('toChordPro writes a song back so it parses to the same model', () => {
  const src = '{title: T}\n{key: G}\n{x_lang: pt}\n{sov: Verse 1}\nA[G]ma[C]zing\n\n[D]two\n{eov}\n{soc}\n[*Rit.]Slow\n{eoc}\n{sot}\ne|--0--|\n{eot}\n{c: Repeat}\n{chorus}';
  const a = parseChordPro(src);
  const b = parseChordPro(toChordPro(a));
  assert.deepEqual(b.meta, a.meta);
  assert.deepEqual(b.sections, a.sections);
  const up = parseChordPro(toChordPro(a, (c) => c + '7'));
  assert.deepEqual(songChords(up), ['G7', 'C7', 'D7']);
});
