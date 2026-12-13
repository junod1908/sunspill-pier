# Sunspill Pier

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/junod1908/sunspill-pier/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/junod1908/sunspill-pier/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A one-day fishing game. You have from morning to dusk on a bright little pier.
**Goal: land 180 coins worth of fish AND catch the legendary Sunspill Koi**
before the sun goes down.

## How to play

- **Hold SPACE / mouse** to charge your cast, **release** to throw. The dotted
  arc and yellow ring show where the bobber will land — wind gusts (top bar)
  push it sideways, so aim short or long to compensate.
- Pick a **spot** (1/2/3 or click): Pier Shallows, Reed Bend, Deep Buoy.
  Different water holds different fish.
- Pick **bait** (Q/W/E or click): Worm, Shrimp, Glow Lure. Stock is limited;
  the shop (B) sells more.
- Watch the bobber. A nibble is a tease — **strike (tap SPACE/click) only when
  it dives** and the red `!` pops. Too early or too late and the fish is gone.
- The fight is a tension game, not a mash: **hold to reel** while the needle
  stays in the green, **release when the fish telegraphs its move** — every
  species fights differently (Reed Pike lunges, Moon Eel zigzags the line
  slack, Lantern Bass leaps, Brass Carp hauls steady, the Sunspill Koi rolls
  in surge waves), and the label over the fish names the move. Full tension
  snaps the line; too much slack shakes the hook loose. The bottom bar reads
  the water for you: *Likely here now* names the species your spot + bait +
  light favours.
- The day moves Morning → Noon → Golden Hour → Dusk, and species follow the
  light: perch at noon, pike at dawn, moon eels and the Sunspill Koi at dusk
  (deep water + glow lure is your best shot at the legend).
- Casting and fighting drain **energy**. Pier Coffee restores it — but the
  clock keeps running while you shop.
- Spend coins on bait, coffee, a better rod (longer casts, gentler tension)
  and stronger line (slower tension spikes).

Keys: `1/2/3` spot · `Q/W/E` bait · `B` shop · `P` pause · `M` mute ·
`V` screen-shake strength · `R` new day.

## Run locally

```sh
node serve.ts        # then open http://localhost:8080
```

Plain static files under `game/` (canvas + ES modules, no network, no build
step). Source is split one job per file in `game/src/`: `species.js`
(species, spot/phase/bait affinity, fight personalities), `config.js`
(world, spots, bait, shop data), `state.js` (game state, seeded RNG,
screenshot staging), `input.js`, `fish-art.js` (species artwork),
`render.js` (scene + HUD), `audio.js` (procedural WebAudio), `juice.js`
(game feel: trauma shake, hit-stop, squash, particles), `main.js`
(rules + loop).

Screenshot staging uses real game states: `?shot=cover|bite|catch|shop`
(with `?seed=` for a deterministic day).
