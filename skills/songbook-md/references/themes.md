# Themes

Each theme has its own type, chord style, page layout and songbook cover. List them with `node "ENGINE" themes`.

| Theme | Look | Chords | Good for |
| --- | --- | --- | --- |
| `campfire` | A notebook passed round the fire: marker title on a yellow highlight, felt-tip lyrics, a dot grid. | Red pen: `Em7` | Sing-alongs, camps, family songbooks. |
| `realbook` | A hand-copied jazz lead sheet: marker title over a staff, typewriter lyrics, boxed section marks, bar lines on chord-only lines. | Jazz symbols: `F△7`, `D–7`, `Eø7`, `B°` | Jazz standards, bands, rehearsal charts. |
| `worship` | Clean and very legible: one sans-serif, big lyrics, colour-coded section pills, a tinted chorus. The phone view turns dark. | Blue: `Cadd9` | Music teams, choirs, anything read from a stand. |
| `zine` | A photocopied folk zine: fat caps on a black block, typewriter lyrics, tape labels, halftone chorus. | Pink stickers | Folk clubs, punk and DIY songbooks, gigs. |
| `minimal` | A quiet Swiss sheet: light grotesk title, the key set large, mono chords, hairlines. | Mono: `Cadd9` | Teaching, session players, clean handouts. |

## Pick a theme

- The user named one: use it.
- Jazz, or many seventh chords: `realbook`.
- A church, choir or music team: `worship`.
- Children, camps, a family gathering: `campfire`.
- A folk club or a zine: `zine`.
- Not sure: `preview` shows `campfire`, `realbook` and `minimal`; `--themes all` shows all five.

## Fonts

Themes load free fonts from Google Fonts: Caveat Brush, Patrick Hand and Caveat (campfire); Permanent Marker and Courier Prime (realbook); Atkinson Hyperlegible (worship); Bowlby One SC, Special Elite and Space Mono (zine); Geist and Geist Mono (minimal). Offline, or with `--no-webfonts`, each falls back to similar local fonts.

## Chord diagrams

`--diagrams guitar` or `--diagrams ukulele` adds a row of chord boxes under the title, one per chord in the song, in order of first use. The shapes come from a built-in table of standard open chords and E-form and A-form barre shapes (guitar E A D G B E, ukulele G C E A), written out by hand for this project. A test checks that every shape plays the chord's root and third and no wrong note. A chord the table does not know gets a dashed "no diagram" box. Add your own shape with `{define: ...}`.
