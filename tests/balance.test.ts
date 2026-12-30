import { beforeEach, expect, test } from 'vitest';
import { economy, population } from '../src/systems/economy/EconomySystem';
import { MilitarySystem } from '../src/systems/military/MilitarySystem';
import { NuclearSystem, STEPS, WARHEAD } from '../src/systems/nuclear/NuclearSystem';
import { diplomacy } from '../src/systems/diplomacy/DiplomacySystem';

beforeEach(() => { economy.resetState(); diplomacy.resetState(); });

test('integration moves part of an economy to the owner', () => {
  economy.customize('a', 1e7, 1e11); economy.customize('b', 2e7, 2e11);
  const before = economy.get('a')!.gdp.real, people = population(economy.get('a')!);
  expect(economy.absorb('b', 'a', 0.5)).toBe(true);
  expect(economy.get('a')!.gdp.real).toBeGreaterThan(before);
  expect(population(economy.get('a')!)).toBeGreaterThan(people);
  expect(economy.absorb('a', 'a', 0.5)).toBe(false);
});
test('an unpaid army shrinks to its core', () => {
  const m = new MilitarySystem();
  m.unitLimit = () => 30; m.broke = () => true;
  for (let i = 0; i < 30; i++) m.recruit('me', [0, 0]);
  for (let month = 0; month < 40; month++) m.update({ date: '2027-01-01' });
  expect(m.all().length).toBe(10);
});
test('warheads add defenders', () => {
  const n = new NuclearSystem();
  economy.customize('me', 4e7, 2e11);
  diplomacy.initializeCountries(['me']);
  for (const step of STEPS) { n.start('me'); for (let i = 0; i < step.days; i++) n.update(); }
  for (let w = 0; w < 3; w++) { n.start('me'); for (let i = 0; i < WARHEAD.days; i++) n.update(); }
  expect(n.guard('me')).toBe(1);
});
