// The tension fight, one job: strike, surge cycle, tension/distance/
// stamina, snap & slack losses, and landing the catch at the pier.
// Rules for casting, the shop and the day clock stay in main.js;
// this module only receives (state, juice, audio) and mutates state.

import { WORLD } from './config.js';
import { say } from './state.js';
import { personalityFor } from './species.js';
import { feedback, spawnParticles, addPop, squashFisher, clamp, lerp } from './juice.js';

export function strikeHook(state, juice, audio) {
  const pending = state.pendingCatch;
  if (!pending) return;
  state.mode = 'fight';
  state.hooked = {
    species: pending.species,
    weightKg: pending.weightKg,
    value: pending.value,
    stamina: 1,
    distance: clamp((state.bobber.x - 400) / 560, 0.35, 1),
    tension: 0.42,
    surge: 0,
    surgeWarn: 0,
    surgeTimer: 1.6 + state.rng() * 1.8,
    slackTimer: 0,
    x: state.bobber.x,
    y: WORLD.waterY - 30,
  };
  say(state, `${pending.species.name} hooked — ${personalityFor(pending.species).hint}!`);
  squashFisher(juice, -0.9);
  spawnParticles(juice, state.bobber.x, WORLD.waterY, 16, state.rng);
  audio.strike();
}

export function loseFish(state, juice, audio, reason) {
  const name = state.hooked ? state.hooked.species.name : 'The fish';
  state.hooked = null;
  state.pendingCatch = null;
  state.bobber = null;
  state.mode = 'idle';
  if (reason === 'snap') {
    say(state, `Line snapped! The ${name} is gone. Stronger line lives in the shop.`);
    feedback(juice, 'large', 520, 330, state.rng, ['#ffffff', '#ff8a3d']);
    audio.snap();
  } else if (reason === 'slack') {
    say(state, `Too much slack — the ${name} shook the hook.`);
    audio.escape();
  } else if (reason === 'early') {
    say(state, 'Too early! You scared it off. Strike when the bobber dives.');
    audio.escape();
  } else {
    say(state, `Too slow — the ${name} took the bait and left.`);
    audio.escape();
  }
  squashFisher(juice, 0.7);
}

export function landCatch(state, juice, audio) {
  const h = state.hooked;
  // the fish arcs from where the fight ended into the pier bucket
  state.catchArc = { species: h.species, fromX: h.x, fromY: h.y, t: 0 };
  state.hooked = null;
  state.pendingCatch = null;
  state.bobber = null;
  state.coins += h.value;
  state.dayWorth += h.value;
  state.catches += 1;
  const isNewSpecies = !state.log.some((e) => e.speciesId === h.species.id);
  state.log.push({ speciesId: h.species.id, name: h.species.name, weightKg: h.weightKg, value: h.value });
  if (h.species.id === WORLD.goalSpeciesId) state.goalKoiCaught = true;
  state.lastCatch = { species: h.species, weightKg: h.weightKg, value: h.value, isNewSpecies };
  state.mode = 'caught';
  state.caughtTimer = 3.4;
  // large tier: the catch must land with visible weight
  feedback(juice, h.species.legendary || h.weightKg > 3 ? 'large' : 'medium', 512, 320, state.rng,
    ['#ffffff', '#ffd23e', '#7fe0f2', '#ffb35c']);
  juice.flash = 0.7;
  squashFisher(juice, -1.3);
  addPop(juice, 512, 190, `+${h.value} coins`, '#c73e54');
  audio.catchFanfare(h.species.legendary);
  audio.coin();
  // mastery tiers past the goal: the day keeps asking for more
  if (state.dayWorth >= WORLD.legendCoins) {
    say(state, 'PIER LEGEND! A day worth ' + state.dayWorth + ' coins!', 5);
  } else if (state.dayWorth >= WORLD.masterCoins) {
    say(state, 'MASTER ANGLER! Next stop: Pier Legend at ' + WORLD.legendCoins + '.', 5);
  } else if (state.goalKoiCaught && state.dayWorth >= WORLD.goalCoins) {
    say(state, 'GOAL COMPLETE! Chase Master Angler at ' + WORLD.masterCoins + ' coins.', 5);
  } else if (state.dayWorth >= WORLD.goalCoins) {
    say(state, 'GOAL MET! Now find the Sunspill Koi at dusk!', 5);
  }
}

export function updateFight(state, juice, audio, held, dt) {
  const h = state.hooked;
  if (!h) return;
  const pers = personalityFor(h.species); // each species fights its own way
  state.energy = Math.max(0, state.energy - dt * (held ? 1.5 : 0.5));

  // surge cycle: telegraphed warning, then the fish lunges.
  // An exhausted fish (stamina 0) can no longer surge — reel it home.
  if (h.stamina <= 0) { h.surge = 0; h.surgeWarn = 0; }
  else if (h.surge > 0) {
    h.surge -= dt;
  } else if (h.surgeWarn > 0) {
    h.surgeWarn -= dt;
    if (h.surgeWarn <= 0) {
      h.surge = pers.surge;
      h.surgeTimer = (pers.interval + state.rng() * 1.4) / h.species.fight;
      spawnParticles(juice, h.x, WORLD.waterY, 12, state.rng);
    }
  } else {
    h.surgeTimer -= dt;
    if (h.surgeTimer <= 0) {
      h.surgeWarn = pers.warn;
      audio.surgeWarn();
    }
  }

  const tensionRise = (0.52 - state.rodLevel * 0.06 - state.lineLevel * 0.05)
    * h.species.fight * (0.85 + h.weightKg * 0.09); // heavy fish pull harder
  if (held) {
    h.tension += tensionRise * dt * (h.surge > 0 ? pers.surgeMult : 1);
    const inGreen = h.tension >= 0.16 && h.tension <= 0.74;
    if (inGreen) {
      // Distance is the payoff: the fish is landed by reeling it to the
      // pier, never by stamina alone. Heavier fish reel in slower;
      // a tired fish (stamina low, then exhausted) comes in faster.
      const weightDrag = 0.72 + h.weightKg * 0.22;
      const tired = h.stamina <= 0 ? 2.1 : h.stamina < 0.35 ? 1.45 : 1;
      h.distance -= dt * (0.34 + state.rodLevel * 0.03) * tired / weightDrag; // tuned: koi ~18s smart, mash still snaps
      h.stamina -= dt * 0.2 / (0.8 + h.weightKg * 0.12);
    } else if (h.tension < 0.16) {
      h.distance -= dt * 0.04;
    }
    state.reelTickTimer -= dt;
    if (state.reelTickTimer <= 0) { state.reelTickTimer = 0.09; audio.reelTick(); }
  } else {
    h.tension -= dt * (0.55 + pers.slackDrift); // zigzag fish shake slack loose
    h.distance += dt * (h.surge > 0 ? 0.06 : 0.02);
    if (h.tension > 0.16 && h.tension < 0.74) h.stamina -= dt * 0.05;
  }
  h.tension = clamp(h.tension, 0, 1.15);
  h.distance = clamp(h.distance, 0, 1);
  h.stamina = clamp(h.stamina, 0, 1);

  if (h.tension < 0.1) {
    h.slackTimer += dt;
    if (h.slackTimer > 1.7) { loseFish(state, juice, audio, 'slack'); return; }
  } else {
    h.slackTimer = 0;
  }
  if (h.tension >= 1) { loseFish(state, juice, audio, 'snap'); return; }

  // fish position: distance maps pier->cast point, leaping as it thrashes
  const farX = state.castTargetX || 800;
  let fx = lerp(428, farX, h.distance);
  if (h.species.id === 'moon-eel') fx += Math.sin(state.time * 6.5) * 34; // zigzag
  if (h.species.id === 'reed-pike' && h.surge > 0) fx += 46; // sudden lunge away
  if (h.species.id === 'coral-trout') fx += Math.sin(state.time * 2.6) * 22; // rolling run
  h.x = fx;
  const leap = Math.abs(Math.sin(state.time * 3.4)) * pers.jump * (h.surge > 0 ? 1.25 : 0.72);
  h.y = WORLD.waterY - 14 - leap;

  if (h.distance <= 0.03) landCatch(state, juice, audio); // landed at the pier, not mid-lake
}
