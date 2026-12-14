// Screenshot staging (?shot=cover|bite|catch|shop): poses REAL states
// the game itself can reach, with honest coin/bait arithmetic.
// One job: pose the four shots. State creation lives in state.js.

import { WORLD, speciesById } from './config.js';
import { say } from './state.js';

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
    // honest arithmetic: 30 start + 119 worth - 48 bait (shrimp 18 + glow 30) = 101
    state.coins = 101;
    state.energy = 72;
    state.spotId = 'deep';
    state.baitId = 'glow';
    state.baitStock = { worm: 9, shrimp: 4, glow: 2 };
    addLog('sun-perch', 0.7, 10);
    addLog('reed-pike', 2.4, 31);
    addLog('coral-trout', 1.9, 38);
    addLog('kelp-snapper', 1.9, 40); // 1.9 kg x 21c, a Kelp Shelf fish
    const koi = speciesById('sunspill-koi');
    state.castTargetX = 918; // Deep Buoy cast: distance 30% maps to x 575
    state.mode = 'fight';
    state.hooked = {
      species: koi, weightKg: 4.4, value: 114,
      stamina: 0.55, distance: 0.3, tension: 0.8, // needle in amber, line hot: risk reads
      surge: 0.6, surgeWarn: 0, slackTimer: 0, leap: 0.72, x: 575, y: WORLD.waterY - 88,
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
    say(state, 'Pike are hunting at Reed Bend!', 99);
  } else if (shot === 'catch') {
    // Midday: high sun, vivid blue sky — a different mood from the
    // golden cover. The log's last entry IS the fish on the card.
    state.time = WORLD.daySeconds * 0.38; // Midday
    // honest arithmetic: 30 start + 123 worth - 28 bait bought = 125
    state.coins = 125;
    state.baitStock = { worm: 10, shrimp: 4, glow: 2 };
    state.energy = 68;
    state.spotId = 'reeds';
    state.baitId = 'shrimp';
    addLog('silver-dace', 0.4, 6);
    addLog('sun-perch', 0.7, 10);
    addLog('reed-pike', 2.4, 31);
    addLog('brass-carp', 3.1, 34);
    addLog('coral-trout', 2.1, 42);
    const trout = speciesById('coral-trout');
    state.lastCatch = { species: trout, weightKg: 2.1, value: 42, isNewSpecies: true };
    // posed mid-arc: the real caught state, frozen halfway to the bucket
    state.catchArc = { species: trout, fromX: 672, fromY: WORLD.waterY - 14, t: 0.55 }; // whole fish clear of the card
    state.catches = 5;
    state.mode = 'caught';
    state.caughtTimer = 99;
    say(state, 'Coral Trout landed!', 99);
  } else if (shot === 'shop') {
    // Dusk, kept bright: violet-orange sky, pier lanterns lit (Lantern
    // Lv1 owned), white shop panel, day worth 258 so the GOAL MET chip
    // shows from real state. Gear Lv1 owned, so shop rows show the
    // tiered Lv2 prices (115/100/90) still to save for.
    state.time = WORLD.daySeconds * 0.86; // Dusk
    // honest arithmetic: 30 start + 258 worth - 155 gear Lv1 (60+50+45) = 133
    state.coins = 133;
    state.energy = 52;
    state.spotId = 'deep';
    state.baitId = 'glow';
    state.baitStock = { worm: 7, shrimp: 3, glow: 2 }; // 9 casts: 5 caught, 4 lost
    state.rodLevel = 1;
    state.lineLevel = 1;
    state.lanternLevel = 1;
    addLog('reed-pike', 2.4, 31);
    addLog('coral-trout', 1.9, 38);
    addLog('brass-carp', 5.0, 55);
    addLog('lantern-bass', 4.0, 72);
    addLog('moon-eel', 2.6, 62);
    state.mode = 'shop';
    say(state, 'Dusk — lantern lit, goal met, stock up!', 99);
  }
  return state;
}
