// Real book: a jazz lead sheet copied out by hand. Marker title and chords,
// typewriter lyrics, a staff under the title, boxed rehearsal marks, and jazz
// chord symbols (△7, –7, ø7, °) with raised extensions.

const INK = '#121212';

export default {
  id: 'realbook',
  label: 'Jazz real book',
  mood: 'Hand-copied lead sheet: marker chords with jazz symbols, typewriter lyrics, boxed section marks.',
  fonts: ['Permanent+Marker', 'Courier+Prime:ital,wght@0,400;0,700;1,400'],
  chordStyle: 'jazz',
  webPaper: '#fdfdfb',
  css: `
.theme-realbook{--paper:#fdfdfb;--ink:${INK};--muted:#5a5a5a;--chord:${INK};--rule:#d4d4d0;
  --f-title:"Permanent Marker","Marker Felt","Comic Sans MS",cursive;--f-chord:"Permanent Marker","Marker Felt",cursive;
  --f-lyric:"Courier Prime","Courier New","Noto Sans Mono","Noto Sans Hebrew",monospace;--f-meta:"Courier Prime","Courier New",monospace;--f-label:"Permanent Marker","Marker Felt",cursive;
  --size:11pt;--chord-size:1.2em;--chord-weight:400;--title-weight:400;--q-size:.66em;--pad:14mm 15mm 10mm;--gutter:11mm;--sec-gap:1.05em}
.theme-realbook .ch .q{position:relative;top:-.5em;margin-inline-start:.04em}
.theme-realbook .ch .s{font-size:.86em}
.theme-realbook .ch{line-height:1.05;padding-bottom:.05em}
.theme-realbook .head{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"t t" "s s" "m b" "x x";align-items:end;column-gap:6mm;margin-bottom:6mm}
.theme-realbook .head::after{content:"";grid-column:1/-1;display:block;height:5.45mm;margin-top:2.6mm;background:repeating-linear-gradient(to bottom,${INK} 0,${INK} .22mm,transparent .22mm,transparent 1.3mm)}
.theme-realbook .title{grid-area:t;text-align:center;font-size:2.9em;text-transform:uppercase;letter-spacing:.03em;line-height:1.05}
.theme-realbook .subtitle{grid-area:s;text-align:center;font-style:italic;margin-top:.2em}
.theme-realbook .meta{grid-area:m;font-style:italic;font-size:.95em;margin-top:.7em;gap:.1em 1em}
.theme-realbook .meta .k{color:${INK};font-style:normal;font-weight:700;text-transform:uppercase;font-size:.82em;letter-spacing:.06em}
.theme-realbook .byline{grid-area:b;text-align:end;font-size:.95em;margin-top:.7em}
.theme-realbook .byline .artist{font-weight:700}
.theme-realbook .tp{grid-area:x}
.theme-realbook .sec-label{margin-bottom:.35em}
.theme-realbook .sec-label span{display:inline-block;border:2.3px solid ${INK};padding:.06em .38em 0;font-size:.95em;line-height:1.25;text-transform:uppercase;letter-spacing:.04em}
.theme-realbook .sec-chorus .sec-label span{background:${INK};color:var(--paper)}
.theme-realbook .sec-chorus .sec-body{padding-inline-start:.9em;border-inline-start:2.3px solid ${INK}}
.theme-realbook .sec-ref span{display:inline-block;font-family:var(--f-label);border:2.3px solid ${INK};padding:.06em .38em 0;text-transform:uppercase}
.theme-realbook .sec-ref span::before{content:"D.C. ";font-family:var(--f-meta);font-weight:700;font-size:.8em}
.theme-realbook .cmt{font-style:italic;color:${INK}}
.theme-realbook .cmt-box{border-width:2px}
.theme-realbook .line.chords-only .ch{font-size:1.4em}
.theme-realbook .line.chords-only .p{padding-inline-end:1.4em;border-inline-end:2px solid ${INK};margin-inline-end:.8em;margin-bottom:.25em}
.theme-realbook .line.chords-only .w:last-child .p:last-child{border-inline-end:6px double ${INK}}
.theme-realbook .diagrams{justify-content:center}
.theme-realbook .foot{border-top:.3mm solid ${INK};padding-top:2mm;color:${INK}}
.theme-realbook .folio{font-family:var(--f-title);font-size:1.6em;line-height:1}
.theme-realbook.cover{justify-content:center;align-items:stretch;border:3mm solid ${INK};box-shadow:inset 0 0 0 2.2mm var(--paper),inset 0 0 0 2.8mm ${INK},0 18px 40px rgba(0,0,0,.16)}
.theme-realbook .cover-text{text-align:center}
.theme-realbook .cover-kicker{font-family:var(--f-meta);font-weight:700;text-transform:uppercase;letter-spacing:.5em;font-size:1.1em;margin-bottom:6mm}
.theme-realbook .cover-title{font-family:var(--f-title);font-weight:400;font-size:5.4em;line-height:.98;text-transform:uppercase}
.theme-realbook .cover-sub{font-family:var(--f-meta);font-style:italic;font-size:1.3em;margin-top:6mm}
.theme-realbook .cover-art{order:2;height:12mm;margin:12mm 0 10mm;display:flex;flex-direction:column;justify-content:space-between}
.theme-realbook .cover-art span{display:block;height:.45mm;background:${INK}}
.theme-realbook .cover-text{order:1}
.theme-realbook .cover-songs{order:3;list-style:none;columns:2;column-gap:12mm;font-family:var(--f-title);font-size:1.15em;line-height:1.7;text-transform:uppercase;text-align:center}
.theme-realbook .cover-foot{order:4;margin-top:10mm;display:flex;justify-content:space-between;font-family:var(--f-meta);font-weight:700;text-transform:uppercase;letter-spacing:.12em;font-size:.95em}
.theme-realbook.contents .head,.theme-realbook.index .head{display:block;margin-bottom:6mm}
.theme-realbook.contents .head::after,.theme-realbook.index .head::after{margin-top:3mm}
.theme-realbook.contents .title,.theme-realbook.index .title{font-size:2.6em}
.theme-realbook .toc li{padding:.38em 0;border-bottom:.2mm solid var(--rule)}
.theme-realbook .toc .t{font-family:var(--f-title);text-transform:uppercase;font-size:1.12em}
.theme-realbook .toc .a{font-style:italic;color:var(--muted)}
.theme-realbook .toc .lead{border:0}
.theme-realbook .toc .n{font-family:var(--f-title);font-size:1.25em}
.theme-realbook .ix-note{text-align:center;font-style:italic;color:var(--muted);margin-top:.4em}
.theme-realbook .ix-letter{display:inline-block;font-family:var(--f-label);font-weight:400;border:2.3px solid ${INK};padding:.04em .34em 0;font-size:1.15em;line-height:1.2;margin:.5em 0 .3em}
.theme-realbook .ix li{padding:.06em 0}
.theme-realbook .ix .ix-title .t{font-weight:700;text-transform:uppercase}
`,
};
