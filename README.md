# songbook-md

[![CI](https://github.com/isatimur/songbook-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/songbook-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/songbook-md)](https://github.com/isatimur/songbook-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-0f1f19)](https://isatimur.github.io/songbook-md/)

Paste your lyrics and chords, get clean chord sheets and a songbook you can play from.

![Harbour Lights at Evening in the campfire theme: hand-written lyrics with red chords above the words and guitar diagrams](site/shots/sheet-campfire.jpg)

songbook-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/songbook-md/

## What it does

- Reads ChordPro: lyrics with chords in brackets, `A[G]mazing [C]grace`. Song JSON works too.
- Puts each chord over the right syllable, in any font, even in the middle of a word.
- Renders a one-page chord sheet on A4 or US Letter. Long songs flow into two columns.
- Builds a songbook: a cover, contents, one song per page with page numbers, and an index of titles and first lines.
- Writes a phone view with transpose buttons, auto-scroll and text size buttons.
- Transposes to any key and spells it right (Bb, not A#), handles capo, and shows Nashville numbers.
- Draws guitar and ukulele chord diagrams from a built-in table of common shapes.
- Ships five themes, escapes all user text, and reads right to left for Hebrew and Arabic.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/songbook-md
/plugin install songbook-md@songbook-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/songbook-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/songbook-md render song.cho --theme campfire --out song.html
```

## Ask your agent

> Here are the chords for our closing song. Make a chord sheet in D with a capo on 2, and add guitar diagrams.

The skill will:

1. Turn your paste into a ChordPro file, and ask for the title or key if they are missing.
2. Validate it and fix every problem it finds.
3. Show your song in three themes, so you can pick one.
4. Render the sheet, the songbook or the phone view, and open it.

The skill never writes lyrics for you. It uses only the words you paste.

## Themes

| | | |
| --- | --- | --- |
| ![Campfire theme](site/shots/sheet-campfire.jpg) **campfire**: a notebook by the fire | ![Realbook theme](site/shots/sheet-realbook.jpg) **realbook**: a hand-copied jazz chart | ![Worship theme](site/shots/sheet-worship.jpg) **worship**: clean and very legible |
| ![Zine theme](site/shots/sheet-zine.jpg) **zine**: a photocopied folk zine | ![Minimal theme](site/shots/sheet-minimal.jpg) **minimal**: a quiet Swiss sheet | ![Songbook cover in the campfire theme](site/shots/cover-campfire.jpg) **songbook**: cover, contents, index |

More in [skills/songbook-md/references/themes.md](skills/songbook-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/songbook-md.mjs <command>`. Without a clone, use `npx github:isatimur/songbook-md <command>`.

```text
songbook-md validate  <song.cho|song.json|songbook.json>
songbook-md render    <song.cho> [--theme] [--paper a4|letter] [--key D] [--transpose -2] [--capo 2]
                                 [--diagrams guitar|ukulele] [--nashville] [--out song.html]
songbook-md render    <songbook.json> [--theme] [--paper] [--diagrams] [--out book.html]
songbook-md preview   <song.cho> [--themes a,b,c | all] [--out previews.html]
songbook-md web       <song.cho|songbook.json> [--theme] [--out song-web.html]
songbook-md transpose <song.cho> --key D [--capo 0] [--out song-in-d.cho]
songbook-md pdf       <file.html> [--out file.pdf]    # only when Playwright is installed
songbook-md themes
```

The formats are in [skills/songbook-md/references/chordpro.md](skills/songbook-md/references/chordpro.md) and [skills/songbook-md/references/schema.md](skills/songbook-md/references/schema.md). The schema is [schema/songbook-md.schema.json](schema/songbook-md.schema.json).

## Examples

The songs in [examples/](examples/) are public domain or new:

- Amazing Grace (John Newton, 1779), Scarborough Fair (as printed by Frank Kidson, 1891), Shenandoah (traditional).
- Indo Eu, Indo Eu (Portuguese traditional) and Arroz con leche (Spanish traditional, as song JSON).
- Harbour Lights at Evening and Blue Tram After Midnight, written for this project. The bands named on them are fictional.
- [porch-songbook.json](examples/porch-songbook.json) puts all seven in one book.

The chords on the traditional songs are plain arrangements written for these examples.

## Develop

```bash
npm test             # parser, transposition, diagrams, engine, XSS, CLI and repo tests (no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints to the right pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
