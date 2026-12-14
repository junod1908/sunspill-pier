// Sunspill Pier — static game data: world, spots, bait, shop, day phases.
// Species (affinity + fight personalities) live in species.js.
// One job: describe WHAT exists. No behaviour lives here.

import { SPECIES, speciesById } from './species.js';
export { SPECIES, speciesById };

export const WORLD = {
  width: 1280,
  height: 720,
  waterY: 368,          // surface line of the lake
  pierDeckY: 392,       // where the fisher stands
  fisherX: 178,
  rodTipX: 318,
  rodTipY: 196,
  daySeconds: 300,      // one full fishing day, morning to dusk
  goalCoins: 240,
  masterCoins: 450,     // mastery tier past the goal: Master Angler
  legendCoins: 650,     // mastery tier past that: Pier Legend
  goalSpeciesId: 'sunspill-koi',
};

// Each phase owns a full bright palette (sky, sun, water, hills, HUD chip)
// so the four parts of the day read as four different moods at a glance.
export const PHASES = [
  { id: 'morning', name: 'Morning',     skyTop: '#6fcfff', skyLow: '#eafcff', sun: '#fff3a6', water: '#1fb6c9', waterDeep: '#0b7f9e', hill: '#b5e3c0', hillNear: '#7ed491', tree: '#4da65e', chip: '#bdeaff', chipInk: '#123a5c' },
  { id: 'noon',    name: 'Midday',      skyTop: '#35a8ff', skyLow: '#dff6ff', sun: '#fffbe0', water: '#12a5c9', waterDeep: '#07708f', hill: '#a8dcb8', hillNear: '#63c873', tree: '#2f9e57', chip: '#ffe93e', chipInk: '#123a5c' },
  { id: 'golden',  name: 'Golden Hour', skyTop: '#ffa04d', skyLow: '#fff0c2', sun: '#ffd23e', water: '#1aa7b8', waterDeep: '#0a6d8c', hill: '#cfe0a8', hillNear: '#93c46a', tree: '#5d9e4e', chip: '#ffb35c', chipInk: '#123a5c' },
  { id: 'dusk',    name: 'Dusk',        skyTop: '#8b7fe8', skyLow: '#ffc08a', sun: '#ff9a3e', water: '#1b93ad', waterDeep: '#0a6d8c', hill: '#b9b3e0', hillNear: '#7fae8e', tree: '#3e7d5a', chip: '#7a6fd0', chipInk: '#ffffff' },
];

export const SPOTS = [
  { id: 'shallows', name: 'Pier Shallows', key: '1', x: 452, depth: 'shallow', hint: 'small eager fish' },
  { id: 'reeds',    name: 'Reed Bend',     key: '2', x: 684, depth: 'mid',     hint: 'pike in the reeds' },
  { id: 'kelp',     name: 'Kelp Shelf',    key: '3', x: 806, depth: 'kelp',    hint: 'snapper in kelp' },
  { id: 'deep',     name: 'Deep Buoy',     key: '4', x: 918, depth: 'deep',    hint: 'big fish, long cast' },
];

export const BAITS = [
  { id: 'worm',   name: 'Worm',      key: 'Q', color: '#e56b8c', hint: 'reliable all-rounder' },
  { id: 'shrimp', name: 'Shrimp',    key: 'W', color: '#ff8a3d', hint: 'snapper & trout' },
  { id: 'glow',   name: 'Glow Lure', key: 'E', color: '#ffe93e', hint: 'calls rare dusk fish' },
];


export const SHOP_ITEMS = [
  { id: 'buy-worm',   name: 'Worms x5',      price: 10,  desc: '+5 worm bait' },
  { id: 'buy-shrimp', name: 'Shrimp x3',     price: 18,  desc: '+3 shrimp bait' },
  { id: 'buy-glow',   name: 'Glow Lures x2', price: 30,  desc: '+2 glow lures' },
  { id: 'buy-coffee', name: 'Pier Coffee',   price: 12,  desc: '+40 energy now' },
  { id: 'buy-rod',    name: 'Rod Upgrade',   price: 60,  price2: 115, desc: 'longer, gentler cast' },
  { id: 'buy-line',   name: 'Strong Line',   price: 50,  price2: 100, desc: 'snaps much later' },
  { id: 'buy-lantern', name: 'Pier Lantern', price: 45,  price2: 90,  desc: 'dusk bites faster' },
];

export function spotById(id) { return SPOTS.find((s) => s.id === id); }
export function baitById(id) { return BAITS.find((b) => b.id === id); }

// Gear prices tier up: Lv1 is the listed price, Lv2 costs price2 —
// maxing all three gear lines takes 460 coins of earnings, so the
// shop stays a real decision long after the first upgrades.
const GEAR_LEVEL = { 'buy-rod': 'rodLevel', 'buy-line': 'lineLevel', 'buy-lantern': 'lanternLevel' };
export function gearLevelOf(item, state) {
  const key = GEAR_LEVEL[item.id];
  return key ? state[key] : null;
}
export function shopPrice(item, state) {
  return gearLevelOf(item, state) === 1 ? item.price2 : item.price;
}
