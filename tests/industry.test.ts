import { beforeEach, expect, test } from 'vitest';
import { economy } from '../src/systems/economy/EconomySystem';
import { IndustrySystem } from '../src/systems/industry/IndustrySystem';

const me = 'country:DZA';
beforeEach(() => { economy.resetState(); economy.customize(me, 4e7, 2e11); });

test('money arrives, builds and raises the income', () => {
  const s = new IndustrySystem();
  s.open(me); s.open(me);
  const start = s.money(me), income = s.income(me);
  expect(start).toBeGreaterThan(0);
  expect(s.build(me, 'factories')).toBe(true);
  expect(s.money(me)).toBeLessThan(start);
  expect(s.income(me)).toBeGreaterThan(income);
  expect(economy.get(me)!.debt).toBe(0);
});
test('no building without money, and purchases borrow only what is missing', () => {
  const s = new IndustrySystem();
  expect(s.build(me, 'farms')).toBe(false);
  s.open(me);
  economy.charge(me, 1);
  expect(s.money(me)).toBe(0);
  expect(economy.get(me)!.debt).toBeGreaterThan(0);
});
