# GlazeBound — Heroes vs Dragons, Dodge the Red

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/warcomander/glazebound/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/warcomander/glazebound/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

Turn-based tactics: five named heroes (hammer knight, hooded archer, wave
mage, stone druid, kiln healer) defend a wooden bridge in a painterly
isometric valley — sunset mountains, waterfall, kiln village, diagonal
river — against a dragon brood (ember drakes, venom wyverns, a stone
dragon, flame whelps, the crowned Tyrant Dragon). Every dragon
**telegraphs its strike in red before it lands** — dodge the tile, shove the
foe so the strike shifts, crush it into a pine or the river, or soak it WET
and hit it harder.

- Frame one is the game: board live, hero auto-selected, blue move range,
  orange strike range, exact damage forecast with every modifier named
  ("Why: high ground +2", "Why: target WET +2", "Why: pine cover -2")
- Five heroes with combining abilities: Kiln Slam + shove/crush, Piercing
  Shot, Glaze Splash (WET), Raise/Sink terrain (STUCK)
- Speed-interleaved turn order with portraits, enemy intent chips from
  round 1, three maps that end, boons between maps, a Tyrant Dragon boss
- True isometric valley board, LARGE in frame: raised diamond island with
  cliff sides, animated river + bridge, dirt path, flower meadows, stone
  terraces, pines and autumn trees — synthesized sound, keyboard + mouse,
  fully offline
- Forecast with big Damage / Hit / Crit boxes, every modifier named in Why
  lines, and a leaves-HP bar; Enemy intent list from round 1; squad strip
  with all five named heroes; visible combo tags (WET +2, SHOVE arrow into
  river/pine for CRUSH +4, Glaze Splash 3x3 bracket, Kiln Mend +12)

Play: `node serve.ts` then open http://localhost:8080 — no build step, no
dependencies, no network requests. Test: `node tests/wintest.mjs`.

MIT licensed.
