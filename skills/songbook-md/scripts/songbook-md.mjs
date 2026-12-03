#!/usr/bin/env node
// songbook-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadInput } from './lib/load.mjs';
import { renderSong, renderPreview, renderBook, viewOf, shownChord, PREVIEW_THEMES } from './lib/render.mjs';
import { renderWeb } from './lib/web.mjs';
import { toChordPro } from './lib/chordpro.mjs';
import { chords } from './lib/chords.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER } from './lib/papers.mjs';
import { DIAGRAMS } from './lib/validate.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `songbook-md ${VERSION}: lyrics and chords to chord sheets, a songbook and a phone view

Usage:
  songbook-md validate  <song.cho|song.json|book.json>
  songbook-md render    <song.cho|song.json> [options] [--out song.html]     one-page chord sheet
  songbook-md render    <book.json> [--theme] [--paper] [--diagrams] [--out book.html]   songbook
  songbook-md preview   <song.cho> [--themes a,b,c] [--out previews.html]    themes side by side
  songbook-md web       <song.cho|book.json> [options] [--out song-web.html]  phone view
  songbook-md transpose <song.cho> (--transpose <n> | --key <key>) [--capo <n>] [--out new.cho]
  songbook-md pdf       <file.html> [--out file.pdf]      (needs Playwright)
  songbook-md themes [--json]
  songbook-md help | --version

Options:
  --theme <id>         ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
  --paper <id>         ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER})
  --transpose <n>      move every chord n semitones, -11 to 11
  --key <key>          put the song in this key, such as D, Bb or F#m
  --capo <n>           play with a capo on fret n; chords become the shapes to play
  --diagrams <kind>    ${DIAGRAMS.join(', ')} (default none)
  --nashville          show chords as Nashville numbers
  --no-webfonts        do not link Google Fonts; use local fonts only

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json', 'nashville']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

/** Load and check an input; throw with every error listed. */
function checked(file) {
  if (!file) throw new UsageError('Missing the song or songbook file.');
  const input = loadInput(file);
  for (const w of input.warnings) process.stderr.write(`warning: ${w}\n`);
  if (input.errors.length) {
    const n = input.errors.length;
    throw new Error(`${file}: ${n} problem${n > 1 ? 's' : ''}\n${input.errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return input;
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: song.cho -> song.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.[^.]+$/, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

function integer(value, name, min, max) {
  if (value === undefined) return undefined;
  const n = Number(value);
  if (value === true || !Number.isInteger(n) || n < min || n > max) throw new UsageError(`--${name} needs a whole number from ${min} to ${max}`);
  return n;
}

function key(value) {
  if (value === undefined) return undefined;
  if (value === true || !chords.parseKey(value)) throw new UsageError('--key needs a key such as G, Bb, F# or Em');
  return value;
}

/** The view options shared by render, web and transpose. */
function viewOptions(args) {
  return {
    transpose: integer(args.transpose, 'transpose', -11, 11) || 0,
    key: key(args.key),
    capo: integer(args.capo, 'capo', 0, 11),
    nashville: Boolean(args.nashville),
  };
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      const input = checked(file);
      const what = input.kind === 'book' ? `a songbook of ${input.songs.length} song${input.songs.length === 1 ? '' : 's'}` : `"${input.song.meta.title}"`;
      process.stdout.write(`ok: ${file} is valid: ${what}\n`);
      return;
    }
    case 'render':
    case 'book': {
      const theme = option(args.theme, THEME_IDS, 'theme');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const diagrams = option(args.diagrams, DIAGRAMS, 'diagrams');
      const view = viewOptions(args);
      const input = checked(file);
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '.html');
      if (input.kind === 'book') {
        if (view.transpose || view.key || view.capo !== undefined || view.nashville) throw new UsageError('--transpose, --key, --capo and --nashville work on one song, not a songbook.');
        const t = theme || input.book.theme || DEFAULT_THEME;
        const p = paper || input.book.paper || DEFAULT_PAPER;
        write(out, renderBook(input.book, input.songs.map((s) => s.song), { theme: t, paper: p, diagrams, webfonts }));
        process.stdout.write(`wrote ${out}: songbook of ${input.songs.length} songs, theme ${t}, paper ${PAPERS[p].label}\n`);
        return;
      }
      if (cmd === 'book') throw new UsageError(`${file} is one song; "book" needs a songbook JSON file with a "songs" list.`);
      const song = input.song;
      const t = theme || song.options.theme || DEFAULT_THEME;
      const p = paper || song.options.paper || DEFAULT_PAPER;
      write(out, renderSong(song, { ...view, theme: t, paper: p, diagrams, webfonts }));
      const v = viewOf(song, view);
      const keyNote = v.shapes ? `, key ${v.shapes.name}${v.capo ? ` (capo ${v.capo}, sounds in ${v.sounding.name})` : ''}` : '';
      process.stdout.write(`wrote ${out}: theme ${t}, paper ${PAPERS[p].label}${keyNote}\n`);
      return;
    }
    case 'preview': {
      const themes = args.themes === 'all' ? THEME_IDS : typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : PREVIEW_THEMES;
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const diagrams = option(args.diagrams, DIAGRAMS, 'diagrams');
      const view = viewOptions(args);
      const input = checked(file);
      if (input.kind === 'book') throw new UsageError('preview shows one song; pass a song file, such as the first song of the book.');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(input.song, { ...view, themes, paper, diagrams, webfonts }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'web': {
      const theme = option(args.theme, THEME_IDS, 'theme');
      const diagrams = option(args.diagrams, DIAGRAMS, 'diagrams');
      const view = viewOptions(args);
      const input = checked(file);
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-web.html');
      if (input.kind === 'book') {
        const songs = input.songs.map((s) => s.song);
        write(out, renderWeb({ title: input.book.title, lang: input.book.lang, songs, book: input.book }, { theme, diagrams, webfonts }));
        process.stdout.write(`wrote ${out}: phone view of ${songs.length} songs\n`);
      } else {
        write(out, renderWeb({ title: input.song.meta.title, lang: input.song.meta.lang, songs: [input.song] }, { ...view, theme, diagrams, webfonts }));
        process.stdout.write(`wrote ${out}: phone view of "${input.song.meta.title}"\n`);
      }
      return;
    }
    case 'transpose': {
      const view = viewOptions(args);
      if (!view.transpose && !view.key && view.capo === undefined) throw new UsageError('transpose needs --transpose <n>, --key <key> or --capo <n>.');
      const input = checked(file);
      if (input.kind === 'book') throw new UsageError('transpose works on one song file.');
      const song = input.song;
      const v = viewOf(song, view);
      const copy = { ...song, meta: { ...song.meta } };
      if (v.shapes) copy.meta.key = v.shapes.name;
      if (v.capo) copy.meta.capo = String(v.capo);
      else delete copy.meta.capo;
      const text = toChordPro(copy, (c) => shownChord(c, v));
      if (typeof args.out === 'string') {
        write(args.out, text);
        process.stdout.write(`wrote ${args.out}: key ${v.shapes ? v.shapes.name : 'unknown'}${v.capo ? `, capo ${v.capo}` : ''}\n`);
      } else process.stdout.write(text);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
