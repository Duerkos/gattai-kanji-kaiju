# Gattai! Kanji kaiju

A browser game for reviewing 2,014 JLPT kanji (N5 to N1). Most enemies are the kanji themselves, blown up like balloon animals. Every root belongs to one of 13 clans (water, fire, beast, tool…), and each part of the enemy wears its root's clan as a hint. They squeal phrases that use their own kanji. Throw the right roots from the pit and each part of the balloon turns hurt red, then call its true name (the keyword) to hear its last words and watch it fly off and pop.

Waves 3 and 6 are fusion waves: tap the radicals that build a keyword and they fuse into a kaiju that shouts one of its own words. The boss brings back the kanji you missed.

## Looking things up

Kanji and words in the study cards link to a dictionary, picked in Options. Kanji: Kanji Koohii (default), Akebi, Jisho, Kanshudo or Wiktionary. Words: Akebi (default), Jisho, Takoboto, jpdb or Weblio. [Akebi](https://play.google.com/store/apps/details?id=com.craxic.akebifree) is an Android app, so its button opens the share menu with the word ready.

## Run it

    python3 -m http.server

Then open http://localhost:8000. It has no build step, so GitHub Pages can serve the main branch as it is.

## Files

- `index.html`, `style.css`: page and layout
- `game.js`: rules, pit physics, sound, menus, saved progress
- `balloon.js`: the balloon kanji enemies, inflated from stroke data
- `monsters.js`: every 3D creature and the city, built from code
- `n5.json` to `n1.json`: one kanji per line. `k` kanji, `w` keyword, `r` readings, `s` strokes, `p` radicals as [index in parts.json, stroke indexes], `v` words as [word, reading, meaning, [sentence, translation]]
- `parts.json`: the 854 radical monsters. `g` glyph, `n` name, `t` clan, `s` strokes, `b` bounds, `e` lookalike class
- `three.min.js`: three.js r128 (MIT)
- `tools/build.py`, `tools/dec.py`: how the JSON was made. The source paths point at local downloads and need editing before a rerun.
- `tools/match.py`: gives strokes no root covered a root of their own and groups lookalike roots (`e` in `parts.json`), so the game never offers two that look the same. Run it after `build.py`.
- `tools/clans.py`: sorts the roots into clans by name and writes `t` in `parts.json`. Run it after `match.py`. To move a root to another clan, edit its lists.
- `tools/play.mjs`: plays a full bout in headless Chrome

## Sources

- Strokes and radical structure: KanjiVG, CC BY-SA 3.0
- Words, sentences and word levels: OpenJLPT (CC BY-SA 4.0), which draws on JMdict and KANJIDIC2 (EDRDG), Jonathan Waller's JLPT lists and Tatoeba
- Kanji levels and frequency: davidluzgouveia/kanji-data
- Keywords: James Heisig, Remembering the Kanji, through sdcr/heisig-kanjis. Monster names follow his primitives where one is known. The others were invented for this game.

There is no official JLPT kanji list. Levels are community lists. 116 rare name kanji were left out because no common word was found for them.
