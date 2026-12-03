// Prove the print layout: render every example song in every theme on every
// paper, and the example songbook in every theme on every paper, print each to
// PDF in Chromium, and require the expected page count with text that fits.
// It also checks, in the browser, that every chord starts exactly over the
// first letter of its syllable.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { loadInput } from '../skills/songbook-md/scripts/lib/load.mjs';
import { renderSong, renderBook, planBook } from '../skills/songbook-md/scripts/lib/render.mjs';
import { PAPER_IDS } from '../skills/songbook-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/songbook-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Below this the fit script has shrunk the text too far to read.
const MIN_SCALE = 0.7;

const files = readdirSync(path.join(root, 'examples')).filter((f) => /\.(cho|json)$/.test(f)).sort();
const jobs = [];
for (const file of files) {
  const input = loadInput(path.join(root, 'examples', file));
  if (input.errors.length) throw new Error(`${file}: ${input.errors.join('; ')}`);
  const name = file.replace(/\.[^.]+$/, '');
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      if (input.kind === 'book') {
        const songs = input.songs.map((s) => s.song);
        jobs.push({ name: `${name}-${theme}-${paper}`, want: planBook(songs).total, html: renderBook(input.book, songs, { theme, paper }) });
      } else {
        // Songs print with guitar diagrams on, the fullest layout.
        jobs.push({ name: `${name}-${theme}-${paper}`, want: 1, html: renderSong(input.song, { theme, paper, diagrams: 'guitar' }) });
      }
    }
  }
}

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
for (const job of jobs) {
  const html = path.join(outDir, `${job.name}.html`);
  writeFileSync(html, job.html);
  await openCard(page, html);
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const fit = await page.evaluate(() => {
    const scales = [...document.querySelectorAll('.page')].map((p) => Number(p.dataset.scale || 0));
    // A chord must start where its syllable starts (LTR) or end where it ends (RTL).
    const off = [];
    for (const p of document.querySelectorAll('.p')) {
      const ch = p.querySelector('.ch[data-c]');
      const ly = p.querySelector('.ly');
      if (!ch || !ly || !ly.textContent.trim()) continue;
      const a = ch.getBoundingClientRect();
      const b = ly.getBoundingClientRect();
      const rtl = getComputedStyle(p).direction === 'rtl';
      if (Math.abs(rtl ? a.right - b.right : a.left - b.left) > 0.5 || a.bottom > b.top + 0.5) off.push(`${ch.dataset.c}/${ly.textContent}`);
    }
    return { fit: document.documentElement.dataset.fit, scale: Math.min(...scales), off, chords: document.querySelectorAll('.ch[data-c]').length };
  });
  const pdf = await page.pdf({ path: path.join(outDir, `${job.name}.pdf`), preferCSSPageSize: true, printBackground: true });
  await page.emulateMedia({ media: 'screen' });
  const pages = countPdfPages(pdf);
  const ok = pages === job.want && fit.fit === 'ok' && fit.scale >= MIN_SCALE && !fit.off.length;
  if (!ok) failures++;
  console.log(
    `${ok ? 'ok  ' : 'FAIL'} ${job.name}: ${pages}/${job.want} page${job.want === 1 ? '' : 's'}, fit=${fit.fit}, min scale=${fit.scale}, ${fit.chords} chords placed` +
      (fit.off.length ? `, chords off their syllable: ${fit.off.slice(0, 5).join(', ')}` : ''),
  );
}
await browser.close();
console.log(failures ? `${failures} of ${jobs.length} layouts failed` : `all ${jobs.length} layouts print to the expected pages at a readable size, every chord over its syllable (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
