// Frame orchestration only: scene, pier and tackle under screen shake,
// then HUD bars and momentary panels on top. The drawing itself lives in
// scene.js / pier.js / tackle.js / hud.js / panels.js (primitives in
// draw-kit.js). First-glance rule: fisher, goal, control prompt and
// pressure are all readable in the first frame without a manual.

import { WORLD } from './config.js';
import { phaseOf } from './state.js';
import { drawParticles, drawPops, shakeOffset } from './juice.js';
import { drawSkyAndWater, drawSpotMarkers, drawShadows } from './scene.js';
import { drawPierAndFisher } from './pier.js';
import { drawLineAndBobber } from './tackle.js';
import { drawTopHud, drawCatchLog, drawBottomBar, drawPrompt } from './hud.js';
import {
  drawChargeMeter, drawTensionBar, drawBiteAlert, drawCatchCard,
  drawShop, drawDaySummary, drawPaused,
} from './panels.js';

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
