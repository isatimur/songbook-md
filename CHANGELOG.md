# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `songbook-md` for Claude Code, Cursor, Codex and other agents. The skill turns a pasted song into ChordPro, validates it, shows three theme previews and renders the result. It never writes lyrics for the user.
- ChordPro parser: metadata, verse, chorus, bridge, tab and grid sections, comments, `{chorus}` repeats, `{define}` shapes, annotations, chords in the middle of words and chord-only lines. Unknown directives stay as comments, with a warning.
- Song JSON (as `chordpro` text or as `sections`) and songbook JSON, with a JSON Schema.
- Chords placed over the right syllable in any font. A browser check in `print-check` proves it on every page.
- Transposition to any of the 12 keys with spelling for the target key, including slash chords; `--key`, `--transpose`, `--capo` and `--nashville`.
- Guitar and ukulele chord diagrams from a built-in table, with a test that every shape plays its chord, and a "no diagram" box for the rest.
- One-page chord sheets on A4 and US Letter that switch to two columns when long; songbooks with a cover, contents, page numbers and an index; a phone view with transpose buttons, auto-scroll and text size.
- Five themes: `campfire`, `realbook`, `worship`, `zine` and `minimal`.
- Zero-dependency Node CLI (Node 20 or newer) with `validate`, `render`, `preview`, `web`, `transpose`, `pdf` and `themes`.
- Seven example songs, public domain or written for the project, in English, Portuguese and Spanish, and an example songbook.
- Right-to-left pages for Hebrew and Arabic. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/songbook-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/songbook-md/releases/tag/v0.1.0
