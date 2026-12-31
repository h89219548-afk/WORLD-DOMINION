import { expect, test } from 'vitest';
import { air } from '../src/systems/air/AirSystem';
import { army } from '../src/systems/army/ArmySystem';
import { chronicle } from '../src/systems/chronicle/ChronicleSystem';
import { economy } from '../src/systems/economy/EconomySystem';
import { military } from '../src/systems/military/MilitarySystem';
import { war } from '../src/systems/war/WarSystem';

const ME = 'country:DZA', FOE = 'country:LBY';

test('a strike needs a war and a wing, then has a cooldown and survives a save', () => {
  for (const s of [air, army, chronicle, economy, military, war]) s.resetState();
  air.player = () => ME;
  expect(air.strike(FOE)).toBeNull();
  const atWar = war.atWar, all = war.allWars;
  war.atWar = () => true;
  expect(air.strike(FOE)).toBeNull();
  military.build(ME, 'air');
  for (let day = 0; day < 90; day++) military.update();
  expect(air.wings(ME)).toBe(1);
  expect(air.strike(FOE)).toBe('bombed');
  expect(air.strike(FOE)).toBeNull();
  expect(air.wait(FOE)).toBe(30);
  expect(chronicle.all()[0]!.title).toBe('طائراتك قصفت {a}');
  const saved = JSON.parse(JSON.stringify(air.saveState()));
  air.resetState(); air.loadState(saved);
  expect(air.wait(FOE)).toBe(30);
  war.atWar = atWar; war.allWars = all;
});

test('far diplomacy is left out of the relevant news', () => {
  chronicle.resetState();
  chronicle.player = () => ME;
  chronicle.near = (id) => id === FOE;
  chronicle.add({ category: 'diplomacy', title: 'استقلال {a}', a: 'country:WSM' });
  expect(chronicle.unread).toBe(0);
  chronicle.add({ category: 'diplomacy', title: 'استقلال {a}', a: FOE });
  chronicle.add({ category: 'crisis', title: 'استقلال {a}', a: 'country:WSM' });
  expect(chronicle.unread).toBe(2);
  expect(chronicle.all().filter((e) => chronicle.relevant(e))).toHaveLength(2);
});
