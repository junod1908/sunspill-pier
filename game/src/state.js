// Game state: one object, created fresh per day. Owns the seeded RNG,
// phase clock, landing-spot truth and the species/catch rolls.
// Screenshot staging lives in shots-stage.js.

import { WORLD, PHASES, SPECIES, SPOTS } from './config.js';
import { lanternAffinity } from './species.js';

// Deterministic RNG (mulberry32) so ?seed= replays the same day.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createGame(seed) {
  const rng = makeRng(seed);
  const state = {
    seed,
    rng,
    mode: 'idle', // idle | charging | casting | waiting | bite | fight | caught | shop | dayEnd
    paused: false,
    shotMode: null,
    time: 0,                 // seconds into the day
    coins: 30,
    dayWorth: 0,             // total value of today's catch (goal currency)
    catches: 0,
    log: [],                 // {speciesId, name, weightKg, value}
    energy: 100,
    spotId: 'shallows',
    baitId: 'worm',
    baitStock: { worm: 12, shrimp: 6, glow: 3 },
    rodLevel: 0,
    lineLevel: 0,
    lanternLevel: 0,         // Pier Lantern: faster golden/dusk bites, lit pier
    lastBiteWait: null,      // {phase, lanternLevel, lanternMult, waitTimer}
    wind: 0,                 // -1..1, telegraphed gust strength
    windTarget: 0,
    windTimer: 4,
    charge: 0,               // 0..1 cast power while holding
    chargeDir: 1,
    bobber: null,            // {x,y,vx,vy,landed}
    castTargetX: 0,
    waitTimer: 0,
    biteTimer: 0,
    hooked: null,            // {species, weightKg, value, stamina, distance, tension, surge...}
    lastCatch: null,
    catchArc: null,         // {species, fromX, fromY, t} fish flying into the bucket
    message: '',
    messageTimer: 0,
    shadows: [],             // visible fish silhouettes under the surface
    uiButtons: [],           // rebuilt every render for mouse clicks
    reelTickTimer: 0,
    goalKoiCaught: false,
  };
  seedShadows(state);
  return state;
}

export function phaseOf(state) {
  const k = Math.max(0, Math.min(0.999, state.time / WORLD.daySeconds));
  return PHASES[Math.floor(k * PHASES.length)];
}

export function phaseProgress(state) {
  const k = Math.max(0, Math.min(0.999, state.time / WORLD.daySeconds));
  return (k * PHASES.length) % 1;
}

// Ambient fish shadows the player reads before casting.
export function seedShadows(state) {
  state.shadows = [];
  for (let i = 0; i < 7; i++) {
    const species = SPECIES[Math.floor(state.rng() * (SPECIES.length - 1))];
    state.shadows.push({
      species,
      x: 400 + state.rng() * 560,
      y: WORLD.waterY + 46 + state.rng() * 150,
      dir: state.rng() < 0.5 ? -1 : 1,
      speed: 14 + state.rng() * 26,
      len: 42 + state.rng() * 34,
      wiggle: state.rng() * 6.28,
    });
  }
}

export function say(state, text, seconds) {
  state.message = text;
  state.messageTimer = seconds || 2.6;
}

// The water the bobber actually landed in: nearest spot zone wins, so a
// short cast into the shallows rolls shallows fish even if Deep Buoy is
// selected. The selected spot is the aim; the landing is the truth.
export function landingSpotId(state) {
  const x = state.bobber ? state.bobber.x : state.castTargetX;
  let best = SPOTS[0], bestD = Infinity;
  for (const spot of SPOTS) {
    const d = Math.abs(x - spot.x);
    if (d < bestD) { bestD = d; best = spot; }
  }
  return best.id;
}

// Weighted species roll: landing-spot x phase x bait affinities.
export function rollSpecies(state) {
  const phase = phaseOf(state).id;
  const spotId = landingSpotId(state);
  let total = 0;
  const weights = SPECIES.map((s) => {
    const w = (s.spots[spotId] || 0.01) * (s.phases[phase] || 0.01) * (s.baits[state.baitId] || 0.01)
      * lanternAffinity(s.id, phase, state.lanternLevel);
    total += w;
    return w;
  });
  let roll = state.rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollCatch(state, species) {
  const [lo, hi] = species.weightKg;
  const weightKg = lo + state.rng() * (hi - lo);
  const value = Math.max(4, Math.round(weightKg * species.valuePerKg));
  return { species, weightKg, value };
}
