import { expect, test } from 'vitest';
import { army } from '../src/systems/army/ArmySystem';
import { chronicle } from '../src/systems/chronicle/ChronicleSystem';
import { economy } from '../src/systems/economy/EconomySystem';
import { DECISION_DAYS, DecisionSystem } from '../src/systems/events/DecisionSystem';
import { military } from '../src/systems/military/MilitarySystem';

test('armies that keep winning rise in rank and keep it through a save', () => {
  military.resetState(); army.resetState();
  military.recruit('me', [0, 0]);
  const unit = military.all()[0]!;
  for (let i = 0; i < 3; i++) army.honour([unit]);
  expect(army.rank(unit.id)).toBe(1);
  expect(army.bonus([unit])).toBe(1);
  const saved = JSON.parse(JSON.stringify(army.saveState()));
  army.resetState(); army.loadState(saved);
  expect(army.victoriesOf(unit.id)).toBe(3);
});

test('a decision waits for an answer and pays what it says', () => {
  chronicle.resetState();
  const decisions = new DecisionSystem();
  decisions.player = () => 'me';
  const { get, earn, charge, develop } = economy;
  economy.get = (() => ({ gdp: { nominal: 100 } })) as never;
  economy.earn = (() => true) as never; economy.charge = (() => true) as never; economy.develop = (() => true) as never;
  decisions.update({ day: DECISION_DAYS, date: '2026-05-16' } as never);
  expect(!!decisions.pending()).toBe(true);
  expect(decisions.choose(0)).toBe(true);
  expect(!!decisions.pending()).toBe(false);
  Object.assign(economy, { get, earn, charge, develop });
});

test('the same headline is not repeated within half a year', () => {
  chronicle.resetState();
  chronicle.addOnce({ category: 'crisis', title: 'حصار بحري على {a}', a: 'x' });
  chronicle.addOnce({ category: 'crisis', title: 'حصار بحري على {a}', a: 'x' });
  chronicle.addOnce({ category: 'crisis', title: 'حصار بحري على {a}', a: 'y' });
  expect(chronicle.all()).toHaveLength(2);
});
