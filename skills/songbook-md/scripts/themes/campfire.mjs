// Campfire: a hand-written page from a notebook passed round the fire.
// Marker title on a yellow highlighter stroke, felt-tip lyrics, chords in
// flame-red pen, a dot grid, and a doodled fire on the songbook cover.

const INK = '#22303c';
const RED = '#d6331f';
const PINE = '#2c6a4d';
const DOTS = '#bcc8c3';
const HI = '#ffe36e';

export default {
  id: 'campfire',
  label: 'Campfire notebook',
  mood: 'Hand-written: marker title, felt-tip lyrics, red-pen chords on a dot grid. Warm and loose.',
  fonts: ['Caveat+Brush', 'Patrick+Hand', 'Caveat:wght@500;700'],
  chordStyle: 'plain',
  webPaper: '#f6f7f2',
  css: `
.theme-campfire{--paper:#f6f7f2;--ink:${INK};--muted:#56646e;--chord:${RED};--rule:#cfd8d4;
  --f-title:"Caveat Brush","Patrick Hand","Segoe Print","Bradley Hand",cursive;--f-lyric:"Patrick Hand","Segoe Print","Bradley Hand","Noto Sans Hebrew","Noto Sans Arabic",cursive;
  --f-chord:"Caveat","Segoe Print","Bradley Hand",cursive;--f-meta:"Caveat","Segoe Print",cursive;--f-label:"Caveat Brush","Segoe Print",cursive;
  --size:12.6pt;--chord-size:1.16em;--title-weight:400;--pad:15mm 15mm 10mm 21mm;--gutter:10mm;--sec-gap:.95em;--dg-dot:${INK};
  background-image:radial-gradient(circle,${DOTS} .55px,transparent .8px);background-size:5mm 5mm;background-position:2.5mm 2.5mm}
.theme-campfire.page:not(.webpage):not(.cover)::before{content:"";position:absolute;top:0;bottom:0;left:13mm;border-left:.35mm solid #9fc3e3;box-shadow:.9mm 0 0 #c9dcef}
.theme-campfire .head{margin-bottom:4mm}
.theme-campfire .title{display:inline;font-size:3.05em;line-height:1.15;background:linear-gradient(transparent 52%,${HI} 52%,${HI} 86%,transparent 86%);-webkit-box-decoration-break:clone;box-decoration-break:clone;padding:0 .14em;margin-inline-start:-.14em}
.theme-campfire .subtitle{font-family:var(--f-meta);font-size:1.3em;margin-top:.2em}
.theme-campfire .byline{font-family:var(--f-meta);font-size:1.35em;color:var(--muted);margin-top:.15em}
.theme-campfire .meta{margin-top:.55em;font-size:1.12em;gap:.35em .55em}
.theme-campfire .meta li{border:1.6px solid ${INK};border-radius:255px 18px 225px 18px/18px 225px 18px 255px;padding:0 .55em .05em}
.theme-campfire .meta .k{color:${PINE}}
.theme-campfire .ly{font-size:1em}
.theme-campfire .sec-label{font-size:1.28em;color:${PINE};margin-bottom:.05em}
.theme-campfire .sec-label span{text-decoration:underline wavy ${PINE};text-decoration-thickness:1px;text-underline-offset:.22em}
.theme-campfire .sec-chorus .sec-body{border-inline-start:2.4px solid ${PINE};border-radius:2px 14px 14px 2px/40% 60% 50% 50%;padding-inline-start:.8em;margin-inline-start:.1em}
.theme-campfire .sec-bridge .sec-body{border-inline-start:2px dashed ${PINE};padding-inline-start:.8em}
.theme-campfire .sec-ref{font-family:var(--f-label);font-size:1.28em;color:${PINE}}
.theme-campfire .sec-ref span::before{content:"↻ ";color:${RED}}
.theme-campfire .cmt{font-family:var(--f-meta);font-size:1.18em;color:${PINE};font-style:normal}
.theme-campfire .cmt-box{border-radius:255px 18px 225px 18px/18px 225px 18px 255px;border-width:1.6px}
.theme-campfire .tab{background:rgba(255,255,255,.7);padding:.3em .5em;border-radius:3px}
.theme-campfire .diagrams{gap:.3em 1.1em}
.theme-campfire .dg-name{font-size:1.05em}
.theme-campfire .foot{font-family:var(--f-meta);font-size:.95em}
.theme-campfire .folio{font-family:var(--f-label);font-size:1.3em;color:${RED}}
.theme-campfire.cover{align-items:center;text-align:center;justify-content:center;gap:6mm}
.theme-campfire .cover-art{position:relative;width:64mm;height:56mm;flex:none}
.theme-campfire .cover-art span{position:absolute;display:block}
.theme-campfire .cover-art span:nth-child(-n+3){aspect-ratio:1;border-radius:50% 0 50% 50%;transform:rotate(-45deg);transform-origin:center}
.theme-campfire .cover-art span:nth-child(1){width:27mm;left:18.5mm;bottom:15mm;background:${RED}}
.theme-campfire .cover-art span:nth-child(2){width:17mm;left:23.5mm;bottom:14mm;background:#f08a24}
.theme-campfire .cover-art span:nth-child(3){width:8.5mm;left:27.75mm;bottom:14mm;background:#ffd23f}
.theme-campfire .cover-art span:nth-child(4),.theme-campfire .cover-art span:nth-child(5){width:50mm;height:6.5mm;left:7mm;bottom:7mm;background:#6d4c33;border-radius:3.25mm;border:1.4px solid ${INK}}
.theme-campfire .cover-art span:nth-child(4){transform:rotate(14deg)}
.theme-campfire .cover-art span:nth-child(5){transform:rotate(-14deg)}
.theme-campfire .cover-kicker{font-family:var(--f-meta);font-size:1.6em;color:${PINE};letter-spacing:.04em}
.theme-campfire .cover-title{font-family:var(--f-title);font-weight:400;font-size:4.6em;line-height:1.08;display:inline;background:linear-gradient(transparent 55%,${HI} 55%,${HI} 88%,transparent 88%);-webkit-box-decoration-break:clone;box-decoration-break:clone;padding:0 .1em}
.theme-campfire .cover-sub{font-family:var(--f-meta);font-size:1.6em;margin-top:.4em;color:var(--muted)}
.theme-campfire .cover-songs{list-style:none;font-family:var(--f-meta);font-size:1.25em;columns:2;column-gap:12mm;text-align:start;max-width:150mm}
.theme-campfire .cover-songs li::before{content:"♪ ";color:${RED}}
.theme-campfire .cover-foot{display:flex;gap:1em;justify-content:center;font-family:var(--f-meta);font-size:1.3em;color:var(--muted)}
.theme-campfire .cover-count{color:${RED}}
.theme-campfire.contents .title,.theme-campfire.index .title{font-size:2.7em}
.theme-campfire.contents .head,.theme-campfire.index .head{margin-bottom:7mm}
.theme-campfire .toc li{font-size:1.2em;padding:.32em 0}
.theme-campfire .toc .a{font-family:var(--f-meta);color:var(--muted);font-size:.95em}
.theme-campfire .toc .n{font-family:var(--f-label);color:${RED};font-size:1.15em}
.theme-campfire .toc .lead{border-bottom-color:${DOTS}}
.theme-campfire .ix-note{font-family:var(--f-meta);color:var(--muted);font-size:1.1em;margin-top:.3em}
.theme-campfire .ix-letter{font-family:var(--f-label);font-weight:400;color:${RED};font-size:1.6em;line-height:1.1;margin-top:.2em}
.theme-campfire .ix li{padding:.08em 0}
.theme-campfire .ix .n{color:${PINE}}
`,
};
