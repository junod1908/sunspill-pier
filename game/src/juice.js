// Game-feel layer (skill: game-feel). Juice never changes the simulation:
// shake moves only the camera offset, hit-stop scales only the update delta.
// Tiers: small (tick), medium (bite), large (catch / snap).

export function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
export function easeOutBack(t) { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }

export function createJuice() {
  return {
    trauma: 0,            // 0..1, shake = trauma^2 (light hits barely move)
    shakeStrength: 1,     // accessibility: V toggles 1 -> 0.35 -> 0
    time: 0,              // real seconds, drives summed-sine shake
    hitStopLeft: 0,       // real seconds remaining; newest stop owns restore
    particles: [],
    pops: [],             // floating number pops {x,y,text,color,t,life}
    fisherSquash: 0,      // -1..1 spring value, decays to exactly 0
    fisherSquashVel: 0,
    flash: 0,             // brief white flash alpha (kept tiny, <3/s by design)
  };
}

const TIERS = {
  small:  { trauma: 0.14, hitStop: 0,    particles: 4 },
  medium: { trauma: 0.38, hitStop: 0.05, particles: 10 },
  large:  { trauma: 0.78, hitStop: 0.12, particles: 28 },
};

// Fire one tiered feedback bundle for a discrete event.
export function feedback(juice, tier, x, y, rng, colors) {
  const t = TIERS[tier] || TIERS.small;
  juice.trauma = clamp(juice.trauma + t.trauma, 0, 1);
  if (t.hitStop > 0) juice.hitStopLeft = Math.max(juice.hitStopLeft, t.hitStop);
  spawnParticles(juice, x, y, t.particles, rng, colors);
}

export function spawnParticles(juice, x, y, count, rng, colors) {
  const palette = colors || ['#ffffff', '#bdf3ff', '#7fe0f2'];
  for (let i = 0; i < count; i++) {
    const a = rng() * Math.PI * 2;
    const sp = 40 + rng() * 190;
    juice.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 130,
      r: 2 + rng() * 4.5,
      t: 0, life: 0.45 + rng() * 0.55,
      color: palette[Math.floor(rng() * palette.length)],
    });
  }
  if (juice.particles.length > 320) juice.particles.splice(0, juice.particles.length - 320);
}

export function addPop(juice, x, y, text, color) {
  juice.pops.push({ x, y, text, color: color || '#123a5c', t: 0, life: 1.25 });
}

// Squash-and-stretch impulse on the fisher; spring returns to exactly rest.
export function squashFisher(juice, amount) {
  juice.fisherSquashVel += amount * 9;
}

// Advance juice with REAL dt (shake/hit-stop must decay even while time is frozen).
// Returns the time scale the simulation should use this frame.
export function updateJuice(juice, realDt) {
  juice.time += realDt;
  juice.trauma = Math.max(0, juice.trauma - 1.35 * realDt);
  if (juice.hitStopLeft > 0) juice.hitStopLeft = Math.max(0, juice.hitStopLeft - realDt);
  juice.flash = Math.max(0, juice.flash - realDt * 2.4);

  // damped spring for squash, snapped to rest so scale never drifts
  const k = 150, damp = 11;
  juice.fisherSquashVel += (-k * juice.fisherSquash - damp * juice.fisherSquashVel) * realDt;
  juice.fisherSquash += juice.fisherSquashVel * realDt;
  if (Math.abs(juice.fisherSquash) < 0.002 && Math.abs(juice.fisherSquashVel) < 0.02) {
    juice.fisherSquash = 0; juice.fisherSquashVel = 0;
  }

  for (const p of juice.particles) {
    p.t += realDt;
    p.vy += 520 * realDt;
    p.x += p.vx * realDt;
    p.y += p.vy * realDt;
  }
  juice.particles = juice.particles.filter((p) => p.t < p.life);
  for (const p of juice.pops) p.t += realDt;
  juice.pops = juice.pops.filter((p) => p.t < p.life);

  return juice.hitStopLeft > 0 ? 0.06 : 1;
}

// Camera offset from decaying trauma: summed sines, never per-frame random buzz.
export function shakeOffset(juice) {
  if (juice.trauma <= 0 || juice.shakeStrength <= 0) return { x: 0, y: 0 };
  const s = juice.trauma * juice.trauma * juice.shakeStrength;
  const t = juice.time * 30;
  return {
    x: 13 * s * Math.sin(t * 1.7) + 5 * s * Math.sin(t * 4.1),
    y: 9 * s * Math.sin(t * 2.3) + 4 * s * Math.sin(t * 5.3),
  };
}

export function drawParticles(ctx, juice) {
  for (const p of juice.particles) {
    const a = 1 - p.t / p.life;
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * (0.5 + a * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawPops(ctx, juice) {
  ctx.textAlign = 'center';
  for (const p of juice.pops) {
    const k = p.t / p.life;
    const scale = 0.6 + 0.55 * easeOutBack(Math.min(1, p.t * 4));
    ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
    ctx.font = `900 ${Math.round(30 * scale)}px system-ui, sans-serif`;
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    const y = p.y - easeOutCubic(k) * 56;
    ctx.strokeText(p.text, p.x, y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, y);
  }
  ctx.globalAlpha = 1;
}
