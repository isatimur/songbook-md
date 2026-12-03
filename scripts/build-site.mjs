// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<song>-<theme>.html        every example song in every theme
//   site/examples/porch-songbook-<theme>.html the example songbook in every theme
//   site/examples/porch-songbook-web-<theme>.html the phone view in every theme
//   site/shots/*.jpg                          screenshots of those pages
//   site/sitemap.xml                          the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadInput } from '../skills/songbook-md/scripts/lib/load.mjs';
import { renderSong, renderBook } from '../skills/songbook-md/scripts/lib/render.mjs';
import { renderWeb } from '../skills/songbook-md/scripts/lib/web.mjs';
import { THEME_IDS } from '../skills/songbook-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/songbook-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
for (const d of [exDir, shotDir]) rmSync(d, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

// Guitar diagrams on the sheets the site shows; the realbook hero shows the jazz chart.
const DIAGRAMS = { 'harbour-lights': 'guitar', 'blue-tram': 'guitar', 'amazing-grace': 'ukulele' };
const files = readdirSync(path.join(root, 'examples')).filter((f) => /\.(cho|json)$/.test(f)).sort();
const pages = [];
let book = null;
for (const file of files) {
  const name = file.replace(/\.[^.]+$/, '');
  const input = loadInput(path.join(root, 'examples', file));
  if (input.errors.length) throw new Error(`${file}: ${input.errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    if (input.kind === 'book') {
      book = { name, input };
      const songs = input.songs.map((s) => s.song);
      const out = path.join(exDir, `${name}-${theme}.html`);
      writeFileSync(out, renderBook(input.book, songs, { theme }));
      pages.push({ out, name, theme, kind: 'book' });
      const web = path.join(exDir, `${name}-web-${theme}.html`);
      writeFileSync(web, renderWeb({ title: input.book.title, lang: input.book.lang, songs, book: input.book }, { theme }));
      pages.push({ out: web, name, theme, kind: 'web' });
    } else {
      const out = path.join(exDir, `${name}-${theme}.html`);
      writeFileSync(out, renderSong(input.song, { theme, diagrams: DIAGRAMS[name] || 'none' }));
      pages.push({ out, name, theme, kind: 'song' });
    }
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const sheet = await browser.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.25 });
  const find = (name, theme, kind) => pages.find((p) => p.name === name && p.theme === theme && p.kind === kind).out;
  const shoot = async (file, selector, target) => {
    await openCard(sheet, file);
    const fit = await sheet.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${file}: the text does not fit the page`);
    await (await sheet.$(selector)).screenshot({ path: path.join(shotDir, target), type: 'jpeg', quality: 82 });
    console.log(`shot site/shots/${target}`);
  };
  for (const theme of THEME_IDS) {
    await shoot(find('harbour-lights', theme, 'song'), '.page', `sheet-${theme}.jpg`);
    await shoot(find(book.name, theme, 'book'), '.page.cover', `cover-${theme}.jpg`);
  }
  await shoot(find('blue-tram', 'realbook', 'song'), '.page', 'hero-realbook.jpg');
  await shoot(find('amazing-grace', 'worship', 'song'), '.page', 'hero-worship.jpg');
  await shoot(find('indo-eu', 'zine', 'song'), '.page', 'song-zine-pt.jpg');
  await shoot(find('arroz-con-leche', 'campfire', 'song'), '.page', 'song-campfire-es.jpg');
  await shoot(find(book.name, 'minimal', 'book'), '.page.contents', 'book-contents.jpg');
  await shoot(find(book.name, 'minimal', 'book'), '.page.index', 'book-index.jpg');
  await sheet.close();
  // The phone view at a phone's size.
  const phone = await browser.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  for (const [theme, target] of [['worship', '#song-6 .sec-chorus'], ['campfire', '#song-6']]) {
    await openCard(phone, find(book.name, theme, 'web'));
    await phone.evaluate((sel) => document.querySelector(sel).scrollIntoView(), target);
    await phone.screenshot({ path: path.join(shotDir, `web-${theme}.jpg`), type: 'jpeg', quality: 82 });
    console.log(`shot site/shots/web-${theme}.jpg`);
  }
  await browser.close();
}
