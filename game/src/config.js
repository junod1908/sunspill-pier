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
  { id: 'shallows', name: 'Pier Shallows', key: '1', x: 452, depth: 'shallow', hint: 'small eager fish' },
  { id: 'reeds',    name: 'Reed Bend',     key: '2', x: 684, depth: 'mid',     hint: 'pike in the reeds' },
  { id: 'deep',     name: 'Deep Buoy',     key: '3', x: 918, depth: 'deep',    hint: 'big fish, long cast' },
];

export const BAITS = [
  { id: 'worm',   name: 'Worm',      key: 'Q', color: '#e56b8c', hint: 'reliable all-rounder' },
  { id: 'shrimp', name: 'Shrimp',    key: 'W', color: '#ff8a3d', hint: 'trout & carp love it' },
  { id: 'glow',   name: 'Glow Lure', key: 'E', color: '#ffe93e', hint: 'calls rare dusk fish' },
];


export const SHOP_ITEMS = [
  { id: 'buy-worm',   name: 'Worms x5',      price: 10,  desc: '+5 worm bait' },
  { id: 'buy-shrimp', name: 'Shrimp x3',     price: 18,  desc: '+3 shrimp bait' },
  { id: 'buy-glow',   name: 'Glow Lures x2', price: 30,  desc: '+2 glow lures' },
  { id: 'buy-coffee', name: 'Pier Coffee',   price: 12,  desc: '+40 energy now' },
  { id: 'buy-rod',    name: 'Rod Upgrade',   price: 60,  desc: 'longer cast, gentler tension' },
  { id: 'buy-line',   name: 'Strong Line',   price: 50,  desc: 'line snaps much later' },
];

export function spotById(id) { return SPOTS.find((s) => s.id === id); }
export function baitById(id) { return BAITS.find((b) => b.id === id); }
