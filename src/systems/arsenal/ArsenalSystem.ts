import type { GameSystem } from '../../core/types/system';
import { economy } from '../economy/EconomySystem';
import { military, type Point } from '../military/MilitarySystem';
import { BRANCHES, FAMILIES, family, modelName, type Branch } from './weapons';

export type { Branch };

export const MAX_TIER = 5;
export const researchCost = (tier: number) => 0.004 * tier;
export const researchDays = (tier: number) => 60 * tier;
export const buyCost = (tier: number) => 0.001 * tier;
/** Buying from another country's industry costs this much more. */
export const IMPORT_MARKUP = 1.3;
export const priceOf = (country: string, familyId: string, tier: number) => buyCost(tier) * (country.endsWith(`:${family(familyId).iso}`) ? 1 : IMPORT_MARKUP);
export const modelsOf = (familyId: string, branch: Branch) => family(familyId).models[branch] ?? [];
const line = (familyId: string, branch: Branch) => `${familyId}:${branch}`;
/** Extra attackers that a lead in equipment is worth, at most. */
export const MAX_FIRE_SUPPORT = 4;

/** `tier` and `job.line` are keyed by family and branch, `count` by model name. */
interface Stock { tier: Record<string, number>; count: Record<string, number>; job?: { line: string; daysLeft: number } }

export class ArsenalSystem implements GameSystem {
  readonly id = 'arsenal';
  private stocks: Record<string, Stock> = {};
  private version = 0;
  private listeners = new Set<() => void>();

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.stocks = {}; this.changed(); }
  of(country: string): Stock { return this.stocks[country] ?? { tier: {}, count: {} }; }
  tier(country: string, familyId: string, branch: Branch) { return this.of(country).tier[line(familyId, branch)] ?? 0; }
  count(country: string, model: string) { return this.of(country).count[model] ?? 0; }
  /** Every item weighs its tier. */
  power(country: string): number {
    return FAMILIES.reduce((sum, f) => sum + BRANCHES.reduce((n, [b]) => n + (f.models[b] ?? []).reduce((t, m, i) => t + this.count(country, modelName(m)) * (i + 1), 0), 0), 0);
  }
  support(owner: string, holder: string) { return Math.min(MAX_FIRE_SUPPORT, Math.max(0, Math.floor((this.power(owner) - this.power(holder)) / 4))); }

  research(country: string, familyId: string, branch: Branch): boolean {
    const stock = this.of(country), next = this.tier(country, familyId, branch) + 1;
    if (stock.job || next > modelsOf(familyId, branch).length || !economy.charge(country, researchCost(next))) return false;
    this.stocks = { ...this.stocks, [country]: { ...stock, job: { line: line(familyId, branch), daysLeft: researchDays(next) } } };
    this.changed();
    return true;
  }

  /** Tanks also raise a land unit, aircraft an air wing and ships or submarines a fleet, while there is room for one. */
  buy(country: string, familyId: string, branch: Branch, tier: number, home?: Point): boolean {
    const entry = modelsOf(familyId, branch)[tier - 1];
    if (!entry || tier > this.tier(country, familyId, branch) || !economy.charge(country, priceOf(country, familyId, tier))) return false;
    const model = modelName(entry);
    const stock = this.of(country);
    this.stocks = { ...this.stocks, [country]: { ...stock, count: { ...stock.count, [model]: this.count(country, model) + 1 } } };
    if (branch === 'tank' && home) military.recruit(country, home);
    if (branch === 'air') military.build(country, 'air');
    if (branch === 'navy' || branch === 'sub') military.build(country, 'navy');
    this.changed();
    return true;
  }

  /** Purchases destroyed in battle. */
  lose(country: string, model: string, batches: number) {
    const stock = this.of(country), have = this.count(country, model), gone = Math.min(have, batches);
    if (gone <= 0) return;
    this.stocks = { ...this.stocks, [country]: { ...stock, count: { ...stock.count, [model]: have - gone } } };
    this.changed();
  }

  /** Rivals arm over time from their own industry, or import if they have none. */
  grant(country: string, years: number, amount: number, branch: Branch = 'tank') {
    const home = FAMILIES.find((f) => country.endsWith(`:${f.iso}`));
    const own = home && modelsOf(home.id, branch).length ? home : family('ru');
    const models = modelsOf(own.id, branch);
    if (!models.length) return;
    const tier = Math.min(models.length, 1 + Math.floor(years));
    const model = modelName(models[tier - 1]!);
    const stock = this.of(country), key = line(own.id, branch);
    this.stocks = { ...this.stocks, [country]: { ...stock, tier: { ...stock.tier, [key]: Math.max(tier, stock.tier[key] ?? 0) }, count: { ...stock.count, [model]: this.count(country, model) + amount } } };
    this.changed();
  }

  update() {
    let worked = false;
    for (const [country, stock] of Object.entries(this.stocks)) {
      if (!stock.job) continue;
      worked = true;
      const { line: key, daysLeft } = stock.job;
      this.stocks = { ...this.stocks, [country]: daysLeft > 1 ? { ...stock, job: { line: key, daysLeft: daysLeft - 1 } }
        : { ...stock, job: undefined, tier: { ...stock.tier, [key]: (stock.tier[key] ?? 0) + 1 } } };
    }
    if (worked) this.changed();
  }

  saveState() { return { version: 2, stocks: this.stocks }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; stocks?: Record<string, Stock> } | null;
    // Version 1 had a single line per branch; those saves start the arsenal afresh.
    if (s?.version === 1) { this.resetState(); return; }
    if (s?.version !== 2 || !s.stocks || typeof s.stocks !== 'object' || Object.values(s.stocks).some((v) => !v?.tier || !v.count)) throw new Error('Invalid arsenal state');
    this.stocks = structuredClone(s.stocks); this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const arsenal = new ArsenalSystem();
