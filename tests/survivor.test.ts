import { expect, test } from 'vitest';
import { military } from '../src/systems/military/MilitarySystem';

test('a won battle always leaves one attacking army standing', () => {
  military.resetState();
  const { militia, hostile, support } = military;
  military.militia = () => 3; military.hostile = () => true; military.support = () => 4;
  for (let i = 0; i < 2; i++) military.recruit('me', [0, 0]);
  expect(military.attack('me', military.all()[0]!.at, 'them')).toBe(true);
  expect(military.all()).toHaveLength(1);
  Object.assign(military, { militia, hostile, support });
});
