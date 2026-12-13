// Rendering: bright, high-contrast scene. Interface lives in solid bars
// (top / bottom / right log) so it never floats over the water it explains.
// First-glance rule: fisher, goal, control prompt and pressure are all
// readable in the first frame without a manual.

import { WORLD, SPOTS, BAITS, SHOP_ITEMS, spotById, baitById, speciesById } from './config.js';
import { personalityFor, likelySpecies } from './species.js';
import { phaseOf } from './state.js';
import { drawFish } from './fish-art.js';
import { drawParticles, drawPops, shakeOffset, clamp, easeOutBack } from './juice.js';

const INK = '#123a5c';
const PAPER = 'rgba(255,255,255,0.94)';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function card(ctx, x, y, w, h, fill) {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill || PAPER;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(18,58,92,0.35)';
  ctx.stroke();
}
function text(ctx, str, x, y, size, color, align, weight) {
  ctx.font = `${weight || 800} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color || INK;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function bar(ctx, x, y, w, h, frac, fill, track) {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = track || 'rgba(18,58,92,0.18)';
  ctx.fill();
  if (frac > 0) {
    rr(ctx, x, y, Math.max(h, w * clamp(frac, 0, 1)), h, h / 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(18,58,92,0.4)';
  rr(ctx, x, y, w, h, h / 2);
  ctx.stroke();
}

export function drawGame(ctx, state, juice) {
  state.uiButtons = [];
  const phase = phaseOf(state);
  const shake = shakeOffset(juice);
  ctx.save();
  ctx.translate(shake.x, shake.y);
  drawSkyAndWater(ctx, state, phase);
  drawSpotMarkers(ctx, state);
  drawShadows(ctx, state);
  drawPierAndFisher(ctx, state, juice, phase);
  drawLineAndBobber(ctx, state);
  drawParticles(ctx, juice);
  ctx.restore();

  drawTopHud(ctx, state, phase);
  drawCatchLog(ctx, state);
  drawBottomBar(ctx, state);
  drawPrompt(ctx, state);
  if (state.mode === 'charging') drawChargeMeter(ctx, state);
  if (state.mode === 'fight') drawTensionBar(ctx, state);
  if (state.mode === 'bite') drawBiteAlert(ctx, state);
  if (state.mode === 'caught' && state.lastCatch) drawCatchCard(ctx, state);
  if (state.mode === 'shop') drawShop(ctx, state);
  if (state.mode === 'dayEnd') drawDaySummary(ctx, state);
  if (state.paused) drawPaused(ctx);
  drawPops(ctx, juice);
  if (juice.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${juice.flash * 0.35})`;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  }
}

function drawSkyAndWater(ctx, state, phase) {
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

function drawSpotMarkers(ctx, state) {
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
    if (active) {
      const label = `${spot.key} · ${spot.name.toUpperCase()}`;
      ctx.font = '900 19px system-ui, sans-serif';
      const w = ctx.measureText(label).width + 30;
      card(ctx, spot.x - w / 2, y - 72, w, 34, '#ffd23e');
      text(ctx, label, spot.x, y - 54, 19, INK, 'center', 900);
    }
  }
}

function drawShadows(ctx, state) {
  for (const s of state.shadows) {
    drawFish(ctx, s.species, s.x, s.y, s.len, s.dir, s.wiggle, true);
  }
}

function drawPierAndFisher(ctx, state, juice, phase) {
  // pier planks + posts
  ctx.fillStyle = '#a06a35';
  ctx.fillRect(-10, WORLD.pierDeckY, 330, 22);
  ctx.fillStyle = '#c08547';
  for (let i = 0; i < 8; i++) ctx.fillRect(i * 42 - 6, WORLD.pierDeckY, 36, 22);
  ctx.fillStyle = '#7c4f24';
  for (const px of [36, 150, 272]) ctx.fillRect(px, WORLD.pierDeckY + 18, 22, 190);
  // crate + bucket props
  ctx.fillStyle = '#c08547';
  rr(ctx, 26, WORLD.pierDeckY - 52, 54, 52, 6); ctx.fill();
  ctx.strokeStyle = '#7c4f24'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26, WORLD.pierDeckY - 52); ctx.lineTo(80, WORLD.pierDeckY); ctx.stroke();
  ctx.fillStyle = '#ff5d3e';
  ctx.beginPath();
  ctx.moveTo(252, WORLD.pierDeckY - 40); ctx.lineTo(298, WORLD.pierDeckY - 40);
  ctx.lineTo(290, WORLD.pierDeckY); ctx.lineTo(260, WORLD.pierDeckY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#bdf3ff';
  ctx.beginPath(); ctx.ellipse(275, WORLD.pierDeckY - 40, 23, 6, 0, 0, Math.PI * 2); ctx.fill();

  // lantern posts + festival bunting strung along the pier. The posts
  // glow softly at golden hour and strongly at dusk; an owned Pier
  // Lantern (Lv1/Lv2) makes them blaze and throws a ring of light on
  // the water — the visual half of its faster-bite effect.
  const lowLight = phase && (phase.id === 'golden' || phase.id === 'dusk');
  const owned = state.lanternLevel > 0;
  if (lowLight && owned) {
    const ringR = 150 + state.lanternLevel * 46;
    ctx.fillStyle = 'rgba(255,214,110,0.38)';
    ctx.beginPath();
    ctx.ellipse(352, WORLD.waterY + 72, ringR, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,160,0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(352, WORLD.waterY + 72, ringR * 0.72, 28, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const px of [34, 306]) {
    if (lowLight) {
      const glowR = (phase.id === 'dusk' ? 104 : 62) + state.lanternLevel * 36;
      const glowA = (phase.id === 'dusk' ? 0.58 : 0.34) + state.lanternLevel * 0.14;
      const glow = ctx.createRadialGradient(px, WORLD.pierDeckY - 151, 4, px, WORLD.pierDeckY - 151, glowR);
      glow.addColorStop(0, `rgba(255,205,90,${glowA})`);
      glow.addColorStop(1, 'rgba(255,205,90,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(px, WORLD.pierDeckY - 151, glowR, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(px - 4, WORLD.pierDeckY - 138, 8, 138);
    ctx.fillStyle = lowLight && owned ? '#ffe93e' : '#ffd23e';
    rr(ctx, px - 13, WORLD.pierDeckY - 168, 26, 34, 8); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#ff8a3d';
    ctx.beginPath();
    ctx.arc(px, WORLD.pierDeckY - 151, lowLight && owned ? 8.5 : 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const flagCols = ['#ff5d3e', '#ffd23e', '#2ea88a', '#ff9ecb', '#4db8ff'];
  ctx.strokeStyle = 'rgba(18,58,92,0.65)'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(34, WORLD.pierDeckY - 132);
  ctx.quadraticCurveTo(170, WORLD.pierDeckY - 92, 306, WORLD.pierDeckY - 132);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const fx = 34 + (306 - 34) * t;
    const fy = WORLD.pierDeckY - 132 + Math.sin(t * Math.PI) * 20;
    ctx.fillStyle = flagCols[i % flagCols.length];
    ctx.beginPath();
    ctx.moveTo(fx - 11, fy); ctx.lineTo(fx + 11, fy); ctx.lineTo(fx, fy + 24);
    ctx.closePath(); ctx.fill();
  }

  drawFisher(ctx, state, juice);
}

function drawFisher(ctx, state, juice) {
  const x = WORLD.fisherX;
  const deck = WORLD.pierDeckY;
  const squash = juice.fisherSquash; // spring value, 0 at rest
  const sy = 1 - squash * 0.16;
  const sx = 1 + squash * 0.13;
  const lean = state.mode === 'charging' ? -state.charge * 0.14
    : state.mode === 'fight' ? 0.1 + (state.hooked ? state.hooked.tension * 0.12 : 0)
    : Math.sin(state.time * 1.8) * 0.015;

  // white halo so the subject pops off any background
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(x + 26, deck - 108, 104, 126, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(18,58,92,0.18)';
  ctx.beginPath(); ctx.ellipse(x + 10, deck + 8, 74, 12, 0, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.translate(x, deck);
  ctx.scale(sx, sy);
  ctx.rotate(lean);
  ctx.lineCap = 'round';

  // legs + boots
  ctx.strokeStyle = '#2b5ea7'; ctx.lineWidth = 25;
  ctx.beginPath(); ctx.moveTo(-6, -84); ctx.lineTo(-20, -14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -84); ctx.lineTo(34, -14); ctx.stroke();
  ctx.fillStyle = '#4a2c12';
  rr(ctx, -46, -34, 44, 34, 8); ctx.fill(); // tall boots
  rr(ctx, 16, -34, 46, 34, 8); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(-46, -34, 44, 8); ctx.fillRect(16, -34, 46, 8); // boot cuffs
  ctx.fillStyle = '#2b1a08';
  ctx.fillRect(-48, -6, 48, 7); ctx.fillRect(14, -6, 50, 7); // soles

  // jacket body (bright orange, outlined)
  ctx.fillStyle = '#ff8a3d';
  ctx.beginPath();
  ctx.moveTo(-34, -86);
  ctx.quadraticCurveTo(-42, -158, -12, -176);
  ctx.quadraticCurveTo(26, -186, 40, -158);
  ctx.quadraticCurveTo(48, -116, 36, -86);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(-4, -176, 13, 90); // zip stripe
  ctx.fillStyle = '#2ea88a';
  rr(ctx, -34, -112, 26, 24, 6); ctx.fill(); // pocket
  // fishing vest: teal panels, lure pins, belt with buckle
  ctx.fillStyle = '#14665a';
  ctx.beginPath();
  ctx.moveTo(-34, -170); ctx.quadraticCurveTo(-40, -120, -34, -88);
  ctx.lineTo(-10, -88); ctx.lineTo(-12, -174); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(38, -162); ctx.quadraticCurveTo(46, -118, 36, -88);
  ctx.lineTo(14, -88); ctx.lineTo(16, -176); ctx.closePath(); ctx.fill();
  for (const [lx, ly, lc] of [[-24, -150, '#ffd23e'], [-22, -128, '#ff5d3e'], [26, -146, '#7fe0f2']]) {
    ctx.fillStyle = lc;
    ctx.beginPath(); ctx.arc(lx, ly, 6, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  }
  ctx.fillStyle = '#5a3a1a'; ctx.fillRect(-36, -92, 74, 12); // belt
  ctx.fillStyle = '#ffd23e'; rr(ctx, -4, -91, 16, 10, 3); ctx.fill(); // buckle

  // head + hat
  ctx.fillStyle = '#f2b183';
  ctx.beginPath(); ctx.arc(8, -204, 31, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#e08a5a';
  ctx.beginPath(); ctx.arc(-16, -202, 8, 0, Math.PI * 2); ctx.fill(); // ear
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.arc(22, -208, 4.5, 0, Math.PI * 2); ctx.fill(); // eye
  ctx.beginPath(); ctx.arc(34, -198, 4, 0, Math.PI * 2); ctx.fill(); // nose
  ctx.fillStyle = 'rgba(255,120,110,0.55)';
  ctx.beginPath(); ctx.arc(12, -192, 8, 0, Math.PI * 2); ctx.fill(); // cheek
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(24, -192, 9, 0.15, 1.5); ctx.stroke(); // grin
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 5; // hair under the hat
  ctx.beginPath(); ctx.arc(2, -212, 27, Math.PI * 0.95, Math.PI * 1.45); ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.ellipse(6, -228, 52, 13, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#ffb35c';
  ctx.beginPath(); ctx.arc(6, -230, 30, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();

  // arms reaching to the rod grip
  ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 21;
  ctx.beginPath(); ctx.moveTo(28, -156); ctx.quadraticCurveTo(62, -138, 84, -112); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, -138); ctx.quadraticCurveTo(52, -118, 66, -96); ctx.stroke();
  ctx.fillStyle = '#f2b183';
  ctx.beginPath(); ctx.arc(86, -110, 12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(68, -94, 11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // rod: grip near hands, tip bends with charge / tension
  const bend = state.mode === 'charging' ? state.charge * 46
    : state.mode === 'fight' && state.hooked ? state.hooked.tension * 58
    : state.mode === 'bite' ? 30 : 8;
  const gripX = x + 74, gripY = deck - 100;
  const tipX = WORLD.rodTipX - bend * 0.35;
  const tipY = WORLD.rodTipY + bend * 0.55;
  state.rodTip = { x: tipX, y: tipY };
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gripX - 26, gripY + 30);
  ctx.quadraticCurveTo(gripX + 66, gripY - 62, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#a06a35'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(gripX - 26, gripY + 30);
  ctx.quadraticCurveTo(gripX + 66, gripY - 62, tipX, tipY);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#c73e54';
  ctx.beginPath(); ctx.arc(gripX + 16, gripY + 8, 14, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(gripX + 16, gripY + 8, 5.5, 0, Math.PI * 2); ctx.fill();
}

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
  ctx.strokeStyle = tension > 0.82 ? '#ff3b30' : '#ffffff';
  ctx.lineWidth = tension > 0.5 ? 4.5 : 3.5;
  ctx.stroke();
}

function drawLineAndBobber(ctx, state) {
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
      ctx.translate(bx - 86, WORLD.waterY + 86);
      ctx.rotate(-0.5);
      ctx.translate(-(bx - 86), -(WORLD.waterY + 86));
      drawFish(ctx, sp, bx - 86, WORLD.waterY + 86, 148 * sp.size, 1, state.time * 9, true);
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
    const len = 140 * h.species.size;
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
    if (h.surgeWarn > 0) {
      const label = `${h.species.name} ${pers.verb} — RELEASE!`;
      ctx.font = '900 30px system-ui, sans-serif';
      const w = ctx.measureText(label).width + 44;
      card(ctx, h.x - w / 2, h.y - 128, w, 54, '#ff5d3e');
      text(ctx, label, h.x, h.y - 100, 30, '#ffffff', 'center', 900);
    } else if (h.surge > 0) {
      text(ctx, `${pers.verb.toUpperCase()}!`, h.x, h.y - 100, 36, '#ff3b30', 'center', 900);
    }
    // splash droplets where the fish thrashes
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 12; i++) {
      const dx = h.x - 66 + i * 12;
      const dy = WORLD.waterY - 8 - Math.abs(Math.sin(i * 2.7 + state.time * 6)) * 34;
      ctx.beginPath(); ctx.arc(dx, dy, 3.6 + (i % 3) * 1.8, 0, Math.PI * 2); ctx.fill();
    }
    const nameLabel = `${h.species.name} · ${pers.tag}`;
    ctx.font = '900 22px system-ui, sans-serif';
    const nw = ctx.measureText(nameLabel).width + 36;
    card(ctx, h.x - nw / 2, h.y + 54, nw, 40, '#123a5c');
    text(ctx, nameLabel, h.x, h.y + 75, 22, '#ffffff', 'center', 900);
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

function drawTopHud(ctx, state, phase) {
  card(ctx, 0, -16, WORLD.width, 104, PAPER);
  text(ctx, 'SUNSPILL PIER', 20, 30, 34, INK, 'left', 900);
  text(ctx, 'one day · one koi', 22, 62, 17, '#5d7d99', 'left', 800);

  // goal pill (kept clear of the stat blocks); turns green the moment
  // the coin goal is met, koi or no koi
  const goalText = `GOAL  ${state.dayWorth} / ${WORLD.goalCoins} coins  +  Sunspill Koi`;
  card(ctx, 318, 6, 404, 42, state.dayWorth >= WORLD.goalCoins ? '#b8f2c8' : '#fff3c4');
  text(ctx, goalText, 520, 28, 21, INK, 'center', 900);
  bar(ctx, 332, 56, 376, 13, state.dayWorth / WORLD.goalCoins, '#ffb35c');

  // energy + wind
  text(ctx, 'Energy', 742, 20, 18, INK, 'left', 900);
  bar(ctx, 742, 34, 128, 15, state.energy / 100, state.energy < 25 ? '#ff3b30' : '#2ea88a');
  text(ctx, `${Math.round(state.energy)}`, 878, 42, 16, '#5d7d99', 'left', 900);
  const windLabel = Math.abs(state.wind) < 0.18 ? 'Wind calm'
    : state.wind > 0 ? `Wind \u2192 ${Math.round(state.wind * 100)}` : `Wind \u2190 ${Math.round(-state.wind * 100)}`;
  text(ctx, windLabel, 742, 66, 19, Math.abs(state.wind) > 0.55 ? '#c73e54' : '#5d7d99', 'left', 900);

  // phase chip (phase-coloured, big enough to read at thumbnail size)
  // + day pressure bar under it
  card(ctx, 916, 4, 170, 38, phase.chip);
  text(ctx, phase.name, 1001, 24, 23, phase.chipInk, 'center', 900);
  bar(ctx, 922, 50, 128, 12, state.time / WORLD.daySeconds, '#ff8a3d');
  text(ctx, 'to dusk', 922, 75, 15, '#5d7d99', 'left', 800);

  // coins + catches
  text(ctx, `Coins ${state.coins}`, 1262, 22, 26, INK, 'right', 900);
  text(ctx, `Caught ${state.catches}`, 1262, 54, 21, '#2f6b3a', 'right', 900);
}

function drawCatchLog(ctx, state) {
  const x = 1032, y = 96, w = 232, h = 492;
  card(ctx, x, y, w, h);
  text(ctx, 'CATCH LOG', x + 18, y + 30, 23, INK, 'left', 900);
  text(ctx, `day worth ${state.dayWorth} coins`, x + 18, y + 60, 18, '#c73e54', 'left', 900);
  ctx.strokeStyle = 'rgba(18,58,92,0.25)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 16, y + 80); ctx.lineTo(x + w - 16, y + 80); ctx.stroke();
  if (state.log.length === 0) {
    text(ctx, 'No fish yet.', x + 18, y + 112, 18, '#5d7d99', 'left', 700);
    text(ctx, 'Your first catch', x + 18, y + 140, 18, '#5d7d99', 'left', 700);
    text(ctx, 'lands here.', x + 18, y + 168, 18, '#5d7d99', 'left', 700);
  }
  // GOAL MET chip: shown from real state the moment day worth reaches
  // the coin goal (shop shot 200 shows it, cover 119 does not)
  const goalMet = state.dayWorth >= WORLD.goalCoins;
  if (goalMet) {
    card(ctx, x + 16, y + 90, w - 32, 40, '#2ea88a');
    text(ctx, '★ GOAL MET!', x + w / 2, y + 111, 27, '#ffffff', 'center', 900);
  }
  const rows = state.log.slice(-6).reverse();
  const rowStart = goalMet ? y + 154 : y + 116;
  const rowStep = goalMet ? 44 : 47;
  rows.forEach((entry, i) => {
    const ry = rowStart + i * rowStep;
    const sp = speciesById(entry.speciesId);
    if (sp) drawFish(ctx, sp, x + 38, ry, 42, 1, i * 1.7, false); // species icon
    text(ctx, entry.name, x + 70, ry - 9, 18, entry.speciesId === 'sunspill-koi' ? '#c73e54' : INK, 'left', 900);
    text(ctx, `${entry.weightKg.toFixed(1)} kg`, x + 70, ry + 13, 15, '#5d7d99', 'left', 700);
    text(ctx, `+${entry.value}c`, x + w - 14, ry + 12, 19, '#2f6b3a', 'right', 900);
  });
  const footY = y + h - 92;
  ctx.strokeStyle = 'rgba(18,58,92,0.25)';
  ctx.beginPath(); ctx.moveTo(x + 16, footY); ctx.lineTo(x + w - 16, footY); ctx.stroke();
  text(ctx, `Rod Lv${state.rodLevel} · Line Lv${state.lineLevel}`, x + 18, footY + 22, 17, INK, 'left', 800);
  ctx.fillStyle = state.lanternLevel > 0 ? '#ffb35c' : '#d8e2ea';
  ctx.beginPath(); ctx.arc(x + 27, footY + 48, 9, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, `Lantern Lv${state.lanternLevel}${state.lanternLevel > 0 ? ' · lit' : ''}`,
    x + 44, footY + 49, 17, INK, 'left', 900);
  text(ctx, 'B shop · P pause · M mute', x + 18, footY + 74, 14, '#5d7d99', 'left', 700);
}

function drawBottomBar(ctx, state) {
  card(ctx, 0, 602, WORLD.width, 112, PAPER); // border fully on-screen
  text(ctx, 'SPOT', 22, 622, 17, '#5d7d99', 'left', 900);
  SPOTS.forEach((spot, i) => {
    const x = 22 + i * 158, y = 634, w = 150, h = 64;
    const active = state.spotId === spot.id;
    card(ctx, x, y, w, h, active ? '#ffd23e' : '#eef6fb');
    text(ctx, `${spot.key} ${spot.name}`, x + w / 2, y + 22, 18, INK, 'center', 900);
    text(ctx, spot.hint, x + w / 2, y + 47, 15, '#41586e', 'center', 800);
    state.uiButtons.push({ x, y, w, h, action: `spot:${spot.id}` });
  });
  text(ctx, 'BAIT', 512, 622, 17, '#5d7d99', 'left', 900);
  BAITS.forEach((bait, i) => {
    const x = 512 + i * 150, y = 634, w = 142, h = 64;
    const active = state.baitId === bait.id;
    const stock = state.baitStock[bait.id];
    card(ctx, x, y, w, h, active ? '#b8f2c8' : '#eef6fb');
    ctx.fillStyle = bait.color;
    ctx.beginPath(); ctx.arc(x + 20, y + 22, 10, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
    text(ctx, `${bait.key} ${bait.name}`, x + 35, y + 22, 17, INK, 'left', 900);
    text(ctx, stock > 0 ? `stock ${stock}` : 'OUT — shop!', x + w / 2, y + 48, 16, stock > 0 ? '#2f6b3a' : '#c73e54', 'center', 900);
    state.uiButtons.push({ x, y, w, h, action: `bait:${bait.id}` });
  });
  // affinity, readable: who this spot + bait + light favours right now
  const likely = likelySpecies(state.spotId, phaseOf(state).id, state.baitId, state.lanternLevel);
  text(ctx, `Likely here now: ${likely.name}`, 1120, 622, 17, '#c73e54', 'center', 900);
  const sx = 972, sy = 634, sw = 286, sh = 64;
  card(ctx, sx, sy, sw, sh, '#c24e0a');
  text(ctx, 'SHOP (B)', sx + sw / 2, sy + 24, 22, '#ffffff', 'center', 900);
  text(ctx, 'bait · coffee · lantern · gear', sx + sw / 2, sy + 48, 15, '#ffe9d6', 'center', 800);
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
    case 'fight': return 'HOLD to reel — keep tension in the GREEN';
    case 'caught': return 'Beautiful catch! Tap SPACE to cast again';
    case 'shop': return 'Shop: click an item (or keys 1-7) · B / Esc to close';
    case 'dayEnd': return 'Day over — press R for a new day';
    default: return '';
  }
}

function drawPrompt(ctx, state) {
  if (state.mode === 'shop' || state.mode === 'dayEnd') return; // panel explains itself
  const label = promptFor(state);
  const urgent = state.mode === 'bite' || (state.mode === 'fight' && state.hooked && state.hooked.surgeWarn > 0);
  const size = state.mode === 'bite' ? 34 : 24;
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  const w = ctx.measureText(label).width + 56;
  card(ctx, 512 - w / 2, 96, w, state.mode === 'bite' ? 58 : 48, urgent ? '#ff5d3e' : '#123a5c');
  text(ctx, label, 512, state.mode === 'bite' ? 126 : 121, size, '#ffffff', 'center', 900);
  if (state.messageTimer > 0 && state.message && state.mode !== 'caught' && state.mode !== 'shop' && state.mode !== 'dayEnd') {
    ctx.font = '900 21px system-ui, sans-serif';
    const mw = ctx.measureText(state.message).width + 40;
    const my = state.mode === 'bite' ? 162 : 152;
    // keep the message clear of the big bite "!" over the bobber
    const msgCx = state.mode === 'bite' && state.bobber
      ? Math.max(310, Math.min(512, state.bobber.x - 290)) : 512;
    card(ctx, msgCx - mw / 2, my, mw, 40, '#fff3c4');
    text(ctx, state.message, msgCx, my + 21, 21, INK, 'center', 900);
  }
}

function drawChargeMeter(ctx, state) {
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

function drawTensionBar(ctx, state) {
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

function drawBiteAlert(ctx, state) {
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

function drawCatchCard(ctx, state) {
  const c = state.lastCatch;
  const t = state.shotMode ? 1 : clamp(1 - (state.caughtTimer || 0) / 3.2, 0, 1);
  const pop = easeOutBack(clamp(t * 2.4, 0, 1));
  const w = 520, h = 300;
  const cx = 512, cy = 330;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pop, pop);
  ctx.translate(-cx, -cy);
  card(ctx, cx - w / 2, cy - h / 2, w, h, c.species.legendary ? '#fff3c4' : '#ffffff');
  text(ctx, c.species.legendary ? '★ LEGENDARY CATCH ★' : 'CAUGHT!', cx, cy - h / 2 + 38, 30,
    c.species.legendary ? '#c73e54' : '#2f6b3a', 'center', 900);
  drawFish(ctx, c.species, cx, cy - 6, 248 * Math.min(1.1, c.species.size), 1, state.time * 5, false);
  text(ctx, c.species.name, cx, cy + 72, 40, INK, 'center', 900);
  text(ctx, `${c.weightKg.toFixed(2)} kg   ·   +${c.value} coins`, cx, cy + 104, 27, '#c73e54', 'center', 900);
  text(ctx, `catch #${state.catches} · day worth ${state.dayWorth} / ${WORLD.goalCoins}`,
    cx, cy + 136, 19, '#5d7d99', 'center', 800);
  ctx.restore();
}

function drawShop(ctx, state) {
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

function drawDaySummary(ctx, state) {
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

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(10,40,66,0.5)';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  card(ctx, 462, 300, 356, 120);
  text(ctx, 'PAUSED', 640, 344, 42, INK, 'center', 900);
  text(ctx, 'press P to keep fishing', 640, 388, 20, '#5d7d99', 'center', 800);
}
