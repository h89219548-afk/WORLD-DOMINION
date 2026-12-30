import { beforeEach, expect, test } from 'vitest';
import { army, armyName, BASE_SOLDIERS } from '../src/systems/army/ArmySystem';
import { arsenal } from '../src/systems/arsenal/ArsenalSystem';
import { economy } from '../src/systems/economy/EconomySystem';
import { military } from '../src/systems/military/MilitarySystem';

beforeEach(() => {
  for (const s of [army, arsenal, economy, military]) s.resetState();
  economy.customize('me', 4e7, 2e11);
});

test('soldiers belong to one army and never pass to a new one', () => {
  military.recruit('me', [0, 0]);
  const first = military.all()[0]!.id;
  expect(army.soldiers(first)).toBe(BASE_SOLDIERS);
  for (let i = 0; i < 4; i++) expect(army.recruit('me', first, 'special')).toBe(true);
  expect(army.soldiers(first)).toBe(BASE_SOLDIERS + 8000);
  expect(army.bonus(military.all())).toBe(2);
  military.destroy('me', 1); army.update();
  military.recruit('me', [0, 0]);
  expect(army.soldiers(military.all()[0]!.id)).toBe(BASE_SOLDIERS);
});
test('an army moves between provinces of one country', () => {
  military.spot = (_place, point, region) => ({ region: region ?? 0, point: region === 1 ? [10, 0] : point });
  military.recruit('me', [0, 0]);
  const u = military.all()[0]!;
  expect(military.move(u.id, 'me', [0, 0], 0)).toBe(false);
  expect(military.move(u.id, 'me', [0, 0], 1)).toBe(true);
  for (let d = 0; d < 10; d++) military.update();
  expect(military.all()[0]!.region).toBe(1);
  military.spot = () => undefined;
});
test('armies are numbered', () => { expect(armyName(6, (s) => s)).toBe('الجيش السادس'); expect(armyName(12, (s) => s)).toBe('الجيش 12'); });
