// Sunspill Pier — main loop and game rules.
// Cast, read the water, strike on the dive, then fight the tension:
// hold to reel in the green, release when the fish surges.
// Spots, day phase, bait, wind, energy and the shop all press on each other.

import { WORLD, SPOTS, BAITS, SHOP_ITEMS, spotById, baitById } from './config.js';
import { createGame, stageShot, rollSpecies, rollCatch, say, phaseOf } from './state.js';
import { drawGame } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { personalityFor } from './species.js';
import { createJuice, updateJuice, feedback, spawnParticles, addPop, squashFisher, clamp, lerp } from './juice.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261213;
const shot = params.get('shot');

let state = createGame(seed);
if (shot) stageShot(state, shot);
const juice = createJuice();
const audio = createAudio();
let held = false;
let dayCount = 0;

function castPreviewX() {
  const reach = 620 * (1 + state.rodLevel * 0.07);
  return clamp(380 + state.charge * reach + state.wind * 74, 360, 982);
}

function startCharging() {
  if (state.baitStock[state.baitId] <= 0) {
    say(state, `Out of ${baitById(state.baitId).name}! Buy more in the SHOP (B).`);
    audio.denied();
    return;
  }
  if (state.energy < 6) {
    say(state, 'Too tired to cast — Pier Coffee in the SHOP (B) restores energy.');
    audio.denied();
    return;
  }
  state.mode = 'charging';
  state.charge = 0;
  state.chargeDir = 1;
  state.castPreviewX = castPreviewX();
  audio.unlock();
}

function castLine() {
  state.baitStock[state.baitId] -= 1;
  state.energy = Math.max(0, state.energy - 4);
  const targetX = castPreviewX();
  state.castTargetX = targetX;
  const tip = state.rodTip || { x: WORLD.rodTipX, y: WORLD.rodTipY };
  state.bobber = { x: tip.x + 26, y: tip.y + 82, t: 0, fromX: tip.x + 26, fromY: tip.y + 82 };
  state.mode = 'casting';
  squashFisher(juice, 1.1);
  feedback(juice, 'small', tip.x, tip.y, state.rng);
  audio.castWhoosh();
}

function landBobber() {
  const spot = spotById(state.spotId);
  const offBy = Math.abs(state.castTargetX - spot.x);
  state.castAccuracy = clamp(1 - offBy / 260, 0, 1);
  state.bobber = { x: state.castTargetX, y: WORLD.waterY, landed: true };
  state.mode = 'waiting';
  // Better spot + right bait + lively phase = faster bite. A lit Pier
  // Lantern pulls golden-hour and dusk fish in sooner (Lv1 -18%, Lv2 -36%).
  const phaseId = phaseOf(state).id;
  const phaseBoost = { morning: 0.85, noon: 1.15, golden: 0.8, dusk: 0.9 }[phaseId];
  const lanternMult = (phaseId === 'golden' || phaseId === 'dusk')
    ? 1 - 0.18 * state.lanternLevel : 1;
  state.waitTimer = (2.4 + state.rng() * 3.4) * phaseBoost * (1.5 - state.castAccuracy * 0.7) * lanternMult;
  state.lastBiteWait = { phase: phaseId, lanternLevel: state.lanternLevel, lanternMult, waitTimer: state.waitTimer };
  state.nibbled = false;
  spawnParticles(juice, state.castTargetX, WORLD.waterY, 14, state.rng);
  feedback(juice, 'small', state.castTargetX, WORLD.waterY, state.rng);
  audio.splash();
  if (offBy > 150) say(state, 'Off the spot — fish are scarce out there.');
  else if (offBy < 55) say(state, `Perfect cast into ${spot.name}!`);
}

function startBiteWindow() {
  state.mode = 'bite';
  state.biteTimer = 0.9;
  // The fish is decided now: spot x phase x bait (poor casts get commons).
  let species = rollSpecies(state);
  if (state.castAccuracy < 0.35 && species.valuePerKg > 16) {
    species = rollSpecies(state); // one forgiving re-roll toward commons
    if (species.legendary) species = rollSpecies(state);
  }
  state.pendingCatch = rollCatch(state, species);
  feedback(juice, 'medium', state.bobber.x, WORLD.waterY, state.rng, ['#ffffff', '#ffd23e', '#7fe0f2']);
  juice.flash = 0.5;
  audio.biteDing();
}

function strikeHook() {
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

function loseFish(reason) {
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

function landCatch() {
  const h = state.hooked;
  // the fish arcs from where the fight ended into the pier bucket
  state.catchArc = { species: h.species, fromX: h.x, fromY: h.y, t: 0 };
  state.hooked = null;
  state.pendingCatch = null;
  state.bobber = null;
  state.coins += h.value;
  state.dayWorth += h.value;
  state.catches += 1;
  state.log.push({ speciesId: h.species.id, name: h.species.name, weightKg: h.weightKg, value: h.value });
  if (h.species.id === WORLD.goalSpeciesId) state.goalKoiCaught = true;
  state.lastCatch = { species: h.species, weightKg: h.weightKg, value: h.value };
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
  if (state.goalKoiCaught && state.dayWorth >= WORLD.goalCoins) {
    say(state, 'GOAL COMPLETE! Keep fishing for a bigger day.', 5);
  } else if (state.dayWorth >= WORLD.goalCoins) {
    say(state, 'GOAL MET! Now find the Sunspill Koi at dusk!', 5);
  }
}

function updateTensionFight(dt) {
  const h = state.hooked;
  if (!h) return;
  const pers = personalityFor(h.species); // each species fights its own way
  state.energy = Math.max(0, state.energy - dt * (held ? 1.5 : 0.5));

  // surge cycle: telegraphed warning, then the fish lunges
  if (h.surge > 0) {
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

  const tensionRise = (0.52 - state.rodLevel * 0.06 - state.lineLevel * 0.05) * h.species.fight;
  if (held) {
    h.tension += tensionRise * dt * (h.surge > 0 ? pers.surgeMult : 1);
    const inGreen = h.tension >= 0.16 && h.tension <= 0.74;
    if (inGreen) {
      h.distance -= dt * (0.13 + state.rodLevel * 0.02) * (h.stamina < 0.35 ? 1.5 : 1);
      h.stamina -= dt * 0.16;
    } else if (h.tension < 0.16) {
      h.distance -= dt * 0.05;
    }
    state.reelTickTimer -= dt;
    if (state.reelTickTimer <= 0) { state.reelTickTimer = 0.09; audio.reelTick(); }
  } else {
    h.tension -= dt * (0.55 + pers.slackDrift); // zigzag fish shake slack loose
    h.distance += dt * (h.surge > 0 ? 0.075 : 0.028);
    if (h.tension > 0.16 && h.tension < 0.74) h.stamina -= dt * 0.05;
  }
  h.tension = clamp(h.tension, 0, 1.15);
  h.distance = clamp(h.distance, 0, 1);
  h.stamina = clamp(h.stamina, 0, 1);

  if (h.tension < 0.1) {
    h.slackTimer += dt;
    if (h.slackTimer > 1.7) { loseFish('slack'); return; }
  } else {
    h.slackTimer = 0;
  }
  if (h.tension >= 1) { loseFish('snap'); return; }

  // fish position: distance maps pier->cast point, leaping as it thrashes
  const farX = state.castTargetX || 800;
  let fx = lerp(428, farX, h.distance);
  if (h.species.id === 'moon-eel') fx += Math.sin(state.time * 6.5) * 34; // zigzag
  if (h.species.id === 'reed-pike' && h.surge > 0) fx += 46; // sudden lunge away
  if (h.species.id === 'coral-trout') fx += Math.sin(state.time * 2.6) * 22; // rolling run
  h.x = fx;
  const leap = Math.abs(Math.sin(state.time * 3.4)) * pers.jump * (h.surge > 0 ? 1.25 : 0.72);
  h.y = WORLD.waterY - 14 - leap;

  if (h.distance <= 0.03 || h.stamina <= 0) landCatch();
}

function buyItem(itemId) {
  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) return;
  if ((itemId === 'buy-rod' && state.rodLevel >= 2) || (itemId === 'buy-line' && state.lineLevel >= 2)
    || (itemId === 'buy-lantern' && state.lanternLevel >= 2)) {
    say(state, 'Already maxed out.'); audio.denied(); return;
  }
  if (state.coins < item.price) {
    say(state, `Need ${item.price} coins — catch more fish first.`); audio.denied(); return;
  }
  state.coins -= item.price;
  if (itemId === 'buy-worm') state.baitStock.worm += 5;
  if (itemId === 'buy-shrimp') state.baitStock.shrimp += 3;
  if (itemId === 'buy-glow') state.baitStock.glow += 2;
  if (itemId === 'buy-coffee') state.energy = Math.min(100, state.energy + 40);
  if (itemId === 'buy-rod') state.rodLevel += 1;
  if (itemId === 'buy-line') state.lineLevel += 1;
  if (itemId === 'buy-lantern') state.lanternLevel += 1;
  say(state, itemId === 'buy-lantern'
    ? `Pier Lantern Lv${state.lanternLevel} lit — golden & dusk fish bite faster!`
    : `Bought ${item.name}.`);
  addPop(juice, 512, 150, item.name, '#2f6b3a');
  audio.buy();
}

function restartDay() {
  dayCount += 1;
  const keepShot = state.shotMode;
  state = createGame(seed + dayCount * 7919);
  if (keepShot) stageShot(state, keepShot);
  held = false;
  say(state, 'A new morning on Sunspill Pier. Goal: 180 coins + the Koi!', 3.4);
}

function press() {
  audio.unlock();
  if (state.paused || state.shotMode) return;
  held = true;
  if (state.mode === 'idle') startCharging();
  else if (state.mode === 'waiting') loseFish('early');
  else if (state.mode === 'bite') strikeHook();
  else if (state.mode === 'caught') { state.mode = 'idle'; state.catchArc = null; }
}

function release() {
  if (state.shotMode) return;
  const wasHeld = held;
  held = false;
  if (wasHeld && state.mode === 'charging' && !state.paused) castLine();
}

function handleKey(key) {
  audio.unlock();
  if (key === 'p') { state.paused = !state.paused; return; }
  if (key === 'm') { say(state, audio.toggleMute() ? 'Sound off (M)' : 'Sound on (M)'); return; }
  if (key === 'v') {
    juice.shakeStrength = juice.shakeStrength === 1 ? 0.35 : juice.shakeStrength === 0.35 ? 0 : 1;
    say(state, `Screen shake: ${Math.round(juice.shakeStrength * 100)}% (V)`);
    return;
  }
  if (key === 'r' && !state.shotMode) { restartDay(); return; } // even while paused
  if (state.paused || state.shotMode) return;
  if (state.mode === 'shop') {
    if (key === 'b' || key === 'escape') state.mode = 'idle';
    else {
      const idx = Number(key) - 1;
      if (SHOP_ITEMS[idx]) buyItem(SHOP_ITEMS[idx].id);
    }
    return;
  }
  if (key === 'b' && (state.mode === 'idle' || state.mode === 'caught')) { state.mode = 'shop'; return; }
  if (state.mode !== 'idle' && state.mode !== 'caught') return;
  const spot = SPOTS.find((s) => s.key === key);
  if (spot) { state.spotId = spot.id; say(state, `${spot.name} — ${spot.hint}.`); return; }
  const bait = BAITS.find((b) => b.key.toLowerCase() === key);
  if (bait) { state.baitId = bait.id; say(state, `${bait.name} — ${bait.hint}. Stock ${state.baitStock[bait.id]}.`); }
}

function handleClick(x, y) {
  audio.unlock();
  if (state.paused || state.shotMode) return false;
  for (const btn of state.uiButtons) {
    if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
      const [kind, id] = btn.action.split(':');
      const canPick = state.mode === 'idle' || state.mode === 'caught';
      if (kind === 'spot' && canPick) { state.spotId = id; say(state, `${spotById(id).name} selected.`); }
      else if (kind === 'bait' && canPick) { state.baitId = id; say(state, `${baitById(id).name} selected.`); }
      else if (kind === 'shop' && canPick) state.mode = 'shop';
      else if (kind === 'buy' && state.mode === 'shop') buyItem(id);
      else if (kind === 'restart' && state.mode === 'dayEnd') restartDay();
      else return false; // wrong mode: let the click reel / strike instead
      return true;
    }
  }
  return false;
}

createInput(canvas, { press, release, key: handleKey, click: handleClick });

function step(dt) {
  if (state.paused) return;
  if (state.messageTimer > 0) state.messageTimer -= dt;
  if (state.shotMode) return; // staged screenshot state stays posed

  // day clock + dusk deadline
  if (state.mode !== 'dayEnd') {
    state.time += dt;
    if (state.time >= WORLD.daySeconds) {
      state.time = WORLD.daySeconds;
      state.mode = 'dayEnd';
      state.hooked = null;
      say(state, 'Dusk falls on Sunspill Pier.', 5);
      return;
    }
  }

  // wind gusts wander and are telegraphed in the HUD
  state.windTimer -= dt;
  if (state.windTimer <= 0) {
    state.windTimer = 6 + state.rng() * 5;
    state.windTarget = (state.rng() * 2 - 1) * (state.rng() < 0.35 ? 1 : 0.45);
    if (Math.abs(state.windTarget) > 0.6) {
      say(state, state.windTarget > 0 ? 'Wind gust pushing casts RIGHT →' : '← Wind gust pushing casts LEFT');
    }
  }
  state.wind = lerp(state.wind, state.windTarget, Math.min(1, dt * 0.7));

  // ambient shadows swim by
  for (const s of state.shadows) {
    s.x += s.dir * s.speed * dt;
    s.wiggle += dt * 4;
    if (s.x > 1000) s.dir = -1;
    if (s.x < 360) s.dir = 1;
  }

  switch (state.mode) {
    case 'charging':
      state.charge += state.chargeDir * dt * 0.8;
      if (state.charge >= 1) { state.charge = 1; state.chargeDir = -1; }
      if (state.charge <= 0) { state.charge = 0; state.chargeDir = 1; }
      state.castPreviewX = castPreviewX();
      break;
    case 'casting': {
      const b = state.bobber;
      b.t += dt / 0.78;
      const t = Math.min(1, b.t);
      b.x = lerp(b.fromX, state.castTargetX, t);
      b.y = lerp(b.fromY, WORLD.waterY, t) - Math.sin(t * Math.PI) * 165;
      if (b.t >= 1) landBobber();
      break;
    }
    case 'waiting':
      state.waitTimer -= dt;
      if (!state.nibbled && state.waitTimer < 0.9) {
        state.nibbled = true;
        say(state, 'Nibble… wait for the dive!', 1.2);
      }
      if (state.waitTimer <= 0) startBiteWindow();
      break;
    case 'bite':
      state.biteTimer -= dt;
      if (state.biteTimer <= 0) loseFish('late');
      break;
    case 'fight':
      updateTensionFight(dt);
      break;
    case 'caught':
      if (state.catchArc) state.catchArc.t = Math.min(1.25, state.catchArc.t + dt / 1.05);
      state.caughtTimer -= dt;
      if (state.caughtTimer <= 0) state.mode = 'idle';
      break;
    default:
      break;
  }
}

let last = performance.now();
function frame(now) {
  // clamp both ways: a first-frame rAF timestamp can precede module load
  const realDt = Math.max(0, Math.min(0.05, (now - last) / 1000));
  last = now;
  const timeScale = updateJuice(juice, realDt);
  step(realDt * timeScale);
  drawGame(ctx, state, juice);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hooks: headless playtest drives the same press/release/step path.
window.__game = () => state;
window.__press = press;
window.__release = release;
window.__key = handleKey;
window.__step = step;
window.__setHeld = (v) => { held = v; };

if (params.get('autotest')) {
  const log = [];
  const run = (seconds, smartReel) => {
    const steps = Math.round(seconds * 60);
    for (let i = 0; i < steps; i++) {
      if (smartReel && state.mode === 'fight' && state.hooked) {
        held = state.hooked.tension < 0.62 && state.hooked.surge <= 0 && state.hooked.surgeWarn <= 0;
      }
      step(1 / 60);
    }
  };
  const fishOnce = () => {
    if (state.mode === 'caught') press();
    press(); run(0.72);
    const chargeLog = `charging:${state.mode}:${state.charge.toFixed(2)}`;
    release(); run(1.0);
    const castLog = `afterCast:${state.mode}`;
    for (let i = 0; i < 40 && state.mode === 'waiting'; i++) run(0.25);
    const biteLog = `bite:${state.mode}`;
    let fightLog = 'fight:none';
    if (state.mode === 'bite') { press(); fightLog = `fight:${state.mode}:${state.hooked.species.name}`; }
    for (let i = 0; i < 120 && state.mode === 'fight'; i++) run(0.25, true);
    run(0.1);
    return [chargeLog, castLog, biteLog, fightLog];
  };
  log.push(`start:${state.mode}`);
  log.push(...fishOnce());
  log.push(`end:${state.mode}:catches=${state.catches}:coins=${state.coins}:worth=${state.dayWorth}`);
  // keep fishing (real catches, real coins) until the lantern is affordable
  for (let tries = 0; state.coins < 55 && tries < 5 && state.mode !== 'dayEnd'; tries++) {
    fishOnce();
    log.push(`extraCatch:catches=${state.catches}:coins=${state.coins}`);
  }
  handleKey('b'); log.push(`shop:${state.mode}`);
  handleKey('1'); log.push(`buyWorm:stock=${state.baitStock.worm}:coins=${state.coins}`);
  handleKey('7'); log.push(`buyLantern:lv=${state.lanternLevel}:coins=${state.coins}`);
  handleKey('b'); log.push(`closeShop:${state.mode}`);
  handleKey('p'); log.push(`paused:${state.paused}`);
  handleKey('p'); log.push(`resumed:${!state.paused}`);
  handleKey('r'); log.push(`restart:${state.mode}:worth=${state.dayWorth}:lantern=${state.lanternLevel}`);
  const el = document.getElementById('autotest');
  el.hidden = false;
  el.textContent = `AUTOTEST ${log.join(' | ')}`;
  document.title = el.textContent;
}
