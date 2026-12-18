---
name: songbook-md
description: Turn lyrics with chords (ChordPro or plain text with [chords] in brackets) into a print-ready one-page chord sheet, a songbook with contents, page numbers and an index, or a phone view with transpose buttons and auto-scroll. Transposes to any key, handles capo, Nashville numbers and guitar or ukulele chord diagrams. Use when the user pastes a song with chords, asks for a chord sheet, lead sheet, lyric sheet, songbook, setlist book, or wants a song in another key or with a capo.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/songbook-md/
  repository: https://github.com/isatimur/songbook-md
---

# songbook-md

Turn the user's song into a page they can play from: a one-page chord sheet, a whole songbook, or a phone view. The input is ChordPro text: lyrics with chords in square brackets, such as `A[G]mazing [C]grace`. The output is one HTML file. The user opens it and prints it, saves it as PDF, or plays from it on a phone.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/songbook-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/songbook-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/songbook-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/songbook-md.mjs`.

## Rules

- **Never write or complete lyrics yourself.** Use only the words the user gives. Do not fill in a verse "from memory", even for a famous song: most songs are under copyright. If the user wants a song they have not pasted, ask them to paste it.
- **Keep the user's chords.** Fix only clear typing slips (`[Am ]` to `[Am]`). Do not re-harmonise or "improve" the chords. Ask before you change one.
- **Never invent facts.** No made-up composer, year, key, tempo or copyright line. Leave a field out when you do not know it.
- **Keep the user's files.** Do not overwrite or delete their song files.
- Section names stay in the song's language: `Refrão`, `Estribillo`, `Couplet`.

## Workflow

### 1. Get the song into ChordPro

Most chord sites and apps already use ChordPro. When the user pastes chords on a line above the words, move each chord into the lyric line, in brackets, just before the syllable it sits over. The format is in [references/chordpro.md](references/chordpro.md).

Ask in one message for what is missing: the title, and the key if the chords do not make it clear. Ask about a capo only if the user mentions one.

Write `song.cho` next to the user's files:

```text
{title: Amazing Grace}
{key: G}
{time: 3/4}

{start_of_verse: Verse 1}
A[G]mazing grace, how [G7]sweet the [C]sound
That [G]saved a wretch like [D]me.
{end_of_verse}

{start_of_chorus}
...
{end_of_chorus}
```

For a songbook, write one file per song and a `songbook.json` that lists them. Every field is in [references/schema.md](references/schema.md).

### 2. Validate

```bash
node "ENGINE" validate song.cho
```

Fix every error and run it again. Read the warnings: an unknown `{directive}` shows as a comment, and a chord the engine cannot read is never transposed.

### 3. Show the themes

Skip this step when the user named a theme. Otherwise render three themes side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview song.cho --out song-previews.html
```

`--themes all` shows all five. Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 4. Render

One song on one page (A4 or US Letter; long songs flow into two columns):

```bash
node "ENGINE" render song.cho --theme campfire --paper a4 --out song.html
```

Options the user may ask for:

| The user says | Add |
| --- | --- |
| "put it in D" | `--key D` |
| "two steps down" | `--transpose -2` |
| "I play with a capo on 3" | `--capo 3` (chords become the shapes to play) |
| "show chord boxes" | `--diagrams guitar` or `--diagrams ukulele` |
| "Nashville numbers" | `--nashville` |

A songbook, with a cover, contents, page numbers and an index:

```bash
node "ENGINE" render songbook.json --theme realbook --out songbook.html
```

A phone view with transpose buttons, auto-scroll and text size buttons (a song or a songbook):

```bash
node "ENGINE" web song.cho --theme worship --out song-web.html
```

To save the song itself in a new key, as ChordPro: `node "ENGINE" transpose song.cho --key D --out song-in-d.cho`.

To print: margins "None", "Background graphics" on, scale 100%. `node "ENGINE" pdf song.html --out song.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

If the user says "no questions", take the defaults: theme `minimal`, paper `a4`, the key as written, no diagrams. Say which defaults you took.

## Report back

Tell the user the output path, the theme, the key (and capo), and any warnings. Keep it short.

## Troubleshooting

- **A chord sits one letter off.** The bracket is in the wrong place in the lyric. Move `[C]` to just before the syllable.
- **The text looks small.** The song is long, so it shrank to fit one page. Cut repeated verses and use `{chorus}` to repeat a chorus by name.
- **"no diagram" under a chord.** The built-in table has common shapes only. Add your own with `{define: Bm7b5 base-fret 1 frets x 2 3 2 3 x}`.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.

## Related skills

When the job grows past songbook-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/songbook-md.

- `setlist-md`, when the band needs a setlist: `/plugin install setlist-md@artifacts`
- `program-md`, when the concert needs a programme: `/plugin install program-md@artifacts`
- `bookcover-md`, when the songbook needs a cover: `/plugin install bookcover-md@artifacts`
