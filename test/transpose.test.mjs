// Transposition, key spelling, capo and Nashville numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chords } from '../skills/songbook-md/scripts/lib/chords.mjs';
import { parseChordPro } from '../skills/songbook-md/scripts/lib/chordpro.mjs';
import { viewOf, shownChord } from '../skills/songbook-md/scripts/lib/render.mjs';

// I ii7 iii IV V7 vi, then bVII, sus4, maj7, add9, two slash chords, bVI and bIII.
const IN_C = ['C', 'Dm7', 'Em', 'F', 'G7', 'Am', 'Bb', 'Csus4', 'Fmaj7', 'Cadd9', 'G/B', 'C/E', 'Ab', 'Eb'];
const MAJOR = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const to = (list, from, key) => {
  const k = chords.parseKey(key);
  const n = chords.mod(k.pc - chords.parseKey(from).pc);
  return list.map((c) => chords.transpose(c, n, k));
};

test('a song in C moves to every one of the 12 major keys, spelled for that key', () => {
  const expected = {
    C: IN_C,
    Db: ['Db', 'Ebm7', 'Fm', 'Gb', 'Ab7', 'Bbm', 'B', 'Dbsus4', 'Gbmaj7', 'Dbadd9', 'Ab/C', 'Db/F', 'A', 'E'],
    D: ['D', 'Em7', 'F#m', 'G', 'A7', 'Bm', 'C', 'Dsus4', 'Gmaj7', 'Dadd9', 'A/C#', 'D/F#', 'Bb', 'F'],
    Eb: ['Eb', 'Fm7', 'Gm', 'Ab', 'Bb7', 'Cm', 'Db', 'Ebsus4', 'Abmaj7', 'Ebadd9', 'Bb/D', 'Eb/G', 'B', 'Gb'],
    E: ['E', 'F#m7', 'G#m', 'A', 'B7', 'C#m', 'D', 'Esus4', 'Amaj7', 'Eadd9', 'B/D#', 'E/G#', 'C', 'G'],
    F: ['F', 'Gm7', 'Am', 'Bb', 'C7', 'Dm', 'Eb', 'Fsus4', 'Bbmaj7', 'Fadd9', 'C/E', 'F/A', 'Db', 'Ab'],
    'F#': ['F#', 'G#m7', 'A#m', 'B', 'C#7', 'D#m', 'E', 'F#sus4', 'Bmaj7', 'F#add9', 'C#/F', 'F#/A#', 'D', 'A'],
    G: ['G', 'Am7', 'Bm', 'C', 'D7', 'Em', 'F', 'Gsus4', 'Cmaj7', 'Gadd9', 'D/F#', 'G/B', 'Eb', 'Bb'],
    Ab: ['Ab', 'Bbm7', 'Cm', 'Db', 'Eb7', 'Fm', 'Gb', 'Absus4', 'Dbmaj7', 'Abadd9', 'Eb/G', 'Ab/C', 'E', 'B'],
    A: ['A', 'Bm7', 'C#m', 'D', 'E7', 'F#m', 'G', 'Asus4', 'Dmaj7', 'Aadd9', 'E/G#', 'A/C#', 'F', 'C'],
    Bb: ['Bb', 'Cm7', 'Dm', 'Eb', 'F7', 'Gm', 'Ab', 'Bbsus4', 'Ebmaj7', 'Bbadd9', 'F/A', 'Bb/D', 'Gb', 'Db'],
    B: ['B', 'C#m7', 'D#m', 'E', 'F#7', 'G#m', 'A', 'Bsus4', 'Emaj7', 'Badd9', 'F#/A#', 'B/D#', 'G', 'D'],
  };
  for (const key of MAJOR) assert.deepEqual(to(IN_C, 'C', key), expected[key], `C to ${key}`);
});

test('in every key the six diatonic chords take six different letters in order', () => {
  const LETTERS = 'CDEFGAB';
  for (const key of MAJOR) {
    const roots = to(IN_C.slice(0, 6), 'C', key).map((c) => c[0]);
    const start = LETTERS.indexOf(key[0]);
    assert.deepEqual(roots, [0, 1, 2, 3, 4, 5].map((i) => LETTERS[(start + i) % 7]), key);
    const acc = to(IN_C.slice(0, 6), 'C', key).join('');
    assert.ok(!(acc.includes('#') && /[A-G]b/.test(acc)), `${key}: sharps and flats mixed in ${acc}`);
  }
});

test('minor keys: harmonic minor chords move to all 12 minor keys', () => {
  const IN_AM = ['Am', 'Bm7b5', 'C', 'Dm', 'E7', 'F', 'G', 'Am/G'];
  assert.deepEqual(to(IN_AM, 'Am', 'Em'), ['Em', 'F#m7b5', 'G', 'Am', 'B7', 'C', 'D', 'Em/D']);
  assert.deepEqual(to(IN_AM, 'Am', 'Fm'), ['Fm', 'Gm7b5', 'Ab', 'Bbm', 'C7', 'Db', 'Eb', 'Fm/Eb']);
  assert.deepEqual(to(IN_AM, 'Am', 'C#m'), ['C#m', 'D#m7b5', 'E', 'F#m', 'G#7', 'A', 'B', 'C#m/B']);
  assert.deepEqual(to(IN_AM, 'Am', 'Bbm'), ['Bbm', 'Cm7b5', 'Db', 'Ebm', 'F7', 'Gb', 'Ab', 'Bbm/Ab']);
  for (let n = 0; n < 12; n++) {
    const key = chords.keyOn(9 + n, true);
    const out = IN_AM.map((c) => chords.transpose(c, n, key));
    assert.equal(out[0], key.name, `tonic of ${key.name}`);
    assert.deepEqual(out.map((c) => chords.transpose(c, -n, chords.parseKey('Am'))), IN_AM, `round trip via ${key.name}`);
  }
});

test('every shift up and back down returns the original chords', () => {
  for (let n = -11; n <= 11; n++) {
    const key = chords.keyOn(n, false);
    const there = IN_C.map((c) => chords.transpose(c, n, key));
    assert.deepEqual(there.map((c) => chords.transpose(c, -n, chords.parseKey('C'))), IN_C, `shift ${n}`);
  }
});

test('chord parsing: qualities stay, parentheses stay, non-chords pass through', () => {
  const G = chords.parseKey('G');
  assert.equal(chords.transpose('C6/9', 7, G), 'G6/9');
  assert.equal(chords.transpose('(Am7)', 2, chords.parseKey('D')), '(Bm7)');
  assert.equal(chords.transpose('F#m7b5', 1, chords.parseKey('Ab')), 'Gm7b5');
  assert.equal(chords.transpose('N.C.', 3, G), 'N.C.');
  assert.equal(chords.transpose('x', 3, G), 'x');
  assert.equal(chords.transpose('C♯m', 2, chords.parseKey('E')), 'D#m');
  assert.equal(chords.parse('H7'), null);
});

test('keys parse in the usual ways and pick the usual name', () => {
  assert.equal(chords.parseKey('Bb minor').name, 'Bbm');
  assert.equal(chords.parseKey('f#m').name, 'F#m');
  assert.equal(chords.parseKey('Ebmaj').name, 'Eb');
  assert.equal(chords.parseKey('H'), null);
  assert.deepEqual(Array.from({ length: 12 }, (_, i) => chords.keyOn(i, false).name), MAJOR);
  assert.equal(chords.keyOn(3, true).name, 'Ebm');
  assert.equal(chords.songKey(undefined, ['Em', 'G']).name, 'Em');
});

test('Nashville numbers', () => {
  const G = chords.parseKey('G');
  assert.equal(chords.nashville('G', G), '1');
  assert.equal(chords.nashville('Em7', G), '6m7');
  assert.equal(chords.nashville('D/F#', G), '5/7');
  assert.equal(chords.nashville('Cadd9', G), '4add9');
  assert.equal(chords.nashville('F', G), 'b7');
  assert.equal(chords.nashville('Am', chords.parseKey('Am')), '1m');
});

test('display styles: plain, glyph and jazz', () => {
  const flat = (p) => p.map((x) => x[1]).join('');
  assert.equal(flat(chords.display('Bbmaj7/D', 'plain')), 'Bbmaj7/D');
  assert.equal(flat(chords.display('Bbmaj7/D', 'glyph')), 'B♭maj7/D');
  assert.equal(flat(chords.display('Bbmaj7', 'jazz')), 'Bb△7');
  assert.equal(flat(chords.display('Em7b5', 'jazz')), 'Eø7');
  assert.equal(flat(chords.display('Dm7', 'jazz')), 'D–7');
  assert.equal(flat(chords.display('Bdim7', 'jazz')), 'B°7');
  assert.equal(flat(chords.display('D7b9', 'jazz')), 'D7♭9');
  assert.deepEqual(chords.display('G/B', 'plain'), [['r', 'G'], ['s', '/B']]);
});

const song = (src) => parseChordPro(src);

test('capo and key: shapes, sounding key and the chord shift', () => {
  const s = song('{title: T}\n{key: C}\n{capo: 2}\n[C]A [F]B [G7]C');
  let v = viewOf(s);
  assert.deepEqual([v.shift, v.shapes.name, v.sounding.name, v.capo], [0, 'C', 'D', 2]);
  v = viewOf(s, { capo: 0 });
  assert.deepEqual([v.shift, v.shapes.name, v.sounding.name], [2, 'D', 'D']);
  assert.equal(shownChord('G7', v), 'A7');
  v = viewOf(s, { key: 'E' });
  assert.deepEqual([v.shift, v.shapes.name, v.sounding.name, v.capo], [2, 'D', 'E', 2]);
  v = viewOf(s, { key: 'Bb', capo: 0 });
  assert.deepEqual([v.shapes.name, v.sounding.name], ['Bb', 'Bb']);
  assert.equal(shownChord('G7', v), 'F7');
  v = viewOf(s, { transpose: -3, capo: 0 });
  assert.equal(v.shapes.name, 'B');
  assert.throws(() => viewOf(s, { key: 'H' }), /not a key/);
});

test('a song without {key} takes its key from the first chord', () => {
  const v = viewOf(song('{title: T}\n[Em]A [C]B'), { transpose: 1 });
  assert.equal(v.shapes.name, 'Fm');
  assert.equal(shownChord('C', v), 'Db');
});
