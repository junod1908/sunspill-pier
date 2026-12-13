// The pier and the angler on it: planks, crate, catch bucket, lantern
// posts with festival bunting, and the fisher with rod and reel.
// BUCKET is exported so tackle.js can land the caught fish in it.

import { WORLD } from './config.js';
import { INK, rr } from './draw-kit.js';

// Mouth of the catch bucket on the deck — where every landed fish ends up.
export const BUCKET = { x: 282, mouthY: WORLD.pierDeckY - 48 };

export function drawPierAndFisher(ctx, state, juice, phase) {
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
  drawCatchBucket(ctx);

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

// The catch bucket at the pier edge: wide red trapezoid, steel handle,
// water surface inside the rim. Landed fish arc into BUCKET.mouthY and
// their tail keeps splashing above the rim (drawn in tackle.js).
export function drawCatchBucket(ctx) {
  const deck = WORLD.pierDeckY;
  const cx = BUCKET.x, top = BUCKET.mouthY;
  // handle swung back behind the bucket
  ctx.strokeStyle = '#8fa6b8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 27, top + 4);
  ctx.quadraticCurveTo(cx - 34, top - 30, cx - 6, top - 34);
  ctx.stroke();
  // body with vertical ribs and a darker foot band
  ctx.fillStyle = '#ff5d3e';
  ctx.beginPath();
  ctx.moveTo(cx - 28, top); ctx.lineTo(cx + 28, top);
  ctx.lineTo(cx + 21, deck); ctx.lineTo(cx - 21, deck);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(140,40,20,0.55)'; ctx.lineWidth = 3;
  for (const rx of [-14, 0, 14]) {
    ctx.beginPath();
    ctx.moveTo(cx + rx, top + 8); ctx.lineTo(cx + rx * 0.78, deck - 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#c73e54';
  ctx.fillRect(cx - 22, deck - 9, 44, 9);
  // rim + water the fish lands in
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.ellipse(cx, top, 29, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#7fe0f2';
  ctx.beginPath(); ctx.ellipse(cx, top, 23, 5.5, 0, 0, Math.PI * 2); ctx.fill();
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
