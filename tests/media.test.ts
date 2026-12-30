import { beforeEach, expect, test } from 'vitest';
import { economy } from '../src/systems/economy/EconomySystem';
import { MediaSystem } from '../src/systems/media/MediaSystem';
import { politics } from '../src/systems/politics/PoliticalSystem';

const me = 'country:DZA';
beforeEach(() => { economy.resetState(); politics.resetState(); economy.customize(me, 4e7, 2e11); });

test('propaganda lifts approval, costs belief and must wait', () => {
  const m = new MediaSystem();
  const before = politics.ensureCountry(me)!.government.approval;
  expect(m.propaganda(me)).toBe(true);
  expect(politics.get(me)!.government.approval).toBeGreaterThan(before);
  expect(m.of(me).credibility).toBe(52);
  expect(m.propaganda(me)).toBe(false);
});
test('censorship wears credibility down each month and the save keeps it', () => {
  const m = new MediaSystem();
  m.player = () => me;
  m.setPolicy(me, 'censored');
  for (let day = 30; day <= 180; day += 30) m.update({ day, date: '2027-01-01', speed: 1, paused: false });
  expect(m.of(me).credibility).toBe(36);
  expect(m.of(me).news.length).toBeGreaterThan(0);
  const saved = structuredClone(m.saveState());
  m.resetState(); m.loadState(saved);
  expect(m.of(me).policy).toBe('censored');
});
