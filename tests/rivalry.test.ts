import { beforeEach, expect, test } from 'vitest';
import { economy } from '../src/systems/economy/EconomySystem';
import { politics } from '../src/systems/politics/PoliticalSystem';
import { power } from '../src/systems/power/PowerSystem';
import { RivalrySystem } from '../src/systems/rivalry/RivalrySystem';

const me = 'country:DZA';
beforeEach(() => { economy.resetState(); politics.resetState(); power.resetState(); economy.customize(me, 4e7, 2e11); });

test('joining a party puts it in government and brings four generals', () => {
  const r = new RivalrySystem();
  const party = politics.ensureCountry(me)!.parties[2]!.id;
  expect(r.join(me, party)).toBe(true);
  expect(r.inPower(me)).toBe(true);
  expect(r.of(me)!.generals).toHaveLength(4);
  expect(r.join(me, party)).toBe(false);
});
test('rivals move every month, the player hits back and the save keeps it', () => {
  const r = new RivalrySystem();
  r.player = () => me;
  const parties = politics.ensureCountry(me)!.parties;
  r.join(me, parties[0]!.id);
  for (let day = 30; day <= 360; day += 30) r.update({ day, date: '2027-01-01', speed: 1, paused: false });
  expect(r.of(me)!.reports.length).toBeGreaterThan(0);
  const before = politics.get(me)!.parties[1]!.popularity;
  expect(r.attack(me, parties[1]!.id)).toBe(true);
  expect(politics.get(me)!.parties[1]!.popularity).toBeLessThan(before);
  expect(r.attack(me, parties[1]!.id)).toBe(false);
  const name = r.of(me)!.generals[0]!.name;
  expect(r.retire(me, name)).toBe(true);
  expect(r.of(me)!.generals.map((g) => g.name)).not.toContain(name);
  const saved = structuredClone(r.saveState());
  r.resetState(); r.loadState(saved);
  expect(r.of(me)!.party).toBe(parties[0]!.id);
});
