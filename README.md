[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/risto5604-droid/makefun-lantern-duel/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/risto5604-droid/makefun-lantern-duel/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

# Lantern Duel

A complete two-player fighting game for make.fun's **Make the best two-player fighting game** bounty ($100 in USDC). Two original fighters — **Kala**, the crimson ember brawler, and **Nara**, the teal storm striker — duel on a floating lantern-lit bridge at dusk.

## The fight

- **Moves with distinct reach and recovery:** punch (fast, short, 6 dmg), kick (slower, longer, 10 dmg), and a spirit bolt projectile (long-range, 12 dmg, costs 25 meter).
- **Block** (chip damage 1), **jump**, **walk and double-tap dash**, hitstun, knockback, hit sparks, hitstop freeze frames, screen shake, and a KO slow-mo beat with a white flash.
- **Best of 3 rounds**, 60-second timer, round pips, health + meter bars, `ROUND 1 / FIGHT! / K.O.!` banners, winner screen and rematch.
- **Title screen** with both fighters posed and the full control list, **pause** (P / Esc), synthesized WebAudio sound effects and a quiet pentatonic music loop — no audio files, no network requests, all art drawn in code.

## Controls

| | Player 1 — Kala | Player 2 — Nara |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Punch | F | , |
| Kick | G | . |
| Spirit bolt (25 meter) | H | / |

Double-tap a direction to dash. Click the FIGHT button or press Enter to start; Enter or click REMATCH to fight again. P pauses.

## How to run

Serve `game/` with any static server and open `index.html` in a desktop browser:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080/
```

Deterministic screenshot staging: `index.html?shot=start|play|bolt|end&seed=20261129` stages the title screen, a punch connecting, a spirit bolt mid-flight, or the KO winner banner.

## Layout

- `game/index.html` — the page; `game/src/config.js` — constants and move data; `game/src/audio.js` — synthesized sound; `game/src/input.js` — keyboard + mouse; `game/src/stage.js` — the lantern bridge backdrop; `game/src/fighters.js` — combat model (movement, attacks, projectiles, particles); `game/src/render.js` — fighters, HUD and banners; `game/src/game.js` — match flow and `?shot=` staging; `game/src/main.js` — bootstrap and frame loop.
- `main.ts` — the entrypoint: copies `game/` + `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game's own code, taken in headless Chrome.

## License

MIT — see [LICENSE](LICENSE).

<sub>Entered on [make.fun](https://make.fun/?ref=38hw3qgw&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
