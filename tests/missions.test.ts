import { expect, test } from 'vitest';
import { army } from '../src/systems/army/ArmySystem';
import { arsenal } from '../src/systems/arsenal/ArsenalSystem';
import { chronicle } from '../src/systems/chronicle/ChronicleSystem';
import { goals } from '../src/systems/goals/GoalsSystem';
import { military } from '../src/systems/military/MilitarySystem';

const ME = 'country:DZA';

test('a mission is completed once and kept in the save', () => {
  for (const s of [army, arsenal, chronicle, goals, military]) s.resetState();
  goals.player = () => ME;
  for (let i = 0; i < 5; i++) military.recruit(ME, [0, 0]);
  goals.update({ day: 10, date: '2026-01-11' } as never);
  goals.update({ day: 20, date: '2026-01-21' } as never);
  expect(chronicle.all().filter((e) => e.x === 'امتلك 5 جيوش')).toHaveLength(1);
  const saved = JSON.parse(JSON.stringify(goals.saveState()));
  goals.resetState(); goals.loadState(saved);
  expect(goals.missions(ME).find((m) => m.id === 'armies')!.done).toBe(true);
});

test('armies lost in battle take their soldiers and equipment with them', () => {
  for (const s of [army, arsenal, military]) s.resetState();
  arsenal.grant(ME, 0, 4);
  military.recruit(ME, [0, 0]); military.recruit(ME, [0, 0]);
  const tanks = () => army.stock(ME, ['tank']).reduce((n, e) => n + e.count, 0);
  expect(tanks()).toBe(400);
  army.casualties([military.all()[0]!]);
  expect(tanks()).toBe(200);
  expect(army.report[ME]).toEqual({ armies: 1, soldiers: 10000, equipment: { tank: 200 } });
});
