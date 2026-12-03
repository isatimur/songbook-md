// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, chord, label, comment and tab, in
//      every theme and paper, for sheets, previews, songbooks and the phone view;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { songFromText, songFromJson } from '../skills/songbook-md/scripts/lib/load.mjs';
import { renderSong, renderPreview, renderBook } from '../skills/songbook-md/scripts/lib/render.mjs';
import { renderWeb } from '../skills/songbook-md/scripts/lib/web.mjs';
import { THEME_IDS } from '../skills/songbook-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/songbook-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];
const META = ['title', 'subtitle', 'artist', 'composer', 'lyricist', 'arranger', 'tempo', 'time', 'copyright', 'source'];

/** Pages hold only the engine's own scripts, and no tag carries an on* handler. */
function assertSafe(html, label, scripts = 1) {
  assert.equal((html.match(/<script\b/gi) || []).length, scripts, `${label}: ${scripts} script(s) only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe|b onmouseover)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html.replace(/<svg viewBox[^>]*>/g, ''), /<svg\b/i, `${label}: injected svg`);
  // Escaped text may say "javascript:" inside a data attribute; no link or source may.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    for (const [, name, value] of tag.matchAll(/\s([a-z:-]+)\s*=\s*"([^"]*)"/gi)) {
      if (/^(href|src|action|formaction|xlink:href)$/i.test(name)) assert.doesNotMatch(value, /^\s*javascript:/i, `${label}: javascript: URL in ${tag.slice(0, 80)}`);
    }
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\s(href|src)\s*=\s*[^"\s]/i, `${label}: unquoted link in ${tag.slice(0, 80)}`);
  }
}

/** A song with the attack in a metadata field and in every kind of body text. */
function hostile(attack, field) {
  const cp = [
    `{title: ${field === 'title' ? attack : 'T'}}`,
    '{key: G}',
    `{start_of_verse: ${attack}}`,
    `[${attack}]${attack} [G]word`,
    `{c: ${attack}}`,
    `{cb: ${attack}}`,
    `{${attack.replace(/[{}]/g, '')}}`,
    '{end_of_verse}',
    '{sot}',
    attack,
    '{eot}',
    `{chorus: ${attack}}`,
    `{define: G base-fret 1 frets 3 2 0 0 0 3}`,
  ].join('\n');
  const song = songFromText(cp);
  if (field !== 'title') song.meta[field] = attack;
  return song;
}

test('attack strings in every field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const field of META) {
      const song = hostile(attack, field);
      for (const theme of THEME_IDS) {
        for (const paper of PAPER_IDS) assertSafe(renderSong(song, { theme, paper, diagrams: 'guitar' }), `${field}/${theme}/${paper}: ${attack}`);
      }
    }
  }
});

test('the lang tag cannot break out of its quotes', () => {
  const song = songFromText('{title: T}\n{x_lang: en" onload="alert(1)}\n[G]A');
  const html = renderSong(song);
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('song JSON sections, previews, songbooks and the phone view escape too', () => {
  const a = ATTACKS[0];
  const json = songFromJson({ title: a, artist: ATTACKS[1], sections: [{ type: 'verse', label: ATTACKS[2], lines: [`[${ATTACKS[3]}]${ATTACKS[4]}`] }, { type: 'comment', text: ATTACKS[5] }] });
  assertSafe(renderSong(json), 'json');
  assertSafe(renderPreview(hostile(a, 'artist'), { themes: THEME_IDS }), 'preview');
  const songs = ATTACKS.map((x, i) => hostile(x, META[i % META.length]));
  for (const theme of THEME_IDS) {
    assertSafe(renderBook({ title: a, subtitle: ATTACKS[1], editor: ATTACKS[2], lang: 'en' }, songs, { theme }), `book/${theme}`);
    assertSafe(renderWeb({ title: a, songs, book: { title: a, subtitle: ATTACKS[3] } }, { theme, diagrams: 'ukulele' }), `web/${theme}`, 2);
  }
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', '[', ']', '{', '}', ':', 'script', 'onerror', ' ', '\n', '\n\n', '[G]', '[Am7]', '{c:', '{soc}', '{eoc}', '{sot}', 'مرحبا', 'שלום', '種', '🎸', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile ChordPro never injects markup', () => {
  const SEED = 20261203;
  const CASES = 300;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const src = `{title: ${text(8).replace(/[{}\n]/g, '')}x}\n${text(60)}`;
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      const song = songFromText(src);
      assertSafe(renderSong(song, { theme, transpose: (i % 23) - 11, diagrams: i % 2 ? 'guitar' : 'ukulele' }), `case ${i}`);
      if (i % 10 === 0) assertSafe(renderWeb({ title: 'T', songs: [song] }, { theme }), `web case ${i}`, 2);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, source ${JSON.stringify(src)})`;
      throw e;
    }
  }
});
