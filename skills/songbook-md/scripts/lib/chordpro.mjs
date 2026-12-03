// ChordPro parser. Text in, a song model out:
//   { meta, sections: [{ type, label, items }], defines, warnings }
// Items: { kind: 'line', pieces: [{ chord, text, annotation }] }
//        { kind: 'comment', text, style: 'plain'|'italic'|'box'|'unknown' }
//        { kind: 'empty' } | { kind: 'tab', text } | { kind: 'ref', type, label } | { kind: 'break' }
// Unknown directives stay in the song as comments, so nothing the user wrote is lost.

export const META_KEYS = ['title', 'subtitle', 'artist', 'composer', 'lyricist', 'arranger', 'album', 'year', 'key', 'capo', 'tempo', 'time', 'duration', 'copyright', 'lang', 'source'];

const ALIASES = {
  t: 'title', st: 'subtitle', c: 'comment', ci: 'comment_italic', cb: 'comment_box', highlight: 'comment',
  soc: 'start_of_chorus', eoc: 'end_of_chorus', sov: 'start_of_verse', eov: 'end_of_verse',
  sob: 'start_of_bridge', eob: 'end_of_bridge', sot: 'start_of_tab', eot: 'end_of_tab',
  sog: 'start_of_grid', eog: 'end_of_grid', np: 'new_page', npp: 'new_physical_page', colb: 'column_break',
  x_lang: 'lang', x_source: 'source',
};
const COMMENTS = { comment: 'plain', comment_italic: 'italic', comment_box: 'box' };
const VERBATIM = new Set(['tab', 'grid']);
const DEFAULT_LABEL = { chorus: 'Chorus', bridge: 'Bridge', tab: 'Tab', grid: 'Grid', verse: '' };
const DIRECTIVE = /^\s*\{\s*([A-Za-z_][\w-]*)\s*(?:[:\s]\s*([\s\S]*?))?\s*\}\s*$/;
const CHORD_TOKEN = /\[([^\]\n]*)\]/g;

/** Capitalise a section type for its default label: "pre_chorus" -> "Pre chorus". */
function titleCase(type) {
  const s = type.replace(/[_-]+/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Read a section label: "Verse 2" or label="Verse 2" (ChordPro 6). */
function readLabel(value) {
  if (!value) return '';
  const m = /label\s*=\s*"([^"]*)"/.exec(value) || /label\s*=\s*'([^']*)'/.exec(value);
  return (m ? m[1] : value).trim();
}

/**
 * Split one lyric line into pieces. Each piece is the chord (or null) and the
 * text that follows it up to the next chord. "[*Fine]" is an annotation, not a chord.
 */
export function parseLine(line) {
  const pieces = [];
  let last = 0;
  let pending = { chord: null };
  CHORD_TOKEN.lastIndex = 0;
  for (let m; (m = CHORD_TOKEN.exec(line)); ) {
    const before = line.slice(last, m.index);
    if (before || pending.chord !== null) pieces.push({ ...pending, text: before });
    const inner = m[1].trim();
    pending = inner.startsWith('*') ? { chord: inner.slice(1), annotation: true } : { chord: inner };
    last = m.index + m[0].length;
  }
  const rest = line.slice(last);
  if (rest || pending.chord !== null || !pieces.length) pieces.push({ ...pending, text: rest });
  return { pieces, open: rest.includes('[') };
}

/** Parse a {define: ...} directive: "Bm7 base-fret 1 frets x 2 0 2 0 2". */
function parseDefine(value) {
  const m = /^(\S+)\s+(?:base-fret\s+(\d+)\s+)?frets\s+([\dxXnN\-\s]+?)(?:\s+fingers\b.*)?$/.exec(String(value || '').trim());
  if (!m) return null;
  const base = Number(m[2] || 1);
  const frets = m[3].trim().split(/\s+/).map((f) => (/^[xXnN-]$/.test(f) ? -1 : Number(f)));
  if (frets.length !== 4 && frets.length !== 6) return null;
  if (frets.some((f) => Number.isNaN(f) || f > 24)) return null;
  // ChordPro frets count from the base fret; store absolute frets.
  return { name: m[1], frets: frets.map((f) => (f <= 0 || base === 1 ? f : f + base - 1)) };
}

/** Parse ChordPro text into a song model. Never throws; problems become warnings. */
export function parseChordPro(input) {
  const text = String(input ?? '').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const meta = {};
  const sections = [];
  const defines = [];
  const warnings = [];
  let current = null; // the open section
  let explicit = false; // opened with start_of_*
  let blankRun = 0;

  const close = () => {
    if (current) {
      while (current.items.length && current.items[current.items.length - 1].kind === 'empty') current.items.pop();
      if (current.items.length || current.label) sections.push(current);
    }
    current = null;
    explicit = false;
  };
  const ensure = () => {
    if (!current) current = { type: 'verse', label: '', items: [] };
    return current;
  };
  const lines = text.split('\n');
  lines.forEach((line, n) => {
    const where = `line ${n + 1}`;
    // Inside a tab or grid block every line is kept as written.
    if (current && explicit && VERBATIM.has(current.type)) {
      const d = DIRECTIVE.exec(line);
      const name = d && (ALIASES[d[1].toLowerCase()] || d[1].toLowerCase());
      if (name === `end_of_${current.type}`) return close();
      current.items.push({ kind: 'tab', text: line.replace(/\s+$/, '') });
      return;
    }
    if (/^#/.test(line)) return; // a ChordPro file comment, not shown
    if (!line.trim()) {
      blankRun++;
      if (current && explicit) {
        if (current.items.length && blankRun === 1) current.items.push({ kind: 'empty' });
      } else close();
      return;
    }
    blankRun = 0;
    const d = DIRECTIVE.exec(line);
    if (d) {
      const raw = d[1].toLowerCase();
      const name = ALIASES[raw] || raw;
      const value = (d[2] || '').trim();
      if (META_KEYS.includes(name)) {
        if (name === 'title' && meta.title) warnings.push(`${where}: a second {title} replaces "${meta.title}"`);
        meta[name] = value;
        return;
      }
      if (name === 'meta') {
        const mm = /^(\S+)\s+([\s\S]+)$/.exec(value);
        if (mm && META_KEYS.includes(mm[1].toLowerCase())) meta[mm[1].toLowerCase()] = mm[2].trim();
        else if (mm) ensure().items.push({ kind: 'comment', text: `${mm[1]}: ${mm[2]}`, style: 'unknown' });
        return;
      }
      if (COMMENTS[name]) {
        if (current && !explicit && current.items.length) {
          // A comment between implicit verses stands on its own.
          close();
        }
        if (!current) {
          current = { type: 'comment', label: '', items: [] };
          current.items.push({ kind: 'comment', text: value, style: COMMENTS[name] });
          close();
        } else current.items.push({ kind: 'comment', text: value, style: COMMENTS[name] });
        return;
      }
      const start = /^start_of_([a-z][\w-]*)$/.exec(name);
      if (start) {
        close();
        const type = start[1];
        const label = readLabel(value);
        current = { type, label: label || (type in DEFAULT_LABEL ? DEFAULT_LABEL[type] : titleCase(type)), items: [] };
        explicit = true;
        return;
      }
      const end = /^end_of_([a-z][\w-]*)$/.exec(name);
      if (end) {
        if (!current || !explicit) warnings.push(`${where}: {${d[1]}} has no matching start`);
        else if (current.type !== end[1]) warnings.push(`${where}: {${d[1]}} closes a ${current.type} section`);
        close();
        return;
      }
      if (name === 'chorus') {
        close();
        sections.push({ type: 'ref', label: '', items: [{ kind: 'ref', type: 'chorus', label: readLabel(value) || 'Chorus' }] });
        return;
      }
      if (name === 'define' || name === 'chord') {
        const def = parseDefine(value);
        if (def) defines.push(def);
        else warnings.push(`${where}: cannot read {${d[1]}: ${value}}; write it as "{define: Am base-fret 1 frets x 0 2 2 1 0}"`);
        return;
      }
      if (name === 'column_break') {
        close();
        sections.push({ type: 'break', label: '', items: [{ kind: 'break' }] });
        return;
      }
      if (name === 'new_page' || name === 'new_physical_page') return; // one song is one page
      if (name.startsWith('x_')) return; // custom directives for other programs: ignore, as ChordPro says
      // Unknown directive: keep its words as a comment so nothing is lost.
      warnings.push(`${where}: unknown directive {${d[1]}}; kept as a comment`);
      const textOut = value ? value : d[1];
      if (current) current.items.push({ kind: 'comment', text: textOut, style: 'unknown' });
      else {
        sections.push({ type: 'comment', label: '', items: [{ kind: 'comment', text: textOut, style: 'unknown' }] });
      }
      return;
    }
    if (/^\s*\{/.test(line) && !line.includes('}')) warnings.push(`${where}: "{" is not closed; the line shows as lyrics`);
    const { pieces, open } = parseLine(line.replace(/\s+$/, ''));
    if (open) warnings.push(`${where}: "[" is not closed; it shows as text`);
    ensure().items.push({ kind: 'line', pieces });
  });
  if (current && explicit) warnings.push(`the ${current.type} section is not closed; add {end_of_${current.type}}`);
  close();
  return { meta, sections, defines, warnings };
}

/** Every chord in a song, in order of first use. */
export function songChords(song) {
  const seen = new Set();
  for (const s of song.sections) {
    for (const it of s.items) {
      if (it.kind !== 'line') continue;
      for (const p of it.pieces) if (p.chord && !p.annotation) seen.add(p.chord);
    }
  }
  return [...seen];
}

/** The first sung line, chords removed: used in the songbook index. */
export function firstLine(song) {
  for (const s of song.sections) {
    if (s.type === 'tab' || s.type === 'grid') continue;
    for (const it of s.items) {
      if (it.kind !== 'line') continue;
      const t = it.pieces.map((p) => p.text).join('').replace(/\s+/g, ' ').trim();
      if (/\p{L}/u.test(t)) return t;
    }
  }
  return '';
}

/** Turn song JSON sections back into ChordPro text, so both inputs share one parser. */
export function sectionsToChordPro(sections) {
  const out = [];
  for (const s of sections) {
    const type = s.type || 'verse';
    if (type === 'comment') {
      out.push(`{comment: ${s.text ?? (s.lines || []).join(' ')}}`, '');
      continue;
    }
    if (type === 'chorus-ref') {
      out.push(`{chorus${s.label ? `: ${s.label}` : ''}}`, '');
      continue;
    }
    out.push(`{start_of_${type}${s.label ? `: ${s.label}` : ''}}`);
    for (const l of s.lines || []) out.push(String(l));
    out.push(`{end_of_${type}}`, '');
  }
  return out.join('\n');
}

/** Write a song model back to ChordPro, with chords mapped through fn. */
export function toChordPro(song, fn = (c) => c) {
  const out = [];
  for (const k of META_KEYS) {
    if (song.meta[k] === undefined || song.meta[k] === '') continue;
    const name = k === 'lang' ? 'x_lang' : k === 'source' ? 'x_source' : k;
    out.push(`{${name}: ${song.meta[k]}}`);
  }
  for (const d of song.defines) out.push(`{define: ${d.name} base-fret 1 frets ${d.frets.map((f) => (f < 0 ? 'x' : f)).join(' ')}}`);
  for (const s of song.sections) {
    out.push('');
    const open = s.type !== 'verse' || s.label;
    const wrap = open && !['comment', 'ref', 'break'].includes(s.type);
    if (wrap) out.push(`{start_of_${s.type}${s.label && s.label !== DEFAULT_LABEL[s.type] ? `: ${s.label}` : ''}}`);
    for (const it of s.items) {
      if (it.kind === 'line') out.push(it.pieces.map((p) => (p.chord !== null && p.chord !== undefined ? `[${p.annotation ? '*' + p.chord : fn(p.chord)}]` : '') + p.text).join(''));
      else if (it.kind === 'comment') out.push(`{${it.style === 'italic' ? 'comment_italic' : it.style === 'box' ? 'comment_box' : 'comment'}: ${it.text}}`);
      else if (it.kind === 'empty') out.push('');
      else if (it.kind === 'tab') out.push(it.text);
      else if (it.kind === 'ref') out.push(`{chorus${it.label !== 'Chorus' ? `: ${it.label}` : ''}}`);
      else if (it.kind === 'break') out.push('{column_break}');
    }
    if (wrap) out.push(`{end_of_${s.type}}`);
  }
  return out.join('\n').replace(/^\n+/, '') + '\n';
}
