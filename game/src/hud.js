// Always-on interface in solid bars: top bar (goal, energy/wind, phase,
// coins), the right-hand catch log, bottom spot/bait cards and the
// one-line control prompt. Key numbers stay big enough for a thumbnail.

import { WORLD, SPOTS, BAITS, SPECIES, speciesById } from './config.js';
import { likelySpecies, personalityFor } from './species.js';
import { phaseOf } from './state.js';
import { drawFish } from './fish-art.js';
import { INK, PAPER, card, text, bar } from './draw-kit.js';

export function drawTopHud(ctx, state, phase) {
  // Trimmed for thumbnail reading: title, one big GOAL pill, one compact
  // energy+wind group, phase chip with the day bar, big Coins/Caught.
  // No subtitle, no "to dusk" — the chip and bars say it already.
  card(ctx, 0, -16, WORLD.width, 94, PAPER);
  text(ctx, 'SUNSPILL PIER', 20, 44, 33, INK, 'left', 900);

  // goal pill; turns green the moment the coin goal is met, koi or no koi
  const goalText = `GOAL  ${state.dayWorth} / ${WORLD.goalCoins} coins  +  Koi`;
  card(ctx, 302, 7, 428, 46, state.dayWorth >= WORLD.goalCoins ? '#b8f2c8' : '#fff3c4');
  text(ctx, goalText, 516, 32, 25, INK, 'center', 900);
  bar(ctx, 316, 61, 400, 14, state.dayWorth / WORLD.goalCoins, '#ffb35c');

  // energy + wind as one compact group card
  card(ctx, 742, 7, 172, 74, '#eef6fb');
  text(ctx, 'Energy', 756, 24, 19, INK, 'left', 900);
  text(ctx, `${Math.round(state.energy)}`, 900, 24, 21,
    state.energy < 25 ? '#ff3b30' : INK, 'right', 900);
  bar(ctx, 756, 36, 144, 13, state.energy / 100, state.energy < 25 ? '#ff3b30' : '#2ea88a');
  const windLabel = Math.abs(state.wind) < 0.18 ? 'Wind calm'
    : state.wind > 0 ? `Wind \u2192 ${Math.round(state.wind * 100)}` : `Wind \u2190 ${Math.round(-state.wind * 100)}`;
  text(ctx, windLabel, 756, 66, 20, Math.abs(state.wind) > 0.55 ? '#c73e54' : '#41586e', 'left', 900);

  // phase chip (phase-coloured) + day pressure bar under it
  card(ctx, 920, 7, 166, 42, phase.chip);
  text(ctx, phase.name, 1003, 30, 24, phase.chipInk, 'center', 900);
  bar(ctx, 920, 59, 166, 14, state.time / WORLD.daySeconds, '#ff8a3d');

  // coins + catches, the two numbers that matter, big
  text(ctx, `Coins ${state.coins}`, 1262, 26, 30, INK, 'right', 900);
  text(ctx, `Caught ${state.catches}`, 1262, 62, 24, '#2f6b3a', 'right', 900);
}

export function drawCatchLog(ctx, state) {
  // Four big rows, not six small ones: species icon + name + kg/coins
  // stay legible when the whole frame shrinks to a 300px thumbnail.
  const x = 1040, y = 90, w = 224, h = 510;
  card(ctx, x, y, w, h);
  text(ctx, 'CATCH LOG', x + 18, y + 34, 26, INK, 'left', 900);
  text(ctx, `Worth ${state.dayWorth}c`, x + 18, y + 66, 24, '#c73e54', 'left', 900);
  // species ledger: how many of the lake's species today has shown you
  const ledger = new Set(state.log.map((e) => e.speciesId)).size;
  text(ctx, `Ledger ${ledger}/${SPECIES.length} species`, x + 18, y + 94, 19, '#14665a', 'left', 900);
  bar(ctx, x + 18, y + 104, w - 36, 10, ledger / SPECIES.length, '#2ea88a');
  // mastery chip: goal, then Master Angler, then Pier Legend
  const tier = state.dayWorth >= WORLD.legendCoins ? '★ PIER LEGEND!'
    : state.dayWorth >= WORLD.masterCoins ? '★ MASTER ANGLER!'
    : state.dayWorth >= WORLD.goalCoins ? '★ GOAL MET!' : null;
  if (tier) {
    card(ctx, x + 16, y + 122, w - 32, 40, '#2ea88a');
    text(ctx, tier, x + w / 2, y + 143, tier.length > 14 ? 23 : 27, '#ffffff', 'center', 900);
  } else if (state.log.length === 0) {
    text(ctx, 'No fish yet —', x + 18, y + 140, 20, '#5d7d99', 'left', 800);
    text(ctx, 'cast away!', x + 18, y + 168, 20, '#5d7d99', 'left', 800);
  }
  const rows = state.log.slice(-4).reverse();
  const rowStart = y + 196;
  rows.forEach((entry, i) => {
    const ry = rowStart + i * 62;
    const sp = speciesById(entry.speciesId);
    if (sp) drawFish(ctx, sp, x + 40, ry, 50, 1, i * 1.7, false); // species icon
    text(ctx, entry.name, x + 76, ry - 12, 21, entry.speciesId === 'sunspill-koi' ? '#c73e54' : INK, 'left', 900);
    text(ctx, `${entry.weightKg.toFixed(1)} kg · +${entry.value}c`, x + 76, ry + 16, 19, '#2f6b3a', 'left', 900);
  });
  const footY = y + h - 84;
  ctx.strokeStyle = 'rgba(18,58,92,0.25)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 16, footY); ctx.lineTo(x + w - 16, footY); ctx.stroke();
  text(ctx, `Rod Lv${state.rodLevel} · Line Lv${state.lineLevel}`, x + 18, footY + 30, 21, INK, 'left', 900);
  ctx.fillStyle = state.lanternLevel > 0 ? '#ffb35c' : '#d8e2ea';
  ctx.beginPath(); ctx.arc(x + 28, footY + 56, 10, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, `Lantern Lv${state.lanternLevel}${state.lanternLevel > 0 ? ' · lit' : ''}`,
    x + 46, footY + 64, 21, INK, 'left', 900);
}

export function drawBottomBar(ctx, state) {
  // No SPOT/BAIT micro-labels: taller cards, two big lines each —
  // name, then hint/stock. Fewer, larger words survive 300px.
  card(ctx, 0, 610, WORLD.width, 104, PAPER); // border fully on-screen
  SPOTS.forEach((spot, i) => {
    const x = 18 + i * 126, y = 634, w = 118, h = 66;
    const active = state.spotId === spot.id;
    card(ctx, x, y, w, h, active ? '#ffd23e' : '#eef6fb');
    const shortName = spot.id === 'shallows' ? 'Shallows' : spot.name;
    const shortHint = { shallows: 'small + eager', reeds: 'pike here', kelp: 'snapper here', deep: 'big, long cast' }[spot.id];
    text(ctx, `${spot.key} ${shortName}`, x + w / 2, y + 24, 19, INK, 'center', 900);
    text(ctx, shortHint, x + w / 2, y + 50, 15, '#41586e', 'center', 800);
    state.uiButtons.push({ x, y, w, h, action: `spot:${spot.id}` });
  });
  BAITS.forEach((bait, i) => {
    const x = 532 + i * 126, y = 634, w = 118, h = 66;
    const active = state.baitId === bait.id;
    const stock = state.baitStock[bait.id];
    card(ctx, x, y, w, h, active ? '#b8f2c8' : '#eef6fb');
    ctx.fillStyle = bait.color;
    ctx.beginPath(); ctx.arc(x + 15, y + 23, 8, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
    text(ctx, `${bait.key} ${bait.name}`, x + w / 2 + 15, y + 24, 16, INK, 'center', 900);
    text(ctx, stock > 0 ? `stock ${stock}` : 'OUT — shop!', x + w / 2, y + 50, 17, stock > 0 ? '#2f6b3a' : '#c73e54', 'center', 900);
    state.uiButtons.push({ x, y, w, h, action: `bait:${bait.id}` });
  });
  // affinity, readable: who this spot + bait + light favours right now
  const likely = likelySpecies(state.spotId, phaseOf(state).id, state.baitId, state.lanternLevel);
  const sx = 920, sy = 634, sw = 342, sh = 66;
  text(ctx, `Likely: ${likely.name}`, sx + sw / 2, 624, 20, '#c73e54', 'center', 900);
  card(ctx, sx, sy, sw, sh, '#c24e0a');
  text(ctx, 'SHOP (B)', sx + sw / 2, sy + 35, 30, '#ffffff', 'center', 900);
  state.uiButtons.push({ x: sx, y: sy, w: sw, h: sh, action: 'shop' });
}

function promptFor(state) {
  switch (state.mode) {
    case 'idle': return state.energy < 6
      ? 'Too tired to cast — buy Pier Coffee in the SHOP (B)'
      : 'HOLD SPACE / MOUSE to charge cast — release to throw';
    case 'charging': return 'Release to throw! Land in the yellow ring';
    case 'casting': return 'Cast away…';
    case 'waiting': return 'Watch the bobber… strike when it dives!';
    case 'bite': return 'BITE! Tap SPACE to strike!';
    case 'fight': {
      const h = state.hooked;
      if (h && h.surge > 0) return `${h.species.name} ${personalityFor(h.species).verb} — RELEASE!`;
      if (h && h.surgeWarn > 0) return `${h.species.name} gathers itself…`;
      return 'HOLD to reel — keep tension in the GREEN';
    }
    case 'caught': return 'Beautiful catch! Tap SPACE to cast again';
    case 'shop': return 'Shop: click an item (or keys 1-7) · B / Esc to close';
    case 'dayEnd': return 'Day over — press R for a new day';
    default: return '';
  }
}

export function drawPrompt(ctx, state) {
  if (state.mode === 'shop' || state.mode === 'dayEnd' || state.mode === 'caught') return; // panel/card explains itself, arc stays clear
  const label = promptFor(state);
  const urgent = state.mode === 'bite' || (state.mode === 'fight' && state.hooked && state.hooked.surge > 0);
  const size = state.mode === 'bite' ? 34 : urgent ? 29 : 25;
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  const w = ctx.measureText(label).width + 56;
  card(ctx, 512 - w / 2, 96, w, state.mode === 'bite' ? 58 : 48, urgent ? '#ff5d3e' : '#123a5c');
  text(ctx, label, 512, state.mode === 'bite' ? 126 : 121, size, '#ffffff', 'center', 900);
  if (state.messageTimer > 0 && state.message && state.mode !== 'caught' && state.mode !== 'shop' && state.mode !== 'dayEnd') {
    ctx.font = '900 21px system-ui, sans-serif';
    const mw = ctx.measureText(state.message).width + 40;
    const my = state.mode === 'bite' ? 160 : 152;
    const msgCx = 512; // centred under the prompt, clear of fisher and "!"

    card(ctx, msgCx - mw / 2, my, mw, 40, '#fff3c4');
    text(ctx, state.message, msgCx, my + 21, 21, INK, 'center', 900);
  }
}
