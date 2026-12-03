// The phone view: one HTML file for a song or a whole songbook, with
// transpose buttons per song, auto-scroll, and text size controls.
// The transpose code is the engine's own (makeChords), embedded as source.

import { esc, langDir } from './text.mjs';
import { makeChords, chords } from './chords.mjs';
import { songChords } from './chordpro.mjs';
import { pickTheme, fontLink, viewOf, headHtml, sectionsHtml, diagramsHtml, diagramFigure, shownChord, FIT_SCRIPT } from './render.mjs';
import { DEFAULT_THEME } from '../themes/index.mjs';

const WEB_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%;scroll-padding-top:12px}
body.web{background:var(--paper);color:var(--ink);min-height:100vh;padding-bottom:96px}
.web .page{position:relative;width:auto;height:auto;max-width:46rem;margin:0 auto;display:block;overflow:visible;
  background:var(--paper);color:var(--ink);font-family:var(--f-lyric);font-size:calc(var(--web-scale,1) * var(--web-size,17px));line-height:1.32;
  padding:28px 18px 36px;overflow-wrap:anywhere;box-shadow:none}
.web .page+.page{border-top:1px solid var(--rule,rgba(0,0,0,.15))}
.web .head{position:relative}
.web .title{font-family:var(--f-title);font-weight:var(--title-weight,700);line-height:1.04}
.web .byline,.web .subtitle{font-family:var(--f-meta,var(--f-lyric))}
.web .meta{list-style:none;display:flex;flex-wrap:wrap;gap:.2em 1.1em;font-family:var(--f-meta,var(--f-lyric))}
.web .meta .k{color:var(--muted)}
.web .sec{margin-bottom:var(--sec-gap,1em)}
.web .sec-label{font-family:var(--f-label,var(--f-meta))}
.web .line{display:flex;flex-wrap:wrap;align-items:flex-end;padding-inline-start:1.1em}
.web .line>.w:first-child{margin-inline-start:-1.1em}
.web .line.plain{display:block;white-space:pre-wrap;padding-inline-start:1.1em;text-indent:-1.1em}
.web .line.chords-only{padding-inline-start:0}
.web .line.chords-only>.w:first-child{margin-inline-start:0}
.web .w{display:inline-flex;align-items:flex-end;white-space:nowrap}
.web .p{display:inline-flex;flex-direction:column}
.web .ch{display:block;min-height:1.12em;line-height:1.12;padding-inline-end:.32em;white-space:nowrap;font-family:var(--f-chord);font-weight:var(--chord-weight,700);color:var(--chord);font-size:var(--chord-size,.9em);font-style:normal}
.web .ch .q{font-size:var(--q-size,1em)}
.web .ch.an{font-style:italic;font-weight:400;color:var(--muted)}
.web .ly{white-space:pre}
.web .ly:empty::before{content:"\\200b"}
.web .p.gap .ly::after{content:"-";color:var(--muted)}
.web .line.chords-only .p{margin-inline-end:.7em}
.web .blank{height:.55em}
.web .cmt{font-style:italic;color:var(--muted);margin:.15em 0}
.web .cmt-box{font-style:normal;display:inline-block;border:1px solid currentColor;padding:.05em .45em}
.web .cmt-unknown{font-style:normal}
.web .tab{font-family:"Cousine","Courier New",ui-monospace,monospace;font-size:.74em;line-height:1.22;white-space:pre;overflow-x:auto}
.web .diagrams{display:flex;flex-wrap:wrap;gap:.35em 1em;margin:.4em 0 1em}
.web .dg{display:flex;flex-direction:column;align-items:center;gap:.1em;color:var(--dg-ink,var(--ink))}
.web .dg-name{font-family:var(--f-chord);font-weight:var(--chord-weight,700);font-size:.86em;color:var(--chord)}
.web .dg svg{width:var(--dg-w,3.3em);height:auto;overflow:visible}
.web .dg line{stroke:currentColor;stroke-width:.9}
.web .dg line.nut{stroke-width:3}
.web .dg .dot{fill:var(--dg-dot,currentColor)}
.web .dg .open{fill:none;stroke:currentColor}
.web .dg .mute{stroke:currentColor;stroke-width:1.2;fill:none}
.web .dg .fr{font:600 8px/1 system-ui,sans-serif;fill:currentColor}
.web .dg-none{display:grid;place-items:center;width:var(--dg-w,3.3em);aspect-ratio:72/67;border:1px dashed currentColor;border-radius:3px;text-align:center;color:var(--muted);padding:.15em}
.web .dg-none span{font:500 .5em/1.15 system-ui,-apple-system,"Segoe UI",sans-serif}
.tp{display:flex;align-items:center;gap:6px;margin-top:12px;font:600 15px/1 system-ui,-apple-system,"Segoe UI",sans-serif}
.tp output{min-width:4.6em;text-align:center;color:var(--ink)}
.tp output small{display:block;font-weight:400;font-size:12px;color:var(--muted);margin-top:3px}
.ctl{appearance:none;border:1.5px solid currentColor;background:transparent;color:var(--ink);font:600 16px/1 system-ui,-apple-system,"Segoe UI",sans-serif;min-width:44px;height:44px;border-radius:22px;padding:0 12px;cursor:pointer}
.ctl:focus-visible,.web a:focus-visible{outline:3px solid var(--chord);outline-offset:2px}
.ctl[aria-pressed="true"]{background:var(--ink);color:var(--paper)}
.dock{position:fixed;left:0;right:0;bottom:0;display:flex;justify-content:center;gap:8px;flex-wrap:wrap;padding:10px 12px calc(10px + env(safe-area-inset-bottom));
  background:var(--paper);border-top:1px solid var(--rule,rgba(0,0,0,.15));color:var(--ink);z-index:5}
.dock .speed{font:500 13px/44px system-ui,sans-serif;color:var(--muted);min-width:3.2em;text-align:center}
.web-toc{max-width:46rem;margin:0 auto;padding:28px 18px 8px;font-family:var(--f-meta,var(--f-lyric));color:var(--ink)}
.web-toc h1{font-family:var(--f-title);font-size:2em;line-height:1.05}
.web-toc p{color:var(--muted);margin-top:.3em}
.web-toc ol{margin:1em 0 0;padding-inline-start:1.4em;columns:2 14em;gap:1.5em}
.web-toc a{color:inherit}
.skip{position:absolute;left:-999px;top:8px}
.skip:focus{left:8px;z-index:9;background:var(--paper);color:var(--ink);padding:8px 12px}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}`;

const WEB_SCRIPT = `
var C=(MAKE_CHORDS)();
function paint(el,parts){el.textContent='';parts.forEach(function(p){var s=document.createElement('span');s.className=p[0];s.textContent=p[1];el.appendChild(s);});}
var store={};document.querySelectorAll('#dg-store figure').forEach(function(f){store[f.getAttribute('data-n')]=f;});
document.querySelectorAll('.song[data-key]').forEach(function(song){
  var base=C.parseKey(song.getAttribute('data-key'));var style=song.getAttribute('data-style')||'plain';var shift=0;
  var out=song.querySelector('.tp output');var chs=song.querySelectorAll('.ch[data-c]');
  var dg=song.querySelector('.diagrams');var dg0=dg?[].slice.call(dg.childNodes):[];var inst=dg&&dg.querySelector('.uke')?'u':'g';
  chs.forEach(function(el){el.setAttribute('data-o',el.getAttribute('data-c'));});
  function shapes(names){if(!dg)return;dg.textContent='';
    if(!shift){dg0.forEach(function(n){dg.appendChild(n);});return;}
    names.forEach(function(n){var f=store[inst+'|'+n];if(f)dg.appendChild(f.cloneNode(true));});}
  function set(n){shift=((n+6)%12+12)%12-6;var key=C.shiftKey(base,shift);var names=[];
    chs.forEach(function(el){var o=el.getAttribute('data-o');var name=shift?C.transpose(o,shift,key):o;el.setAttribute('data-c',name);paint(el,C.display(name,style));if(C.parse(name)&&names.indexOf(name)<0)names.push(name);});
    shapes(names);
    if(out){out.firstChild.textContent=key?key.name:'';out.querySelector('small').textContent=shift?(shift>0?'+':'')+shift+' semitone'+(Math.abs(shift)>1?'s':''):'as written';}
    window.dispatchEvent(new Event('beforeprint'));}
  song.querySelectorAll('[data-t]').forEach(function(b){b.addEventListener('click',function(){var d=b.getAttribute('data-t');set(d==='0'?0:shift+Number(d));});});
});
(function(){var root=document.documentElement;var size=1;var speed=Number(localStorage.getItem('sb-speed'))||30;var on=false;var last=0;var acc=0;var lock=null;
var play=document.getElementById('play');var sp=document.getElementById('speed');
function showSpeed(){sp.textContent=speed+' px/s';localStorage.setItem('sb-speed',String(speed));}
function step(t){if(!on)return;if(last){acc+=speed*(t-last)/1000;var px=Math.floor(acc);if(px){acc-=px;window.scrollBy(0,px);}}last=t;
if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2){toggle(false);return;}requestAnimationFrame(step);}
function toggle(v){on=v;last=0;acc=0;play.setAttribute('aria-pressed',String(on));play.textContent=on?'Pause':'Scroll';
if(on){requestAnimationFrame(step);if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){lock=l;}).catch(function(){});}else if(lock){lock.release().catch(function(){});lock=null;}}
play.addEventListener('click',function(){toggle(!on);});
document.getElementById('slower').addEventListener('click',function(){speed=Math.max(5,speed-5);showSpeed();});
document.getElementById('faster').addEventListener('click',function(){speed=Math.min(200,speed+5);showSpeed();});
document.getElementById('smaller').addEventListener('click',function(){size=Math.max(.7,Math.round((size-.1)*10)/10);root.style.setProperty('--web-scale',String(size));window.dispatchEvent(new Event('beforeprint'));});
document.getElementById('bigger').addEventListener('click',function(){size=Math.min(1.8,Math.round((size+.1)*10)/10);root.style.setProperty('--web-scale',String(size));window.dispatchEvent(new Event('beforeprint'));});
addEventListener('keydown',function(e){if(e.key===' '&&e.target===document.body){e.preventDefault();toggle(!on);}});
showSpeed();})();`;

const instrumentOf = (song, opts) => opts.diagrams || song.options?.diagrams || 'none';

/**
 * Every diagram the transpose buttons can ask for, once per page: for each
 * song with diagrams, each chord in each of the other eleven keys, spelled the
 * way the page script spells it.
 */
function diagramStore(songs, theme, optsFor) {
  const style = theme.chordStyle || 'plain';
  const seen = new Map();
  songs.forEach((song) => {
    const opts = optsFor(song);
    const instrument = instrumentOf(song, opts);
    const view = viewOf(song, opts);
    if (instrument === 'none' || view.nashville || !view.shapes) return;
    const shown = [...new Set(songChords(song).filter((c) => chords.parse(c)).map((c) => shownChord(c, view)))];
    for (let shift = -6; shift <= 5; shift++) {
      if (!shift) continue;
      const key = chords.shiftKey(view.shapes, shift);
      for (const c of shown) {
        const name = chords.transpose(c, shift, key);
        const id = `${instrument === 'ukulele' ? 'u' : 'g'}|${name}`;
        if (!seen.has(id)) seen.set(id, diagramFigure(name, instrument, style, [], ` data-n="${esc(id)}"`));
      }
    }
  });
  return seen.size ? `<div id="dg-store" hidden>${[...seen.values()].join('')}</div>` : '';
}

function songArticle(song, theme, i, opts) {
  const view = viewOf(song, opts);
  const style = theme.chordStyle || 'plain';
  const key = view.shapes ? view.shapes.name : '';
  const tp = key && !view.nashville
    ? `<div class="tp" role="group" aria-label="Transpose ${esc(song.meta.title)}"><button class="ctl" type="button" data-t="-1" aria-label="Down a semitone">−</button><output aria-live="polite">${esc(key)}<small>as written</small></output><button class="ctl" type="button" data-t="1" aria-label="Up a semitone">+</button><button class="ctl" type="button" data-t="0">Reset</button></div>`
    : '';
  return `<article class="page song webpage theme-${theme.id}" id="song-${i + 1}"${key && !view.nashville ? ` data-key="${esc(key)}"` : ''} data-style="${esc(style)}"${song.meta.lang ? ` lang="${esc(song.meta.lang)}"` : ''}>
${headHtml(song, view, tp)}
${diagramsHtml(song, view, instrumentOf(song, opts), style)}
<div class="flow">
${sectionsHtml(song, view, style)}
</div>
</article>`;
}

/** Render a song, or a songbook's songs, as one phone-friendly page. */
export function renderWeb({ title, lang, songs, book }, opts = {}) {
  const theme = pickTheme(opts.theme || book?.theme || songs[0]?.options?.theme || DEFAULT_THEME);
  // In a book, a song's own diagrams setting wins over the book's.
  const optsFor = (song) => (book ? { diagrams: song.options?.diagrams || opts.diagrams || book.diagrams } : opts);
  const toc = book
    ? `<nav class="web-toc theme-${theme.id}" aria-label="Songs"><h1 dir="auto">${esc(book.title)}</h1>${book.subtitle ? `<p dir="auto">${esc(book.subtitle)}</p>` : ''}<ol>${songs
        .map((s, i) => `<li><a href="#song-${i + 1}" dir="auto">${esc(s.meta.title)}</a></li>`)
        .join('')}</ol></nav>`
    : '';
  // A function replacement: the source holds "$1", which a string replacement would expand.
  const script = WEB_SCRIPT.replace('MAKE_CHORDS', () => makeChords.toString());
  return `<!doctype html>
<html lang="${esc(lang || 'en')}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="${esc(theme.webPaper || '#ffffff')}">
<title>${esc(title)}</title>
${opts.webfonts !== false ? fontLink([theme]) : ''}
<style>
${WEB_CSS}
${theme.css}
</style>
</head>
<body class="web theme-${theme.id}">
<a class="skip" href="#song-1">Skip to the song</a>
${toc}
<main>
${songs.map((s, i) => songArticle(s, theme, i, optsFor(s))).join('\n')}
</main>
${diagramStore(songs, theme, optsFor)}
<nav class="dock" aria-label="Playing controls">
<button class="ctl" type="button" id="play" aria-pressed="false">Scroll</button>
<button class="ctl" type="button" id="slower" aria-label="Scroll slower">−</button><span class="speed" id="speed" aria-live="polite"></span><button class="ctl" type="button" id="faster" aria-label="Scroll faster">+</button>
<button class="ctl" type="button" id="smaller" aria-label="Smaller text">A−</button><button class="ctl" type="button" id="bigger" aria-label="Bigger text">A+</button>
</nav>
<script>${FIT_SCRIPT}</script>
<script>${script}</script>
</body>
</html>
`;
}
