import { beforeEach, expect, test } from 'vitest';
import { ColdWarSystem, CLIENT } from '../src/systems/coldwar/ColdWarSystem';
import { diplomacy } from '../src/systems/diplomacy/DiplomacySystem';
import { economy } from '../src/systems/economy/EconomySystem';
import { territory } from '../src/systems/territory/TerritorySystem';

beforeEach(() => {
  for (const s of [diplomacy, economy, territory]) s.resetState();
  diplomacy.initializeCountries(['me', 'them', 'small']);
  economy.customize('me', 5e7, 3e12); economy.customize('them', 3e8, 2e13); economy.customize('small', 1e6, 1e10);
});

test('a pole opens the cold war and buys a client', () => {
  const c = new ColdWarSystem();
  expect(c.begin('me')).toBe(true);
  expect(c.rival()).toBe('them');
  while (c.influence('small') < CLIENT) expect(c.fund('me', 'small')).toBe(true);
  expect(c.clients('mine')).toEqual(['small']);
  expect(c.fund('me', 'them')).toBe(false);
});
test('the rival gains ground over the months and the save keeps it', () => {
  const c = new ColdWarSystem();
  c.player = () => 'me'; c.begin('me');
  for (let day = 30; day <= 600; day += 30) c.update({ day, date: '2027-01-01', speed: 1, paused: false });
  expect(c.influence('small')).toBeLessThanOrEqual(-CLIENT);
  const saved = structuredClone(c.saveState());
  c.resetState(); c.loadState(saved);
  expect(c.clients('theirs')).toEqual(['small']);
});
