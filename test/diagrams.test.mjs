// Chord diagrams: every shape in the table must sound the chord, and a chord
// with no shape must say so instead of guessing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GUITAR, UKULELE, findShape, shapePitches, shapeSvg } from '../skills/songbook-md/scripts/lib/diagrams.mjs';
import { chords } from '../skills/songbook-md/scripts/lib/chords.mjs';
import { parseChordPro } from '../skills/songbook-md/scripts/lib/chordpro.mjs';
import { renderSong } from '../skills/songbook-md/scripts/lib/render.mjs';

const TONES = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus2: [0, 2, 7], sus4: [0, 5, 7], add9: [0, 2, 4, 7], 6: [0, 4, 7, 9] };

/** Check a shape sounds the root, the third (unless sus) and no note outside the chord. */
function assertPlays(name, frets, instrument) {
  const p = chords.parse(name);
  const tones = TONES[p.quality].map((i) => chords.mod(p.pc + i));
  if (p.bass) tones.push(p.bassPc);
  const sounding = shapePitches(frets, instrument);
  for (const pc of sounding) assert.ok(tones.includes(pc), `${instrument} ${name}: plays a wrong note (${pc}) in ${frets}`);
  assert.ok(sounding.includes(p.pc), `${instrument} ${name}: no root in ${frets}`);
  if (!p.quality.startsWith('sus')) assert.ok(sounding.includes(tones[1]), `${instrument} ${name}: no third in ${frets}`);
  if (p.bass && instrument === 'guitar') assert.equal(sounding[0], p.bassPc, `${name}: the lowest note is not the bass`);
}

test('every guitar shape in the table plays its chord', () => {
  for (const [name, s] of Object.entries(GUITAR)) assertPlays(name, [...s].map((c) => (c === 'x' ? -1 : Number(c))), 'guitar');
});

test('every ukulele shape in the table plays its chord', () => {
  for (const [name, s] of Object.entries(UKULELE)) assertPlays(name, [...s].map(Number), 'ukulele');
});

test('the ukulele table covers every major and minor chord', () => {
  for (let pc = 0; pc < 12; pc++) {
    for (const q of ['', 'm']) {
      const name = chords.spell(pc, chords.parseKey('C')) + q;
      assert.ok(findShape(name, 'ukulele'), `ukulele ${name}`);
    }
  }
});

test('barre shapes cover every root on guitar, and they play the chord', () => {
  for (let pc = 0; pc < 12; pc++) {
    for (const q of ['', 'm', '7', 'm7', 'maj7', 'sus2', 'sus4']) {
      for (const root of [chords.spell(pc, chords.parseKey('C')), chords.spell(pc, chords.parseKey('F#'))]) {
        const name = root + q;
        const shape = findShape(name, 'guitar');
        assert.ok(shape, `guitar ${name}`);
        assertPlays(name, shape.frets, 'guitar');
      }
    }
  }
});

test('enharmonic names find the same shape; slash chords fall back to the chord', () => {
  assert.deepEqual(findShape('A#', 'guitar').frets, findShape('Bb', 'guitar').frets);
  assert.deepEqual(findShape('Gbm', 'ukulele').frets, findShape('F#m', 'ukulele').frets);
  assert.deepEqual(findShape('D/F#', 'guitar').frets, [2, 0, 0, 2, 3, 2]);
  assert.deepEqual(findShape('Em/B', 'guitar').frets, findShape('Em', 'guitar').frets);
  assert.deepEqual(findShape('G/B', 'ukulele').frets, findShape('G', 'ukulele').frets);
});

test('a chord with no known shape returns null, not a guess', () => {
  assert.equal(findShape('C13#11', 'guitar'), null);
  assert.equal(findShape('Ebm7b5', 'ukulele'), null);
  assert.equal(findShape('N.C.', 'guitar'), null);
});

test('{define} shapes win over the table, per instrument', () => {
  const defines = [{ name: 'G', frets: [3, 2, 0, 0, 3, 3] }];
  assert.deepEqual(findShape('G', 'guitar', defines).frets, [3, 2, 0, 0, 3, 3]);
  assert.deepEqual(findShape('G', 'ukulele', defines).frets, [0, 2, 3, 2]);
});

test('SVG: strings, frets, nut or base-fret label, barre, open and muted marks', () => {
  const c = shapeSvg([-1, 3, 2, 0, 1, 0], 'guitar', 'C on guitar');
  assert.equal((c.match(/<line /g) || []).length, 6 + 5);
  assert.match(c, /class="nut"/);
  assert.equal((c.match(/class="open"/g) || []).length, 2);
  assert.equal((c.match(/class="mute"/g) || []).length, 1);
  assert.equal((c.match(/<circle class="dot"/g) || []).length, 3);
  const bb = shapeSvg([6, 8, 8, 7, 6, 6], 'guitar', 'Bb');
  assert.doesNotMatch(bb, /class="nut"/);
  assert.match(bb, /<text[^>]*class="fr">6<\/text>/);
  assert.match(bb, /<rect class="dot"/);
  assert.equal((shapeSvg([0, 0, 0, 3], 'ukulele', 'C').match(/<line /g) || []).length, 4 + 5);
});

test('rendered sheets show a diagram per chord, and "no diagram" for unknown shapes', () => {
  const song = parseChordPro('{title: T}\n{key: C}\n[C]One [C13#11]two [G/B]three [C]four');
  song.options = {};
  const html = renderSong(song, { diagrams: 'guitar' });
  assert.equal((html.match(/<figure class="dg">/g) || []).length, 3);
  assert.equal((html.match(/no diagram/g) || []).length, 1);
  assert.equal((renderSong(song, { diagrams: 'ukulele' }).match(/<figure class="dg uke">/g) || []).length, 3);
  assert.doesNotMatch(renderSong(song, { diagrams: 'none' }), /<figure class="dg/);
  assert.doesNotMatch(renderSong(song, { diagrams: 'guitar', nashville: true }), /<figure class="dg/);
});
