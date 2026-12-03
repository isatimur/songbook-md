// Zine: a photocopied folk zine. Fat display caps on a black block with a
// pink misprint, typewriter lyrics, chords on fluorescent pink stickers,
// strips of black tape for section names and a halftone chorus.

const INK = '#141414';
const PINK = '#ff3e8a';
const PAPER = '#fbfbf8';

export default {
  id: 'zine',
  label: 'Folk zine',
  mood: 'Photocopied zine: fat caps on black, typewriter lyrics, pink chord stickers, tape labels.',
  fonts: ['Bowlby+One+SC', 'Special+Elite', 'Space+Mono:wght@400;700'],
  chordStyle: 'plain',
  webPaper: PAPER,
  css: `
.theme-zine{--paper:${PAPER};--ink:${INK};--muted:#4b4b4b;--chord:${INK};--rule:#cfcfcb;
  --f-title:"Bowlby One SC","Arial Black","Impact",sans-serif;--f-lyric:"Special Elite","American Typewriter","Courier New","Noto Sans Hebrew",monospace;
  --f-chord:"Space Mono","Courier New",monospace;--f-meta:"Space Mono","Courier New",monospace;--f-label:"Space Mono","Courier New",monospace;
  --size:11.2pt;--chord-size:.8em;--pad:14mm 15mm 10mm;--gutter:10mm;--sec-gap:1.1em;--dg-dot:${INK};
  background-image:radial-gradient(rgba(20,20,20,.07) .5px,transparent .8px),radial-gradient(rgba(20,20,20,.05) .6px,transparent .9px);background-size:3.1mm 3.1mm,4.7mm 4.7mm;background-position:0 0,1.3mm 2.1mm}
.theme-zine .head{margin-bottom:5mm}
.theme-zine .title{display:inline;font-weight:400;font-size:2.6em;line-height:1.32;background:${INK};color:${PAPER};padding:.02em .28em 0;-webkit-box-decoration-break:clone;box-decoration-break:clone;box-shadow:.12em .1em 0 ${PINK};text-transform:uppercase}
.theme-zine .subtitle{font-family:var(--f-lyric);margin-top:.5em}
.theme-zine .byline{font-family:var(--f-meta);text-transform:uppercase;font-size:.8em;letter-spacing:.06em;margin-top:.8em}
.theme-zine .byline .artist{background:${PINK};padding:0 .3em}
.theme-zine .meta{margin-top:.45em;font-size:.8em;text-transform:uppercase;gap:.2em .9em}
.theme-zine .meta li::before{content:"[ "}
.theme-zine .meta li::after{content:" ]"}
.theme-zine .meta .k{color:${INK};font-weight:700}
.theme-zine .ch>span{background:${PINK};padding:.04em 0 .02em}
.theme-zine .ch>span:first-child{padding-inline-start:.22em}
.theme-zine .ch>span:last-child{padding-inline-end:.22em}
.theme-zine .ch{padding-bottom:.12em}
.theme-zine .sec-label{margin-bottom:.4em}
.theme-zine .sec-label span{display:inline-block;background:${INK};color:${PAPER};font-weight:700;text-transform:uppercase;font-size:.7em;letter-spacing:.14em;padding:.2em .7em .15em;transform:rotate(-1.6deg)}
.theme-zine .sec-chorus .sec-label span{background:${PINK};color:${INK};transform:rotate(1.2deg)}
.theme-zine .sec-chorus .sec-body{border:1.6px solid ${INK};padding:.45em .7em .55em;background-image:radial-gradient(rgba(255,62,138,.28) 24%,transparent 27%);background-size:2.3mm 2.3mm;background-color:${PAPER}}
.theme-zine .sec-bridge .sec-body{border-inline-start:4px solid ${INK};padding-inline-start:.7em}
.theme-zine .sec-ref span{display:inline-block;font-family:var(--f-meta);font-weight:700;font-size:.75em;text-transform:uppercase;letter-spacing:.12em;border:1.6px dashed ${INK};padding:.2em .7em}
.theme-zine .sec-ref span::before{content:"✂ again: "}
.theme-zine .cmt{font-family:var(--f-meta);font-style:normal;font-size:.82em}
.theme-zine .cmt::before{content:"// "}
.theme-zine .tab{border:1.6px solid ${INK};padding:.4em .6em;background:${PAPER}}
.theme-zine .dg-name{background:${PINK};padding:0 .25em;color:${INK}}
.theme-zine .foot{font-family:var(--f-meta);text-transform:uppercase;letter-spacing:.06em;font-size:.68em;color:${INK}}
.theme-zine .folio{background:${INK};color:${PAPER};padding:.15em .55em;font-weight:700;font-size:1.25em}
.theme-zine.cover{justify-content:space-between;--pad:16mm 16mm 14mm 22mm}
.theme-zine .cover-art span{position:absolute;display:block;left:7mm;width:1.3mm;height:15mm;background:linear-gradient(90deg,#8d8d8d,#d9d9d9 45%,#7a7a7a);border-radius:.6mm}
.theme-zine .cover-art span:nth-child(1){top:58mm}
.theme-zine .cover-art span:nth-child(2){bottom:58mm}
.theme-zine .cover-art span:nth-child(n+3){display:none}
.theme-zine .cover-kicker{display:inline-block;font-family:var(--f-meta);font-weight:700;text-transform:uppercase;letter-spacing:.3em;background:${PINK};padding:.25em .7em;transform:rotate(-2deg);margin-bottom:7mm}
.theme-zine .cover-title{font-family:var(--f-title);font-weight:400;font-size:4.7em;line-height:1.36;text-transform:uppercase;display:inline;background:${INK};color:${PAPER};padding:0 .2em;-webkit-box-decoration-break:clone;box-decoration-break:clone;box-shadow:.1em .09em 0 ${PINK}}
.theme-zine .cover-sub{font-family:var(--f-lyric);font-size:1.4em;margin-top:8mm;max-width:140mm}
.theme-zine .cover-songs{list-style:none;display:flex;flex-wrap:wrap;gap:3mm 3mm;max-width:165mm}
.theme-zine .cover-songs li{font-family:var(--f-lyric);font-size:1.15em;background:#fff;border:1.4px solid ${INK};padding:.2em .6em;transform:rotate(-1.4deg);box-shadow:1.2mm 1.2mm 0 rgba(20,20,20,.18)}
.theme-zine .cover-songs li:nth-child(even){transform:rotate(1.6deg);background:${PINK}}
.theme-zine .cover-songs li:nth-child(3n){transform:rotate(-.4deg)}
.theme-zine .cover-foot{display:flex;justify-content:space-between;font-family:var(--f-meta);text-transform:uppercase;letter-spacing:.1em;font-size:.9em;border-top:2px solid ${INK};padding-top:3mm}
.theme-zine.contents .head,.theme-zine.index .head{margin-bottom:8mm}
.theme-zine .toc li{padding:.4em 0;border-bottom:1.4px dashed ${INK};font-size:1.05em}
.theme-zine .toc .a{font-family:var(--f-meta);font-size:.72em;text-transform:uppercase}
.theme-zine .toc .lead{border:0}
.theme-zine .toc .n{font-family:var(--f-meta);font-weight:700;background:${PINK};padding:0 .4em}
.theme-zine .ix-note{font-family:var(--f-meta);font-size:.75em;text-transform:uppercase;margin-top:.9em}
.theme-zine .ix-letter{display:inline-block;font-family:var(--f-title);font-weight:400;font-size:1.25em;background:${INK};color:${PAPER};padding:0 .3em;margin:.55em 0 .25em}
.theme-zine .ix li{padding:.08em 0}
.theme-zine .ix .n{font-family:var(--f-meta);font-weight:700}
`,
};
