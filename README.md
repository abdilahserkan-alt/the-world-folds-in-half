# THE WORLD FOLDS IN HALF

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/abdilahserkan-alt/the-world-folds-in-half/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/abdilahserkan-alt/the-world-folds-in-half/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

carry spring across the seam — 12 quests · 9 landmarks · 48 seeds · 2 seasons · 1 fold

An original open-world game for the make.fun "best open world game" bounty.
The world was folded in half: spring in the south, autumn in the north, and a
glowing seam between them that floating shards still remember. Wake in Petal
Village, gather spring seeds, take the hover skiff, cross the Fold Arch, and
plant spring at the North Gate.

## Play
`node serve.ts` then open http://localhost:8080 — or serve `game/` statically.
WASD/arrows move, drag mouse to look, Shift sprint, Space jump, E enter/leave
the hover skiff, M full folded map, wheel zoom. No network, no build step.

## World
- 420x420 m terrain with river, Root Bridge, rim mountains, day cycle
- 9 landmarks: Petal Village, Seam Lighthouse, Fold Arch, Root Bridge,
  Blossom Grove, Cartographer Tower, Amber Windmill, First Frost Crystal,
  North Gate
- 12-quest chain with route line, compass, minimap, quest beacon
- 48 glowing seeds, 6 named villagers, falling petals/leaves by season
- Hover skiff vehicle, synthesized sound, season change across the seam

## Entry program
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes the dossier.
Screenshots: `node tools/render-shots.mjs`.
