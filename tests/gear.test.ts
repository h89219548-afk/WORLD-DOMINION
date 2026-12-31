import { expect, test } from 'vitest';
import { army } from '../src/systems/army/ArmySystem';
import { economy } from '../src/systems/economy/EconomySystem';
import { military } from '../src/systems/military/MilitarySystem';

test('batches can be gathered into one army and add strength', () => {
  military.resetState(); army.resetState();
  const stock = army.stock;
  army.stock = () => [{ branch: 'tank', model: 'T', count: 600, features: '', colour: '#000', tier: 1 }];
  military.recruit('me', [0, 0]); military.recruit('me', [0, 0]);
  const [a, b] = military.all().map((u) => u.id);
  expect(army.equipmentOf('me', a!)[0]!.count).toBe(300);
  for (let i = 0; i < 5; i++) expect(army.assign('me', a!, 'T', 1)).toBe(true);
  expect(army.equipmentOf('me', a!)[0]!.count).toBe(550);
  expect(army.equipmentOf('me', b!)[0]!.count).toBe(50);
  expect(army.bonus(military.all())).toBe(1);
  expect(army.assign('me', b!, 'T', -1)).toBe(false);
  army.stock = stock;
});

test('spying reveals another country for a limited time', () => {
  army.resetState();
  const charge = economy.charge;
  economy.charge = () => true;
  expect(army.spy('me', 'me')).toBe(false);
  expect(army.spy('me', 'them')).toBe(true);
  expect(army.known('them')).toBe(true);
  army.update({ day: 91 });
  expect(army.known('them')).toBe(false);
  economy.charge = charge;
});
