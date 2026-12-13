// Drawing primitives shared by scene, pier, tackle, hud and panels:
// rounded rects, cards, text and bars in the game's ink/paper palette.

import { clamp } from './juice.js';

export const INK = '#123a5c';
export const PAPER = 'rgba(255,255,255,0.94)';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function card(ctx, x, y, w, h, fill) {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill || PAPER;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(18,58,92,0.35)';
  ctx.stroke();
}

export function text(ctx, str, x, y, size, color, align, weight) {
  ctx.font = `${weight || 800} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color || INK;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function bar(ctx, x, y, w, h, frac, fill, track) {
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
