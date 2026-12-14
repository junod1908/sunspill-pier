// Rod line, bobber and the fish on the end of it, per game mode:
// dotted cast aim, waiting ripples, the bite lunge, the thrashing fight,
// and the caught fish arcing out of the water into the pier bucket.

import { WORLD, spotById, baitById } from './config.js';
import { personalityFor } from './species.js';
import { drawFish } from './fish-art.js';
import { clamp } from './juice.js';
import { INK, card, text } from './draw-kit.js';
import { BUCKET, drawCatchBucket } from './pier.js';

function lineTo(ctx, state, tx, ty, tension) {
  const tip = state.rodTip || { x: WORLD.rodTipX, y: WORLD.rodTipY };
  const sag = 90 * (1 - clamp(tension, 0, 1)) + 8;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(10,45,70,0.75)'; // dark underlay: line reads on sky AND water
  ctx.lineWidth = tension > 0.5 ? 8 : 6.5;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + tx) / 2, Math.max(tip.y, ty) + sag, tx, ty);
  ctx.stroke();
  ctx.strokeStyle = tension > 0.92 ? '#ff3b30' : tension > 0.74 ? '#ff7a1a' : '#ffffff'; // line heats past the green, red near snap
  ctx.lineWidth = tension > 0.74 ? 5.5 : tension > 0.5 ? 4.5 : 3.5;
  ctx.stroke();
}

export function drawLineAndBobber(ctx, state) {
  const bait = baitById(state.baitId);
  if (state.mode === 'charging') {
    // dotted aim arc showing where the cast will land (wind included)
    const target = state.castPreviewX || spotById(state.spotId).x;
    const tip = state.rodTip || { x: WORLD.rodTipX, y: WORLD.rodTipY };
    for (let i = 1; i <= 18; i++) {
      const t = i / 19;
      const px = tip.x + (target - tip.x) * t;
      const py = tip.y + (WORLD.waterY - tip.y) * t - Math.sin(t * Math.PI) * 150;
      ctx.fillStyle = '#123a5c';
      ctx.beginPath(); ctx.arc(px, py, 9.5 - t * 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath(); ctx.arc(px, py, 6 - t * 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(target, WORLD.waterY + 6, 34, 11, 0, 0, Math.PI * 2); ctx.stroke();
    lineTo(ctx, state, tip.x + 26, tip.y + 74, 0.15);
    drawBobber(ctx, tip.x + 26, tip.y + 82, bait.color);
  } else if (state.mode === 'casting' && state.bobber) {
    lineTo(ctx, state, state.bobber.x, state.bobber.y, 0.35);
    drawBobber(ctx, state.bobber.x, state.bobber.y, bait.color);
  } else if ((state.mode === 'waiting' || state.mode === 'bite') && state.bobber) {
    const biting = state.mode === 'bite';
    const dip = biting ? 26 : Math.sin(state.time * 3.2) * 4;
    const bx = state.bobber.x, by = WORLD.waterY + dip;
    // the fish that took the bait, lunging up at it under the surface
    if (biting && state.pendingCatch) {
      const sp = state.pendingCatch.species;
      ctx.save();
      // solid, head breaking the surface at the bobber: the biting fish
      // itself is the subject, readable even at thumbnail size
      ctx.translate(bx - 104, WORLD.waterY + 74);
      ctx.rotate(-0.55);
      ctx.translate(-(bx - 104), -(WORLD.waterY + 74));
      drawFish(ctx, sp, bx - 104, WORLD.waterY + 74, 168 * sp.size, 1, state.time * 9, false);
      ctx.restore();
    }
    lineTo(ctx, state, bx, by - 8, biting ? 0.8 : 0.18);
    // ripples (wide and bright on the bite)
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < (biting ? 4 : 3); i++) {
      const r = (biting ? 30 : 18) + ((state.time * 26 + i * 26) % (biting ? 96 : 62));
      ctx.globalAlpha = Math.max(0, 1 - r / (biting ? 140 : 84));
      ctx.lineWidth = biting ? 5 : 3;
      ctx.beginPath(); ctx.ellipse(bx, WORLD.waterY + 8, r, r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (biting) {
      // splash droplets bursting around the dived bobber
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI - Math.PI;
        const d = 34 + (i % 4) * 17;
        const dx = bx + Math.cos(a) * d;
        const dy = WORLD.waterY - Math.abs(Math.sin(a)) * (30 + (i % 3) * 20) - 4;
        ctx.beginPath(); ctx.arc(dx, dy, 4 + (i % 3) * 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(bx, WORLD.waterY + 6, 58, 17, 0, 0, Math.PI * 2); ctx.stroke();
    }
    drawBobber(ctx, bx, by, bait.color);
  } else if (state.mode === 'fight' && state.hooked) {
    const h = state.hooked;
    const len = 154 * h.species.size * (0.88 + Math.min(0.3, h.weightKg * 0.05));
    // fish leaping / thrashing at the end of the line
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(-0.5 + Math.sin(state.time * 9) * 0.16);
    ctx.translate(-h.x, -h.y);
    drawFish(ctx, h.species, h.x, h.y, len, -1, state.time * 7, false);
    ctx.restore();
    lineTo(ctx, state, h.x - len * 0.42, h.y - 6, h.tension);
    // splash ring under the fish
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(h.x, WORLD.waterY + 10, 74, 20, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(h.x, WORLD.waterY + 10, 44, 12, 0, 0, Math.PI * 2); ctx.stroke();
    const pers = personalityFor(h.species);
    // Surge warning lives in the top prompt banner (hud.js) — one banner,
    // never a second card parked over the fish. Here only a small mark
    // above the splash, clear of the body.
    if (h.surge > 0) {
      text(ctx, `${pers.verb.toUpperCase()}!`, h.x, WORLD.waterY - 6, 30, '#ff3b30', 'center', 900);
    }
    // splash droplets where the fish thrashes
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 12; i++) {
      const dx = h.x - 66 + i * 12;
      const dy = WORLD.waterY - 8 - Math.abs(Math.sin(i * 2.7 + state.time * 6)) * 34;
      ctx.beginPath(); ctx.arc(dx, dy, 3.6 + (i % 3) * 1.8, 0, Math.PI * 2); ctx.fill();
    }
    // Nameplate below the splash ring, and hidden while the surge banner
    // (which already names the species) is up — the fish stays uncovered.
    if (h.surgeWarn <= 0) {
      const nameLabel = `${h.species.name} · ${pers.tag}`;
      ctx.font = '900 22px system-ui, sans-serif';
      const nw = ctx.measureText(nameLabel).width + 36;
      const ny = Math.max(h.y + 86, WORLD.waterY + 34);
      card(ctx, h.x - nw / 2, ny, nw, 40, '#123a5c');
      text(ctx, nameLabel, h.x, ny + 21, 22, '#ffffff', 'center', 900);
    }
  } else if (state.mode === 'caught' && state.catchArc) {
    drawCatchArc(ctx, state);
  } else if (state.mode === 'idle' || state.mode === 'shop' || state.mode === 'caught' || state.mode === 'dayEnd') {
    const tip = state.rodTip || { x: WORLD.rodTipX, y: WORLD.rodTipY };
    const sway = Math.sin(state.time * 2) * 6;
    lineTo(ctx, state, tip.x + 30 + sway, tip.y + 92, 0.1);
    drawBobber(ctx, tip.x + 30 + sway, tip.y + 100, bait.color);
  }
}

function drawBobber(ctx, x, y, baitColor) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath(); ctx.arc(x, y, 13, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = baitColor;
  ctx.beginPath(); ctx.arc(x, y + 20, 7, 0, Math.PI * 2); ctx.fill();
  ctx.stroke();
}

// The landed fish flies a real arc: out of the water where the fight
// ended, over the pier, into the catch bucket — line still attached,
// droplets trailing, splash at lift-off and at the bucket. Once it
// lands (t >= 1) its tail keeps flicking above the bucket rim, so the
// catch reads as a fish in a bucket, not just a card of numbers.
// state.catchArc = {species, fromX, fromY, t} with t 0..1 in flight.
function drawCatchArc(ctx, state) {
  const arc = state.catchArc;
  const t = clamp(arc.t, 0, 1);
  const from = { x: arc.fromX, y: arc.fromY };
  const to = { x: BUCKET.x, y: BUCKET.mouthY - 4 };
  const ctrl = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 300 };
  const pointAt = (u) => ({
    x: (1 - u) * (1 - u) * from.x + 2 * (1 - u) * u * ctrl.x + u * u * to.x,
    y: (1 - u) * (1 - u) * from.y + 2 * (1 - u) * u * ctrl.y + u * u * to.y,
  });

  if (t >= 1) {
    // tail flicking out of the bucket water, droplets with each flick
    const flick = Math.sin(state.time * 11);
    ctx.save();
    ctx.translate(BUCKET.x, BUCKET.mouthY + 2);
    ctx.rotate(1.95 + flick * 0.25); // head down in the water, tail up
    ctx.translate(-BUCKET.x, -(BUCKET.mouthY + 2));
    drawFish(ctx, arc.species, BUCKET.x, BUCKET.mouthY + 2,
      92 * Math.min(1.1, arc.species.size), 1, state.time * 11, false);
    ctx.restore();
    drawCatchBucket(ctx); // bucket front occludes the submerged body
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 7; i++) {
      const dx = BUCKET.x - 26 + i * 9 + flick * 6;
      const dy = BUCKET.mouthY - 12 - Math.abs(Math.sin(i * 2.3 + state.time * 7)) * 22;
      ctx.beginPath(); ctx.arc(dx, dy, 3 + (i % 3) * 1.4, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }

  const pos = pointAt(t);
  const ahead = pointAt(Math.min(1, t + 0.03));
  const angle = Math.atan2(ahead.y - pos.y, ahead.x - pos.x);

  // lift-off splash ring where the fish left the water
  if (t < 0.3) {
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 5;
    ctx.globalAlpha = 1 - t / 0.3;
    ctx.beginPath();
    ctx.ellipse(from.x, WORLD.waterY + 8, 34 + t * 190, 10 + t * 52, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // droplet trail shed along the arc, falling behind the fish
  ctx.fillStyle = '#ffffff';
  for (let i = 1; i <= 9; i++) {
    const u = t - i * 0.035;
    if (u < 0) break;
    const p = pointAt(u);
    ctx.globalAlpha = 0.9 - i * 0.09;
    ctx.beginPath();
    ctx.arc(p.x + Math.sin(i * 4.1) * 9, p.y + 14 + i * i * 1.6, 4.6 - i * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // line from the rod tip to the fish's mouth, easing as it lands
  const len = 174 * Math.min(1.15, arc.species.size);
  lineTo(ctx, state, pos.x + Math.cos(angle) * len * 0.44,
    pos.y + Math.sin(angle) * len * 0.44, 0.55 * (1 - t) + 0.15);
  // the fish itself, nose along the arc tangent, tail beating
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(angle);
  ctx.translate(-pos.x, -pos.y);
  drawFish(ctx, arc.species, pos.x, pos.y, len, 1, state.time * 10, false);
  ctx.restore();

  // bucket splash as the fish drops in
  if (t > 0.9) {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 10; i++) {
      const a = Math.PI + (i / 9) * Math.PI;
      const d = 16 + (t - 0.9) * 260;
      ctx.beginPath();
      ctx.arc(BUCKET.x + Math.cos(a) * d * 0.8,
        BUCKET.mouthY - Math.abs(Math.sin(a)) * d * 0.55,
        3.4 + (i % 3) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
