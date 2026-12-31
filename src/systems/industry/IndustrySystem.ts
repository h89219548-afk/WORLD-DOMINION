import type { ClockSnapshot } from '../../core/time/GameClock';
import type { GameSystem } from '../../core/types/system';
import { economy } from '../economy/EconomySystem';

/** Shares of monthly GDP. */
export const BASE_INCOME = 0.012, LEVEL_INCOME = 0.004, START_FUND = 0.06, LEVEL_COST = 0.03;
export const MAX_LEVEL = 10;
export const BUILDINGS = [
  { id: 'factories', name: 'المصانع', icon: '🏭', gain: { capacity: 0.004 } },
  { id: 'farms', name: 'المزارع', icon: '🌾', gain: { food: 0.01 } },
  { id: 'mines', name: 'النفط والمناجم', icon: '⛏️', gain: { energy: 0.01 } },
  { id: 'ports', name: 'الموانئ والتجارة', icon: '🚢', gain: { productivity: 0.002 } },
] as const;
export type BuildingId = (typeof BUILDINGS)[number]['id'];
type Levels = Partial<Record<BuildingId, number>>;

/** The player's money: a monthly income that buildings raise. */
export class IndustrySystem implements GameSystem {
  readonly id = 'industry';
  private levels: Record<string, Levels> = {};
  private started: string[] = [];
  private version = 0;
  private listeners = new Set<() => void>();
  player: () => string | null | undefined = () => undefined;

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.levels = {}; this.started = []; this.changed(); }
  level(country: string, id: BuildingId) { return this.levels[country]?.[id] ?? 0; }
  private gdp(country: string) { return economy.get(country)?.gdp.nominal ?? 0; }
  money(country: string) { return economy.get(country)?.fund ?? 0; }
  income(country: string) {
    const levels = BUILDINGS.reduce((n, b) => n + this.level(country, b.id), 0);
    return this.gdp(country) * (BASE_INCOME + levels * LEVEL_INCOME);
  }
  price(country: string, id: BuildingId) { return this.gdp(country) * LEVEL_COST * (1 + this.level(country, id) * 0.5); }

  /** The first money arrives as soon as the economy is known. */
  open(country: string) {
    if (this.started.includes(country) || !economy.earn(country, this.gdp(country) * START_FUND)) return;
    this.started = [...this.started, country];
    this.changed();
  }
  /** Building needs money in hand: nothing is borrowed for it. */
  build(country: string, id: BuildingId): boolean {
    const b = BUILDINGS.find((x) => x.id === id), level = this.level(country, id), cost = this.price(country, id);
    if (!b || level >= MAX_LEVEL || !cost || this.money(country) < cost || !economy.charge(country, cost / this.gdp(country))) return false;
    this.levels = { ...this.levels, [country]: { ...this.levels[country], [id]: level + 1 } };
    economy.develop(country, b.gain);
    this.changed();
    return true;
  }

  update({ day }: ClockSnapshot) {
    const me = this.player();
    if (!me) return;
    this.open(me);
    if (day % 30 === 0) economy.earn(me, this.income(me));
  }

  saveState() { return { version: 1, levels: this.levels, started: this.started }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; levels?: Record<string, Levels>; started?: string[] } | null;
    if (s?.version !== 1 || !s.levels || !Array.isArray(s.started)) throw new Error('Invalid industry state');
    this.levels = structuredClone(s.levels); this.started = [...s.started]; this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const industry = new IndustrySystem();
