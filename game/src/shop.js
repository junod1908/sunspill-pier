// Shop rules, one job: what a purchase costs and what it changes.
// Gear prices tier up (Lv2 costs far more than Lv1, see config.js
// shopPrice) so mastery keeps a coin sink after the first upgrades.

import { SHOP_ITEMS, shopPrice } from './config.js';
import { say } from './state.js';
import { addPop } from './juice.js';

export function buyItem(state, juice, audio, itemId) {
  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) return;
  if ((itemId === 'buy-rod' && state.rodLevel >= 2) || (itemId === 'buy-line' && state.lineLevel >= 2)
    || (itemId === 'buy-lantern' && state.lanternLevel >= 2)) {
    say(state, 'Already maxed out.'); audio.denied(); return;
  }
  const price = shopPrice(item, state); // gear Lv2 costs more than Lv1
  if (state.coins < price) {
    say(state, `Need ${price} coins — catch more fish first.`); audio.denied(); return;
  }
  state.coins -= price;
  if (itemId === 'buy-worm') state.baitStock.worm += 5;
  if (itemId === 'buy-shrimp') state.baitStock.shrimp += 3;
  if (itemId === 'buy-glow') state.baitStock.glow += 2;
  if (itemId === 'buy-coffee') state.energy = Math.min(100, state.energy + 40);
  if (itemId === 'buy-rod') state.rodLevel += 1;
  if (itemId === 'buy-line') state.lineLevel += 1;
  if (itemId === 'buy-lantern') state.lanternLevel += 1;
  say(state, itemId === 'buy-lantern'
    ? `Pier Lantern Lv${state.lanternLevel} lit — golden & dusk fish bite faster!`
    : `Bought ${item.name}.`);
  addPop(juice, 512, 150, item.name, '#2f6b3a');
  audio.buy();
}
