import { expect, test } from 'vitest';
import { army } from '../src/systems/army/ArmySystem';
import { arsenal } from '../src/systems/arsenal/ArsenalSystem';
import { chronicle } from '../src/systems/chronicle/ChronicleSystem';
import { economy } from '../src/systems/economy/EconomySystem';
import { EVENT_DAYS, EventsSystem, RECENT } from '../src/systems/events/EventsSystem';
import { military } from '../src/systems/military/MilitarySystem';
import { war } from '../src/systems/war/WarSystem';

const ME = 'country:DZA';

test('small equipment losses add up and are reported', () => {
  for (const s of [army, arsenal, military]) s.resetState();
  arsenal.grant(ME, 0, 3);
  for (let i = 0; i < 6; i++) military.recruit(ME, [0, 0]);
  const tanks = () => army.stock(ME, ['tank']).reduce((n, e) => n + e.count, 0);
  const fall = () => { const u = military.all()[0]!; army.casualties([u]); military.destroy(ME, 1); };
  fall();
  expect(army.report[ME]!.equipment.tank).toBe(50);
  expect(tanks()).toBe(300);
  fall();
  expect(tanks()).toBe(200);
});

test('an event does not repeat before others have happened', () => {
  chronicle.resetState();
  const events = new EventsSystem();
  events.player = () => ME;
  const get = economy.get, develop = economy.develop, earn = economy.earn;
  economy.get = (() => ({ gdp: { nominal: 1 } })) as never;
  economy.develop = (() => true) as never;
  economy.earn = (() => true) as never;
  for (let i = 1; i <= 40; i++) events.update({ day: i * EVENT_DAYS, date: '2026-01-01' } as never);
  economy.get = get; economy.develop = develop; economy.earn = earn;
  const titles = chronicle.all().map((e) => e.title);
  expect(titles.every((t, i) => !titles.slice(i + 1, i + 1 + RECENT).includes(t))).toBe(true);
});

test('a declared war clears the protests still waiting', () => {
  war.resetState();
  const causes = war.causes;
  war.causes = () => ['العلاقات عدائية'];
  (war as unknown as { inbox: unknown[] }).inbox = [{ seq: 1, kind: 'dispute', enemy: 'country:LBY', text: 'تحتج عليك', date: '' }];
  expect(war.declare(ME, 'country:LBY')).toBe(true);
  war.causes = causes;
  expect(war.news().map((n) => n.kind)).toEqual(['war']);
});
