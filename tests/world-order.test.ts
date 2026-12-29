import { beforeEach, expect, test } from 'vitest';
import { diplomacy } from '../src/systems/diplomacy/DiplomacySystem';
import { economy } from '../src/systems/economy/EconomySystem';
import { military } from '../src/systems/military/MilitarySystem';
import { territory } from '../src/systems/territory/TerritorySystem';
import { war } from '../src/systems/war/WarSystem';
import { WorldOrderSystem, AI_WAR_DAYS, AI_STEP_DAYS, FORGIVE_DAYS } from '../src/systems/territory/WorldOrderSystem';
import { OccupationSystem, INTEGRATE_DAYS } from '../src/systems/territory/OccupationSystem';

beforeEach(() => {
  for (const s of [diplomacy, economy, military, territory]) s.resetState();
  diplomacy.initializeCountries(['big', 'small', 'me']);
  economy.customize('big', 1e8, 1e11); economy.customize('small', 1e6, 1e8); economy.customize('me', 1e7, 1e9);
});

test('annexation brings sanctions that are lifted when the land is returned', () => {
  const w = new WorldOrderSystem();
  territory.annex('small', 'me'); w.update();
  expect(diplomacy.get('big', 'me').sanctionsBy).toContain('big');
  territory.release('small'); w.update();
  expect(diplomacy.get('big', 'me').sanctionsBy).toHaveLength(0);
});
test('sanctions end after two quiet years even if the land is kept', () => {
  const w = new WorldOrderSystem();
  territory.annex('small', 'me');
  for (let i = 0; i <= FORGIVE_DAYS + 1; i++) w.update();
  expect(diplomacy.get('big', 'me').sanctionsBy).toHaveLength(0);
});
test('a large power takes a small neighbour after a year', () => {
  const w = new WorldOrderSystem();
  w.player = () => 'me';
  w.centers = () => [{ id: 'big', center: [0, 0] }, { id: 'small', center: [1, 1] }, { id: 'me', center: [2, 2] }];
  for (let i = 0; i < AI_WAR_DAYS; i++) w.update();
  expect(territory.ownerOf('small')).toBe('big');
  expect(territory.ownerOf('me')).toBe('me');
});
test('guarded land is integrated and then no longer revolts', () => {
  const o = new OccupationSystem();
  territory.annex('small', 'me'); military.recruit('me', [0, 0], 'small');
  for (let i = 0; i < INTEGRATE_DAYS; i++) o.update();
  expect(o.integrated('small')).toBe(true);
  military.dismiss('me', 'small');
  for (let i = 0; i < 400; i++) o.update();
  expect(territory.ownerOf('small')).toBe('me');
});
test('a computer war takes a country one province at a time', () => {
  territory.resetState();
  diplomacy.initializeCountries(['country:FRA', 'country:DZA']);
  economy.customize('country:FRA', 1e8, 1e12); economy.customize('country:DZA', 1e6, 1e8);
  const w = new WorldOrderSystem();
  w.occupy = (attacker, target) => war.occupy(attacker, target) !== null;
  w.centers = () => [{ id: 'country:FRA', center: [0, 0] }, { id: 'country:DZA', center: [1, 1] }];
  for (let i = 0; i < AI_WAR_DAYS; i++) w.update();
  expect(Object.values(territory.regions())).toEqual(['country:FRA']);
  expect(territory.ownerOf('country:DZA')).toBe('country:DZA');
  for (let i = 0; i < AI_STEP_DAYS; i++) w.update();
  expect(Object.values(territory.regions())).toHaveLength(2);
});
