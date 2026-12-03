// Read a song (ChordPro or JSON) or a songbook (JSON with "songs") from disk
// or from memory, and turn it into song models ready to render.

import fs from 'node:fs';
import path from 'node:path';
import { parseChordPro, sectionsToChordPro, META_KEYS } from './chordpro.mjs';
import { validate, checkSong } from './validate.mjs';

export const CHORDPRO_EXT = /\.(cho|crd|chopro|chordpro|chord|pro|txt)$/i;

/** A song model from a song JSON object (already validated). */
export function songFromJson(doc) {
  const body = typeof doc.chordpro === 'string' ? doc.chordpro : sectionsToChordPro(doc.sections || []);
  const song = parseChordPro(body);
  for (const k of META_KEYS) if (doc[k] !== undefined) song.meta[k] = String(doc[k]);
  song.options = pickOptions(doc);
  return song;
}

/** A song model from ChordPro text. */
export function songFromText(text) {
  const song = parseChordPro(text);
  song.options = {};
  return song;
}

function pickOptions(doc) {
  const o = {};
  for (const k of ['theme', 'paper', 'diagrams']) if (typeof doc[k] === 'string') o[k] = doc[k];
  return o;
}

function readText(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
}

function readJson(file) {
  const text = readText(file);
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/**
 * Load any input. Returns
 *   { kind: 'song', song, errors, warnings }  or
 *   { kind: 'book', book, songs: [{ name, song }], errors, warnings }.
 * Errors are collected, not thrown, except when the file cannot be read.
 */
export function loadInput(file) {
  if (!/\.json$/i.test(file)) {
    const song = songFromText(readText(file));
    const { errors, warnings } = checkSong(song);
    return { kind: 'song', song, errors, warnings };
  }
  const doc = readJson(file);
  const { errors, warnings } = validate(doc);
  if (errors.length) return { kind: doc && typeof doc === 'object' && 'songs' in doc ? 'book' : 'song', errors, warnings };
  if (!('songs' in doc)) {
    const song = songFromJson(doc);
    const r = checkSong(song);
    return { kind: 'song', song, errors: r.errors, warnings: r.warnings };
  }
  const dir = path.dirname(file);
  const songs = [];
  const out = { kind: 'book', book: { ...doc, songs: undefined }, songs, errors: [], warnings: [] };
  doc.songs.forEach((entry, i) => {
    let song;
    let name;
    if (typeof entry === 'string') {
      name = entry;
      const p = path.resolve(dir, entry);
      try {
        song = /\.json$/i.test(entry) ? loadSongJson(p, out.errors, name) : songFromText(readText(p));
      } catch (e) {
        out.errors.push(`songs[${i}]: ${e.message}`);
        return;
      }
      if (!song) return;
    } else {
      name = `songs[${i}]`;
      song = songFromJson(entry);
    }
    const r = checkSong(song);
    for (const e of r.errors) out.errors.push(`${name}: ${e}`);
    for (const w of r.warnings) out.warnings.push(`${name}: ${w}`);
    songs.push({ name, song });
  });
  const titles = songs.map((s) => String(s.song.meta.title || '').toLowerCase());
  const dupes = titles.filter((t, i) => t && titles.indexOf(t) !== i);
  if (dupes.length) out.warnings.push(`two songs share a title: ${[...new Set(dupes)].join(', ')}`);
  return out;
}

function loadSongJson(file, errors, name) {
  const doc = readJson(file);
  const r = validate(doc);
  if ('songs' in (doc || {})) {
    errors.push(`${name}: a songbook cannot hold another songbook`);
    return null;
  }
  for (const e of r.errors) errors.push(`${name}: ${e}`);
  return r.errors.length ? null : songFromJson(doc);
}
