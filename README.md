# Typewriter

A distraction-free typewriter for the browser. The line you are typing stays
fixed on the page; the paper moves up underneath it.

React 19 + Vite + Tailwind v4. No backend, no accounts — everything lives in
`localStorage`.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/
```

## The carriage

The signature of the thing. An **ink rail** runs across the page, a **puck**
rides it, and a **type guide** stands on the puck pointing at the character
about to land — that guide is the caret. None of it scrolls: the paper goes up,
the carriage stays. The puck steps one character at a time and sweeps home when
the line breaks (`src/components/Carriage.jsx`).

**The flash** is the lamp on the puck, and it is a beam, not a pool. The apex
sits on the puck and opens about 39° to each side, and it throws roughly half
way up the page before running out — no end, just diffusion. Straight edges
come from a `clip-path` triangle, but the triangle is half again as tall as the
light actually reaches, so the radial gradient dies before the clip does: the
sides stay crisp near the puck while the top of the beam dissolves. Underneath
it the whole page sits in an even `multiply` shade — that contrast is most of
what reads as light on pale paper. On dark stock the shade is skipped. Switch
it from the top bar, set its brightness in the studio.

**The typebar** jabs 3.5px at the paper and drops back on every character, a
120ms animation restarted per keystroke from a counter the editor bumps.

**The typewriter studio** (`⌘T`, or click the puck) customises all of it. Every
finish in `src/lib/finishes.js` is pure CSS — a horizontal cylinder is a
vertical gradient with a specular band a third of the way down, and a capsule
reads as glass when you lay a soft highlight over the top half. Ten rails,
sixteen pucks across four groups including three animated ones, nine tints that
recolour any finish through `mix-blend-mode: color`, and six paper stocks.

Paper stock is the single source of truth for light and dark: it sets `--sheet`
and `--ink`, every other colour is a `color-mix` of those two, and the
furniture's theme is derived from the stock. A stock can never produce an
unreadable pairing.

## How the rest works

Three pieces carry the writing itself.

**Typewriter scrolling** — `src/components/Editor.jsx` + `src/lib/measure.js`

A `<textarea>` will not tell you where its caret is on screen, so an invisible
twin ("the mirror") with byte-identical typography lays the text out and a
zero-width marker span reports the caret's x and y. The scroll container is
padded by the anchor height at the top and the remainder at the bottom, which
makes the arithmetic trivial: `scrollTop = caretTop` always puts the live line
on the anchor.

The thing that keeps this fast on a long manuscript is that **the mirror only
ever holds one paragraph**. Every other paragraph's wrapped-line count is cached
and recomputed only when that paragraph's own text changes, so a keystroke costs
one small layout instead of re-flowing the whole book.

**The sound** — `src/lib/audio.js`

Nothing is sampled; it is all Web Audio. A keystroke is four layers: a filtered
noise burst for the typebar hitting the platen, a few damped partials for the
frame ringing, a low sine for the carriage taking the blow, and a quieter late
click for the typebar dropping back. The filter centre is derived from the
character code, so `e` always sounds like `e`, with enough random drift that a
fast run never loops. Enter gets the bell, the carriage slide and the stop.
Rain, fire and wind ambiences are filtered noise with scheduled one-shots.

**The page** — `src/index.css`

Courier Prime bundled locally via `@fontsource`, warm paper with a lamp-glow
radial and an SVG-noise tooth, and an optional gradient mask that fades lines as
they recede up the page.

## The measure

The column is exactly `measure` characters wide:

```
width: calc(N * (1ch + 0.012em) + 3rem + 2px)
```

`1ch` is Courier's 0.6 em advance, `0.012em` is the tracking, `3rem` matches the
horizontal padding, and the 2px absorbs sub-pixel rounding. It is set on an
element carrying the editor's own font size — resolve `ch` against the wrong
font size and your 64 columns quietly become 59.

## Layout

```
src/
  App.jsx                  state, shortcuts, session clock, autosave
  lib/
    audio.js               the synthesised typewriter and ambiences
    measure.js             caret measurement + the carriage tween
    finishes.js            every rail, puck, tint and paper stock, in CSS
    store.js               localStorage, word counts, formatting
  components/
    Editor.jsx             the page, the textarea, the mirror, the scroll
    Carriage.jsx           the ink rail, the puck, the type guide, the flash
    Studio.jsx             the typewriter studio
    TopBar.jsx             word count, sound, settings, compose
    StatusBar.jsx          goal, session clock, wpm
    SettingsPanel.jsx      every preference
    LibraryPanel.jsx       saved pages
    Controls.jsx           toggle, range, segmented, sheet
    Toast.jsx              transient messages, undo
```

## Keys

| | |
|---|---|
| `⌘ S` | export this page |
| `⌘ N` | a fresh page |
| `⌘ ,` | settings |
| `⌘ /` | your pages |
| `⌘ T` | typewriter studio |
| `⌘ E` | compose mode |
| `Esc` | close a panel, then hide the furniture |

## Notes

- **Compose mode** refuses Backspace, Delete, undo and cut, the way a real
  typewriter refuses them. The key gives a dull thud and the column flinches.
- **The margin bell** rings eight characters from the right edge, once per line.
- Export downloads a `.txt` when the app is running at the top level, and copies
  to the clipboard when it is inside a frame that forbids downloads.
