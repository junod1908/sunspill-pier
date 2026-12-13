// Sunspill Pier — static game data: species, spots, bait, shop, day phases.
// One job: describe WHAT exists. No behaviour lives here.

export const WORLD = {
  width: 1280,
  height: 720,
  waterY: 368,          // surface line of the lake
  pierDeckY: 392,       // where the fisher stands
  fisherX: 178,
  rodTipX: 318,
  rodTipY: 196,
  daySeconds: 300,      // one full fishing day, morning to dusk
  goalCoins: 180,
  goalSpeciesId: 'sunspill-koi',
};

export const PHASES = [
  { id: 'morning', name: 'Morning',     skyTop: '#7fd4ff', skyLow: '#e8fbff', sun: '#fff3a6', water: '#1fb6c9', waterDeep: '#0b7f9e' },
  { id: 'noon',    name: 'Noon',        skyTop: '#4db8ff', skyLow: '#dff6ff', sun: '#fffbe0', water: '#14a8c4', waterDeep: '#08708f' },
  { id: 'golden',  name: 'Golden Hour', skyTop: '#ffb35c', skyLow: '#fff0c2', sun: '#ffd23e', water: '#1aa7b8', waterDeep: '#0a6d8c' },
  { id: 'dusk',    name: 'Dusk',        skyTop: '#7a6fd0', skyLow: '#ffb37a', sun: '#ff9a3e', water: '#17839f', waterDeep: '#075a78' },
];

export const SPOTS = [
  { id: 'shallows', name: 'Pier Shallows', key: '1', x: 452, depth: 'shallow', hint: 'small, eager fish' },
  { id: 'reeds',    name: 'Reed Bend',     key: '2', x: 684, depth: 'mid',     hint: 'pike hide in reeds' },
  { id: 'deep',     name: 'Deep Buoy',     key: '3', x: 918, depth: 'deep',    hint: 'big fish, long casts' },
];

export const BAITS = [
  { id: 'worm',   name: 'Worm',      key: 'Q', color: '#e56b8c', hint: 'reliable all-rounder' },
  { id: 'shrimp', name: 'Shrimp',    key: 'W', color: '#ff8a3d', hint: 'trout & carp love it' },
  { id: 'glow',   name: 'Glow Lure', key: 'E', color: '#ffe93e', hint: 'calls rare dusk fish' },
];

// weightKg: [min,max]; value: coins per kg (rounded, min 4).
// spots/phases/baits: affinity multipliers — reading them is the game.
export const SPECIES = [
  { id: 'sun-perch',   name: 'Sun Perch',    body: '#ffc93e', belly: '#fff3c4', fin: '#ff8a3d', stripe: '#e56b2d', shape: 'round',  size: 0.75, weightKg: [0.3, 0.9],  valuePerKg: 14, fight: 0.55,
    spots: { shallows: 3, reeds: 1, deep: 0.3 }, phases: { morning: 2, noon: 2, golden: 1, dusk: 0.3 }, baits: { worm: 2, shrimp: 1, glow: 0.4 } },
  { id: 'reed-pike',   name: 'Reed Pike',    body: '#5da653', belly: '#e6f2c8', fin: '#2f6b3a', stripe: '#dff0a8', shape: 'long',   size: 1.15, weightKg: [1.2, 3.4],  valuePerKg: 13, fight: 0.95,
    spots: { shallows: 0.4, reeds: 3, deep: 0.8 }, phases: { morning: 2, noon: 1, golden: 2, dusk: 0.6 }, baits: { worm: 1, shrimp: 1.6, glow: 0.8 } },
  { id: 'coral-trout', name: 'Coral Trout',  body: '#ff7d6b', belly: '#ffe3d3', fin: '#c73e54', stripe: '#fff0e0', shape: 'trout',  size: 1.0,  weightKg: [0.8, 2.6],  valuePerKg: 20, fight: 1.05,
    spots: { shallows: 0.6, reeds: 1.4, deep: 2.2 }, phases: { morning: 1.6, noon: 0.8, golden: 2, dusk: 0.8 }, baits: { worm: 0.8, shrimp: 2.6, glow: 0.7 } },
  { id: 'brass-carp',  name: 'Brass Carp',   body: '#d99a2b', belly: '#ffe9b0', fin: '#9c6414', stripe: '#fff6d8', shape: 'round',  size: 1.3,  weightKg: [2.0, 5.2],  valuePerKg: 11, fight: 1.15,
    spots: { shallows: 1.2, reeds: 1.6, deep: 1.8 }, phases: { morning: 1, noon: 2, golden: 1.4, dusk: 0.8 }, baits: { worm: 1.6, shrimp: 2, glow: 0.5 } },
  { id: 'silver-dace', name: 'Silver Dace',  body: '#cfe8f2', belly: '#ffffff', fin: '#7fb6cc', stripe: '#5d93ad', shape: 'slim',   size: 0.65, weightKg: [0.2, 0.6],  valuePerKg: 16, fight: 0.45,
    spots: { shallows: 2.4, reeds: 1.2, deep: 0.5 }, phases: { morning: 1.4, noon: 2.2, golden: 1, dusk: 0.4 }, baits: { worm: 2.2, shrimp: 0.8, glow: 0.6 } },
  { id: 'moon-eel',    name: 'Moon Eel',     body: '#6a5acd', belly: '#cfc6ff', fin: '#463a8f', stripe: '#e8e2ff', shape: 'eel',    size: 1.25, weightKg: [0.9, 2.8],  valuePerKg: 24, fight: 1.1,
    spots: { shallows: 0.3, reeds: 1.2, deep: 2.4 }, phases: { morning: 0.1, noon: 0.05, golden: 0.7, dusk: 3 }, baits: { worm: 0.7, shrimp: 1, glow: 2.6 } },
  { id: 'lantern-bass', name: 'Lantern Bass', body: '#2ea88a', belly: '#d8ffe9', fin: '#14665a', stripe: '#ffe93e', shape: 'trout', size: 1.2,  weightKg: [1.6, 4.2],  valuePerKg: 18, fight: 1.3,
    spots: { shallows: 0.5, reeds: 1.5, deep: 2.4 }, phases: { morning: 0.8, noon: 0.7, golden: 2.2, dusk: 1.6 }, baits: { worm: 0.8, shrimp: 1.8, glow: 1.8 } },
  { id: 'sunspill-koi', name: 'Sunspill Koi', body: '#ffffff', belly: '#fff6e0', fin: '#ff9a3e', stripe: '#ff5d3e', shape: 'koi',   size: 1.45, weightKg: [2.6, 5.8],  valuePerKg: 26, fight: 1.45, legendary: true,
    spots: { shallows: 0.02, reeds: 0.2, deep: 2.5 }, phases: { morning: 0.02, noon: 0.02, golden: 0.5, dusk: 2.5 }, baits: { worm: 0.05, shrimp: 0.25, glow: 1.2 } },
];

export const SHOP_ITEMS = [
  { id: 'buy-worm',   name: 'Worms x5',      price: 10,  desc: '+5 worm bait' },
  { id: 'buy-shrimp', name: 'Shrimp x3',     price: 18,  desc: '+3 shrimp bait' },
  { id: 'buy-glow',   name: 'Glow Lures x2', price: 30,  desc: '+2 glow lures' },
  { id: 'buy-coffee', name: 'Pier Coffee',   price: 12,  desc: '+40 energy now' },
  { id: 'buy-rod',    name: 'Rod Upgrade',   price: 60,  desc: 'longer cast, gentler tension' },
  { id: 'buy-line',   name: 'Strong Line',   price: 50,  desc: 'line snaps much later' },
];

export function speciesById(id) { return SPECIES.find((s) => s.id === id); }
export function spotById(id) { return SPOTS.find((s) => s.id === id); }
export function baitById(id) { return BAITS.find((b) => b.id === id); }
