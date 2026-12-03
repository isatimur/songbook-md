// Render songs to self-contained HTML: a one-page chord sheet, a theme preview,
// and a songbook with a cover, contents, page numbers and an index.
//
// Chords sit above the syllable they belong to without a monospace font: each
// chord and the text after it share one small column (.p), so the chord is
// always over the right letter, whatever the font. A small inline script fits
// each page: one column, then two, then a slightly smaller size
// (data-fit="ok" on <html> when every page fits).

import { esc, langDir } from './text.mjs';
import { chords } from './chords.mjs';
import { songChords, firstLine } from './chordpro.mjs';
import { findShape, shapeSvg } from './diagrams.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

export const PREVIEW_THEMES = ['campfire', 'realbook', 'minimal'];

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d6d6d0;min-height:100vh;display:flex;flex-wrap:wrap;gap:40px;justify-content:center;align-items:flex-start;padding:40px 16px}
.page{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;
  background:var(--paper);color:var(--ink);font-family:var(--f-lyric);font-size:calc(var(--scale,1) * var(--size,11pt));line-height:1.28;
  padding:var(--pad,15mm 15mm 11mm);box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 40px rgba(0,0,0,.16);overflow-wrap:anywhere}
.head{flex:none;position:relative}
.title{font-family:var(--f-title);font-weight:var(--title-weight,700);line-height:1.02}
.byline,.subtitle{font-family:var(--f-meta,var(--f-lyric))}
.meta{list-style:none;display:flex;flex-wrap:wrap;gap:.2em 1.1em;font-family:var(--f-meta,var(--f-lyric))}
.meta .k{color:var(--muted)}
.flow{flex:1 1 auto;min-height:0;overflow:hidden;column-gap:var(--gutter,9mm);column-fill:balance}
.flow[data-cols="2"]{columns:2}
.foot{flex:none;display:flex;justify-content:space-between;align-items:baseline;gap:1.5em;font-family:var(--f-meta,var(--f-lyric));font-size:.74em;color:var(--muted);padding-top:3mm}
.foot .folio{margin-inline-start:auto}
.sec{break-inside:avoid;margin-bottom:var(--sec-gap,1em)}
.sec-label{font-family:var(--f-label,var(--f-meta));break-after:avoid}
.line{display:flex;flex-wrap:wrap;align-items:flex-end;padding-inline-start:1.1em}
.line>.w:first-child{margin-inline-start:-1.1em}
.line.plain{display:block;white-space:pre-wrap;padding-inline-start:1.1em;text-indent:-1.1em}
.line.chords-only{padding-inline-start:0}
.line.chords-only>.w:first-child{margin-inline-start:0}
.w{display:inline-flex;align-items:flex-end;white-space:nowrap}
.p{display:inline-flex;flex-direction:column}
.ch{display:block;min-height:1.12em;line-height:1.12;padding-inline-end:.32em;white-space:nowrap;font-family:var(--f-chord);font-weight:var(--chord-weight,700);color:var(--chord);font-size:var(--chord-size,.9em);font-style:normal}
.ch .q{font-size:var(--q-size,1em)}
.ch.an{font-style:italic;font-weight:400;color:var(--muted)}
.ly{white-space:pre}
.ly:empty::before{content:"\\200b"}
.p.gap .ly::after{content:"-";color:var(--muted)}
.line.chords-only .p{margin-inline-end:.7em}
.line.chords-only .ch{min-height:0}
.blank{height:.55em}
.cmt{font-style:italic;color:var(--muted);margin:.15em 0}
.cmt-box{font-style:normal;display:inline-block;border:1px solid currentColor;padding:.05em .45em}
.cmt-unknown{font-style:normal}
.tab{font-family:"Cousine","Courier New",ui-monospace,monospace;font-size:.78em;line-height:1.22;white-space:pre;overflow:hidden;color:var(--ink)}
.sec-ref{font-family:var(--f-label,var(--f-meta))}
.colb{break-after:column;height:0;margin:0}
.diagrams{flex:none;display:flex;flex-wrap:wrap;gap:.35em 1em;margin:var(--dg-margin,.2em 0 1em)}
.dg{display:flex;flex-direction:column;align-items:center;gap:.1em;color:var(--dg-ink,var(--ink))}
.dg-name{font-family:var(--f-chord);font-weight:var(--chord-weight,700);font-size:.86em;color:var(--chord);white-space:nowrap}
.dg svg{width:var(--dg-w,3.3em);height:auto;overflow:visible}
.dg.uke svg{width:var(--dg-wu,2.5em)}
.dg line{stroke:currentColor;stroke-width:.9}
.dg line.nut{stroke-width:3}
.dg .dot{fill:var(--dg-dot,currentColor)}
.dg .open{fill:none;stroke:currentColor;stroke-width:1}
.dg .mute{stroke:currentColor;stroke-width:1.2;fill:none}
.dg .fr{font:600 8px/1 system-ui,sans-serif;fill:currentColor}
.dg-none{display:grid;place-items:center;width:var(--dg-w,3.3em);aspect-ratio:72/67;border:1px dashed currentColor;border-radius:3px;text-align:center;color:var(--muted);padding:.15em}
.dg-none span{font:500 .5em/1.15 system-ui,-apple-system,"Segoe UI",sans-serif}
.dg.uke .dg-none{width:var(--dg-wu,2.5em)}
.toc,.ix{list-style:none}
.toc a,.ix a{color:inherit;text-decoration:none}
.toc li{break-inside:avoid}
.toc a{display:flex;align-items:baseline;gap:.5em}
.toc .lead{flex:1 1 1em;border-bottom:1px dotted var(--muted);transform:translateY(-.25em);min-width:1em}
.toc .n,.ix .n{font-variant-numeric:tabular-nums}
.ix-group{break-inside:avoid-column}
.ix li a{display:flex;gap:.6em;justify-content:space-between;align-items:baseline}
.ix .ix-first{font-style:italic;color:var(--muted)}
.ix-letter{break-after:avoid}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview figcaption{font:500 15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#22242a}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  html,body{width:var(--page-w)}
  body{background:none;padding:0;display:block;min-height:0}
  .page{box-shadow:none;break-after:page}
  .page:last-child{break-after:auto}
}`;

// Fit every page, then mark mid-word chords that push the syllables apart.
// Runs again after web fonts load and before printing.
export const FIT_SCRIPT = `(function(){
function over(f){return f.scrollHeight>f.clientHeight+1||f.scrollWidth>f.clientWidth+1;}
// Line heights: growing the text must not make any line wrap onto a new row.
function hs(f){return [].map.call(f.querySelectorAll('.line'),function(l){return l.offsetHeight;});}
function gaps(){var ps=document.querySelectorAll('.p.mid');ps.forEach(function(p){p.classList.remove('gap');});
var on=[];ps.forEach(function(p){var c=p.firstElementChild,l=p.lastElementChild;if(!c||!l)return;var pad=parseFloat(getComputedStyle(c).paddingInlineEnd)||0;if(c.getBoundingClientRect().width-pad>l.getBoundingClientRect().width+.5)on.push(p);});on.forEach(function(p){p.classList.add('gap');});}
function fit(){var bad=0;document.querySelectorAll('.page').forEach(function(pg){var f=pg.querySelector('.flow');var s=1;pg.style.setProperty('--scale','1');if(!f){pg.setAttribute('data-scale','1');return;}
var auto=f.hasAttribute('data-auto');if(auto)f.setAttribute('data-cols','1');gaps();
if(auto&&over(f))f.setAttribute('data-cols','2');
if(auto){var cap=f.getAttribute('data-cols')==='2'?1.3:1.45;var h0=hs(f);while(s<cap){var n=Math.round((s+0.05)*100)/100;pg.style.setProperty('--scale',String(n));var h=hs(f);
if(over(f)||h.some(function(x,i){return x>h0[i]*n*1.12+1;})){pg.style.setProperty('--scale',String(s));break;}s=n;}}
while(over(f)&&s>0.6){s=Math.round((s-0.025)*1000)/1000;pg.style.setProperty('--scale',String(s));}
pg.setAttribute('data-scale',String(s));if(over(f))bad++;});gaps();
document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

export function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

export function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

export function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const wrapShift = (n) => ((((n + 6) % 12) + 12) % 12) - 6;

/**
 * Work out how to show a song: the shift for every chord, the key of the
 * shapes, the key it sounds in, and the capo.
 *   transpose: semitones up (or down when negative)
 *   key:       the key the song should sound in (wins over transpose)
 *   capo:      the capo to play with; chords become shapes for that capo
 */
export function viewOf(song, { transpose = 0, key, capo, nashville = false } = {}) {
  const written = chords.songKey(song.meta.key, songChords(song));
  const oldCapo = Number.parseInt(song.meta.capo, 10) || 0;
  const newCapo = capo === undefined || capo === null ? oldCapo : Number(capo);
  let t = Number(transpose) || 0;
  const want = key ? chords.parseKey(key) : null;
  if (key && !want) throw new Error(`"${key}" is not a key; write it like G, Em, F# or Bbm`);
  if (want && written) t = wrapShift(want.pc - (written.pc + oldCapo));
  const shift = t + oldCapo - newCapo;
  let shapes = written ? chords.shiftKey(written, shift) : null;
  let sounding = shapes ? chords.shiftKey(shapes, newCapo) : null;
  if (want && written) {
    sounding = { ...chords.parseKey(want.tonic + (written.minor ? 'm' : '')) };
    if (newCapo === 0) shapes = sounding;
  }
  return { shift, shapes, sounding, capo: newCapo, nashville: Boolean(nashville), written };
}

/** The chord text after the view's shift. Chords that are not chords stay as written. */
export function shownChord(name, view) {
  if (!view || chords.mod(view.shift) === 0 || !chords.parse(name)) return name;
  return chords.transpose(name, view.shift, view.shapes);
}

function nashvilleParts(name, key) {
  const p = chords.parse(name);
  if (!p || !key) return [['x', name]];
  const n = chords.nashville(name, key);
  const m = /^(\(?)([b#]?\d)([^/]*?)(\/[b#]?\d)?(\)?)$/.exec(n);
  if (!m) return [['x', n]];
  const out = [];
  if (m[1]) out.push(['x', m[1]]);
  out.push(['r', m[2].replace('b', '♭').replace('#', '♯')]);
  if (m[3]) out.push(['q', m[3]]);
  if (m[4]) out.push(['s', m[4].replace('b', '♭').replace('#', '♯')]);
  if (m[5]) out.push(['x', m[5]]);
  return out;
}

/** One chord as HTML. data-c holds the chord name for the web view's transpose buttons. */
export function chordHtml(name, view, style) {
  const shown = shownChord(name, view);
  const parts = view?.nashville ? nashvilleParts(shown, view.shapes) : chords.display(shown, style);
  return `<b class="ch" data-c="${esc(shown)}">${parts.map(([c, t]) => `<span class="${c}">${esc(t)}</span>`).join('')}</b>`;
}

/** Split a line's pieces into cells (one per word part) and words (cells that must not break apart). */
export function lineCells(pieces) {
  const cells = [];
  for (const piece of pieces) {
    const tokens = piece.text ? piece.text.match(/\S*\s*/g).filter(Boolean) : [''];
    tokens.forEach((t, i) => cells.push({ chord: i === 0 ? piece.chord : null, annotation: i === 0 && piece.annotation, text: t }));
  }
  const words = [];
  let word = null;
  for (const cell of cells) {
    const prev = word && word[word.length - 1];
    if (!word || /\s$/.test(prev.text) || prev.text === '') {
      word = [];
      words.push(word);
    }
    word.push(cell);
  }
  return words;
}

/** One lyric line as HTML. */
export function lineHtml(item, view, style) {
  const hasChord = item.pieces.some((p) => p.chord);
  const text = item.pieces.map((p) => p.text).join('');
  if (!hasChord) return `<div class="line plain" dir="auto"><span class="ly">${esc(text)}</span></div>`;
  const words = lineCells(item.pieces);
  const chordsOnly = !text.trim();
  const html = words
    .map((word) => {
      const cells = word.map((c, i) => {
        const mid = i < word.length - 1 && c.text !== '' && !/\s$/.test(c.text) && word[i + 1].chord;
        const ch = c.chord ? (c.annotation ? `<b class="ch an">${esc(c.chord)}</b>` : chordHtml(c.chord, view, style)) : '<b class="ch"></b>';
        return `<span class="p${mid ? ' mid' : ''}">${ch}<span class="ly">${esc(c.text)}</span></span>`;
      });
      return `<span class="w">${cells.join('')}</span>`;
    })
    .join('');
  return `<div class="line${chordsOnly ? ' chords-only' : ''}" dir="auto">${html}</div>`;
}

function itemHtml(it, view, style) {
  switch (it.kind) {
    case 'line':
      return lineHtml(it, view, style);
    case 'comment':
      return `<p class="cmt cmt-${it.style}" dir="auto">${esc(it.text)}</p>`;
    case 'empty':
      return '<div class="blank"></div>';
    case 'ref':
      return `<p class="sec-ref" dir="auto"><span>${esc(it.label)}</span></p>`;
    case 'break':
      return '<div class="colb"></div>';
    default:
      return '';
  }
}

/** Every section of a song as HTML. */
export function sectionsHtml(song, view, style) {
  return song.sections
    .map((s) => {
      if (s.type === 'break') return '<div class="colb"></div>';
      if (s.type === 'ref') return `<div class="sec sec-ref-wrap">${s.items.map((it) => itemHtml(it, view, style)).join('')}</div>`;
      if (s.type === 'tab' || s.type === 'grid') {
        const label = s.label ? `<p class="sec-label" dir="auto"><span>${esc(s.label)}</span></p>` : '';
        return `<section class="sec sec-${s.type}">${label}<pre class="tab">${esc(s.items.map((it) => it.text ?? '').join('\n'))}</pre></section>`;
      }
      const label = s.label ? `<p class="sec-label" dir="auto"><span>${esc(s.label)}</span></p>` : '';
      const kind = /^[a-z][\w-]*$/.test(s.type) ? s.type : 'verse';
      return `<section class="sec sec-${kind}${s.label ? '' : ' unlabelled'}">${label}<div class="sec-body">${s.items.map((it) => itemHtml(it, view, style)).join('')}</div></section>`;
    })
    .join('\n');
}

/** Chord diagrams for every chord in the song, in order of first use. */
export function diagramsHtml(song, view, instrument, style) {
  if (!instrument || instrument === 'none' || view.nashville) return '';
  const names = [...new Set(songChords(song).filter((c) => chords.parse(c)).map((c) => shownChord(c, view)))];
  if (!names.length) return '';
  const figs = names.map((name) => diagramFigure(name, instrument, style, song.defines));
  return `<div class="diagrams" role="group" aria-label="${esc(instrument === 'ukulele' ? 'Ukulele chord shapes' : 'Guitar chord shapes')}">${figs.join('')}</div>`;
}

/** One chord diagram, or a "no diagram" box when the table has no shape. */
export function diagramFigure(name, instrument, style, defines = [], attrs = '') {
  const shape = findShape(name, instrument, defines);
  const label = chords.display(name, style).map(([c, t]) => `<span class="${c}">${esc(t)}</span>`).join('');
  const art = shape ? shapeSvg(shape.frets, instrument, esc(`${name} on ${instrument}`)) : '<span class="dg-none"><span>no diagram</span></span>';
  return `<figure class="dg${instrument === 'ukulele' ? ' uke' : ''}"${attrs}><figcaption class="dg-name">${label}</figcaption>${art}</figure>`;
}

/** The header: title, credits and the key, capo, tempo and time. */
export function headHtml(song, view, extra = '') {
  const m = song.meta;
  const by = [];
  if (m.artist) by.push(`<span class="artist">${esc(m.artist)}</span>`);
  if (m.lyricist && m.composer && m.lyricist !== m.composer) by.push(`<span>Words: ${esc(m.lyricist)}</span>`, `<span>Music: ${esc(m.composer)}</span>`);
  else if (m.composer || m.lyricist) by.push(`<span>${esc(m.composer || m.lyricist)}</span>`);
  if (m.arranger) by.push(`<span>Arr. ${esc(m.arranger)}</span>`);
  const meta = [];
  const keyName = view.shapes ? view.shapes.name : m.key;
  if (view.nashville && view.shapes) meta.push(['Numbers in', view.shapes.name]);
  else if (keyName) meta.push(['Key', keyName]);
  if (view.capo) meta.push(['Capo', `${view.capo}${view.sounding ? ` · sounds in ${view.sounding.name}` : ''}`]);
  if (m.tempo) meta.push(['Tempo', /^\d/.test(m.tempo) ? `♩ = ${m.tempo}` : m.tempo]);
  if (m.time) meta.push(['Time', m.time]);
  const metaHtml = meta.length ? `<ul class="meta">${meta.map(([k, v]) => `<li><span class="k">${esc(k)}</span> <span class="v">${esc(v)}</span></li>`).join('')}</ul>` : '';
  return `<header class="head">
<h1 class="title" dir="auto">${esc(m.title)}</h1>
${m.subtitle ? `<p class="subtitle" dir="auto">${esc(m.subtitle)}</p>` : ''}${by.length ? `<p class="byline" dir="auto">${by.join('<span class="sep"> · </span>')}</p>` : ''}
${metaHtml}${extra}
</header>`;
}

function footHtml(song, folio) {
  const m = song.meta;
  const credit = [m.source, m.copyright].filter(Boolean).map(esc).join(' · ');
  if (!credit && !folio) return '';
  return `<footer class="foot"><span class="credit" dir="auto">${credit}</span>${folio ? `<span class="folio">${esc(folio)}</span>` : ''}</footer>`;
}

function paperStyle(paper) {
  return `--w:${paper.w}mm;--h:${paper.h}mm`;
}

/** One song on one page. */
export function songPage(song, { theme, paper, view, diagrams, folio, id, side }) {
  const style = theme.chordStyle || 'plain';
  return `<article class="page sheet theme-${theme.id}${side ? ` ${side}` : ''}"${id ? ` id="${esc(id)}"` : ''} style="${paperStyle(paper)}"${song.meta.lang ? ` lang="${esc(song.meta.lang)}"` : ''}>
${headHtml(song, view)}
${diagramsHtml(song, view, diagrams, style)}
<div class="flow" data-auto data-cols="1">
${sectionsHtml(song, view, style)}
</div>
${footHtml(song, folio)}
</article>`;
}

export function documentHtml({ title, lang, themes, paper, body, webfonts }) {
  return `<!doctype html>
<html lang="${esc(lang || 'en')}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--page-w:${paper.w}mm;--page-h:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

function resolve(song, opts) {
  const theme = pickTheme(opts.theme || song.options?.theme || DEFAULT_THEME);
  const paper = pickPaper(opts.paper || song.options?.paper || DEFAULT_PAPER);
  const diagrams = opts.diagrams || song.options?.diagrams || 'none';
  return { theme, paper, diagrams };
}

/** Render one song as a one-page chord sheet. */
export function renderSong(song, opts = {}) {
  const { theme, paper, diagrams } = resolve(song, opts);
  const view = viewOf(song, opts);
  return documentHtml({
    title: song.meta.title,
    lang: song.meta.lang,
    themes: [theme],
    paper,
    body: songPage(song, { theme, paper, view, diagrams }),
    webfonts: opts.webfonts !== false,
  });
}

/** Render the same song in several themes side by side, for the user to pick one. */
export function renderPreview(song, opts = {}) {
  const ids = opts.themes || PREVIEW_THEMES;
  const list = ids.map(pickTheme);
  const { paper, diagrams } = resolve(song, opts);
  const view = viewOf(song, opts);
  const body = list
    .map((t) => `<figure class="preview">${songPage(song, { theme: t, paper, view, diagrams })}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return documentHtml({ title: `${song.meta.title}: themes`, lang: song.meta.lang, themes: list, paper, body, webfonts: opts.webfonts !== false });
}

// Songbook paging. Fixed counts per page keep page numbers known before layout;
// the fit script shrinks a page a little if a long title needs more room.
export const TOC_PER_PAGE = 24;
export const INDEX_LINES_PER_PAGE = 76;

const collatorFor = (lang) => new Intl.Collator(lang || 'en', { sensitivity: 'base', ignorePunctuation: true, numeric: true });
const sortKey = (s) => s.replace(/^[^\p{L}\p{N}]+/u, '');

/** Index entries: every title and every first line, sorted, grouped by first letter. */
export function indexEntries(songs, pageOf, lang) {
  const entries = [];
  songs.forEach((s, i) => {
    const t = String(s.meta.title);
    entries.push({ text: t, page: pageOf[i], kind: 'title', song: i });
    const first = firstLine(s).replace(/[,;:.!?]+$/, '');
    if (first && first.toLowerCase() !== t.toLowerCase()) entries.push({ text: first, page: pageOf[i], kind: 'first', song: i });
  });
  const coll = collatorFor(lang);
  entries.sort((a, b) => coll.compare(sortKey(a.text), sortKey(b.text)) || (a.kind === 'title' ? -1 : 1));
  const groups = [];
  for (const e of entries) {
    const letter = (sortKey(e.text).charAt(0) || '#').toLocaleUpperCase(lang || 'en').normalize('NFD').charAt(0);
    let g = groups[groups.length - 1];
    if (!g || coll.compare(g.letter, letter) !== 0) {
      g = { letter, entries: [] };
      groups.push(g);
    }
    g.entries.push(e);
  }
  return groups;
}

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out.length ? out : [[]];
}

/** Split index groups into pages by line count; a letter heading counts as two lines. */
function indexPages(groups) {
  const pages = [[]];
  let lines = 0;
  for (const g of groups) {
    const need = 2 + g.entries.length;
    if (lines > 0 && lines + Math.min(need, 6) > INDEX_LINES_PER_PAGE) {
      pages.push([]);
      lines = 0;
    }
    pages[pages.length - 1].push(g);
    lines += need;
  }
  return pages;
}

/** Page numbers for a songbook: cover 1, contents from 2, then one page per song, then the index. */
export function planBook(songs, lang) {
  const tocPages = Math.max(1, Math.ceil(songs.length / TOC_PER_PAGE));
  const first = 2 + tocPages;
  const pageOf = songs.map((_, i) => first + i);
  const groups = indexEntries(songs, pageOf, lang);
  const ixPages = indexPages(groups);
  return { tocPages, pageOf, groups, ixPages, indexStart: first + songs.length, total: 1 + tocPages + songs.length + ixPages.length };
}

const side = (n) => (n % 2 ? 'recto' : 'verso');

/** Render a songbook: cover, contents, one song per page, index. */
export function renderBook(book, songs, opts = {}) {
  const theme = pickTheme(opts.theme || book.theme || DEFAULT_THEME);
  const paper = pickPaper(opts.paper || book.paper || DEFAULT_PAPER);
  const diagrams = opts.diagrams || book.diagrams || 'none';
  const lang = book.lang || 'en';
  const plan = planBook(songs, lang);
  const ps = paperStyle(paper);
  const t = `theme-${theme.id}`;
  const pages = [];
  const count = `${songs.length} song${songs.length === 1 ? '' : 's'}`;
  pages.push(`<article class="page cover ${t}" style="${ps}">
<div class="cover-art" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
<div class="cover-text">
<p class="cover-kicker">Songbook</p>
<h1 class="cover-title" dir="auto">${esc(book.title)}</h1>
${book.subtitle ? `<p class="cover-sub" dir="auto">${esc(book.subtitle)}</p>` : ''}
</div>
<ol class="cover-songs">${songs.map((s) => `<li dir="auto">${esc(s.meta.title)}</li>`).join('')}</ol>
<p class="cover-foot">${book.editor ? `<span class="cover-editor" dir="auto">${esc(book.editor)}</span>` : ''}<span class="cover-count">${count}</span></p>
</article>`);
  chunk(songs.map((s, i) => ({ s, i })), TOC_PER_PAGE).forEach((part, p) => {
    const n = 2 + p;
    pages.push(`<article class="page contents ${t} ${side(n)}" style="${ps}">
<header class="head"><h1 class="title">${p ? 'Contents, continued' : 'Contents'}</h1></header>
<div class="flow"><ol class="toc">${part
      .map(({ s, i }) => `<li><a href="#song-${i + 1}"><span class="t" dir="auto">${esc(s.meta.title)}</span>${s.meta.artist || s.meta.composer ? `<span class="a" dir="auto">${esc(s.meta.artist || s.meta.composer)}</span>` : ''}<span class="lead"></span><span class="n">${plan.pageOf[i]}</span></a></li>`)
      .join('')}</ol></div>
<footer class="foot"><span class="credit"></span><span class="folio">${n}</span></footer>
</article>`);
  });
  songs.forEach((song, i) => {
    const view = viewOf(song, {});
    const n = plan.pageOf[i];
    pages.push(songPage(song, { theme, paper, view, diagrams: song.options?.diagrams || diagrams, folio: String(n), id: `song-${i + 1}`, side: side(n) }));
  });
  plan.ixPages.forEach((groups, p) => {
    const n = plan.indexStart + p;
    const body = groups
      .map((g) => `<div class="ix-group"><h2 class="ix-letter">${esc(g.letter)}</h2><ul class="ix">${g.entries
        .map((e) => `<li class="ix-${e.kind}"><a href="#song-${e.song + 1}"><span class="t" dir="auto">${esc(e.text)}</span><span class="n">${e.page}</span></a></li>`)
        .join('')}</ul></div>`)
      .join('');
    pages.push(`<article class="page index ${t} ${side(n)}" style="${ps}">
<header class="head"><h1 class="title">${p ? 'Index, continued' : 'Index'}</h1><p class="ix-note">Titles in roman, first lines in italic.</p></header>
<div class="flow" data-cols="2">${body}</div>
<footer class="foot"><span class="credit"></span><span class="folio">${n}</span></footer>
</article>`);
  });
  return documentHtml({ title: book.title, lang, themes: [theme], paper, body: pages.join('\n'), webfonts: opts.webfonts !== false });
}
