// Validate songs and songbooks. Zero dependencies: this mirrors
// schema/songbook-md.schema.json, and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { charCount } from './text.mjs';
import { chords } from './chords.mjs';
import { INSTRUMENTS } from './diagrams.mjs';

export const DIAGRAMS = ['none', ...INSTRUMENTS];
export const SONG_TEXT = ['subtitle', 'artist', 'composer', 'lyricist', 'arranger', 'album', 'year', 'key', 'time', 'copyright', 'source'];
export const SONG_FIELDS = ['$schema', 'title', ...SONG_TEXT, 'capo', 'tempo', 'lang', 'theme', 'paper', 'diagrams', 'chordpro', 'sections'];
export const BOOK_FIELDS = ['$schema', 'title', 'subtitle', 'editor', 'lang', 'theme', 'paper', 'diagrams', 'songs'];
export const SECTION_FIELDS = ['type', 'label', 'lines', 'text'];
export const LIMITS = { title: 120, subtitle: 160, text: 200, chordpro: 20000, line: 400, songs: 200 };
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const TYPE = /^[a-z][a-z0-9_-]*$/;

function common(doc, errors) {
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.diagrams === 'string' && !DIAGRAMS.includes(doc.diagrams)) errors.push(`"diagrams" is "${doc.diagrams}"; use one of: ${DIAGRAMS.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt" or "es"`);
  for (const k of ['$schema', 'lang', 'theme', 'paper', 'diagrams']) if (doc[k] !== undefined && typeof doc[k] !== 'string') errors.push(`"${k}" must be text`);
  if (doc.title !== undefined && (typeof doc.title !== 'string' || !doc.title.trim())) errors.push('"title" must be non-empty text');
  else if (typeof doc.title === 'string' && charCount(doc.title) > LIMITS.title) errors.push(`"title" has ${charCount(doc.title)} characters; the limit is ${LIMITS.title}`);
}

/** Check a song JSON document. Returns { errors, warnings }. */
export function validateSongJson(doc) {
  const errors = [];
  const warnings = [];
  for (const key of Object.keys(doc)) if (!SONG_FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${SONG_FIELDS.slice(1).join(', ')})`);
  common(doc, errors);
  for (const k of SONG_TEXT) {
    if (doc[k] === undefined) continue;
    if (typeof doc[k] !== 'string') errors.push(`"${k}" must be text`);
    else if (charCount(doc[k]) > LIMITS.text) errors.push(`"${k}" has ${charCount(doc[k])} characters; the limit is ${LIMITS.text}`);
  }
  if (doc.capo !== undefined && !(Number.isInteger(doc.capo) && doc.capo >= 0 && doc.capo <= 11)) errors.push('"capo" must be a whole number from 0 to 11');
  if (doc.tempo !== undefined && !(typeof doc.tempo === 'number' && doc.tempo >= 20 && doc.tempo <= 400)) errors.push('"tempo" must be a number of beats per minute, 20 to 400');
  const has = (k) => doc[k] !== undefined;
  if (has('chordpro') === has('sections')) errors.push('give the song as "chordpro" text or as "sections", exactly one of the two');
  if (has('chordpro')) {
    if (typeof doc.chordpro !== 'string' || !doc.chordpro.trim()) errors.push('"chordpro" must be non-empty text');
    else if (charCount(doc.chordpro) > LIMITS.chordpro) errors.push(`"chordpro" has ${charCount(doc.chordpro)} characters; the limit is ${LIMITS.chordpro}`);
  }
  if (has('sections')) {
    if (!Array.isArray(doc.sections) || !doc.sections.length) errors.push('"sections" must be a non-empty list');
    else {
      doc.sections.forEach((s, i) => {
        const at = `sections[${i}]`;
        if (!s || typeof s !== 'object' || Array.isArray(s)) return void errors.push(`${at} must be an object`);
        for (const key of Object.keys(s)) if (!SECTION_FIELDS.includes(key)) errors.push(`${at}: unknown field "${key}" (allowed: ${SECTION_FIELDS.join(', ')})`);
        if (s.type !== undefined && (typeof s.type !== 'string' || !TYPE.test(s.type))) errors.push(`${at}.type must be a word such as "verse", "chorus", "bridge", "tab" or "comment"`);
        if (s.label !== undefined && typeof s.label !== 'string') errors.push(`${at}.label must be text`);
        if (s.text !== undefined && typeof s.text !== 'string') errors.push(`${at}.text must be text`);
        if (s.type === 'comment') {
          if (typeof s.text !== 'string' || !s.text.trim()) errors.push(`${at}: a comment needs "text"`);
        } else if (s.type !== 'chorus-ref') {
          if (!Array.isArray(s.lines) || !s.lines.length) errors.push(`${at}.lines must be a non-empty list of lines such as "[G]Amazing [C]grace"`);
          else s.lines.forEach((l, j) => {
            if (typeof l !== 'string') errors.push(`${at}.lines[${j}] must be text`);
            else if (charCount(l) > LIMITS.line) errors.push(`${at}.lines[${j}] has ${charCount(l)} characters; the limit is ${LIMITS.line}`);
          });
        }
      });
    }
  }
  if (doc.title === undefined && !(typeof doc.chordpro === 'string' && /\{\s*(title|t)\s*[:\s]/.test(doc.chordpro))) errors.push('"title" is required (or a {title: ...} line in "chordpro")');
  return { errors, warnings };
}

/** Check a songbook JSON document. Returns { errors, warnings }. */
export function validateBookJson(doc) {
  const errors = [];
  const warnings = [];
  for (const key of Object.keys(doc)) if (!BOOK_FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${BOOK_FIELDS.slice(1).join(', ')})`);
  common(doc, errors);
  if (doc.title === undefined) errors.push('"title" is required');
  for (const k of ['subtitle', 'editor']) {
    if (doc[k] === undefined) continue;
    if (typeof doc[k] !== 'string') errors.push(`"${k}" must be text`);
    else if (charCount(doc[k]) > LIMITS.subtitle) errors.push(`"${k}" has ${charCount(doc[k])} characters; the limit is ${LIMITS.subtitle}`);
  }
  if (!Array.isArray(doc.songs) || !doc.songs.length) errors.push('"songs" must be a non-empty list of song files (such as "amazing-grace.cho") or song objects');
  else {
    if (doc.songs.length > LIMITS.songs) errors.push(`"songs" has ${doc.songs.length} entries; the limit is ${LIMITS.songs}`);
    doc.songs.forEach((s, i) => {
      if (typeof s === 'string') {
        if (!s.trim()) errors.push(`songs[${i}] is an empty file name`);
      } else if (s && typeof s === 'object' && !Array.isArray(s)) {
        const r = validateSongJson(s);
        for (const e of r.errors) errors.push(`songs[${i}]: ${e}`);
      } else errors.push(`songs[${i}] must be a file name or a song object`);
    });
  }
  return { errors, warnings };
}

/** Check a JSON document: a book when it has "songs", else a song. */
export function validate(doc) {
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return { errors: ['the file must hold one JSON object'], warnings: [] };
  return 'songs' in doc ? validateBookJson(doc) : validateSongJson(doc);
}

/** Check a parsed song model: the things ChordPro text can get wrong. */
export function checkSong(song) {
  const errors = [];
  const warnings = [...song.warnings];
  const m = song.meta;
  if (!m.title || !String(m.title).trim()) errors.push('the song has no title; add a line such as {title: Amazing Grace}');
  else if (charCount(m.title) > LIMITS.title) errors.push(`the title has ${charCount(m.title)} characters; the limit is ${LIMITS.title}`);
  if (m.key && !chords.parseKey(m.key)) errors.push(`{key: ${m.key}} is not a key; write it like G, Em, F# or Bbm`);
  if (m.capo !== undefined && m.capo !== '' && !/^(0|[1-9]|1[01])$/.test(String(m.capo).trim())) errors.push(`{capo: ${m.capo}} must be a whole number from 0 to 11`);
  if (m.lang && !LANG.test(m.lang)) errors.push(`{x_lang: ${m.lang}} is not a language tag; use one such as en, pt or es`);
  if (!song.sections.some((s) => s.items.some((it) => it.kind === 'line' || it.kind === 'tab'))) errors.push('the song has no lyrics or chords');
  const bad = [];
  for (const s of song.sections) for (const it of s.items) if (it.kind === 'line') for (const p of it.pieces) if (p.chord && !p.annotation && !chords.parse(p.chord) && !/^(N\.?C\.?|x|%|\/|-|\|)$/i.test(p.chord)) bad.push(p.chord);
  if (bad.length) warnings.push(`not chord names, shown as written and never transposed: ${[...new Set(bad)].map((c) => `[${c}]`).join(' ')}`);
  if (!m.key) warnings.push('no {key: ...}; the first chord sets the key for transposing and Nashville numbers');
  return { errors, warnings };
}
