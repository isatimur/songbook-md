# Song and songbook files

The engine reads three kinds of file. The JSON Schema for both JSON kinds is in [../schema.json](../schema.json).

## 1. A ChordPro song: `song.cho`

Plain text, the usual way. Also `.chopro`, `.chordpro`, `.pro`, `.crd` and `.txt`. See [chordpro.md](chordpro.md).

## 2. A song as JSON: `song.json`

Use this when a program writes the song. Give the song as `chordpro` text **or** as `sections`, never both.

```json
{
  "title": "Arroz con leche",
  "composer": "Tradicional",
  "key": "C",
  "time": "3/4",
  "lang": "es",
  "sections": [
    { "type": "verse", "label": "Estrofa", "lines": ["[C]Arroz con leche, me quiero ca[G]sar"] },
    { "type": "chorus", "label": "Estribillo", "lines": ["[C]Con esta sí, con [F]esta [C]no"] },
    { "type": "comment", "text": "Se repite desde el principio." },
    { "type": "chorus-ref", "label": "Estribillo" }
  ]
}
```

| Field | Type | Limit | What it holds |
| --- | --- | --- | --- |
| `title` | text | 120 | Required (or a `{title}` line inside `chordpro`). |
| `subtitle`, `artist`, `composer`, `lyricist`, `arranger`, `album`, `year`, `time`, `copyright`, `source` | text | 200 each | As the ChordPro directives of the same name. `source` is `{x_source}`. |
| `key` | text | | `G`, `Em`, `F#`, `Bbm`. |
| `capo` | whole number | 0 to 11 | The chords are shapes for this capo. |
| `tempo` | number | 20 to 400 | Beats per minute. |
| `lang` | language tag | | `en`, `pt`, `es`, `he`... `he`, `ar`, `fa` and `ur` read right to left. |
| `theme` | `campfire`, `realbook`, `worship`, `zine`, `minimal` | | Default `minimal`. See [themes.md](themes.md). |
| `paper` | `a4`, `letter` | | Default `a4`. |
| `diagrams` | `none`, `guitar`, `ukulele` | | Default `none`. |
| `chordpro` | text | 20,000 | The whole song as ChordPro. |
| `sections` | list | | Each section is below. |

A section:

| Field | What it holds |
| --- | --- |
| `type` | `verse` (default), `chorus`, `bridge`, `intro`, `tab`, `grid`, any other word, or `comment` and `chorus-ref`. |
| `label` | The name shown above it, such as `Verse 2` or `Refrão`. |
| `lines` | Lines with chords in brackets, 400 characters each. Tab lines are kept as written. |
| `text` | The words of a `comment` section. |

Any other field is an error.

## 3. A songbook: `songbook.json`

```json
{
  "title": "Porch Songs",
  "subtitle": "Tunes for Thursday evenings on Fernhill Lane",
  "editor": "Gathered by the Fernhill Lane Folk Circle",
  "theme": "campfire",
  "paper": "a4",
  "diagrams": "guitar",
  "songs": ["amazing-grace.cho", "indo-eu.cho", "arroz-con-leche.json"]
}
```

| Field | Required | What it holds |
| --- | --- | --- |
| `title` | yes | The cover title, 120 characters. |
| `songs` | yes | Song files next to this one, or song objects as in section 2. Up to 200, in the order they print. |
| `subtitle`, `editor` | no | On the cover, 160 characters each. |
| `theme`, `paper`, `diagrams`, `lang` | no | As for a song. A song's own `diagrams` wins. |

The book prints a cover (page 1), contents (from page 2, 24 songs a page), one page per song, and an index of titles and first lines. Page numbers in the contents and index always match the pages.
