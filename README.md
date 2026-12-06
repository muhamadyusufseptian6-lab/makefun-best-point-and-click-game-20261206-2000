# MARROWLIGHT v3: 5 rooms, 11 puzzles, 3 endings, 13 keepsakes — relight the lighthouse of Emberwick before the Gullwing rounds the point

[![MARROWLIGHT](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/muhamadyusufseptian6-lab/makefun-best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/muhamadyusufseptian6-lab/makefun-best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point-and-click adventure that runs in a desktop browser from static files, with no network request. Click to walk, click a hotspot to use it, and mind the clock: the Gullwing rounds the point in 30 moves.

## The story

Emberwick, a fishing town. Wren, 19, new apprentice to Old Bram, keeper of the Marrowlight lighthouse. The great lamp is dark, the lens is cracked in the gale, the clockwork is unwound — and the Gullwing, the last ship of the season carrying Bram's daughter Mara and the town's winter stores, rounds the point at dusk. Light the lamp before then, with the lens mended and the clockwork wound, or the light will scatter and the ship will not turn. Down at the cliff foot, the old boathouse holds the town's storm flag, torn and waiting — hoist it, and Mara will see it before she sees the light. And down the stone steps, the quay waits too: light its harbour lantern, tie its mooring rope, ring its bell — and the Gullwing will answer from the dark water. A true beam alone is not a welcome; without the flag, she holds off till morning.

## What is in the game

- **5 rooms** — the Keeper's Cottage, the Cliff Path, the Boathouse, the Quay, the Lamp Room — each hand-painted on canvas, one focal point each: the fire, the lighthouse, the rowboat, the Gullwing at anchor, the great lens.
- **11 puzzles, solved from the story** — feed the hungry cat and she gives up the brass key; oil the rusted boathouse hinges, mend the torn storm flag with a sail needle and hoist it where the Gullwing can see it; light the harbour lantern with a match and tie the mooring rope so the ship has somewhere to come home to; seal the cracked lens with pine resin and polish it with a rag; fill the lamp, wind the clockwork, strike the match. Nothing is solved by combining everything with everything.
- **3 endings** — *THE GULLWING TURNS* (lens mended, clockwork wound, flag flying, lamp lit in time — and the quay ready if you made it so), *THE GULLWING HESITATES* (the beam is true but no flag flies, so the ship anchors till morning), or the light scatters / the moves run out and the ship is lost.
- **13 keepsakes** — brass pocket watch, stub candle, dried fish, brass key, oil can, pine resin, rag, crank handle, matches, sail needle, storm flag, harbour lantern, mooring rope. The strip starts with two.
- **An NPC who remembers** — Old Bram's lines change after the cat is fed, after the boathouse door opens, after the flag is hoisted, after the harbour lantern is lit, after the lens is mended, after the lamp is lit. The cat remembers too — and follows you to the boathouse and the quay. Ring the harbour bell once the lantern burns, and Mara answers from the Gullwing's deck.
- **Feel** — click a hotspot and Wren walks to it first, then uses it; the cursor chip always says what a click will do (Walk, Look, Talk, Take, Use, Go); talking and looking are free, only the clock charges you.
- **Sound** — every sound is synthesised with WebAudio (click, pickup, solve, gulls, ending sting). M mutes. No files, no network.

## How to play

Serve `game/` with any static server and open `game/index.html` (the game uses ES modules, so it needs HTTP — opening the file directly does not work in Chrome). Click the floor to walk; click a glowing hotspot to look, talk, take or use it; click an item in the keepsake strip (or press 1–9) to pick it up, then click a hotspot to use it on. Space continues dialogue. H shows help.

The game is deterministic: one seeded stream (`?seed=N`, default 20261207), fixed 1/60 s steps, no clock and no network in game logic. `?shot=cover|cliff|lamp|ending` stages a screenshot scene by playing the real game forward through its own handlers.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the kit's vendored `buildDossier`:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

| File | Job |
|---|---|
| `game/index.html` | Page, HUD, dialogue box, inventory strip |
| `game/css/style.css` | The frame around the painting |
| `game/src/config.js` | Canvas size, move budget, seed, palette |
| `game/src/random.js` | Seeded random numbers (mulberry32) |
| `game/src/state.js` | Game state, flags, inventory, move budget |
| `game/src/data.js` | Items, rooms, hotspots, dialogue lines |
| `game/src/paint.js` | Every pixel: rooms, characters, item icons |
| `game/src/walk.js` | Walking, walk poses as f(step) |
| `game/src/dialogue.js` | Dialogue box state |
| `game/src/puzzles.js` | Every rule: take, talk, use, go, endings |
| `game/src/input.js` | Mouse, keyboard, cursor chip |
| `game/src/audio.js` | WebAudio synth sounds |
| `game/src/shots.js` | `?shot=` staging through the real handlers |
| `game/src/main.js` | Boot, fixed-step loop, HUD wiring |
| `main.ts` | The hand-in program |
| `vendor/makefun-game.ts` | The kit's library, unchanged |

Built for the make.fun bounty [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000). MIT licensed.

515temp1
