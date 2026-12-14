// Species data: who lives in the lake, where/when they bite (affinity
// multipliers: spot x phase x bait), and how each one FIGHTS.
// One job: describe the fish. Rules live in main.js, artwork in fish-art.js.

// weightKg: [min,max]; value: coins per kg (rounded, min 4).
// spots/phases/baits: affinity multipliers — reading them is the game.
export const SPECIES = [
  { id: 'sun-perch',   name: 'Sun Perch',    body: '#ffc93e', belly: '#fff3c4', fin: '#ff8a3d', stripe: '#e56b2d', shape: 'round',  size: 0.75, weightKg: [0.3, 0.9],  valuePerKg: 14, fight: 0.55,
    spots: { shallows: 3, reeds: 1, kelp: 0.5, deep: 0.3 }, phases: { morning: 2, noon: 2, golden: 1, dusk: 0.3 }, baits: { worm: 2, shrimp: 1, glow: 0.4 } },
  { id: 'reed-pike',   name: 'Reed Pike',    body: '#5da653', belly: '#e6f2c8', fin: '#2f6b3a', stripe: '#dff0a8', shape: 'long',   size: 1.15, weightKg: [1.2, 3.4],  valuePerKg: 13, fight: 0.95,
    spots: { shallows: 0.4, reeds: 3, kelp: 1.2, deep: 0.8 }, phases: { morning: 2, noon: 1, golden: 2, dusk: 0.6 }, baits: { worm: 1, shrimp: 1.6, glow: 0.8 } },
  { id: 'coral-trout', name: 'Coral Trout',  body: '#ff7d6b', belly: '#ffe3d3', fin: '#c73e54', stripe: '#fff0e0', shape: 'trout',  size: 1.0,  weightKg: [0.8, 2.6],  valuePerKg: 20, fight: 1.05,
    spots: { shallows: 0.6, reeds: 1.4, kelp: 1.6, deep: 2.2 }, phases: { morning: 1.6, noon: 0.8, golden: 2, dusk: 0.8 }, baits: { worm: 0.8, shrimp: 2.6, glow: 0.7 } },
  { id: 'brass-carp',  name: 'Brass Carp',   body: '#d99a2b', belly: '#ffe9b0', fin: '#9c6414', stripe: '#fff6d8', shape: 'round',  size: 1.3,  weightKg: [2.0, 5.2],  valuePerKg: 11, fight: 1.15,
    spots: { shallows: 1.2, reeds: 1.6, kelp: 1.4, deep: 1.8 }, phases: { morning: 1, noon: 2, golden: 1.4, dusk: 0.8 }, baits: { worm: 1.6, shrimp: 2, glow: 0.5 } },
  { id: 'silver-dace', name: 'Silver Dace',  body: '#cfe8f2', belly: '#ffffff', fin: '#7fb6cc', stripe: '#5d93ad', shape: 'slim',   size: 0.65, weightKg: [0.2, 0.6],  valuePerKg: 16, fight: 0.45,
    spots: { shallows: 2.4, reeds: 1.2, kelp: 0.7, deep: 0.5 }, phases: { morning: 1.4, noon: 2.2, golden: 1, dusk: 0.4 }, baits: { worm: 2.2, shrimp: 0.8, glow: 0.6 } },
  { id: 'moon-eel',    name: 'Moon Eel',     body: '#6a5acd', belly: '#cfc6ff', fin: '#463a8f', stripe: '#e8e2ff', shape: 'eel',    size: 1.25, weightKg: [0.9, 2.8],  valuePerKg: 24, fight: 1.1,
    spots: { shallows: 0.3, reeds: 1.2, kelp: 1.0, deep: 2.4 }, phases: { morning: 0.1, noon: 0.05, golden: 0.7, dusk: 3 }, baits: { worm: 0.7, shrimp: 1, glow: 2.6 } },
  { id: 'lantern-bass', name: 'Lantern Bass', body: '#2ea88a', belly: '#d8ffe9', fin: '#14665a', stripe: '#ffe93e', shape: 'trout', size: 1.2,  weightKg: [1.6, 4.2],  valuePerKg: 18, fight: 1.3,
    spots: { shallows: 0.5, reeds: 1.5, kelp: 1.8, deep: 2.4 }, phases: { morning: 0.8, noon: 0.7, golden: 2.2, dusk: 1.6 }, baits: { worm: 0.8, shrimp: 1.8, glow: 1.8 } },
  { id: 'sunspill-koi', name: 'Sunspill Koi', body: '#ffffff', belly: '#fff6e0', fin: '#ff9a3e', stripe: '#ff5d3e', shape: 'koi',   size: 1.45, weightKg: [2.6, 5.8],  valuePerKg: 26, fight: 1.45, legendary: true,
    spots: { shallows: 0.02, reeds: 0.2, kelp: 0.6, deep: 2.5 }, phases: { morning: 0.02, noon: 0.02, golden: 0.5, dusk: 2.5 }, baits: { worm: 0.05, shrimp: 0.25, glow: 1.2 } },
  { id: 'amber-goby',  name: 'Amber Goby',   body: '#f2a541', belly: '#ffe8c8', fin: '#b96a1e', stripe: '#8a4d12', shape: 'round',  size: 0.6,  weightKg: [0.2, 0.7],  valuePerKg: 15, fight: 0.5,
    spots: { shallows: 2.6, reeds: 1, kelp: 0.6, deep: 0.3 }, phases: { morning: 1.8, noon: 1.6, golden: 0.8, dusk: 0.3 }, baits: { worm: 2.4, shrimp: 0.9, glow: 0.4 } },
  { id: 'pearl-mullet', name: 'Pearl Mullet', body: '#e8d8e8', belly: '#ffffff', fin: '#b88ac0', stripe: '#ff9ecb', shape: 'slim',   size: 0.85, weightKg: [0.4, 1.2],  valuePerKg: 17, fight: 0.7,
    spots: { shallows: 1.8, reeds: 1.4, kelp: 1.2, deep: 0.6 }, phases: { morning: 1.2, noon: 2.4, golden: 1.2, dusk: 0.5 }, baits: { worm: 1.4, shrimp: 1.6, glow: 0.6 } },
  { id: 'kelp-snapper', name: 'Kelp Snapper', body: '#1f9e8a', belly: '#d8ffe9', fin: '#c73e54', stripe: '#ffe93e', shape: 'trout',  size: 1.15, weightKg: [1.4, 3.8],  valuePerKg: 21, fight: 1.2,
    spots: { shallows: 0.3, reeds: 1, kelp: 3.2, deep: 1.4 }, phases: { morning: 1, noon: 1.2, golden: 2, dusk: 1 }, baits: { worm: 0.7, shrimp: 2.4, glow: 0.9 } },
  { id: 'ember-char',  name: 'Ember Char',   body: '#e85d2a', belly: '#ffd9b0', fin: '#7a2a12', stripe: '#ffd23e', shape: 'trout',  size: 1.05, weightKg: [0.9, 2.9],  valuePerKg: 22, fight: 1.15,
    spots: { shallows: 0.4, reeds: 0.8, kelp: 1.6, deep: 2 }, phases: { morning: 0.8, noon: 0.6, golden: 2.6, dusk: 1.2 }, baits: { worm: 0.6, shrimp: 2.2, glow: 1.2 } },
  { id: 'violet-catfish', name: 'Violet Catfish', body: '#7a5aa8', belly: '#e2d4ff', fin: '#463a6b', stripe: '#c9b3ff', shape: 'round', size: 1.35, weightKg: [2.2, 5.6], valuePerKg: 15, fight: 1.25,
    spots: { shallows: 0.6, reeds: 1.4, kelp: 1.2, deep: 2.2 }, phases: { morning: 0.3, noon: 0.2, golden: 0.8, dusk: 2.8 }, baits: { worm: 1.8, shrimp: 1.4, glow: 1.6 } },
  { id: 'ghost-minnow', name: 'Ghost Minnow', body: '#d8fbff', belly: '#ffffff', fin: '#7fe0f2', stripe: '#35c4dc', shape: 'slim',   size: 0.55, weightKg: [0.15, 0.5], valuePerKg: 28, fight: 0.6,
    spots: { shallows: 0.8, reeds: 1, kelp: 1.4, deep: 1.8 }, phases: { morning: 0.05, noon: 0.05, golden: 0.6, dusk: 3 }, baits: { worm: 0.4, shrimp: 0.7, glow: 3 } },
];

// Fight personalities: every species pulls differently, so the tension
// game must be re-read per fish instead of memorised once.
// warn: telegraph seconds before the surge; surge: surge duration;
// surgeMult: tension-rise multiplier while surging (holding = danger);
// interval: base seconds between surges; jump: leap height px;
// slackDrift: extra tension decay/s when released (eel shakes slack);
// verb/hint: the readable label shown in-frame during the fight.
export const FIGHT_PERSONALITIES = {
  'sun-perch':    { verb: 'darts',    tag: 'quick darts',    hint: 'short sharp darts',        warn: 0.55, surge: 0.55, surgeMult: 1.5, interval: 2.6, jump: 66,  slackDrift: 0 },
  'reed-pike':    { verb: 'lunges',   tag: 'sudden lunges',  hint: 'it lunges without warning', warn: 0.42, surge: 0.7,  surgeMult: 2.7, interval: 2.3, jump: 38,  slackDrift: 0 },
  'coral-trout':  { verb: 'rolls',    tag: 'rolling runs',   hint: 'it rolls and runs sideways', warn: 0.62, surge: 0.8,  surgeMult: 1.9, interval: 2.5, jump: 82,  slackDrift: 0.03 },
  'brass-carp':   { verb: 'hauls',    tag: 'steady haul',    hint: 'a slow, heavy, steady haul', warn: 0.9,  surge: 1.25, surgeMult: 1.5, interval: 3.3, jump: 24,  slackDrift: 0 },
  'silver-dace':  { verb: 'flutters', tag: 'nervous flutter', hint: 'fast nervous flutters',    warn: 0.5,  surge: 0.45, surgeMult: 1.3, interval: 2.1, jump: 52,  slackDrift: 0.02 },
  'moon-eel':     { verb: 'zigzags',  tag: 'zigzag slack',   hint: 'zigzags shake the line slack', warn: 0.6, surge: 0.75, surgeMult: 1.35, interval: 2.4, jump: 14, slackDrift: 0.16 },
  'lantern-bass': { verb: 'leaps',    tag: 'big leaps',      hint: 'it leaps clear of the water', warn: 0.66, surge: 0.8,  surgeMult: 2.1, interval: 2.6, jump: 132, slackDrift: 0 },
  'sunspill-koi': { verb: 'surges',   tag: 'surge waves',    hint: 'rolling surge waves',      warn: 0.8,  surge: 1.1,  surgeMult: 2.4, interval: 2.4, jump: 96,  slackDrift: 0.02 },
  'amber-goby':   { verb: 'hops',     tag: 'bottom hops',    hint: 'it hops along the bottom',  warn: 0.5,  surge: 0.5,  surgeMult: 1.4, interval: 2.4, jump: 30,  slackDrift: 0.02 },
  'pearl-mullet': { verb: 'skims',    tag: 'surface skims',  hint: 'it skims the surface',      warn: 0.55, surge: 0.6,  surgeMult: 1.6, interval: 2.2, jump: 74,  slackDrift: 0 },
  'kelp-snapper': { verb: 'dives',    tag: 'kelp dives',     hint: 'it dives for the kelp',     warn: 0.6,  surge: 0.9,  surgeMult: 2.2, interval: 2.5, jump: 44,  slackDrift: 0 },
  'ember-char':   { verb: 'flares',   tag: 'ember flares',   hint: 'short hot flares',          warn: 0.5,  surge: 0.7,  surgeMult: 2.0, interval: 2.3, jump: 88,  slackDrift: 0.02 },
  'violet-catfish': { verb: 'sinks',  tag: 'deep sink',      hint: 'it sinks and sulks deep',   warn: 0.95, surge: 1.3,  surgeMult: 1.6, interval: 3.4, jump: 16,  slackDrift: 0.05 },
  'ghost-minnow': { verb: 'flickers', tag: 'ghost flicker',  hint: 'it flickers side to side',  warn: 0.45, surge: 0.45, surgeMult: 1.5, interval: 2.0, jump: 58,  slackDrift: 0.08 },
};

export function personalityFor(species) {
  return FIGHT_PERSONALITIES[species.id] || FIGHT_PERSONALITIES['sun-perch'];
}

// Species a lit Pier Lantern calls in during golden hour and dusk.
export const LANTERN_SPECIES = ['lantern-bass', 'moon-eel', 'sunspill-koi', 'ghost-minnow', 'violet-catfish'];
export function lanternAffinity(speciesId, phaseId, lanternLevel) {
  if (!lanternLevel || (phaseId !== 'golden' && phaseId !== 'dusk')) return 1;
  return LANTERN_SPECIES.includes(speciesId) ? 1 + 0.35 * lanternLevel : 1;
}

// Affinity, made readable: the species this spot + phase + bait favours
// most right now (same multipliers the bite roll uses, lantern included).
export function likelySpecies(spotId, phaseId, baitId, lanternLevel) {
  let best = SPECIES[0], bestW = -1;
  for (const s of SPECIES) {
    const w = (s.spots[spotId] || 0.01) * (s.phases[phaseId] || 0.01) * (s.baits[baitId] || 0.01)
      * lanternAffinity(s.id, phaseId, lanternLevel || 0);
    if (w > bestW) { bestW = w; best = s; }
  }
  return best;
}

export function speciesById(id) { return SPECIES.find((s) => s.id === id); }
