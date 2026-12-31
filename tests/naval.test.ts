import { beforeEach, expect, test } from 'vitest';
import { army } from '../src/systems/army/ArmySystem';
import { arsenal } from '../src/systems/arsenal/ArsenalSystem';
import { chronicle } from '../src/systems/chronicle/ChronicleSystem';
import { economy } from '../src/systems/economy/EconomySystem';
import { events, EVENT_DAYS } from '../src/systems/events/EventsSystem';
import { military } from '../src/systems/military/MilitarySystem';
import { coastal, naval } from '../src/systems/naval/NavalSystem';
import { war } from '../src/systems/war/WarSystem';

const ME = 'country:DZA', FOE = 'country:ESP';
beforeEach(() => {
  for (const s of [army, arsenal, chronicle, economy, military, naval, war]) s.resetState();
  economy.customize(ME, 4e7, 2e10); economy.customize(FOE, 4e7, 1e11);
  naval.player = events.player = () => ME;
});

test('landlocked countries have no fleets and nothing happens in peace', () => {
  expect(coastal('country:CHE')).toBe(false);
  expect(naval.fleets('country:CHE')).toBe(0);
  expect(naval.engage(FOE)).toBeNull();
});
test('a battle costs the loser a fleet and the fleet must refit', () => {
  const atWar = war.atWar, wars = war.allWars;
  war.atWar = () => true;
  military.sink(ME);
  for (let i = 0; i < 3; i++) military.build(ME, 'navy');
  for (let d = 1; d <= 200; d++) military.update({ date: '2027-01-01' });
  const before = naval.fleets(ME) + naval.fleets(FOE);
  expect(naval.fleets(ME)).toBe(3);
  expect(naval.engage(FOE)).not.toBeNull();
  expect(naval.fleets(ME) + naval.fleets(FOE)).toBe(before - 1);
  expect(naval.engage(FOE)).toBeNull();
  war.atWar = atWar; war.allWars = wars;
});
test('events reach the log', () => {
  events.update({ day: EVENT_DAYS } as never);
  expect(chronicle.all().length).toBe(1);
});
test('saved games bring back armies, orders and the sea', () => {
  military.recruit(ME, [0, 0]);
  const id = military.all()[0]!.id;
  army.recruit(ME, id, 'special');
  army.spy(ME, FOE);
  const systems = [army, military, naval];
  const saved = JSON.parse(JSON.stringify(systems.map((s) => s.saveState())));
  systems.forEach((s) => s.resetState());
  systems.forEach((s, i) => s.loadState(saved[i]));
  expect(army.soldiers(id)).toBe(12000);
  expect(army.known(FOE)).toBe(true);
  expect(military.all().length).toBe(1);
});
