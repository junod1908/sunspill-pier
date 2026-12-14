// Sunspill Pier — main loop and day rules (cast, shop, clock, input).
// The tension fight lives in fight.js; screenshot staging in shots-stage.js.
// Cast, read the water, strike on the dive, then fight the tension:
// hold to reel in the green, release when the fish surges.
// Spots, day phase, bait, wind, energy and the shop all press on each other.

import { WORLD, SPOTS, BAITS, SHOP_ITEMS, spotById, baitById } from './config.js';
import { createGame, rollSpecies, rollCatch, say, phaseOf, landingSpotId } from './state.js';
import { stageShot } from './shots-stage.js';
import { strikeHook, loseFish, updateFight } from './fight.js';
import { buyItem } from './shop.js';
import { drawGame } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createJuice, updateJuice, feedback, spawnParticles, squashFisher, clamp, lerp } from './juice.js';
import { runAutotest } from './autotest.js';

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
  const landedId = landingSpotId(state);
  if (landedId !== state.spotId) {
    say(state, `Landed in ${spotById(landedId).name} water — those fish decide now!`);
  } else if (offBy > 150) say(state, 'Off the spot — fish are scarce out there.');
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

function restartDay() {
  dayCount += 1;
  const keepShot = state.shotMode;
  state = createGame(seed + dayCount * 7919);
  if (keepShot) stageShot(state, keepShot);
  held = false;
  say(state, 'A new morning on Sunspill Pier. Goal: 240 coins + the Koi!', 3.4);
}

function press() {
  audio.unlock();
  if (state.paused || state.shotMode) return;
  held = true;
  if (state.mode === 'idle') startCharging();
  else if (state.mode === 'waiting') loseFish(state, juice, audio, 'early');
  else if (state.mode === 'bite') strikeHook(state, juice, audio);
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
      if (SHOP_ITEMS[idx]) buyItem(state, juice, audio, SHOP_ITEMS[idx].id);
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
      else if (kind === 'buy' && state.mode === 'shop') buyItem(state, juice, audio, id);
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
      if (state.biteTimer <= 0) loseFish(state, juice, audio, 'late');
      break;
    case 'fight':
      updateFight(state, juice, audio, held, dt);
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
  runAutotest({
    getState: () => state,
    setHeld: (v) => { held = v; },
    press, release, step, key: handleKey,
  });
}
