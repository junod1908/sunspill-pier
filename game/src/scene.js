// The place itself: sky, travelling sun, hills, lighthouse, water,
// reeds, buoy, spot rings and the fish shadows swimming under the surface.
// Day phase palettes come from config.js; nothing here reads input.

import { WORLD, SPOTS, spotById } from './config.js';
import { drawFish } from './fish-art.js';
import { clamp } from './juice.js';
import { INK, rr, card, text } from './draw-kit.js';

export function drawSkyAndWater(ctx, state, phase) {
  const W = WORLD.width;
  const sky = ctx.createLinearGradient(0, 80, 0, WORLD.waterY);
  sky.addColorStop(0, phase.skyTop);
  sky.addColorStop(1, phase.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(-20, 0, W + 40, WORLD.waterY);

  // sun travelling its arc: low at morning, high at midday, sinking
  // through golden hour to the dusk horizon (asymmetric, like a real day)
  const k = clamp(state.time / WORLD.daySeconds, 0, 1);
  const sunX = 240 + k * 720;
  const sunY = 150 + Math.pow(Math.abs(k - 0.42) / 0.58, 1.6) * 190;
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.arc(sunX, sunY, 58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = phase.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 40, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ff9a3e'; ctx.stroke();

  // clouds (slow drift from day time, deterministic)
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 300 + state.time * (4 + i)) % 1400) - 60;
    const cy = 128 + (i % 3) * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 38, cy + 6, 42, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 40, cy + 7, 38, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // layered hills: pale far ridge, then the near shore (phase-tinted)
  ctx.fillStyle = phase.hill;
  ctx.beginPath();
  ctx.moveTo(-20, WORLD.waterY);
  ctx.quadraticCurveTo(340, 216, 700, WORLD.waterY - 52);
  ctx.quadraticCurveTo(980, 240, W + 20, WORLD.waterY - 30);
  ctx.lineTo(W + 20, WORLD.waterY);
  ctx.closePath(); ctx.fill();
  // little striped lighthouse on the far point (right, clear of the log)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(984, WORLD.waterY - 6); ctx.lineTo(990, WORLD.waterY - 92);
  ctx.lineTo(1014, WORLD.waterY - 92); ctx.lineTo(1020, WORLD.waterY - 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff5d3e';
  ctx.fillRect(988, WORLD.waterY - 74, 28, 16);
  ctx.fillRect(986, WORLD.waterY - 42, 32, 16);
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.arc(1002, WORLD.waterY - 102, 11, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#123a5c';
  ctx.beginPath();
  ctx.moveTo(986, WORLD.waterY - 110); ctx.lineTo(1002, WORLD.waterY - 128);
  ctx.lineTo(1018, WORLD.waterY - 110); ctx.closePath(); ctx.fill();
  ctx.fillStyle = phase.hillNear;
  ctx.beginPath();
  ctx.moveTo(-20, WORLD.waterY);
  ctx.quadraticCurveTo(260, 268, 540, WORLD.waterY - 26);
  ctx.quadraticCurveTo(800, 282, 1080, WORLD.waterY - 18);
  ctx.quadraticCurveTo(1220, 300, W + 20, WORLD.waterY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = phase.tree;
  for (let i = 0; i < 26; i++) {
    const tx = 330 + i * 38 + Math.sin(i * 7.3) * 8;
    const ty = WORLD.waterY - 24 - Math.abs(Math.sin(i * 2.1)) * 26;
    ctx.beginPath();
    ctx.moveTo(tx, ty - 34); ctx.lineTo(tx + 13, ty + 6); ctx.lineTo(tx - 13, ty + 6);
    ctx.closePath(); ctx.fill();
  }

  // water
  const water = ctx.createLinearGradient(0, WORLD.waterY, 0, 604);
  water.addColorStop(0, phase.water);
  water.addColorStop(1, phase.waterDeep);
  ctx.fillStyle = water;
  ctx.fillRect(-20, WORLD.waterY, W + 40, 604 - WORLD.waterY + 20);
  // sun glitter path
  ctx.fillStyle = 'rgba(255,240,170,0.35)';
  for (let i = 0; i < 22; i++) {
    const gy = WORLD.waterY + 12 + i * 10;
    const gw = 26 + Math.sin(state.time * 2.4 + i * 1.7) * 16 + i * 2.2;
    ctx.fillRect(sunX - gw / 2 + Math.sin(i * 3.1) * 12, gy, gw, 4);
  }
  // wave sparkles
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const wx = 330 + ((i * 173 + Math.sin(state.time * 1.3 + i) * 14) % 660);
    const wy = WORLD.waterY + 18 + ((i * 47) % 200);
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 16, wy - 5, wx + 32, wy);
    ctx.stroke();
  }
  // lily pads with flowers near the shallows and reeds
  for (const [lx, ly, lr] of [[420, 452, 26], [472, 486, 20], [622, 470, 24], [742, 500, 19], [540, 530, 22]]) {
    ctx.fillStyle = '#2f9e57';
    ctx.beginPath(); ctx.ellipse(lx, ly, lr, lr * 0.36, 0, 0.3, Math.PI * 2 - 0.3); ctx.fill();
    ctx.fillStyle = '#ff9ecb';
    ctx.beginPath(); ctx.arc(lx + lr * 0.3, ly - 5, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(lx + lr * 0.3, ly - 5, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  // four-point sparkles dancing on the surface
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 14; i++) {
    const sx = 360 + ((i * 211 + Math.sin(state.time * 2 + i * 2.3) * 10) % 620);
    const sy = WORLD.waterY + 26 + ((i * 61) % 190);
    const r = 5 + Math.sin(state.time * 3 + i * 1.9) * 2.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy - r); ctx.quadraticCurveTo(sx, sy, sx + r, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy + r); ctx.quadraticCurveTo(sx, sy, sx - r, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy - r); ctx.fill();
  }
  // surface line
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-20, WORLD.waterY); ctx.lineTo(W + 20, WORLD.waterY); ctx.stroke();

  // reeds at Reed Bend
  const reedX = spotById('reeds').x;
  ctx.lineWidth = 6;
  for (let i = -4; i <= 4; i++) {
    const rx = reedX + i * 17 + Math.sin(i * 3.7) * 5;
    const sway = Math.sin(state.time * 1.6 + i) * 5;
    ctx.strokeStyle = i % 2 ? '#2f9e57' : '#57c46a';
    ctx.beginPath();
    ctx.moveTo(rx, WORLD.waterY + 44);
    ctx.quadraticCurveTo(rx + sway, WORLD.waterY - 30, rx + sway * 1.6, WORLD.waterY - 78 - Math.abs(i) * -6);
    ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = '#8a5a2b';
      rr(ctx, rx + sway * 1.6 - 5, WORLD.waterY - 96, 10, 30, 5); ctx.fill();
    }
  }
  // kelp strands at Kelp Shelf: tall green ribbons under the surface
  const kelpX = spotById('kelp').x;
  ctx.lineWidth = 7;
  for (let i = -3; i <= 3; i++) {
    const kx = kelpX + i * 22 + Math.sin(i * 2.9) * 6;
    const sway = Math.sin(state.time * 1.3 + i * 1.7) * 9;
    ctx.strokeStyle = i % 2 ? '#1f8a5a' : '#35b06a';
    ctx.beginPath();
    ctx.moveTo(kx, WORLD.waterY + 150);
    ctx.quadraticCurveTo(kx + sway, WORLD.waterY + 70, kx - sway, WORLD.waterY + 12);
    ctx.stroke();
    ctx.fillStyle = '#57c46a';
    ctx.beginPath(); ctx.ellipse(kx - sway, WORLD.waterY + 16, 12, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  }
  // deep buoy
  const buoyX = spotById('deep').x;
  const bob = Math.sin(state.time * 2.2) * 4;
  ctx.fillStyle = '#ff5d3e';
  ctx.beginPath();
  ctx.moveTo(buoyX - 24, WORLD.waterY + 8 + bob);
  ctx.lineTo(buoyX + 24, WORLD.waterY + 8 + bob);
  ctx.lineTo(buoyX + 13, WORLD.waterY - 26 + bob);
  ctx.lineTo(buoyX - 13, WORLD.waterY - 26 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(buoyX - 18, WORLD.waterY - 10 + bob, 36, 9);
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.arc(buoyX, WORLD.waterY - 36 + bob, 8, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
}

export function drawSpotMarkers(ctx, state) {
  for (const spot of SPOTS) {
    const active = state.spotId === spot.id;
    const y = WORLD.waterY + 128;
    ctx.save();
    ctx.globalAlpha = active ? 0.95 : 0.45;
    ctx.strokeStyle = active ? '#ffd23e' : '#ffffff';
    ctx.lineWidth = active ? 5 : 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.ellipse(spot.x, y, 86, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    // Label chip only while choosing/waiting: during bite/fight/catch/shop
    // the fish (or panel) is the subject and the bottom card names the spot.
    if (active && ['idle', 'charging', 'casting', 'waiting'].includes(state.mode)) {
      const label = `${spot.key} · ${spot.name.toUpperCase()}`;
      ctx.font = '900 19px system-ui, sans-serif';
      const w = ctx.measureText(label).width + 30;
      card(ctx, spot.x - w / 2, y - 72, w, 34, '#ffd23e');
      text(ctx, label, spot.x, y - 54, 19, INK, 'center', 900);
    }
  }
}

export function drawShadows(ctx, state) {
  for (const s of state.shadows) {
    drawFish(ctx, s.species, s.x, s.y, s.len, s.dir, s.wiggle, true);
  }
}
