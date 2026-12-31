import { expect, test } from 'vitest';
import { military } from '../src/systems/military/MilitarySystem';
import { RivalSystem } from '../src/systems/military/RivalSystem';
import { war } from '../src/systems/war/WarSystem';

test('every enemy at war builds up, trains, arms and marches', () => {
  military.resetState(); war.resetState();
  const armed: string[] = [], trained: string[] = [];
  const list = [{ id: 'a', center: [0, 0] as [number, number] }, { id: 'b', center: [1, 0] as [number, number] }, { id: 'c', center: [2, 0] as [number, number] }];
  const rival = new RivalSystem(() => 'a', () => list, () => false, (r, _y, _n, branch = 'tank') => armed.push(`${r}:${branch}`), (r) => trained.push(r));
  for (let month = 0; month < 6; month++) rival.update();
  expect(trained).toContain('b');
  expect(trained).toContain('c');
  expect(armed).toContain('b:air');
  expect(armed).toContain('c:drone');
  expect(military.all().some((u) => u.to === 'a')).toBe(true);
});
