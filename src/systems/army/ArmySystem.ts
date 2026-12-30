import type { GameSystem } from '../../core/types/system';
import { arsenal } from '../arsenal/ArsenalSystem';
import { BRANCHES, FAMILIES, modelName, type Branch } from '../arsenal/weapons';
import { economy, population } from '../economy/EconomySystem';
import { military, type Unit } from '../military/MilitarySystem';

/** Pieces that one purchase in the war tree stands for. */
export const BATCH: Record<Branch, number> = { tank: 100, air: 25, navy: 5, sub: 2, artillery: 50, missile: 20, defence: 10, drone: 50 };
/** Equipment that travels with land armies. Aircraft and ships are national forces. */
export const LAND: Branch[] = ['tank', 'artillery', 'missile', 'defence', 'drone'];

export const TROOPS = [
  { id: 'infantry', name: 'مشاة', size: 10000, weight: 1, cost: 0.0002 },
  { id: 'mechanized', name: 'مشاة آلية', size: 5000, weight: 2, cost: 0.0002 },
  { id: 'special', name: 'قوات خاصة', size: 2000, weight: 5, cost: 0.0003 },
  { id: 'airborne', name: 'مظليون', size: 3000, weight: 3, cost: 0.0003 },
  { id: 'marine', name: 'مشاة البحرية', size: 3000, weight: 3, cost: 0.0003 },
  { id: 'engineer', name: 'مهندسون', size: 2000, weight: 2, cost: 0.0002 },
] as const;
export type TroopId = (typeof TROOPS)[number]['id'];
/** Soldiers every new army starts with. */
export const BASE_SOLDIERS = 10000;
/** Weighted extra soldiers worth one point in battle, and the most an army can gain. */
export const PER_POINT = 20000;
export const MAX_BONUS = 3;
/** Share of the population that can serve. */
export const MAX_SERVING = 0.03;

const ORDINALS = ['الجيش الأول', 'الجيش الثاني', 'الجيش الثالث', 'الجيش الرابع', 'الجيش الخامس', 'الجيش السادس', 'الجيش السابع', 'الجيش الثامن', 'الجيش التاسع', 'الجيش العاشر'];
export const armyName = (num: number, tr: (s: string) => string) => (ORDINALS[num - 1] ? tr(ORDINALS[num - 1]!) : `${tr('الجيش')} ${num}`);

export interface Equipment { branch: Branch; model: string; count: number; features: string; colour: string; tier: number }
type Troops = Partial<Record<TroopId, number>>;

/** What each land army is made of. The armies themselves are the military system's units. */
export class ArmySystem implements GameSystem {
  readonly id = 'army';
  private troops: Record<number, Troops> = {};
  private version = 0;
  private listeners = new Set<() => void>();

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.troops = {}; this.changed(); }

  troopsOf(unit: number): Record<TroopId, number> {
    const t = this.troops[unit] ?? {};
    return Object.fromEntries(TROOPS.map((k) => [k.id, (t[k.id] ?? 0) + (k.id === 'infantry' ? BASE_SOLDIERS : 0)])) as Record<TroopId, number>;
  }
  soldiers(unit: number) { return Object.values(this.troopsOf(unit)).reduce((a, b) => a + b, 0); }
  serving(owner: string) { return military.all().filter((u) => u.owner === owner).reduce((sum, u) => sum + this.soldiers(u.id), 0); }
  /** Extra strength these armies bring to a battle. */
  bonus(units: readonly Unit[]) {
    return units.reduce((sum, u) => {
      const t = this.troops[u.id] ?? {};
      const weighted = TROOPS.reduce((n, k) => n + (t[k.id] ?? 0) * k.weight, 0);
      return sum + Math.min(MAX_BONUS, Math.floor(weighted / PER_POINT));
    }, 0);
  }

  recruit(owner: string, unit: number, troop: TroopId): boolean {
    const kind = TROOPS.find((k) => k.id === troop), s = economy.get(owner);
    if (!kind || !s || !military.all().some((u) => u.id === unit && u.owner === owner)) return false;
    if (this.serving(owner) + kind.size > population(s) * MAX_SERVING || !economy.charge(owner, kind.cost)) return false;
    const t = this.troops[unit] ?? {};
    this.troops = { ...this.troops, [unit]: { ...t, [troop]: (t[troop] ?? 0) + kind.size } };
    this.changed();
    return true;
  }

  /** Every model of these branches the country owns, in pieces. */
  stock(owner: string, branches: Branch[]): Equipment[] {
    const found = new Map<string, Equipment>();
    for (const f of FAMILIES) for (const [branch] of BRANCHES) if (branches.includes(branch)) for (const [i, entry] of (f.models[branch] ?? []).entries()) {
      const model = modelName(entry), count = arsenal.count(owner, model) * BATCH[branch];
      if (count) found.set(model, { branch, model, count, features: entry.split('|')[1] ?? '', colour: f.colour, tier: i + 1 });
    }
    return [...found.values()];
  }
  /** National land equipment is shared evenly between the armies; the first ones take the remainder. */
  equipmentOf(owner: string, unit: number): Equipment[] {
    const ids = military.all().filter((u) => u.owner === owner).map((u) => u.id).sort((a, b) => a - b);
    const at = ids.indexOf(unit);
    if (at < 0) return [];
    return this.stock(owner, LAND).map((e) => ({ ...e, count: Math.floor(e.count / ids.length) + (at < e.count % ids.length ? 1 : 0) })).filter((e) => e.count);
  }

  /** Forgets armies that no longer exist. */
  update() {
    const alive = new Set(military.all().map((u) => u.id));
    const gone = Object.keys(this.troops).filter((id) => !alive.has(Number(id)));
    if (!gone.length) return;
    this.troops = Object.fromEntries(Object.entries(this.troops).filter(([id]) => alive.has(Number(id))));
    this.changed();
  }

  saveState() { return { version: 1, troops: this.troops }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; troops?: Record<number, Troops> } | null;
    if (s?.version !== 1 || !s.troops || typeof s.troops !== 'object') throw new Error('Invalid army state');
    this.troops = structuredClone(s.troops); this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const army = new ArmySystem();
