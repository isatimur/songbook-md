// Minimal: a modern Swiss sheet. Light grotesk title, mono chords and
// labels, hairlines, a two-column header with the key set large, and one
// vermilion mark.

const INK = '#0b0b0b';
const RED = '#ff3b00';

export default {
  id: 'minimal',
  label: 'Modern minimal',
  mood: 'Swiss and quiet: light grotesk title, mono chords, hairlines, one vermilion mark.',
  fonts: ['Geist:wght@300;400;600', 'Geist+Mono:wght@400;600'],
  chordStyle: 'plain',
  webPaper: '#ffffff',
  css: `
.theme-minimal{--paper:#ffffff;--ink:${INK};--muted:#767676;--chord:${INK};--rule:#e3e3e3;
  --f-title:"Geist","Helvetica Neue",Arial,"Noto Sans Hebrew","Noto Sans Arabic",sans-serif;--f-lyric:var(--f-title);
  --f-chord:"Geist Mono","SF Mono",Menlo,monospace;--f-meta:"Geist Mono","SF Mono",Menlo,monospace;--f-label:var(--f-meta);
  --size:10.6pt;--chord-size:.8em;--chord-weight:600;--title-weight:300;--pad:16mm 16mm 11mm;--gutter:12mm;--sec-gap:1.15em;--dg-dot:${INK}}
.theme-minimal .head{display:grid;grid-template-columns:1fr auto;grid-template-areas:"t m" "s m" "b m" "x x";column-gap:10mm;align-items:start;padding-bottom:6mm;margin-bottom:7mm;border-bottom:.25mm solid ${INK}}
.theme-minimal .title{grid-area:t;font-size:3.1em;letter-spacing:-.035em;line-height:1}
.theme-minimal .subtitle{grid-area:s;font-size:1.1em;color:var(--muted);margin-top:.35em}
.theme-minimal .byline{grid-area:b;font-family:var(--f-meta);font-size:.74em;text-transform:uppercase;letter-spacing:.08em;margin-top:1.1em;color:var(--muted)}
.theme-minimal .byline .artist{color:${INK}}
.theme-minimal .meta{grid-area:m;flex-direction:column;gap:.5em;font-size:.72em;text-transform:uppercase;letter-spacing:.08em;text-align:end;padding-top:.4em}
.theme-minimal .meta li{display:flex;flex-direction:column;align-items:flex-end}
.theme-minimal .meta .v{font-size:1.5em;letter-spacing:0;text-transform:none;font-weight:600;color:${INK}}
.theme-minimal .meta li:first-child .v{font-family:var(--f-title);font-weight:300;font-size:3.4em;line-height:.95;letter-spacing:-.03em}
.theme-minimal .tp{grid-area:x}
.theme-minimal .sec-label{font-size:.66em;text-transform:uppercase;letter-spacing:.16em;color:var(--muted);margin-bottom:.55em}
.theme-minimal .sec-label span::before{content:"";display:inline-block;width:.62em;height:.62em;background:${RED};margin-inline-end:.7em;vertical-align:.02em}
.theme-minimal .sec-chorus .sec-body{border-inline-start:.25mm solid ${INK};padding-inline-start:1.1em}
.theme-minimal .sec-chorus .sec-label{color:${INK}}
.theme-minimal .sec-ref span{font-family:var(--f-meta);font-size:.66em;text-transform:uppercase;letter-spacing:.16em}
.theme-minimal .sec-ref span::before{content:"↺  ";color:${RED}}
.theme-minimal .cmt{font-style:normal;font-family:var(--f-meta);font-size:.74em;letter-spacing:.02em}
.theme-minimal .tab{font-size:.74em;color:#2b2b2b}
.theme-minimal .diagrams{gap:.4em 1.2em;margin-bottom:1.4em}
.theme-minimal .dg{color:#3a3a3a}
.theme-minimal .dg-name{font-size:.78em}
.theme-minimal .foot{font-family:var(--f-meta);font-size:.62em;text-transform:uppercase;letter-spacing:.08em;border-top:.25mm solid ${INK};padding-top:2.5mm}
.theme-minimal .folio{color:${INK};font-weight:600}
.theme-minimal.cover{justify-content:flex-end;--pad:18mm 18mm 16mm}
.theme-minimal .cover-art span{display:none}
.theme-minimal .cover-art span:first-child{display:block;position:absolute;top:22mm;right:20mm;width:46mm;height:46mm;border-radius:50%;background:${RED}}
.theme-minimal .cover-kicker{font-family:var(--f-meta);font-size:.8em;text-transform:uppercase;letter-spacing:.2em;color:var(--muted)}
.theme-minimal .cover-title{font-family:var(--f-title);font-weight:300;font-size:6em;letter-spacing:-.045em;line-height:.95;margin-top:4mm}
.theme-minimal .cover-sub{font-size:1.4em;color:var(--muted);margin-top:6mm;max-width:140mm;line-height:1.3}
.theme-minimal .cover-songs{list-style:none;counter-reset:s;columns:2;column-gap:12mm;margin-top:16mm;padding-top:5mm;border-top:.25mm solid ${INK};font-size:.95em;line-height:1.9}
.theme-minimal .cover-songs li{counter-increment:s}
.theme-minimal .cover-songs li::before{content:counter(s,decimal-leading-zero);font-family:var(--f-meta);font-size:.78em;color:var(--muted);margin-inline-end:1em}
.theme-minimal .cover-foot{display:flex;justify-content:space-between;margin-top:8mm;font-family:var(--f-meta);font-size:.72em;text-transform:uppercase;letter-spacing:.1em}
.theme-minimal.contents .head,.theme-minimal.index .head{display:block}
.theme-minimal .toc{counter-reset:s}
.theme-minimal .toc li{counter-increment:s;padding:.55em 0;border-bottom:.2mm solid var(--rule)}
.theme-minimal .toc a::before{content:counter(s,decimal-leading-zero);font-family:var(--f-meta);font-size:.75em;color:var(--muted);min-width:2.4em}
.theme-minimal .toc .t{font-size:1.15em}
.theme-minimal .toc .a{font-family:var(--f-meta);font-size:.7em;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.theme-minimal .toc .lead{border:0}
.theme-minimal .toc .n{font-family:var(--f-meta);font-weight:600}
.theme-minimal .ix-note{font-family:var(--f-meta);font-size:.7em;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-top:.8em}
.theme-minimal .ix-letter{font-weight:300;font-size:1.9em;letter-spacing:-.03em;margin:.35em 0 .15em}
.theme-minimal .ix li{padding:.12em 0;font-size:.95em;border-bottom:.2mm solid var(--rule)}
.theme-minimal .ix .n{font-family:var(--f-meta);font-size:.85em}
`,
};
