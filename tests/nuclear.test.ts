import { beforeEach, expect, test } from 'vitest';
import { diplomacy } from '../src/systems/diplomacy/DiplomacySystem';
import { economy } from '../src/systems/economy/EconomySystem';
import { nuclear, STEPS } from '../src/systems/nuclear/NuclearSystem';

const me = 'country:DZ';
beforeEach(() => {
  for (const s of [diplomacy, economy, nuclear]) s.resetState();
  diplomacy.initializeCountries([me, 'country:US']);
  economy.customize(me, 4e7, 2e11); economy.customize('country:US', 3e8, 2e13);
});

test('the program runs step by step, then deters', () => {
  expect(nuclear.deters(me, 'country:US')).toBe(false);
  for (const step of STEPS) {
    expect(nuclear.start(me)).toBe(true);
    expect(nuclear.start(me)).toBe(false);
    for (let i = 0; i < step.days; i++) nuclear.update();
  }
  expect(nuclear.has(me)).toBe(true);
  expect(nuclear.deters(me, 'country:AA')).toBe(true);
  expect(diplomacy.get(me, 'country:US').score).toBeLessThanOrEqual(-30);
});
test('a save keeps the program', () => {
  nuclear.start(me);
  const saved = structuredClone(nuclear.saveState());
  nuclear.resetState(); nuclear.loadState(saved);
  expect(nuclear.of(me).daysLeft).toBe(STEPS[0].days);
});
