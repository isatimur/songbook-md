// Engine tests: loading, validation, schema agreement, rendering, the songbook and the phone view.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadInput, songFromText, songFromJson } from '../skills/songbook-md/scripts/lib/load.mjs';
import { validate, checkSong, SONG_FIELDS, BOOK_FIELDS, SECTION_FIELDS, DIAGRAMS, LIMITS } from '../skills/songbook-md/scripts/lib/validate.mjs';
import { renderSong, renderPreview, renderBook, planBook, lineHtml, PREVIEW_THEMES, TOC_PER_PAGE } from '../skills/songbook-md/scripts/lib/render.mjs';
import { renderWeb } from '../skills/songbook-md/scripts/lib/web.mjs';
import { parseLine } from '../skills/songbook-md/scripts/lib/chordpro.mjs';
import { makeChords } from '../skills/songbook-md/scripts/lib/chords.mjs';
import { PAPERS, PAPER_IDS } from '../skills/songbook-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/songbook-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ex = (f) => path.join(root, 'examples', f);
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => !f.startsWith('.'));
const song = (src) => songFromText(src);
const base = '{title: Seed Song}\n{key: G}\n[G]Hello [C]world';

test('there are at least six example songs and a songbook, and every one is valid with no warnings', () => {
  const songs = examples.filter((f) => !/songbook/.test(f));
  assert.ok(songs.length >= 6, `${songs.length} songs`);
  assert.ok(examples.some((f) => /songbook\.json$/.test(f)));
  for (const f of examples) {
    const r = loadInput(ex(f));
    assert.deepEqual(r.errors, [], f);
    assert.deepEqual(r.warnings, [], f);
  }
  const book = loadInput(ex('porch-songbook.json'));
  assert.equal(book.kind, 'book');
  assert.equal(book.songs.length, 7);
  const langs = book.songs.map((s) => s.song.meta.lang).filter(Boolean);
  assert.deepEqual(langs.sort(), ['es', 'pt']);
});

test('validate: song JSON fields, sections, and exactly one of chordpro or sections', () => {
  const ok = { title: 'T', sections: [{ type: 'verse', lines: ['[G]A'] }] };
  assert.deepEqual(validate(ok), { errors: [], warnings: [] });
  assert.deepEqual(validate({ chordpro: '{title: T}\n[G]A' }).errors, []);
  const e = (doc) => validate(doc).errors.join(' | ');
  assert.match(e({ sections: ok.sections }), /"title" is required/);
  assert.match(e({ title: 'T' }), /exactly one of the two/);
  assert.match(e({ ...ok, chordpro: 'x' }), /exactly one of the two/);
  assert.match(e({ ...ok, colour: 'red' }), /unknown field "colour"/);
  assert.match(e({ ...ok, theme: 'neon' }), /"theme" is "neon"/);
  assert.match(e({ ...ok, paper: 'a6' }), /"paper" is "a6"/);
  assert.match(e({ ...ok, diagrams: 'banjo' }), /"diagrams" is "banjo"/);
  assert.match(e({ ...ok, capo: 12 }), /"capo" must be a whole number/);
  assert.match(e({ ...ok, tempo: 'fast' }), /"tempo" must be a number/);
  assert.match(e({ ...ok, lang: 'english!' }), /"lang"/);
  assert.match(e({ ...ok, title: 'x'.repeat(121) }), /121 characters; the limit is 120/);
  assert.match(e({ title: 'T', sections: [{ type: 'Verse 1', lines: [] }] }), /type must be a word.*lines must be a non-empty list/);
  assert.match(e({ title: 'T', sections: [{ type: 'comment' }] }), /a comment needs "text"/);
  assert.match(e({ title: 'T', sections: [{ lines: ['x'], extra: 1 }] }), /unknown field "extra"/);
  assert.match(e([]), /one JSON object/);
});

test('validate: songbooks', () => {
  assert.deepEqual(validate({ title: 'B', songs: ['a.cho'] }).errors, []);
  const e = (doc) => validate(doc).errors.join(' | ');
  assert.match(e({ title: 'B', songs: [] }), /"songs" must be a non-empty list/);
  assert.match(e({ songs: ['a.cho'] }), /"title" is required/);
  assert.match(e({ title: 'B', songs: [5, { title: 'T' }] }), /songs\[0\] must be a file name.*songs\[1\]: give the song/);
});

test('loading a songbook reports missing files and bad songs by name', () => {
  const dir = fs.mkdtempSync(path.join(root, '.cache-test-'));
  try {
    fs.writeFileSync(path.join(dir, 'ok.cho'), base);
    fs.writeFileSync(path.join(dir, 'bad.cho'), '[G]no title');
    fs.writeFileSync(path.join(dir, 'book.json'), JSON.stringify({ title: 'B', songs: ['ok.cho', 'bad.cho', 'gone.cho', { title: 'Inline', sections: [{ lines: ['[C]Hi'] }] }] }));
    const r = loadInput(path.join(dir, 'book.json'));
    assert.match(r.errors.join(' | '), /bad\.cho: the song has no title/);
    assert.match(r.errors.join(' | '), /songs\[2\]: cannot read .*gone\.cho: no such file/);
    assert.equal(r.songs.length, 3);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('checkSong: title, key, capo, lyrics and chords that are not chords', () => {
  const e = (src) => checkSong(song(src));
  assert.deepEqual(e(base), { errors: [], warnings: [] });
  assert.match(e('[G]A').errors.join(), /no title/);
  assert.match(e('{title: T}\n{key: H}\n[G]A').errors.join(), /\{key: H\} is not a key/);
  assert.match(e('{title: T}\n{capo: 14}\n[G]A').errors.join(), /from 0 to 11/);
  assert.match(e('{title: T}\n{c: only a comment}').errors.join(), /no lyrics or chords/);
  assert.match(e('{title: T}\n{key: G}\n[G]A [Hm7]B [N.C.]C').warnings.join(), /not chord names.*\[Hm7\]/);
  assert.doesNotMatch(e('{title: T}\n{key: G}\n[G]A [N.C.]C').warnings.join(), /not chord names/);
  assert.match(e('{title: T}\n[G]A').warnings.join(), /no \{key/);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/songbook-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/songbook-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/songbook-md.schema.json to skills/songbook-md/schema.json');
  const { $defs: d } = JSON.parse(a);
  assert.deepEqual(d.theme.enum, THEME_IDS);
  assert.deepEqual(d.paper.enum, PAPER_IDS);
  assert.deepEqual(d.diagrams.enum, DIAGRAMS);
  assert.deepEqual(Object.keys(d.song.properties).sort(), [...SONG_FIELDS].sort());
  assert.deepEqual(Object.keys(d.book.properties).sort(), [...BOOK_FIELDS].sort());
  assert.deepEqual(Object.keys(d.section.properties).sort(), [...SECTION_FIELDS].sort());
  assert.equal(d.song.properties.title.maxLength, LIMITS.title);
  assert.equal(d.song.properties.chordpro.maxLength, LIMITS.chordpro);
  assert.equal(d.section.properties.lines.items.maxLength, LIMITS.line);
  assert.equal(d.book.properties.songs.maxItems, LIMITS.songs);
});

/** [chord, text] for each chord column in a line, in DOM order. */
function cells(html) {
  return [...html.matchAll(/<span class="p[^"]*"><b class="ch[^"]*"(?: data-c="([^"]*)")?>(?:.*?)<\/b><span class="ly">([^<]*)<\/span><\/span>/g)].map((m) => [m[1] || '', m[2]]);
}

test('each chord sits in one column with the syllable it belongs to, in DOM order', () => {
  const html = lineHtml({ kind: 'line', pieces: parseLine('A[G]ma[C]zing grace, how [D7]sweet').pieces });
  assert.deepEqual(cells(html), [['', 'A'], ['G', 'ma'], ['C', 'zing '], ['', 'grace, '], ['', 'how '], ['D7', 'sweet']]);
  // The three parts of "Amazing" stay in one unbreakable word.
  assert.match(html, /^<div class="line" dir="auto"><span class="w"><span class="p mid">.*?A<\/span><\/span><span class="p mid">.*?ma<\/span><\/span><span class="p">.*?zing <\/span><\/span><\/span><span class="w">/);
  // A line with no chords is plain text, with no empty chord row.
  assert.equal(lineHtml({ kind: 'line', pieces: [{ chord: null, text: 'no chords' }] }), '<div class="line plain" dir="auto"><span class="ly">no chords</span></div>');
  // A chord-only line keeps every chord in its own column.
  const bar = lineHtml({ kind: 'line', pieces: parseLine('[Am] [G] [Am]').pieces });
  assert.match(bar, /class="line chords-only"/);
  assert.deepEqual(cells(bar).map((c) => c[0]), ['Am', 'G', 'Am']);
});

test('render: one page, the right paper, the fit script, themes and fonts', () => {
  const s = song(base);
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderSong(s, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal((html.match(/<article class="page sheet /g) || []).length, 1);
      assert.match(html, new RegExp(`class="page sheet theme-${theme}"`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<div class="flow" data-auto data-cols="1">/);
      assert.match(html, /<title>Seed Song<\/title>/);
    }
  }
  assert.throws(() => renderSong(s, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderSong(s, { paper: 'a6' }), /unknown paper/);
  assert.doesNotMatch(renderSong(s, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderSong(s), /fonts\.googleapis/);
});

test('render: transpose, key, capo and Nashville change what the page shows', () => {
  const s = song('{title: T}\n{key: C}\n{capo: 2}\n[C]A [G/B]B [Am7]C');
  const up = renderSong(s, { key: 'Bb', capo: 0 });
  assert.deepEqual([...up.matchAll(/data-c="([^"]+)"/g)].map((m) => m[1]), ['Bb', 'F/A', 'Gm7']);
  assert.match(up, /<span class="k">Key<\/span> <span class="v">Bb<\/span>/);
  assert.doesNotMatch(up, /Capo/);
  assert.match(renderSong(s), /<span class="k">Capo<\/span> <span class="v">2 · sounds in D<\/span>/);
  const nash = renderSong(s, { nashville: true });
  assert.match(nash, /<span class="k">Numbers in<\/span> <span class="v">C<\/span>/);
  assert.match(nash, /<span class="r">5<\/span><span class="s">\/7<\/span>/);
  assert.match(nash, /<span class="r">6<\/span><span class="q">m7<\/span>/);
  assert.match(renderSong(s, { theme: 'realbook' }), /<span class="r">A<\/span><span class="q">–7<\/span>/);
});

test('sections: labels, chorus, tab, comments, chorus repeat', () => {
  const html = renderSong(songFromText(fs.readFileSync(ex('harbour-lights.cho'), 'utf8')));
  assert.match(html, /<section class="sec sec-chorus">/);
  assert.match(html, /<section class="sec sec-bridge"><p class="sec-label" dir="auto"><span>Bridge<\/span>/);
  assert.match(html, /<section class="sec sec-tab"><p class="sec-label" dir="auto"><span>Intro riff<\/span><\/p><pre class="tab">e\|/);
  assert.match(html, /<p class="sec-ref" dir="auto"><span>Chorus<\/span><\/p>/);
  assert.match(html, /<p class="cmt cmt-box" dir="auto">Last time round/);
});

test('preview: three themes by default, each labelled', () => {
  const html = renderPreview(song(base));
  assert.equal((html.match(/<figure class="preview">/g) || []).length, 3);
  for (const id of PREVIEW_THEMES) assert.match(html, new RegExp(`${id} <span>· `));
  assert.equal((renderPreview(song(base), { themes: THEME_IDS }).match(/<figure/g) || []).length, THEME_IDS.length);
});

test('songbook: cover, contents, one page per song, index, page numbers that agree', () => {
  const r = loadInput(ex('porch-songbook.json'));
  const songs = r.songs.map((s) => s.song);
  const html = renderBook(r.book, songs);
  const plan = planBook(songs);
  assert.equal(plan.total, 1 + 1 + 7 + plan.ixPages.length);
  assert.equal((html.match(/<article class="page /g) || []).length, plan.total);
  assert.match(html, /<article class="page cover theme-campfire"/);
  // Contents: each title points at its song page, and the number is that page.
  for (const [i, s] of songs.entries()) {
    const n = plan.pageOf[i];
    assert.match(html, new RegExp(`<a href="#song-${i + 1}"><span class="t" dir="auto">${s.meta.title}</span>.*?<span class="n">${n}</span>`));
    assert.match(html, new RegExp(`<article class="page sheet theme-campfire ${n % 2 ? 'recto' : 'verso'}" id="song-${i + 1}"[^>]*>[\\s\\S]*?<span class="folio">${n}</span>`));
  }
  // Index: sorted, titles and first lines, grouped by letter.
  const titles = [...html.matchAll(/<li class="ix-(title|first)"><a href="#song-\d+"><span class="t" dir="auto">([^<]+)<\/span>/g)].map((m) => m[2]);
  assert.ok(titles.length >= 12);
  const coll = new Intl.Collator('en', { sensitivity: 'base', ignorePunctuation: true });
  for (let i = 1; i < titles.length; i++) assert.ok(coll.compare(titles[i - 1].replace(/^\W+/, ''), titles[i].replace(/^\W+/, '')) <= 0, `${titles[i - 1]} before ${titles[i]}`);
  assert.match(html, /<li class="ix-first"><a href="#song-1"><span class="t" dir="auto">Amazing grace, how sweet the sound<\/span>/);
  assert.match(html, /<h2 class="ix-letter">A<\/h2>/);
});

test('songbook: long books get more contents pages and the numbers move with them', () => {
  const many = Array.from({ length: TOC_PER_PAGE + 3 }, (_, i) => song(`{title: Song ${String(i + 1).padStart(2, '0')}}\n[G]Line ${i}`));
  const plan = planBook(many);
  assert.equal(plan.tocPages, 2);
  assert.equal(plan.pageOf[0], 4);
  const html = renderBook({ title: 'Big' }, many, { theme: 'minimal' });
  assert.equal((html.match(/class="page contents /g) || []).length, 2);
  assert.match(html, /Contents, continued/);
});

test('web: transpose controls per song, auto-scroll dock, the engine chord code inline', () => {
  const s = songFromText(fs.readFileSync(ex('shenandoah.cho'), 'utf8'));
  const html = renderWeb({ title: s.meta.title, songs: [s] });
  assert.match(html, /<article class="page song webpage theme-minimal" id="song-1" data-key="C" data-style="plain">/);
  assert.match(html, /data-t="-1"[\s\S]*data-t="1"[\s\S]*data-t="0"/);
  assert.match(html, /id="play"[\s\S]*id="slower"[\s\S]*id="faster"[\s\S]*id="smaller"[\s\S]*id="bigger"/);
  assert.match(html, /function makeChords\(\)/);
  // The embedded source runs on its own: no outside names.
  const fresh = new Function(`return (${makeChords.toString()})()`)();
  assert.equal(fresh.transpose('D/F#', 3, fresh.parseKey('Bb')), 'F/A');
  // Diagrams follow the transpose buttons: every key's shapes are in one hidden store.
  const withDg = renderWeb({ title: s.meta.title, songs: [s] }, { diagrams: 'ukulele' });
  assert.match(withDg, /<div id="dg-store" hidden>/);
  for (const name of ['Db', 'D', 'Eb', 'B', 'Bb']) assert.match(withDg, new RegExp(`<figure class="dg uke" data-n="u\\|${name}">`), name);
  assert.doesNotMatch(renderWeb({ title: s.meta.title, songs: [s] }), /<div id="dg-store"/);
  const nash = renderWeb({ title: 'T', songs: [s] }, { nashville: true });
  assert.doesNotMatch(nash, /data-t="1"/);
  const r = loadInput(ex('porch-songbook.json'));
  const book = renderWeb({ title: r.book.title, songs: r.songs.map((x) => x.song), book: r.book });
  assert.equal((book.match(/<article class="page song webpage /g) || []).length, 7);
  assert.match(book, /<nav class="web-toc theme-campfire" aria-label="Songs">/);
});

test('song JSON and ChordPro give the same page', () => {
  const json = songFromJson({ title: 'Seed Song', key: 'G', sections: [{ type: 'verse', lines: ['[G]Hello [C]world'] }] });
  const cho = song('{title: Seed Song}\n{key: G}\n{sov}\n[G]Hello [C]world\n{eov}');
  cho.options = {};
  assert.equal(renderSong(json), renderSong(cho));
});

test('right-to-left and non-Latin text', () => {
  const he = song('{title: שיר ערב}\n{key: Am}\n{x_lang: he}\n[Am]לילה [G]שקט על [Am]הים');
  assert.deepEqual(checkSong(he).errors, []);
  const html = renderSong(he);
  assert.match(html, /<html lang="he" dir="rtl"/);
  assert.match(html, /<article class="page sheet theme-minimal"[^>]* lang="he">/);
  assert.match(html, /<h1 class="title" dir="auto">שיר ערב<\/h1>/);
  assert.match(html, /<div class="line" dir="auto">/);
  assert.deepEqual(cells(html).map((c) => c[0]), ['Am', 'G', '', 'Am']);
  const jp = renderSong(song('{title: 夜の歌}\n[C]しずかな[G]よる'));
  assert.match(jp, /夜の歌/);
  const ru = renderSong(song('{title: Песня}\n[Am]Тихая [E]ночь'), { theme: 'campfire' });
  assert.match(ru, /Тихая/);
  const rtlBook = renderBook({ title: 'كتاب الأغاني', lang: 'ar' }, [song('{title: أغنية}\n[Am]ليل')]);
  assert.match(rtlBook, /<html lang="ar" dir="rtl"/);
  assert.match(renderSong(song('{title: T}\n{x_lang: pt}\n[G]Olá')), /<html lang="pt" dir="ltr"/);
});

test('every theme has an id, label, mood, fonts, a chord style and scoped CSS', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css', 'chordStyle']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(['plain', 'glyph', 'jazz'].includes(t.chordStyle));
    assert.ok(Array.isArray(t.fonts) && t.fonts.length);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      for (const sel of rule.split('{')[0].split(',')) {
        assert.match(sel.trim(), new RegExp(`^\\.theme-${id}`), `${id}: scope every selector to .theme-${id}: ${sel.slice(0, 60)}`);
      }
    }
  }
  assert.equal(new Set(Object.values(THEMES).map((t) => t.fonts.join())).size, THEME_IDS.length, 'each theme has its own fonts');
});
