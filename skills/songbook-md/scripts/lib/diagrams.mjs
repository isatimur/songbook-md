// Chord diagrams for guitar and ukulele, drawn as small inline SVG.
//
// Source of the shapes: the standard open-position chords and the movable
// E-form and A-form barre shapes found in every beginner guitar and ukulele
// method. They were written out by hand for this project, string by string,
// in standard tuning (guitar E A D G B E, ukulele G C E A). test/diagrams.test.mjs
// checks that every shape sounds the chord's root and third and no wrong notes.
// A chord that is not here gets a quiet "no diagram" box instead of a guess.

import { chords } from './chords.mjs';

// Frets from the lowest string to the highest. x = muted, 0 = open.
export const GUITAR = {
  C: 'x32010', C7: 'x32310', Cmaj7: 'x32000', Cadd9: 'x32030', 'C/G': '332010', 'C/E': '032010',
  D: 'xx0232', Dm: 'xx0231', D7: 'xx0212', Dm7: 'xx0211', Dmaj7: 'xx0222', Dsus2: 'xx0230', Dsus4: 'xx0233',
  'D/F#': '200232', 'D/A': 'x00232',
  E: '022100', Em: '022000', E7: '020100', Em7: '022030', Esus4: '022200', Emaj7: '021100',
  F: '133211', Fm: '133111', F7: '131211', Fmaj7: 'xx3210', 'F/C': 'x33211',
  G: '320003', G7: '320001', Gmaj7: '320002', G6: '320000', Gsus4: '330013', 'G/B': 'x20003',
  A: 'x02220', Am: 'x02210', A7: 'x02020', Am7: 'x02010', Amaj7: 'x02120', Asus2: 'x02200', Asus4: 'x02230',
  'A/C#': 'x42220', 'Am/G': '3x2210',
  B7: 'x21202', Bm: 'x24432', Bm7: 'x20202',
};

export const UKULELE = {
  C: '0003', Cm: '0333', C7: '0001', Cmaj7: '0002', Cadd9: '0203', Csus4: '0013',
  'C#': '1114', 'C#m': '1104',
  D: '2220', Dm: '2210', D7: '2223', Dm7: '2213', Dmaj7: '2224', Dsus2: '2200', Dsus4: '0230',
  Eb: '0331', Ebm: '3321',
  E: '1402', Em: '0432', E7: '1202', Em7: '0202',
  F: '2010', Fm: '1013', F7: '2313', Fmaj7: '2410',
  'F#': '3121', 'F#m': '2120',
  G: '0232', Gm: '0231', G7: '0212', Gmaj7: '0222', Gsus4: '0233',
  Ab: '5343', Abm: '1342',
  A: '2100', Am: '2000', A7: '0100', Am7: '0000', Amaj7: '1100', Asus4: '2200',
  Bb: '3211', Bbm: '3111', Bb7: '1211',
  B: '4322', Bm: '4222', B7: '2322', Bm7: '2222',
};

export const TUNING = { guitar: [4, 9, 2, 7, 11, 4], ukulele: [7, 0, 4, 9] };
export const INSTRUMENTS = ['guitar', 'ukulele'];

// Movable barre shapes for guitar, as fret offsets from the barre (-1 = muted).
const E_FORM = { '': [0, 2, 2, 1, 0, 0], m: [0, 2, 2, 0, 0, 0], 7: [0, 2, 0, 1, 0, 0], m7: [0, 2, 0, 0, 0, 0] };
const A_FORM = {
  '': [-1, 0, 2, 2, 2, 0], m: [-1, 0, 2, 2, 1, 0], 7: [-1, 0, 2, 0, 2, 0], m7: [-1, 0, 2, 0, 1, 0],
  maj7: [-1, 0, 2, 1, 2, 0], sus2: [-1, 0, 2, 2, 0, 0], sus4: [-1, 0, 2, 2, 3, 0],
};

const ROOT_NAME = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const QUALITY = { '': '', maj: '', M: '', m: 'm', min: 'm', mi: 'm', '-': 'm', 7: '7', m7: 'm7', min7: 'm7', '-7': 'm7', maj7: 'maj7', M7: 'maj7', 'Δ': 'maj7', '△': 'maj7', 'Δ7': 'maj7', sus: 'sus4', sus4: 'sus4', sus2: 'sus2', add9: 'add9', 6: '6' };

const parseFrets = (s) => [...s].map((c) => (c === 'x' ? -1 : Number(c)));

/** Look up a shape. Returns { frets, generated } or null. */
export function findShape(name, instrument = 'guitar', defines = []) {
  const strings = TUNING[instrument].length;
  const own = defines.find((d) => d.name === name && d.frets.length === strings);
  if (own) return { frets: own.frets, own: true };
  const p = chords.parse(name);
  if (!p) return null;
  const q = QUALITY[p.quality];
  if (q === undefined) return null;
  const root = ROOT_NAME[p.pc];
  const table = instrument === 'ukulele' ? UKULELE : GUITAR;
  if (p.bass && instrument === 'guitar') {
    const slash = table[`${root}${q}/${ROOT_NAME[p.bassPc]}`];
    if (slash) return { frets: parseFrets(slash) };
  }
  if (table[root + q]) return { frets: parseFrets(table[root + q]) };
  if (instrument !== 'guitar') return null;
  // A barre shape: the E form or the A form, whichever sits lower on the neck.
  const e = chords.mod(p.pc - 4) || 12;
  const a = chords.mod(p.pc - 9) || 12;
  const useE = E_FORM[q] && (!A_FORM[q] || e <= a);
  const form = useE ? E_FORM[q] : A_FORM[q];
  if (!form) return null;
  const at = useE ? e : a;
  return { frets: form.map((f) => (f < 0 ? -1 : f + at)), generated: true };
}

/** The pitch classes a shape sounds. */
export function shapePitches(frets, instrument) {
  return frets.map((f, i) => (f < 0 ? null : chords.mod(TUNING[instrument][i] + f))).filter((x) => x !== null);
}

/** Draw a shape as SVG. Colours come from currentColor, so themes set them with CSS. */
export function shapeSvg(frets, instrument, label) {
  const n = frets.length;
  const gap = 10;
  const row = 12;
  const rows = 4;
  const left = 13;
  const top = 15;
  const w = left + (n - 1) * gap + 9;
  const h = top + rows * row + 4;
  const fretted = frets.filter((f) => f > 0);
  const max = Math.max(0, ...fretted);
  const base = max > rows ? Math.min(...fretted) : 1;
  const x = (i) => left + i * gap;
  const parts = [];
  for (let i = 0; i < n; i++) parts.push(`<line x1="${x(i)}" y1="${top}" x2="${x(i)}" y2="${top + rows * row}"/>`);
  for (let j = 0; j <= rows; j++) parts.push(`<line x1="${x(0)}" y1="${top + j * row}" x2="${x(n - 1)}" y2="${top + j * row}"${j === 0 && base === 1 ? ' class="nut"' : ''}/>`);
  if (base > 1) parts.push(`<text x="${left - 4}" y="${top + row * 0.5 + 3}" text-anchor="end" class="fr">${base}</text>`);
  // A barre: one finger flat across the lowest fret. On guitar, the lowest
  // fret at both ends of four or more strings; on ukulele, on three strings.
  const low = fretted.length ? Math.min(...fretted) : 0;
  const at = frets.map((f, i) => (f === low ? i : -1)).filter((i) => i >= 0);
  let barre = null;
  if (low && at.length >= 2) {
    const [a, b] = [at[0], at[at.length - 1]];
    const solid = frets.slice(a, b + 1).every((f) => f >= low);
    const wide = instrument === 'ukulele' ? at.length >= 3 : b - a >= 3;
    if (solid && wide) barre = { a, b, row: low - base + 1 };
  }
  if (barre) {
    const cy = top + (barre.row - 0.5) * row;
    parts.push(`<rect class="dot" x="${x(barre.a) - 4}" y="${cy - 4}" width="${x(barre.b) - x(barre.a) + 8}" height="8" rx="4"/>`);
  }
  frets.forEach((f, i) => {
    if (f < 0) parts.push(`<path class="mute" d="M${x(i) - 2.6} ${top - 9.6}l5.2 5.2m0-5.2l-5.2 5.2"/>`);
    else if (f === 0) parts.push(`<circle class="open" cx="${x(i)}" cy="${top - 7}" r="2.6"/>`);
    else if (!(barre && f === low && i >= barre.a && i <= barre.b)) {
      parts.push(`<circle class="dot" cx="${x(i)}" cy="${top + (f - base + 0.5) * row}" r="3.9"/>`);
    }
  });
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">${parts.join('')}</svg>`;
}
