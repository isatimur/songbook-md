# ChordPro, the parts songbook-md reads

A song is plain text. Chords go in square brackets, just before the syllable they sit over. Lines in curly braces are directives.

```text
{title: Harbour Lights at Evening}
{artist: The Lantern Street Band}
{key: G}
{capo: 2}
{tempo: 104}
{time: 4/4}

{start_of_verse: Verse 1}
The [G]ferry hums a[Cadd9]cross the bay
{end_of_verse}

{start_of_chorus}
So [G]leave a lamp on [D/F#]in the window
{end_of_chorus}

{chorus}
```

## Chords

- `A[G]mazing`: a chord in the middle of a word. The word stays in one piece; the chord sits over "ma".
- `[Am] [G] [Am]`: a line of chords only, such as an intro. Each chord gets its own space.
- `[G/B]`, `[Dsus4]`, `[Cadd9]`, `[Fmaj7]`, `[Bm7b5]`, `[C6/9]`: slash chords and any quality.
- `[N.C.]` (no chord) and anything that is not a chord name stay as written and never move when you transpose.
- `[*Rit.]`: an annotation. It sits where a chord would, in italic, and is not a chord.

Turn "chords above the words" into ChordPro by moving each chord into the line, before the letter it was over:

```text
    G           C        G
Amazing grace, how sweet the sound
```

becomes `A[G]mazing grace, how [C]sweet the [G]sound` (count the columns).

## Metadata

| Directive | Short | What it holds |
| --- | --- | --- |
| `{title: ...}` | `{t: ...}` | Required. |
| `{subtitle: ...}` | `{st: ...}` | A second line under the title. |
| `{artist: ...}` | | Shown under the title. |
| `{composer: ...}`, `{lyricist: ...}`, `{arranger: ...}` | | "Words:" and "Music:" credits. |
| `{key: G}` | | The key the chords are written in: `G`, `Em`, `F#`, `Bbm`. Without it, the first chord sets the key. |
| `{capo: 2}` | | The chords are shapes played with a capo on fret 2. The sheet says "Capo 2 · sounds in A". |
| `{tempo: 96}` | | Beats per minute, or words such as `Slow ballad`. |
| `{time: 3/4}` | | Time signature. |
| `{copyright: ...}` | | Shown at the foot of the page. |
| `{x_source: ...}` | | Where the song comes from, at the foot of the page. |
| `{x_lang: pt}` | | The song's language. `he`, `ar`, `fa` and `ur` set the page right to left. |
| `{meta: name value}` | | Any of the above, the ChordPro 6 way. |

## Sections

| Directive | Short | Shows |
| --- | --- | --- |
| `{start_of_verse}` ... `{end_of_verse}` | `{sov}` ... `{eov}` | A verse. Add a label: `{start_of_verse: Verse 2}` or `{start_of_verse label="Verse 2"}`. |
| `{start_of_chorus}` ... `{end_of_chorus}` | `{soc}` ... `{eoc}` | A chorus, marked out by the theme. |
| `{start_of_bridge}` ... `{end_of_bridge}` | `{sob}` ... `{eob}` | A bridge. |
| `{start_of_tab}` ... `{end_of_tab}` | `{sot}` ... `{eot}` | Guitar tab, kept exactly as written in a fixed-width font. |
| `{start_of_grid}` ... `{end_of_grid}` | `{sog}` ... `{eog}` | A chord grid, kept as written. |
| `{start_of_intro}`, `{start_of_outro}`, `{start_of_<anything>}` | | Any other section, labelled with its name. |
| `{chorus}` | | "Chorus" again, without the words. `{chorus: Refrão}` names it. |
| `{comment: ...}` | `{c: ...}` | A note to the player. `{comment_italic}` (`{ci}`) and `{comment_box}` (`{cb}`) too. |
| `{column_break}` | `{colb}` | Start the next column here. |
| `{define: Bm7 base-fret 1 frets x 2 0 2 0 2}` | `{chord: ...}` | Your own chord shape: 6 frets for guitar, 4 for ukulele, low string first, `x` for muted. |

Text outside a section is a verse. A blank line starts the next one. Lines that start with `#` are notes for whoever edits the file; they do not print.

An unknown directive, such as `{highlight: key change}`, prints its words as a comment and `validate` warns about it. Nothing you wrote is dropped. Directives that start with `x_` are for other programs and are skipped, as the ChordPro standard says.
