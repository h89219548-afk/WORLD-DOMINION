import { beforeEach, expect, test } from 'vitest';
import { military } from '../src/systems/military/MilitarySystem';
import { territory } from '../src/systems/territory/TerritorySystem';
import { OccupationSystem, REVOLT_DAYS } from '../src/systems/territory/OccupationSystem';

beforeEach(() => { military.resetState(); territory.resetState(); military.militia = () => 1; });

test('an air wing enters service only after 90 days', () => {
  military.build('a', 'air');
  for (let i = 0; i < 89; i++) military.update();
  expect(military.forces('a').air).toBe(0);
  military.update();
  expect(military.forces('a').air).toBe(1);
});
test('orders count toward the limit and survive a save', () => {
  for (let i = 0; i < 10; i++) expect(military.build('a', 'air')).toBe(true);
  expect(military.build('a', 'air')).toBe(false);
  military.loadState(JSON.parse(JSON.stringify(military.saveState())));
  expect(military.pending('a', 'air')).toBe(10);
});
test('a larger militia needs more attackers', () => {
  military.militia = () => 3;
  for (let i = 0; i < 4; i++) military.recruit('a', [0, 0], 'b');
  expect(military.garrison('b', 'b')).toBe(3);
  expect(military.attack('a', 'b', 'b')).toBe(true);
});
test('unguarded land revolts, guarded land does not', () => {
  const o = new OccupationSystem();
  territory.annex('b', 'a'); territory.annex('c', 'a');
  military.recruit('a', [0, 0], 'c');
  for (let i = 0; i < REVOLT_DAYS; i++) o.update();
  expect(territory.ownerOf('b')).toBe('b');
  expect(territory.ownerOf('c')).toBe('a');
});
test('an unguarded province revolts, a guarded one stays', () => {
  const o = new OccupationSystem();
  territory.setRegion('country:DZA', 0, 'a'); territory.setRegion('country:TUN', 0, 'a');
  military.recruit('a', [0, 0], 'country:TUN');
  for (let i = 0; i < REVOLT_DAYS; i++) o.update();
  expect(territory.regionOwner('country:DZA', 0)).toBe('country:DZA');
  expect(territory.regionOwner('country:TUN', 0)).toBe('a');
});
