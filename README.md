# Gattai! Kanji kaiju

A browser game for reviewing 2,014 JLPT kanji (N5 to N1). Radicals are monsters in a pit. Tap the ones that build the keyword, they fuse into a kanji kaiju, and it shouts a word made with its own kanji.

## Run it

    python3 -m http.server

Then open http://localhost:8000. It has no build step.

## Files

- `index.html`, `style.css`: page and layout
- `game.js`: rules, pit physics, sound, menus, saved progress
- `monsters.js`: every 3D creature and the city, built from code
- `n5.json` to `n1.json`: one kanji per line. `k` kanji, `w` keyword, `r` readings, `s` strokes, `p` radicals as [index in parts.json, stroke indexes], `v` words as [word, reading, meaning, [sentence, translation]]
- `parts.json`: the 854 radical monsters. `g` glyph, `n` name, `t` family, `s` strokes, `b` bounds
- `three.min.js`: three.js r128 (MIT)
- `tools/build.py`, `tools/dec.py`: how the JSON was made. The source paths point at local downloads and need editing before a rerun.
- `tools/play.mjs`: plays a full bout in headless Chrome

## Sources

- Strokes and radical structure: KanjiVG, CC BY-SA 3.0
- Words, sentences and word levels: OpenJLPT (CC BY-SA 4.0), which draws on JMdict and KANJIDIC2 (EDRDG), Jonathan Waller's JLPT lists and Tatoeba
- Kanji levels and frequency: davidluzgouveia/kanji-data
- Keywords: James Heisig, Remembering the Kanji, through sdcr/heisig-kanjis. Monster names follow his primitives where one is known. The others were invented for this game.

There is no official JLPT kanji list. Levels are community lists. 116 rare name kanji were left out because no common word was found for them.
