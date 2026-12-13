# dawnwater-fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Icesage101/dawnwater-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Icesage101/dawnwater-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Dawnwater is a fishing game about reading water. Three spots (the Reed
Shelf, the Sunken Chapel, Blackwater Deep) and a turning clock decide
what bites: trout at first light, pike by day, ghost koi at dusk,
catfish and lantern eels after dark, the Old Sturgeon only at dawn.
Hold to charge the cast and release in the gold, watch the bobber
through teasing nibbles, strike on the dip, then fight the fish on line
tension: reel in the green, ease off on surges, lean against its run.
Twelve species with their own shapes and colours, a catch log that
shows what the day was worth, Mara's tackle cart (gear that changes
the cast, the line, the lure and the creel), quests, a day ledger at
dusk, synthesized WebAudio water and splashes, keyboard and mouse.

## Run it

```sh
python3 -m http.server 8000
# open http://localhost:8000/game/
```

The game is static files under `game/` with no network requests.
`main.ts` (Node 22) hands the game in: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-fishing-game-20261213-1200)</sub>
