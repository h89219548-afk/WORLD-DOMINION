import { beforeEach, describe, expect, test } from 'vitest';
import { army } from '../src/systems/army/ArmySystem';
import { arsenal, inventories, modelsOf } from '../src/systems/arsenal/ArsenalSystem';
import { openingForces } from '../src/systems/arsenal/opening';
import { FAMILIES, BRANCHES, modelName } from '../src/systems/arsenal/weapons';
import { military } from '../src/systems/military/MilitarySystem';

describe('opening forces', () => {
  beforeEach(() => { arsenal.resetState(); military.resetState(); army.resetState(); });

  test('every listed model exists in the game', () => {
    const known = new Set(FAMILIES.flatMap((f) => BRANCHES.flatMap(([b]) => modelsOf(f.id, b).map(modelName))));
    expect(inventories().flatMap((i) => i.models.map(([m]) => m)).filter((m) => !known.has(m))).toEqual([]);
  });

  test('countries start armed and manufacturers know their own designs', () => {
    openingForces('country:DZA', [3, 28]);
    expect(arsenal.count('country:DZA', 'T-90M')).toBe(6);
    expect(arsenal.tier('country:USA', 'us', 'air')).toBe(4);
    expect(military.forces('country:DZA').air).toBe(2);
    expect(military.all().filter((u) => u.owner === 'country:DZA')).toHaveLength(3);
  });

  test('a running game is not re-armed', () => {
    openingForces('country:DZA', [3, 28]);
    openingForces('country:TUN', [9, 34]);
    expect(military.all().filter((u) => u.owner === 'country:TUN')).toHaveLength(0);
  });
});
