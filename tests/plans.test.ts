import { expect, test } from 'vitest';
import { military, PLANS } from '../src/systems/military/MilitarySystem';

const front = (n: number) => {
  military.resetState();
  military.militia = () => 2;
  for (let i = 0; i < n; i++) military.recruit('me', [0, 0]);
  return military.all()[0]!.at;
};
const fight = (n: number, plan: (typeof PLANS)[keyof typeof PLANS]) => {
  const at = front(n);
  const won = military.attack('me', at, 'them', plan);
  return [won, military.all().length];
};

test('each plan trades strength needed against armies lost', () => {
  const { militia, hostile, bonus } = military;
  military.hostile = () => true; military.bonus = () => 0;
  expect(fight(3, PLANS.direct)).toEqual([true, 1]);
  expect(fight(3, PLANS.flank)).toEqual([false, 3]);
  expect(fight(4, PLANS.flank)).toEqual([true, 3]);
  expect(fight(2, PLANS.direct)).toEqual([false, 2]);
  expect(fight(2, PLANS.bombard)).toEqual([true, 1]);
  Object.assign(military, { militia, hostile, bonus });
});

test('the air war keeps a count of what each side lost', async () => {
  const { air } = await import('../src/systems/air/AirSystem');
  air.resetState();
  expect(air.tally('x')).toEqual({ wings: 0, armies: 0, theirWings: 0, theirArmies: 0 });
});
