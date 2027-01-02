import { expect, test } from 'vitest';
import { military } from '../src/systems/military/MilitarySystem';
import { operations } from '../src/systems/operations/OperationsSystem';
import { war } from '../src/systems/war/WarSystem';

test('a fleet travels to a strait, holds it and comes home', () => {
  military.resetState(); operations.resetState();
  const me = 'country:DZA';
  military.station(me, { air: 0, navy: 1 });
  expect(operations.deploy(me, 'navy', 'gibraltar', [3, 36.7])).toBe(true);
  expect(operations.deploy(me, 'navy', 'suez', [3, 36.7])).toBe(false);
  for (let day = 1; day <= 5; day++) operations.update({ day, date: '2027-01-02' });
  expect(operations.holder('gibraltar')).toBe(me);
  military.sink(me);
  operations.update({ day: 6, date: '2027-01-07' });
  expect(operations.all()).toHaveLength(0);
});

test('no strike without a war', () => {
  military.resetState(); operations.resetState();
  military.station('country:DZA', { air: 1, navy: 0 });
  expect(operations.strike('country:DZA', 'country:LBY', 'air', 'factory', 0)).toBeNull();
});

test('an enemy at war strikes back over time', () => {
  military.resetState(); operations.resetState();
  const { allWars, atWar } = war;
  war.allWars = () => [{ enemy: 'country:LBY', cause: '', date: '', day: 0, taken: 0, lost: 0 }];
  war.atWar = (id) => id === 'country:LBY';
  operations.player = () => 'country:DZA';
  military.station('country:LBY', { air: 3, navy: 0 });
  for (let month = 1; month <= 24 && !operations.lastStrike(); month++) operations.update({ day: month * 30, date: '2027-02-01' });
  expect(operations.lastStrike()?.owner).toBe('country:LBY');
  Object.assign(war, { allWars, atWar });
});
