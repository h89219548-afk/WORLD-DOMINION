import { beforeEach, expect, test } from 'vitest';
import { economy } from '../src/systems/economy/EconomySystem';
import { EARLIEST, GoalsSystem } from '../src/systems/goals/GoalsSystem';
import { territory } from '../src/systems/territory/TerritorySystem';

const at = (day: number) => ({ day, date: '2027-01-01', speed: 1 as const, paused: false });
beforeEach(() => {
  economy.resetState(); territory.resetState();
  economy.customize('me', 5e7, 9e12); economy.customize('them', 3e8, 1e12);
});

test('wealth wins only after the first year', () => {
  const g = new GoalsSystem();
  g.player = () => 'me';
  g.update(at(30));
  expect(g.ending()).toBeNull();
  g.update(at(EARLIEST + 55));
  expect(g.ending()).toBe('wealth');
});
test('losing the whole country ends the game and the save keeps it', () => {
  const g = new GoalsSystem();
  g.player = () => 'me';
  territory.annex('me', 'them');
  g.update(at(1));
  expect(g.ending()).toBe('defeat');
  g.read();
  const saved = structuredClone(g.saveState());
  g.resetState(); g.loadState(saved);
  expect(g.ending()).toBe('defeat');
  expect(g.unread()).toBe(false);
});
