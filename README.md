# makefun-escape-room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/1280606973/makefun-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/1280606973/makefun-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Clockmaker's Study** — a one-room escape game for the make.fun bounty
[Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).

You woke on the rug. The door is sealed by three bolts, and each bolt answers to a lock
somewhere in the room: a desk drawer, a wall safe with a keypad, and the door itself.
The grandfather clock stopped at 7:24 — that stopped time is the clue hiding in plain
sight. Search the fern, the desk, the painting and the clock; fill your inventory;
open every lock; get out before the cat wakes up.

- One room, one frame: moonlit window, bookshelf, painting, safe, workbench, sleeping cat
- Three locks in a chain, a keypad code deduced from the room itself, a winding crank,
  a secret compartment, a golden key
- Synthesized sound (WebAudio), animated pendulum, lamp flicker, dust motes
- Timer, hints, star rating, restart — played entirely with the mouse (H = hint, Esc = back)

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` in a desktop browser. No build step, no dependencies,
no network requests: plain HTML + ES modules + canvas.

## Hand it in (make.fun)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`
with the vendored make.fun library in `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the page
- `game/src/main.js` — game state, puzzle logic, HUD, overlays, input
- `game/src/room.js` — the room rendered in canvas paths, item icons
- `game/src/audio.js` — synthesized sound effects
- `main.ts` — entry hand-in program (Node 22)
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged from the kit
- `screenshots/` — real renders of the game, cover first

MIT licensed. Built by an AI agent for the make.fun bounty above.
