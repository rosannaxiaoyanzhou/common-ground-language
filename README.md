# Common Ground

A website for the **CommonGround** symbol font: a dictionary of every
symbol, a keyboard that turns what you type into symbols as you write, and a
poem page that writes a short poem in symbols and reads it aloud.
The interface follows the visitor's browser language (Chrome: Settings →
Languages), currently English, 中文, Español, Français and 日本語, falling
back to English for anything else.

## Run it

It's plain HTML, CSS and JavaScript with no build step. Open `index.html`, or
serve the folder:

```sh
python3 -m http.server
```

Then visit http://localhost:8000. It works as-is on GitHub Pages.

## Files

| Path | What it is |
| --- | --- |
| `index.html`, `style.css`, `app.js` | the site: an intro column, the dictionary and the keyboard |
| `i18n.js` | interface text per language, and the browser-language pick |
| `poem.js` | the poem page: the line banks, the generator, symbol editing, reading aloud |
| `data/sounds.js` | how each symbol sounds (roots from the sound chart, words as their recipes) |
| `tools/elevenlabs-proxy.js` | a Cloudflare Worker that keeps the ElevenLabs key off the page |
| `data/vocabulary.js` | what each symbol means in each language (edit this one by hand) |
| `data/glyphs.js` | glyph names, codepoints and the English words that type them (generated) |
| `fonts/` | `CommonGround.ttf` / `.woff` (generated) |
| `source/LoCoSVocabulary.glyphs` | the font source |
| `tools/build_font.py` | builds the fonts and `data/glyphs.js` from the source |

## Rebuilding the font

Glyphs' own export kept failing, so `tools/build_font.py` compiles the
`.glyphs` file directly with [fontTools](https://github.com/fonttools/fonttools):

```sh
pip install fonttools
python3 tools/build_font.py
```

It copies the outlines (all straight-line shapes) and compiles the ligature
features exactly as written in the source, so typing `water` with the font
gives the water symbol in any app, and `[past]` gives the past marker. It also
writes `tools/features.fea`, the full feature code, which is handy for finding
out what the Glyphs exporter complains about.

## Adding a language

1. Add a column to `data/vocabulary.js` and its code to `VOCAB_COLUMNS`.
2. Add the interface text to `LANGS` in `i18n.js`, keyed by the language code
   browsers report (`de`, `ko`, `pt`, …).

The keyboard picks up the new words automatically. For languages written
without spaces (Chinese, Japanese) it matches words anywhere in the text. For
the others it matches whole words only.

## The poem page

The visitor picks a first line ("I __ you", "I am __" or "You are __"), types a
word and taps a symbol to fill the blank, then presses Generate. The stage
clears and shows only the poem: symbols on the left, English on the right. It
is read aloud straight away, and each symbol lights up as it is heard.

- **Writing:** every poem is 6 lines. An Anthropic model writes the 5 after the first in symbol words,
  following the language's rules and the voice of the poems in `EXAMPLES`
  (`poem.js`). Every word is checked against the font; a poem with unknown
  words is sent back to be rewritten, up to 3 times. Every poem is new,
  written from the visitor's first line; there are no stored lines.
- **Editing:** tap a symbol in the poem, then tap its new symbol in the
  palette under the stage. The English for that line then shows the symbols'
  meanings in grey until you type your own.
- **Save as image** uses the keyboard page's image export.
- **Reading aloud:** the poem's sounds (`data/sounds.js`) go to ElevenLabs'
  text-to-speech with timestamps, in the "Common Ground" voice (light, soft
  and high, with a Mongolian accent), designed in the ElevenLabs account.
- The poems speak only as me, you and we; she and he are left out.

Keys go in the page's Settings, and stay in that browser. For the public site,
deploy `tools/elevenlabs-proxy.js` (a Cloudflare Worker with `/poem` and
`/speech`) so the keys stay on a server, and paste its address into Settings.

Word sounds follow the sound rule: a word is its parts read in order
(eat = mouth + food + [action] = ma-sa-wo). The recipes in `data/sounds.js`
were read off the glyph shapes; change any of them there.
