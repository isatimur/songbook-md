// Worship: the clean sheet a music team reads from a stand or a screen.
// One very legible typeface, big lyrics, blue chords, colour-coded section
// pills and a tinted chorus. On the phone view it turns into a dark
// projection screen.

const INK = '#0f1a2a';
const BLUE = '#1452c8';
const AMBER = '#a14a00';

export default {
  id: 'worship',
  label: 'Worship projection',
  mood: 'Clean and very legible: big lyrics, blue chords, colour-coded sections. Dark screen on the phone view.',
  fonts: ['Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400'],
  chordStyle: 'plain',
  webPaper: '#0b1220',
  css: `
.theme-worship{--paper:#ffffff;--ink:${INK};--muted:#56637a;--chord:${BLUE};--rule:#dfe5ef;--chorus-bg:#eff4fd;--pill:#e6ecf6;
  --f-title:"Atkinson Hyperlegible","Verdana","Noto Sans","Noto Sans Hebrew","Noto Sans Arabic",sans-serif;--f-lyric:var(--f-title);--f-chord:var(--f-title);--f-meta:var(--f-title);--f-label:var(--f-title);
  --size:12.4pt;--chord-size:.86em;--pad:0 15mm 10mm;--gutter:10mm;--sec-gap:1.05em;--dg-dot:${INK}}
.theme-worship.web,.theme-worship.webpage,.theme-worship.web-toc{--paper:#0b1220;--ink:#f2f5fa;--muted:#9eabc0;--chord:#83b8ff;--rule:#24324a;--chorus-bg:#131f36;--pill:#1b2944;--dg-dot:#f2f5fa}
.theme-worship .head{padding-top:12mm;margin-bottom:5mm}
.theme-worship.page:not(.webpage) .head::before{content:"";position:absolute;top:0;left:-15mm;right:-15mm;height:3.2mm;background:${BLUE}}
.theme-worship .title{font-size:2.5em;letter-spacing:-.01em}
.theme-worship .subtitle{font-size:1.1em;color:var(--muted);margin-top:.2em}
.theme-worship .byline{color:var(--muted);margin-top:.25em}
.theme-worship .meta{margin-top:.7em;gap:.35em .45em;font-size:.86em}
.theme-worship .meta li{background:var(--pill);border-radius:99px;padding:.22em .75em}
.theme-worship .meta .k{font-weight:400}
.theme-worship .meta .v{font-weight:700}
.theme-worship .line{line-height:1.22}
.theme-worship .line+.line{margin-top:.18em}
.theme-worship .sec-label{margin-bottom:.35em}
.theme-worship .sec-label span{display:inline-block;font-size:.66em;font-weight:700;letter-spacing:.12em;text-transform:uppercase;padding:.3em .8em .25em;border-radius:99px;background:var(--pill);color:var(--muted)}
.theme-worship .sec-chorus .sec-label span{background:${BLUE};color:#fff}
.theme-worship .sec-bridge .sec-label span{background:#fbead9;color:${AMBER}}
.theme-worship.webpage .sec-bridge .sec-label span{background:#3a2611;color:#ffc58a}
.theme-worship .sec-chorus .sec-body{background:var(--chorus-bg);border-inline-start:1.2mm solid ${BLUE};border-radius:0 2mm 2mm 0;padding:.45em .8em .55em}
.theme-worship .sec-ref span{display:inline-block;font-size:.72em;font-weight:700;letter-spacing:.12em;text-transform:uppercase;padding:.3em .8em .25em;border-radius:99px;border:1.5px solid ${BLUE};color:var(--chord)}
.theme-worship .sec-ref span::before{content:"Repeat ";font-weight:400}
.theme-worship .cmt{font-size:.9em}
.theme-worship .tab{background:var(--chorus-bg);padding:.4em .6em;border-radius:1.5mm}
.theme-worship .diagrams{padding:.5em .7em;border:1px solid var(--rule);border-radius:2mm}
.theme-worship .foot{border-top:1px solid var(--rule);padding-top:2.5mm}
.theme-worship .folio{font-weight:700;color:var(--ink)}
.theme-worship.cover{--ink:#f4f7fc;--muted:#a9b6cc;background:${INK};color:#f4f7fc;justify-content:flex-end;--pad:20mm 18mm 18mm}
.theme-worship .cover-art{position:absolute;inset:0;background:radial-gradient(120mm 120mm at 78% 22%,rgba(64,140,255,.55),rgba(20,82,200,.18) 55%,transparent 72%)}
.theme-worship .cover-text,.theme-worship .cover-songs,.theme-worship .cover-foot{position:relative}
.theme-worship .cover-kicker{font-size:.9em;font-weight:700;letter-spacing:.3em;text-transform:uppercase;color:#83b8ff}
.theme-worship .cover-title{font-family:var(--f-title);font-size:5em;line-height:1;letter-spacing:-.02em;margin-top:4mm}
.theme-worship .cover-sub{font-size:1.4em;color:#c9d4e6;margin-top:5mm;max-width:150mm}
.theme-worship .cover-songs{list-style:none;margin-top:14mm;padding-top:6mm;border-top:1px solid #2b3a57;columns:2;column-gap:10mm;font-size:1.05em;line-height:1.75;color:#dfe6f2}
.theme-worship .cover-foot{display:flex;justify-content:space-between;margin-top:8mm;font-size:.9em;color:#a9b6cc}
.theme-worship.contents .head,.theme-worship.index .head{margin-bottom:8mm}
.theme-worship .toc li{padding:.5em 0;border-bottom:1px solid var(--rule)}
.theme-worship .toc .t{font-weight:700;font-size:1.08em}
.theme-worship .toc .a{color:var(--muted);font-size:.9em}
.theme-worship .toc .lead{border:0}
.theme-worship .toc .n{font-weight:700;color:var(--chord)}
.theme-worship .ix-note{color:var(--muted);margin-top:.3em;font-size:.9em}
.theme-worship .ix-letter{font-size:1.2em;color:var(--chord);border-bottom:1px solid var(--rule);margin:.5em 0 .25em;padding-bottom:.1em}
.theme-worship .ix li{padding:.1em 0;font-size:.94em}
.theme-worship .ix .n{font-weight:700}
`,
};
