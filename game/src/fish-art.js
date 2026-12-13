// Fish artwork: every species drawn from its config colours + body shape,
// so a Sun Perch, a Moon Eel and the Sunspill Koi read as different animals.

function bodyPath(ctx, shape, L, H) {
  ctx.beginPath();
  if (shape === 'eel') {
    // long S-curve ribbon body
    ctx.moveTo(-L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.2, -H * 0.85, L * 0.12, H * 0.7, L * 0.42, -H * 0.1);
    ctx.bezierCurveTo(L * 0.52, -H * 0.28, L * 0.52, H * 0.28, L * 0.42, H * 0.34);
    ctx.bezierCurveTo(L * 0.1, H * 1.0, -L * 0.22, -H * 0.4, -L * 0.5, H * 0.34);
    ctx.closePath();
  } else if (shape === 'long') {
    ctx.moveTo(-L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.1, -H * 0.62, L * 0.3, -H * 0.5, L * 0.5, -H * 0.08);
    ctx.bezierCurveTo(L * 0.52, H * 0.18, L * 0.28, H * 0.55, -L * 0.08, H * 0.58);
    ctx.bezierCurveTo(-L * 0.34, H * 0.4, -L * 0.5, H * 0.22, -L * 0.5, 0);
    ctx.closePath();
  } else if (shape === 'round') {
    ctx.moveTo(-L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.28, -H * 0.95, L * 0.3, -H * 0.95, L * 0.5, 0);
    ctx.bezierCurveTo(L * 0.3, H * 0.95, -L * 0.28, H * 0.95, -L * 0.5, 0);
    ctx.closePath();
  } else { // trout / slim / koi
    ctx.moveTo(-L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.16, -H * 0.78, L * 0.3, -H * 0.72, L * 0.5, 0);
    ctx.bezierCurveTo(L * 0.3, H * 0.72, -L * 0.16, H * 0.78, -L * 0.5, 0);
    ctx.closePath();
  }
}

// Draw one fish centred at (x,y), length `len` px, facing right when dir=1.
// wiggle: tail-beat phase. silhouette: dark underwater shadow version.
export function drawFish(ctx, species, x, y, len, dir, wiggle, silhouette) {
  const H = len * (species.shape === 'round' ? 0.52 : species.shape === 'eel' ? 0.3 : 0.4);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir || 1, 1);
  ctx.rotate(Math.sin(wiggle || 0) * 0.06);

  // Underwater shadows keep their species colours + markings (dimmed by
  // the water), so a pike shadow never reads as a generic dark blob.
  if (silhouette) ctx.globalAlpha = 0.48;
  const body = species.body;
  const belly = species.belly;
  const fin = species.fin;
  const stripe = species.stripe;

  // tail fin (behind body), beating with wiggle
  const tailSwing = Math.sin((wiggle || 0) * 2.2) * len * 0.07;
  ctx.fillStyle = fin;
  ctx.beginPath();
  if (species.shape === 'koi') {
    // flowing double veil tail
    ctx.moveTo(-len * 0.42, 0);
    ctx.bezierCurveTo(-len * 0.72, -H * 0.95 + tailSwing, -len * 0.86, -H * 0.2 + tailSwing, -len * 0.66, tailSwing * 0.4);
    ctx.bezierCurveTo(-len * 0.86, H * 0.55 + tailSwing, -len * 0.7, H * 1.0 + tailSwing, -len * 0.42, H * 0.18);
    ctx.closePath();
  } else {
    ctx.moveTo(-len * 0.44, 0);
    ctx.lineTo(-len * 0.72, -H * 0.72 + tailSwing);
    ctx.lineTo(-len * 0.64, tailSwing * 0.5);
    ctx.lineTo(-len * 0.72, H * 0.72 + tailSwing);
    ctx.closePath();
  }
  ctx.fill();

  // dorsal fin
  ctx.beginPath();
  if (species.shape === 'round') {
    ctx.moveTo(-len * 0.22, -H * 0.72);
    ctx.quadraticCurveTo(0, -H * 1.22, len * 0.24, -H * 0.66);
    ctx.quadraticCurveTo(0, -H * 0.95, -len * 0.22, -H * 0.72);
  } else if (species.shape !== 'eel') {
    ctx.moveTo(-len * 0.18, -H * 0.6);
    ctx.quadraticCurveTo(len * 0.02, -H * 1.02, len * 0.2, -H * 0.58);
    ctx.quadraticCurveTo(0, -H * 0.8, -len * 0.18, -H * 0.6);
  }
  ctx.fill();

  // body
  bodyPath(ctx, species.shape, len, H);
  ctx.fillStyle = body;
  ctx.fill();
  if (!silhouette) {
    ctx.lineWidth = Math.max(2, len * 0.022);
    ctx.strokeStyle = 'rgba(10,45,70,0.55)';
    ctx.stroke();
  }

  // belly sheen (lower half, clipped to body)
  ctx.save();
  bodyPath(ctx, species.shape, len, H);
  ctx.clip();
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(len * 0.02, H * 0.62, len * 0.46, H * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();

  // species markings
  ctx.fillStyle = stripe;
  if (species.id === 'sunspill-koi') {
    // bold orange-red patches on white — the legendary tell
    const patches = [[-0.28, -0.25, 0.2], [0.02, 0.12, 0.26], [0.32, -0.3, 0.18], [-0.05, -0.45, 0.15]];
    for (const [px, py, pr] of patches) {
      ctx.beginPath();
      ctx.ellipse(len * px, H * py, len * pr, H * pr * 1.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.shape === 'round') {
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = silhouette ? 0.85 : 0.75;
      ctx.beginPath();
      ctx.ellipse(len * (-0.24 + i * 0.22), 0, len * 0.055, H * 0.78, 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = silhouette ? 0.48 : 1;
  } else if (species.id === 'coral-trout' || species.id === 'lantern-bass') {
    ctx.globalAlpha = silhouette ? 0.9 : 0.8;
    for (let i = 0; i < 9; i++) {
      const sx = -len * 0.36 + (i % 5) * len * 0.17;
      const sy = (i < 5 ? -1 : 1) * H * 0.3 + Math.sin(i * 2.4) * H * 0.12;
      ctx.beginPath();
      ctx.arc(sx, sy, len * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = silhouette ? 0.48 : 1;
  } else if (species.id === 'reed-pike') {
    ctx.globalAlpha = silhouette ? 0.95 : 0.85;
    ctx.fillRect(-len * 0.48, -H * 0.1, len * 0.92, H * 0.2);
    ctx.globalAlpha = silhouette ? 0.48 : 1;
  } else if (species.id === 'moon-eel') {
    ctx.globalAlpha = silhouette ? 0.95 : 0.9;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.34 + i * len * 0.18, Math.sin(i * 1.7) * H * 0.22, len * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = silhouette ? 0.48 : 1;
  }
  ctx.restore();

  // pectoral fin
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, H * 0.22);
  ctx.quadraticCurveTo(len * 0.02, H * 0.85, -len * 0.14, H * 0.62);
  ctx.quadraticCurveTo(len * 0.0, H * 0.3, len * 0.16, H * 0.22);
  ctx.fill();

  if (!silhouette) {
    // gill curve + eye + mouth
    ctx.strokeStyle = 'rgba(10,45,70,0.45)';
    ctx.lineWidth = Math.max(2, len * 0.02);
    ctx.beginPath();
    ctx.arc(len * 0.24, 0, H * 0.52, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(len * 0.36, -H * 0.2, len * 0.055, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#10283c';
    ctx.beginPath(); ctx.arc(len * 0.38, -H * 0.2, len * 0.032, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(10,45,70,0.6)';
    ctx.beginPath();
    ctx.arc(len * 0.47, H * 0.08, len * 0.045, 0.4, 2.2);
    ctx.stroke();
    if (species.id === 'sunspill-koi') {
      // whisker barbels
      ctx.strokeStyle = '#ff9a3e';
      ctx.lineWidth = Math.max(2, len * 0.018);
      ctx.beginPath();
      ctx.moveTo(len * 0.48, H * 0.14);
      ctx.quadraticCurveTo(len * 0.58, H * 0.3, len * 0.56, H * 0.48);
      ctx.stroke();
    }
  }
  ctx.restore();
}
