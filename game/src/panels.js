// Momentary overlays: cast-power meter, line-tension bar, the bite
// alert, the catch card, the shop panel, day summary and pause card.

import { WORLD, SHOP_ITEMS, spotById } from './config.js';
import { drawFish } from './fish-art.js';
import { clamp, easeOutBack } from './juice.js';
import { INK, rr, card, text, bar } from './draw-kit.js';

export function drawChargeMeter(ctx, state) {
  const x = 330, y = 516, w = 430, h = 34;
  card(ctx, x - 14, y - 42, w + 28, 96);
  text(ctx, 'CAST POWER', x + w / 2, y - 20, 20, INK, 'center', 900);
  // sweet-spot zone for the chosen spot
  rr(ctx, x, y, w, h, 17);
  ctx.fillStyle = 'rgba(18,58,92,0.15)'; ctx.fill();
  const spot = spotById(state.spotId);
  const sweet = clamp((spot.x - 380) / 620, 0.05, 0.95);
  bar(ctx, x, y, w, h, state.charge, state.charge > 0.9 ? '#ff5d3e' : '#ffb35c', 'rgba(18,58,92,0.15)');
  ctx.fillStyle = 'rgba(46,168,138,0.4)';
  ctx.fillRect(x + w * (sweet - 0.09), y + 2, w * 0.18, h - 4);
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#14665a';
  ctx.strokeRect(x + w * (sweet - 0.09), y + 2, w * 0.18, h - 4);
  text(ctx, `${Math.round(state.charge * 100)}%`, x + w / 2, y + h / 2 + 1, 21, INK, 'center', 900);
}

export function drawTensionBar(ctx, state) {
  const h = state.hooked;
  if (!h) return;
  const x = 300, y = 512, w = 560, bh = 36;
  card(ctx, x - 16, y - 46, w + 32, 118);
  text(ctx, 'LINE TENSION', x + 4, y - 24, 21, INK, 'left', 900);
  text(ctx, `fish stamina ${Math.round(h.stamina * 100)}% · distance ${Math.round(h.distance * 100)}%`,
    x + w - 4, y - 24, 18, '#5d7d99', 'right', 800);
  // zones: slack grey / green safe / amber / red snap
  const zones = [[0, 0.18, '#b9c9d6'], [0.18, 0.72, '#2ea88a'], [0.72, 0.9, '#ffb35c'], [0.9, 1, '#ff3b30']];
  for (const [a, b, color] of zones) {
    ctx.fillStyle = color;
    ctx.fillRect(x + w * a, y, w * (b - a), bh);
  }
  rr(ctx, x, y, w, bh, 10);
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  // needle
  const nx = x + w * clamp(h.tension, 0, 1);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(nx - 11, y - 8); ctx.lineTo(nx + 11, y - 8); ctx.lineTo(nx, y + 8);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK;
  ctx.fillRect(nx - 3, y, 6, bh);
  text(ctx, 'SLACK', x + w * 0.09, y + bh + 16, 15, '#5d7d99', 'center', 900);
  text(ctx, 'SAFE — reel here', x + w * 0.45, y + bh + 16, 16, '#14665a', 'center', 900);
  text(ctx, 'SNAP!', x + w * 0.95, y + bh + 16, 16, '#c73e54', 'center', 900);
}

export function drawBiteAlert(ctx, state) {
  const bobber = state.bobber || { x: 640 };
  const pulse = 1 + Math.sin(state.time * 18) * 0.12;
  ctx.save();
  ctx.translate(bobber.x, WORLD.waterY - 118);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(255,210,62,0.9)';
  ctx.beginPath(); ctx.arc(0, 0, 72, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  text(ctx, '!', 0, 5, 86, '#ffffff', 'center', 900);
  ctx.restore();
}

export function drawCatchCard(ctx, state) {
  // Compact card parked right of centre: the fish arcing into the bucket
  // (tackle.js) stays visible on the left, the card just keeps the score.
  const c = state.lastCatch;
  const t = state.shotMode ? 1 : clamp(1 - (state.caughtTimer || 0) / 3.2, 0, 1);
  const pop = easeOutBack(clamp(t * 2.4, 0, 1));
  const w = 460, h = 284;
  const cx = 662, cy = 362;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pop, pop);
  ctx.translate(-cx, -cy);
  card(ctx, cx - w / 2, cy - h / 2, w, h, c.species.legendary ? '#fff3c4' : '#ffffff');
  text(ctx, c.species.legendary ? '★ LEGENDARY CATCH ★' : 'CAUGHT!', cx, cy - h / 2 + 34, 29,
    c.species.legendary ? '#c73e54' : '#2f6b3a', 'center', 900);
  drawFish(ctx, c.species, cx, cy - 26, 156 * Math.min(1.1, c.species.size), 1, state.time * 5, false);
  text(ctx, c.species.name, cx, cy + 38, 38, INK, 'center', 900);
  text(ctx, `${c.weightKg.toFixed(2)} kg   ·   +${c.value} coins`, cx, cy + 76, 27, '#c73e54', 'center', 900);
  text(ctx, `catch #${state.catches} · day worth ${state.dayWorth} / ${WORLD.goalCoins}`,
    cx, cy + 98, 19, '#5d7d99', 'center', 800);
  text(ctx, 'Tap SPACE to cast again', cx, cy + h / 2 - 18, 18, '#2f6b3a', 'center', 900);
  ctx.restore();
}

export function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(10,40,66,0.14)';
  ctx.fillRect(0, 88, 1024, 516);
  // bright white panel, sized for seven items without shrinking text
  const x = 190, y = 108, w = 644, h = 492;
  card(ctx, x, y, w, h, '#ffffff');
  text(ctx, 'PIER SHOP', x + 30, y + 40, 36, INK, 'left', 900);
  text(ctx, `Coins ${state.coins}`, x + w - 30, y + 40, 30, '#c73e54', 'right', 900);
  text(ctx, `Day worth ${state.dayWorth} coins · caught ${state.catches} · energy ${Math.round(state.energy)}`,
    x + 30, y + 74, 19, '#5d7d99', 'left', 800);
  SHOP_ITEMS.forEach((item, i) => {
    const iy = y + 92 + i * 52;
    const maxed = (item.id === 'buy-rod' && state.rodLevel >= 2)
      || (item.id === 'buy-line' && state.lineLevel >= 2)
      || (item.id === 'buy-lantern' && state.lanternLevel >= 2);
    const afford = state.coins >= item.price && !maxed;
    card(ctx, x + 24, iy, w - 48, 44, afford ? '#eef6fb' : '#e8e2da');
    ctx.fillStyle = afford ? '#2ea88a' : '#b9a888';
    ctx.beginPath(); ctx.arc(x + 52, iy + 22, 16, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${i + 1}`, x + 52, iy + 23, 20, '#ffffff', 'center', 900);
    text(ctx, item.name, x + 84, iy + 23, 22, INK, 'left', 900);
    text(ctx, item.desc, x + 300, iy + 23, 18, '#5d7d99', 'left', 700);
    text(ctx, maxed ? 'MAX' : `${item.price}c`, x + w - 48, iy + 23, 23,
      afford ? '#2f6b3a' : '#c73e54', 'right', 900);
    state.uiButtons.push({ x: x + 24, y: iy, w: w - 48, h: 44, action: `buy:${item.id}` });
  });
  text(ctx, 'Time keeps flowing while you shop — dusk waits for no one.',
    x + w / 2, y + h - 24, 17, '#c73e54', 'center', 800);
}

export function drawDaySummary(ctx, state) {
  ctx.fillStyle = 'rgba(10,40,66,0.5)';
  ctx.fillRect(0, 88, 1024, 516);
  const x = 232, y = 118, w = 560, h = 460;
  card(ctx, x, y, w, h);
  const won = state.dayWorth >= WORLD.goalCoins && state.goalKoiCaught;
  text(ctx, won ? '★ A LEGENDARY DAY ★' : 'DUSK — DAY SUMMARY', x + w / 2, y + 46, 34,
    won ? '#c73e54' : INK, 'center', 900);
  text(ctx, `Fish caught: ${state.catches}`, x + w / 2, y + 96, 25, INK, 'center', 900);
  text(ctx, `Day worth: ${state.dayWorth} / ${WORLD.goalCoins} coins`, x + w / 2, y + 134, 25,
    state.dayWorth >= WORLD.goalCoins ? '#2f6b3a' : '#c73e54', 'center', 900);
  text(ctx, state.goalKoiCaught ? 'Sunspill Koi: CAUGHT ★' : 'Sunspill Koi: still out there…',
    x + w / 2, y + 172, 25, state.goalKoiCaught ? '#c73e54' : '#5d7d99', 'center', 900);
  const best = state.log.reduce((a, e) => (e.value > (a ? a.value : 0) ? e : a), null);
  if (best) {
    text(ctx, `Best fish: ${best.name} · ${best.weightKg.toFixed(1)} kg · ${best.value}c`,
      x + w / 2, y + 216, 21, INK, 'center', 800);
  }
  text(ctx, won ? 'The pier will talk about this day for years.'
    : 'Tip: Glow Lure + Deep Buoy at dusk calls the Koi.',
    x + w / 2, y + 268, 19, '#5d7d99', 'center', 700);
  card(ctx, x + w / 2 - 150, y + h - 92, 300, 58, '#ffd23e');
  text(ctx, 'PRESS R — NEW DAY', x + w / 2, y + h - 62, 24, INK, 'center', 900);
  state.uiButtons.push({ x: x + w / 2 - 150, y: y + h - 92, w: 300, h: 58, action: 'restart' });
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(10,40,66,0.5)';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  card(ctx, 462, 300, 356, 120);
  text(ctx, 'PAUSED', 640, 344, 42, INK, 'center', 900);
  text(ctx, 'press P to keep fishing', 640, 388, 20, '#5d7d99', 'center', 800);
}
