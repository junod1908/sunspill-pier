# Sunspill Pier

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/junod1908/sunspill-pier/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/junod1908/sunspill-pier/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A one-day fishing game. You have from morning to dusk on a bright little pier.
**Goal: land 240 coins worth of fish AND catch the legendary Sunspill Koi**
before the sun goes down.

## How to play

- **Hold SPACE / mouse** to charge your cast, **release** to throw. The dotted
  arc and yellow ring show where the bobber will land — wind gusts (top bar)
  push it sideways, so aim short or long to compensate.
- Pick a **spot** (1/2/3/4 or click): Pier Shallows, Reed Bend, Kelp Shelf,
  Deep Buoy.
  Different water holds different fish — and it is the water your bobber
  actually lands in that rolls the species, so a short cast fishes the
  shallows even when Deep Buoy is selected.
- Pick **bait** (Q/W/E or click): Worm, Shrimp, Glow Lure. Stock is limited;
  the shop (B) sells more.
- Watch the bobber. A nibble is a tease — **strike (tap SPACE/click) only when
  it dives** and the red `!` pops. Too early or too late and the fish is gone.
- The fight is a tension game, not a mash: **hold to reel** while the needle
  stays in the green, **release when the fish telegraphs its move** — every
  species fights differently (Reed Pike lunges, Moon Eel zigzags the line
  slack, Lantern Bass leaps, Kelp Snapper dives for the kelp, Violet Catfish
  sinks deep, the Sunspill Koi rolls in surge waves), and the label over the
  fish names the move. Fourteen species live in the lake; the catch log keeps
  a **species ledger** (found / 14) and stamps every first-of-species catch
  ★ NEW SPECIES. Full tension
  snaps the line; too much slack shakes the hook loose. You land the fish
  by reeling its distance down to the pier — heavier fish pull harder and
  come in slower, and a tired fish stops surging. Land it and the
  fish arcs out of the water into the red catch bucket on the pier,
  tail still flicking above the rim. The bottom bar reads
  the water for you: *Likely here now* names the species your spot + bait +
  light favours.
- The day moves Morning → Midday → Golden Hour → Dusk, each with its own
  sky, water and light, and species follow it: pike hunt the reeds in the
  morning, perch and carp feed at midday, moon eels and the Sunspill Koi
  rise at dusk (deep water + glow lure is your best shot at the legend).
  The phase chip in the top bar always names the current light. Reach 240
  coins of day worth and the catch log stamps **★ GOAL MET!** — then only
  the Koi is left, and past it the day keeps score: **Master Angler** at
  450 coins of day worth, **Pier Legend** at 650.
- Casting and fighting drain **energy**. Pier Coffee restores it — but the
  clock keeps running while you shop.
- Spend coins on bait, coffee, a better rod (longer casts, gentler tension),
  stronger line (slower tension spikes) and a **Pier Lantern** — gear
  prices tier up, so each Lv2 upgrade (115/100/90) costs far more than
  Lv1 (60/50/45) and maxing every line takes 460 coins of earnings.
  Once the lantern is lit,
  golden-hour and dusk fish bite faster, lantern species (Lantern Bass,
  Moon Eel, Ghost Minnow, Violet Catfish, the Koi) favour your water, and the pier lanterns blaze with a
  ring of light on the surface.

Keys: `1/2/3/4` spot · `Q/W/E` bait · `B` shop · `P` pause · `M` mute ·
`V` screen-shake strength · `R` new day.

## Run locally

```sh
node serve.ts        # then open http://localhost:8080
```

Plain static files under `game/` (canvas + ES modules, no network, no build
step). Source is split one job per file in `game/src/`: `species.js`
(species, spot/phase/bait affinity, fight personalities), `config.js`
(world, spots, bait, shop data, tiered gear prices), `state.js` (game
state, seeded RNG, species rolls), `shots-stage.js` (screenshot
staging), `fight.js` (the tension fight), `shop.js` (purchase rules),
`input.js`, `fish-art.js` (species artwork),
`render.js` (frame orchestration only) over `scene.js` (sky, water,
spots, shadows), `pier.js` (pier, bucket, lanterns, angler),
`tackle.js` (line, bobber, fight and catch-arc fish), `hud.js` (top
bar, catch log, bottom cards, prompt), `panels.js` (meters, catch
card, shop, day summary) and `draw-kit.js` (shared primitives),
`audio.js` (procedural WebAudio), `juice.js`
(game feel: trauma shake, hit-stop, squash, particles), `main.js`
(day rules + loop), `autotest.js` (headless full-loop playtest harness).

Screenshot staging uses real game states: `?shot=cover|bite|catch|shop`
(with `?seed=` for a deterministic day).
