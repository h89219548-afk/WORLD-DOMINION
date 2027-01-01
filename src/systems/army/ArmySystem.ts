import type { GameSystem } from '../../core/types/system';
import { arsenal, BATCH } from '../arsenal/ArsenalSystem';
import { BRANCHES, FAMILIES, modelName, type Branch } from '../arsenal/weapons';
import { economy, population } from '../economy/EconomySystem';
import { military, type Unit } from '../military/MilitarySystem';

export { BATCH };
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
/** Pieces gathered into one army that are worth one point in battle. */
export const GEAR_PER_POINT = 500;
export const SPY_COST = 0.0003, SPY_DAYS = 90;

const ORDINALS = ['الجيش الأول', 'الجيش الثاني', 'الجيش الثالث', 'الجيش الرابع', 'الجيش الخامس', 'الجيش السادس', 'الجيش السابع', 'الجيش الثامن', 'الجيش التاسع', 'الجيش العاشر'];
export const armyName = (num: number, tr: (s: string) => string) => (ORDINALS[num - 1] ? tr(ORDINALS[num - 1]!) : `${tr('الجيش')} ${num}`);

export interface Equipment { branch: Branch; model: string; count: number; features: string; colour: string; tier: number }
type Troops = Partial<Record<TroopId, number>>;

export interface Losses { armies: number; soldiers: number; equipment: Partial<Record<Branch, number>> }

export interface Fallen { armies: number; soldiers: number; theirArmies: number; theirSoldiers: number }

/** Battles won to earn each rank, and the ranks themselves. A rank is worth one point in battle. */
export const WINS_PER_RANK = 3;
export const RANKS = ['جيش جديد', 'جيش متمرس', 'جيش النخبة', 'جيش أسطوري'];

/** What each land army is made of. The armies themselves are the military system's units. */
export class ArmySystem implements GameSystem {
  readonly id = 'army';
  private troops: Record<number, Troops> = {};
  /** Pieces set aside for one army; the rest of the national stock is shared evenly. */
  private gear: Record<number, Record<string, number>> = {};
  /** Day until which a country's armies are known. */
  private spied: Record<string, number> = {};
  private day = 0;
  private version = 0;
  private listeners = new Set<() => void>();

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.troops = {}; this.gear = {}; this.spied = {}; this.day = 0; this.report = {}; this.worn = {}; this.wins = {}; this.fallen = {}; this.changed(); }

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
      const pieces = Object.values(this.gear[u.id] ?? {}).reduce((a, b) => a + b, 0);
      return sum + Math.min(MAX_BONUS, Math.floor(weighted / PER_POINT) + Math.floor(pieces / GEAR_PER_POINT)) + this.rank(u.id);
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
  private reserved(owner: string, model: string) {
    return military.all().filter((u) => u.owner === owner).reduce((n, u) => n + (this.gear[u.id]?.[model] ?? 0), 0);
  }
  /** Pieces no army has set aside. */
  free(owner: string, model: string) { return arsenal.count(owner, model) && (this.stock(owner, BRANCHES.map(([b]) => b)).find((e) => e.model === model)?.count ?? 0) - this.reserved(owner, model); }
  assigned(unit: number, model: string) { return this.gear[unit]?.[model] ?? 0; }
  /** Moves one batch of a model into (1) or out of (-1) an army. */
  assign(owner: string, unit: number, model: string, step: 1 | -1): boolean {
    const item = this.stock(owner, LAND).find((e) => e.model === model);
    if (!item || !military.all().some((u) => u.id === unit && u.owner === owner)) return false;
    const size = BATCH[item.branch], mine = this.assigned(unit, model);
    if (step > 0 ? this.reserved(owner, model) + size > item.count : mine < size) return false;
    this.gear = { ...this.gear, [unit]: { ...this.gear[unit], [model]: mine + step * size } };
    this.changed();
    return true;
  }
  /** What one army holds: its reserved pieces plus an even share of the rest. */
  equipmentOf(owner: string, unit: number): Equipment[] {
    const ids = military.all().filter((u) => u.owner === owner).map((u) => u.id).sort((a, b) => a - b);
    const at = ids.indexOf(unit);
    if (at < 0) return [];
    return this.stock(owner, LAND).map((e) => {
      const free = Math.max(0, e.count - this.reserved(owner, e.model));
      return { ...e, count: this.assigned(unit, e.model) + Math.floor(free / ids.length) + (at < free % ids.length ? 1 : 0) };
    });
  }

  known(owner: string) { return (this.spied[owner] ?? 0) > this.day; }
  /** Buys a report on another country's armies, good for a few months. */
  spy(me: string, target: string): boolean {
    if (me === target || this.known(target) || !economy.charge(me, SPY_COST)) return false;
    this.spied = { ...this.spied, [target]: this.day + SPY_DAYS };
    this.changed();
    return true;
  }

  /** What the last battle cost each side. */
  report: Record<string, Losses> = {};

  private wins: Record<number, number> = {};
  victoriesOf(unit: number) { return this.wins[unit] ?? 0; }
  rank(unit: number) { return Math.min(RANKS.length - 1, Math.floor(this.victoriesOf(unit) / WINS_PER_RANK)); }
  honour(units: readonly Unit[]) {
    for (const u of units) this.wins = { ...this.wins, [u.id]: this.victoriesOf(u.id) + 1 };
    this.changed();
  }

  /** What the land war against each enemy has cost both sides. */
  private fallen: Record<string, Fallen> = {};
  fallenAgainst(enemy: string): Fallen { return this.fallen[enemy] ?? { armies: 0, soldiers: 0, theirArmies: 0, theirSoldiers: 0 }; }
  /** Adds the last battle to the count against one enemy. */
  record(enemy: string, me: string) {
    const t = this.fallenAgainst(enemy), mine = this.report[me], theirs = this.report[enemy];
    this.fallen = { ...this.fallen, [enemy]: { armies: t.armies + (mine?.armies ?? 0), soldiers: t.soldiers + (mine?.soldiers ?? 0), theirArmies: t.theirArmies + (theirs?.armies ?? 0), theirSoldiers: t.theirSoldiers + (theirs?.soldiers ?? 0) } };
    this.changed();
  }

  /** Pieces lost but not yet adding up to a whole purchase, by owner and branch. */
  private worn: Record<string, number> = {};

  /** Call while the fallen armies still exist: their soldiers and equipment are gone. */
  casualties(lost: readonly Unit[]) {
    const report: Record<string, Losses> = {}, pieces = new Map<string, { owner: string; branch: Branch; count: number }>();
    for (const u of lost) {
      const side = (report[u.owner] ??= { armies: 0, soldiers: 0, equipment: {} });
      side.armies++;
      side.soldiers += this.soldiers(u.id);
      for (const e of this.equipmentOf(u.owner, u.id)) {
        const key = `${u.owner}|${e.branch}`, entry = pieces.get(key) ?? { owner: u.owner, branch: e.branch, count: 0 };
        entry.count += e.count;
        pieces.set(key, entry);
      }
    }
    for (const u of lost) { delete this.troops[u.id]; delete this.gear[u.id]; delete this.wins[u.id]; }
    for (const [key, p] of pieces) {
      report[p.owner]!.equipment[p.branch] = p.count;
      // The stock is counted in purchases, so small losses add up until one is gone.
      const total = (this.worn[key] ?? 0) + p.count, size = BATCH[p.branch];
      this.worn = { ...this.worn, [key]: total % size };
      for (let n = Math.floor(total / size); n > 0; n--) {
        const [most] = this.stock(p.owner, [p.branch]).sort((x, y) => y.count - x.count);
        if (!most) break;
        arsenal.lose(p.owner, most.model, 1);
        this.trim(p.owner, most.model, lost);
      }
    }
    this.report = report;
    this.changed();
  }
  /** Surviving armies cannot hold more of a model than is left. */
  private trim(owner: string, model: string, lost: readonly Unit[]) {
    const size = this.stock(owner, LAND).find((e) => e.model === model)?.count ?? 0;
    const alive = military.all().filter((u) => u.owner === owner && !lost.includes(u));
    let over = alive.reduce((n, u) => n + this.assigned(u.id, model), 0) - size;
    for (const u of alive) {
      const mine = this.assigned(u.id, model);
      if (over <= 0 || !mine) continue;
      const cut = Math.min(mine, over);
      this.gear = { ...this.gear, [u.id]: { ...this.gear[u.id], [model]: mine - cut } };
      over -= cut;
    }
  }

  /** Forgets armies that no longer exist. */
  update(clock?: { day: number }) {
    this.day = clock?.day ?? this.day;
    const alive = new Set(military.all().map((u) => u.id));
    const gone = [...Object.keys(this.troops), ...Object.keys(this.gear), ...Object.keys(this.wins)].filter((id) => !alive.has(Number(id)));
    if (!gone.length) return;
    const keep = <T>(r: Record<number, T>) => Object.fromEntries(Object.entries(r).filter(([id]) => alive.has(Number(id)))) as Record<number, T>;
    this.troops = keep(this.troops); this.gear = keep(this.gear); this.wins = keep(this.wins);
    this.changed();
  }

  saveState() { return { version: 1, troops: this.troops, gear: this.gear, spied: this.spied, day: this.day, worn: this.worn, wins: this.wins, fallen: this.fallen }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; troops?: Record<number, Troops>; gear?: Record<number, Record<string, number>>; spied?: Record<string, number>; day?: number; worn?: Record<string, number>; wins?: Record<number, number>; fallen?: Record<string, Fallen> } | null;
    if (s?.version !== 1 || !s.troops || typeof s.troops !== 'object') throw new Error('Invalid army state');
    this.troops = structuredClone(s.troops); this.gear = structuredClone(s.gear ?? {}); this.spied = { ...s.spied }; this.day = s.day ?? 0; this.worn = { ...s.worn }; this.wins = { ...s.wins }; this.fallen = { ...s.fallen }; this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const army = new ArmySystem();
