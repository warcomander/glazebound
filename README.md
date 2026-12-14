# GlazeBound — Clay Tactics, Dodge the Red

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/warcomander/glazebound/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/warcomander/glazebound/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

Turn-based tactics with hand-made clay heroes on a kiln coast. Every foe
**telegraphs its strike in red before it lands** — dodge the tile, shove the
foe so the strike shifts, crush it into a pine or the river, or soak it WET
and hit it harder.

- Frame one is the game: board live, hero auto-selected, blue move range,
  orange strike range, exact damage forecast with every modifier named
  ("Why: high ground +2", "Why: target WET +2", "Why: pine cover -2")
- Four heroes with combining abilities: Kiln Slam + shove/crush, Piercing
  Shot, Glaze Splash (WET), Raise/Sink terrain (STUCK)
- Speed-interleaved turn order with portraits, enemy intent chips from
  round 1, three maps that end, boons between maps, a Glaze Tyrant boss
- Painterly procedural board: textured meadow, animated river ford, layered
  pines, kiln steps — synthesized sound, keyboard + mouse, fully offline

Play: `node serve.ts` then open http://localhost:8080 — no build step, no
dependencies, no network requests. Test: `node tests/wintest.mjs`.

MIT licensed.
