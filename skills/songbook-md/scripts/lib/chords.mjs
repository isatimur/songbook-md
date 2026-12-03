// Chord names, keys, transposition, Nashville numbers and chord display.
//
// Everything lives inside makeChords() with no outside references, so the web
// view can embed the same code with makeChords.toString(). Keep it that way:
// no imports and no module-level constants inside this function's body.

export function makeChords() {
  const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const NATURAL = [0, 2, 4, 5, 7, 9, 11];
  // Letter steps above the tonic for each semitone: 1 b2 2 b3 3 4 #4 5 b6 6 b7 7.
  const DEGREE_STEP = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6];
  const DEGREE_NAME = ['1', 'b2', '2', 'b3', '3', '4', '#4', '5', 'b6', '6', 'b7', '7'];
  const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  // The usual name for a key on each pitch, as players write it.
  const MAJOR_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const MINOR_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
  const FLAT_MAJOR = ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb'];
  const FLAT_MINOR = ['D', 'G', 'C', 'F', 'Bb', 'Eb', 'Ab'];
  const CHORD = /^([A-G])([#b♯♭]?)(.*?)(?:\/([A-G])([#b♯♭]?))?$/;

  const mod = (n) => ((n % 12) + 12) % 12;
  const acc = (s) => (s === '♯' ? '#' : s === '♭' ? 'b' : s || '');

  function pitch(letter, accidental) {
    let pc = NATURAL[LETTERS.indexOf(letter)];
    if (accidental === '#') pc += 1;
    if (accidental === 'b') pc -= 1;
    return mod(pc);
  }

  /** Parse a key such as "G", "Em", "F#m", "Bb minor". Null when it is not a key. */
  function parseKey(text) {
    const m = /^\s*([A-Ga-g])([#b♯♭]?)\s*(m|min|minor|-)?\s*(maj|major)?\s*$/.exec(String(text ?? ''));
    if (!m) return null;
    const letter = m[1].toUpperCase();
    const accidental = acc(m[2]);
    const minor = Boolean(m[3]);
    const tonic = letter + accidental;
    return {
      name: tonic + (minor ? 'm' : ''),
      tonic,
      pc: pitch(letter, accidental),
      letter: LETTERS.indexOf(letter),
      minor,
      flat: accidental === 'b' || (minor ? FLAT_MINOR : FLAT_MAJOR).includes(tonic),
    };
  }

  /** The usual key name on a pitch: keyOn(10, false) is "Bb", keyOn(1, true) is "C#m". */
  function keyOn(pc, minor) {
    return parseKey((minor ? MINOR_NAMES : MAJOR_NAMES)[mod(pc)] + (minor ? 'm' : ''));
  }

  /**
   * Spell a pitch in a key. Notes of the scale take the scale's letters; other
   * notes take the letter of their degree (b3, b6, b7 flat, #4 sharp), so
   * Bb in G is "Bb", not "A#". Double accidentals and E#, B#, Cb, Fb fall back
   * to the plain sharp or flat name that suits the key.
   */
  function spell(pc, key) {
    const iv = mod(pc - key.pc);
    const li = (key.letter + DEGREE_STEP[iv]) % 7;
    const letter = LETTERS[li];
    let diff = mod(pc - NATURAL[li]);
    if (diff > 6) diff -= 12;
    if (diff === 0) return letter;
    const odd = (diff === 1 && (letter === 'E' || letter === 'B')) || (diff === -1 && (letter === 'C' || letter === 'F'));
    if (Math.abs(diff) === 1 && !odd) return letter + (diff > 0 ? '#' : 'b');
    return (key.flat ? FLATS : SHARPS)[mod(pc)];
  }

  /** Split a chord into root, quality and bass. Null for "N.C.", "x" and other non-chords. */
  function parse(chord) {
    const raw = String(chord ?? '').trim();
    const paren = /^\((.*)\)$/.exec(raw);
    const m = CHORD.exec(paren ? paren[1] : raw);
    if (!m) return null;
    return {
      root: m[1] + acc(m[2]),
      pc: pitch(m[1], acc(m[2])),
      quality: m[3],
      bass: m[4] ? m[4] + acc(m[5]) : '',
      bassPc: m[4] ? pitch(m[4], acc(m[5])) : null,
      paren: Boolean(paren),
    };
  }

  function join(p, root, bass) {
    const body = root + p.quality + (bass ? '/' + bass : '');
    return p.paren ? '(' + body + ')' : body;
  }

  /** Transpose one chord by semitones and spell it for the target key (a parsed key). */
  function transpose(chord, semitones, key) {
    const p = parse(chord);
    if (!p) return String(chord ?? '');
    const target = key || keyOn(p.pc + semitones, /^m(?!aj)/.test(p.quality));
    const root = spell(p.pc + semitones, target);
    const bass = p.bass ? spell(p.bassPc + semitones, target) : '';
    return join(p, root, bass);
  }

  /** The key a song is in: its {key:} when it parses, else the first chord's root. */
  function songKey(keyText, chords) {
    const k = parseKey(keyText);
    if (k) return k;
    for (const c of chords || []) {
      const p = parse(c);
      if (p) return parseKey(p.root + (/^m(?!aj)/.test(p.quality) ? 'm' : ''));
    }
    return null;
  }

  /** The key after a shift, keeping the written name when the shift is zero. */
  function shiftKey(key, semitones) {
    if (!key) return null;
    if (mod(semitones) === 0) return key;
    return keyOn(key.pc + semitones, key.minor);
  }

  /** A chord as a Nashville number in a key: D/F# in G is "5/7", Em7 is "6m7". */
  function nashville(chord, key) {
    const p = parse(chord);
    if (!p || !key) return String(chord ?? '');
    const body = DEGREE_NAME[mod(p.pc - key.pc)] + p.quality + (p.bass ? '/' + DEGREE_NAME[mod(p.bassPc - key.pc)] : '');
    return p.paren ? '(' + body + ')' : body;
  }

  const JAZZ = [
    [/^maj7/, '△7'], [/^maj9/, '△9'], [/^maj13/, '△13'], [/^maj/, '△'], [/^M7/, '△7'],
    [/^m7b5/, 'ø7'], [/^m7♭5/, 'ø7'], [/^dim7/, '°7'], [/^dim/, '°'], [/^aug/, '+'],
    [/^min/, '–'], [/^m(?!aj)/, '–'],
  ];

  /**
   * Display parts for a chord: [[class, text], ...] with classes "r" (root),
   * "q" (quality), "s" (slash and bass). Styles: "plain" keeps ASCII,
   * "glyph" uses ♯ and ♭, "jazz" keeps ASCII roots (hand-lettered fonts
   * rarely carry ♭) and writes the quality with △, –, ø and °.
   */
  function display(chord, style) {
    const raw = String(chord ?? '');
    const p = parse(raw);
    if (!p) return [['x', raw]];
    const g = (s) => (style === 'glyph' ? s.replace(/#/g, '♯').replace(/b/g, '♭') : s);
    let q = p.quality;
    if (style === 'jazz') {
      for (const [re, to] of JAZZ) {
        if (re.test(q)) {
          q = q.replace(re, to);
          break;
        }
      }
    }
    if (style !== 'plain') q = q.replace(/(^|[^a-z])b(?=\d)/g, '$1♭').replace(/#(?=\d)/g, '♯');
    const out = [];
    if (p.paren) out.push(['x', '(']);
    out.push(['r', g(p.root)]);
    if (q) out.push(['q', q]);
    if (p.bass) out.push(['s', '/' + g(p.bass)]);
    if (p.paren) out.push(['x', ')']);
    return out;
  }

  return { parseKey, keyOn, spell, parse, transpose, songKey, shiftKey, nashville, display, mod };
}

export const chords = makeChords();
