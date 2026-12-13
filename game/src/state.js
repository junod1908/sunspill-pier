// Game state: one object, created fresh per day. Also owns the seeded RNG
// and the honest screenshot staging (?shot=...) — real game states, posed.

import { WORLD, PHASES, SPECIES, speciesById } from './config.js';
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

// Weighted species roll: spot x phase x bait affinities from config.
export function rollSpecies(state) {
  const phase = phaseOf(state).id;
  let total = 0;
  const weights = SPECIES.map((s) => {
    const w = (s.spots[state.spotId] || 0.01) * (s.phases[phase] || 0.01) * (s.baits[state.baitId] || 0.01)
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

// ---- Screenshot staging: pose REAL states the game itself can reach. ----
export function stageShot(state, shot) {
  state.shotMode = shot;
  const addLog = (id, kg, value) => {
    state.log.push({ speciesId: id, name: speciesById(id).name, weightKg: kg, value });
    state.dayWorth += value;
    state.catches += 1;
  };

  if (shot === 'cover') {
    state.time = WORLD.daySeconds * 0.62; // Golden Hour
    state.coins = 96;
    state.energy = 72;
    state.spotId = 'deep';
    state.baitId = 'glow';
    state.baitStock = { worm: 9, shrimp: 4, glow: 2 };
    addLog('sun-perch', 0.7, 10);
    addLog('reed-pike', 2.4, 31);
    addLog('coral-trout', 1.9, 38);
    addLog('brass-carp', 3.6, 40);
    const koi = speciesById('sunspill-koi');
    state.mode = 'fight';
    state.hooked = {
      species: koi, weightKg: 4.4, value: 114,
      stamina: 0.55, distance: 0.3, tension: 0.62,
      surge: 0, surgeWarn: 0.8, slackTimer: 0, leap: 0.72, x: 648, y: WORLD.waterY - 88,
    };
  } else if (shot === 'bite') {
    // Morning: bright blue dawn sky, pike hunting the reeds on shrimp —
    // the forecast, spot, bait and pending fish all agree.
    state.time = WORLD.daySeconds * 0.12; // Morning
    state.coins = 44;
    state.energy = 92;
    state.spotId = 'reeds';
    state.baitId = 'shrimp';
    state.baitStock = { worm: 10, shrimp: 5, glow: 3 };
    state.wind = 0.45;
    state.windTarget = 0.45;
    addLog('sun-perch', 0.6, 8);
    addLog('silver-dace', 0.4, 6);
    // The real bite state: bobber dragged under, the hooked species
    // (rolled from spot x phase x bait) visible lunging at the bait.
    state.mode = 'bite';
    state.biteTimer = 0.9;
    state.castTargetX = 684;
    state.bobber = { x: 684, y: WORLD.waterY, landed: true };
    state.pendingCatch = { species: speciesById('reed-pike'), weightKg: 2.4, value: 31 };
    say(state, 'Morning at Reed Bend — pike are hunting!', 99);
  } else if (shot === 'catch') {
    // Midday: high sun, vivid blue sky — a different mood from the
    // golden cover. The log's last entry IS the fish on the card.
    state.time = WORLD.daySeconds * 0.38; // Midday
    state.coins = 128;
    state.energy = 68;
    state.spotId = 'reeds';
    state.baitId = 'shrimp';
    addLog('silver-dace', 0.4, 6);
    addLog('sun-perch', 0.7, 10);
    addLog('reed-pike', 2.4, 31);
    addLog('brass-carp', 3.1, 34);
    addLog('coral-trout', 2.1, 42);
    const trout = speciesById('coral-trout');
    state.lastCatch = { species: trout, weightKg: 2.1, value: 42 };
    // posed mid-arc: the real caught state, frozen halfway to the bucket
    state.catchArc = { species: trout, fromX: 672, fromY: WORLD.waterY - 14, t: 0.42 };
    state.catches = 5;
    state.mode = 'caught';
    state.caughtTimer = 99;
    say(state, 'Coral Trout landed!', 99);
  } else if (shot === 'shop') {
    // Dusk, kept bright: violet-orange sky, pier lanterns lit (Lantern
    // Lv1 owned), white shop panel, day worth 200 so the GOAL MET chip
    // shows from real state. Gear levels prove all three upgrades.
    state.time = WORLD.daySeconds * 0.86; // Dusk
    state.coins = 141;
    state.energy = 52;
    state.spotId = 'deep';
    state.baitId = 'glow';
    state.baitStock = { worm: 3, shrimp: 1, glow: 1 };
    state.rodLevel = 1;
    state.lineLevel = 1;
    state.lanternLevel = 1;
    addLog('reed-pike', 2.4, 31);
    addLog('coral-trout', 1.9, 38);
    addLog('brass-carp', 3.6, 40);
    addLog('lantern-bass', 2.8, 50);
    addLog('moon-eel', 1.7, 41);
    state.mode = 'shop';
    say(state, 'Dusk — lantern lit, goal met, stock up!', 99);
  }
  return state;
}
