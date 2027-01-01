import type { ClockSnapshot } from '../../core/time/GameClock';
import type { GameSystem } from '../../core/types/system';
import { army, BATCH } from '../army/ArmySystem';
import type { Branch } from '../arsenal/weapons';
import { chronicle } from '../chronicle/ChronicleSystem';
import { economy } from '../economy/EconomySystem';
import { military } from '../military/MilitarySystem';
import { seededUnit } from '../politics/model';
import { war } from '../war/WarSystem';

/** Days between the player's strikes on one enemy, between enemy raids, and until a lost enemy wing is replaced. */
export const STRIKE_DAYS = 30, RAID_DAYS = 60, WING_DAYS = 90;
/** An AI wing counts for this much; the player adds aircraft on top of ten. */
export const AI_WING = 15;

/** `won`: the enemy lost a wing. `bombed`: the bombers got through. `lost`: intercepted. `shot`: air defence. */
export type AirResult = 'won' | 'bombed' | 'lost' | 'shot';
const STRIKE_NEWS: Record<AirResult, string> = { won: 'انتصار جوي على {a}', bombed: 'طائراتك قصفت {a}', lost: 'مقاتلات {a} اعترضت سربك وأسقطته', shot: 'الدفاع الجوي في {a} أسقط سربك' };
const RAID_NEWS: Record<AirResult, string> = { won: 'خسرت سربا في صد غارة {a}', bombed: 'غارة جوية من {a} على مصانعك', lost: 'مقاتلاتك أسقطت سربا من {a}', shot: 'دفاعك الجوي أسقط طائرات {a}' };

export interface Tally { wings: number; armies: number; theirWings: number; theirArmies: number }
const NO_LOSSES: Tally = { wings: 0, armies: 0, theirWings: 0, theirArmies: 0 };

/** Air wings bomb during a war; fighters and air defence try to stop them. */
export class AirSystem implements GameSystem {
  readonly id = 'air';
  private downed: Record<string, number> = {};
  private ready: Record<string, number> = {};
  private results: Record<string, AirResult> = {};
  /** What the air war against each enemy has cost both sides. */
  private tallies: Record<string, Tally> = {};
  private day = 0;
  private version = 0;
  private listeners = new Set<() => void>();
  player: () => string | null | undefined = () => undefined;

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.downed = {}; this.ready = {}; this.results = {}; this.tallies = {}; this.day = 0; this.changed(); }
  tally(enemy: string): Tally { return this.tallies[enemy] ?? NO_LOSSES; }
  private count(enemy: string, key: keyof Tally, by: number) { if (by > 0) this.tallies = { ...this.tallies, [enemy]: { ...this.tally(enemy), [key]: this.tally(enemy)[key] + by } }; }

  private gdp(country: string) { return (economy.get(country)?.gdp.nominal ?? 0) * 12; }
  private pieces(country: string, branches: Branch[]) {
    return army.stock(country, branches).reduce((n, e) => n + (e.count / BATCH[e.branch]) * e.tier, 0);
  }
  wings(country: string): number {
    const own = military.forces(country).air;
    if (country === this.player()) return own;
    const gdp = this.gdp(country);
    return Math.max(0, Math.max(own, gdp ? Math.min(8, 2 + Math.floor(gdp / 2e11)) : 0) - (this.downed[country] ?? 0));
  }
  strength(country: string) { return this.wings(country) * (country === this.player() ? 10 : AI_WING) + this.pieces(country, ['air', 'drone']); }
  /** Chance that air defence brings a raid down, never above 70%. */
  defence(country: string): number {
    const guns = this.pieces(country, ['defence']) + (country === this.player() ? 0 : Math.min(6, Math.floor(this.gdp(country) / 4e11)));
    return Math.min(0.7, guns / (guns + 12));
  }
  wait(enemy: string) { return Math.max(0, (this.ready[enemy] ?? 0) - this.day); }
  last(enemy: string): string | undefined { const r = this.results[enemy]; return r && STRIKE_NEWS[r]; }

  private down(country: string) {
    if (country === this.player()) military.downWing(country);
    else this.downed = { ...this.downed, [country]: (this.downed[country] ?? 0) + 1 };
  }
  /** One raid: defending fighters meet it first, then the guns on the ground. */
  private sortie(from: string, on: string): AirResult {
    const roll = (who: string) => seededUnit(`${from}>${on}:${who}:air:${this.day}`);
    let result: AirResult = 'bombed';
    if (this.wings(on)) result = this.strength(from) * (0.5 + roll('a')) >= this.strength(on) * (0.5 + roll('d')) ? 'won' : 'lost';
    else if (roll('aa') < this.defence(on)) result = 'shot';
    const me = this.player(), enemy = from === me ? on : from;
    const loser = result === 'won' ? on : result === 'bombed' ? undefined : from;
    if (loser) { this.down(loser); this.count(enemy, loser === me ? 'wings' : 'theirWings', 1); }
    if (result === 'won' || result === 'bombed') {
      economy.develop(on, { capacity: -0.008 });
      // Bombs that nothing stops also hit an army; the player keeps at least one.
      if (result === 'bombed' && (on !== this.player() || military.all().filter((u) => u.owner === on).length > 1)) {
        const before = military.all().length;
        military.destroy(on, 1);
        this.count(enemy, on === me ? 'armies' : 'theirArmies', before - military.all().length);
      }
    }
    return result;
  }

  /** The player's order to strike an enemy from the air. */
  strike(enemy: string): AirResult | null {
    const me = this.player();
    if (!me || !war.atWar(enemy) || !this.wings(me) || this.wait(enemy)) return null;
    const result = this.sortie(me, enemy);
    this.ready = { ...this.ready, [enemy]: this.day + STRIKE_DAYS };
    this.results = { ...this.results, [enemy]: result };
    chronicle.addOnce({ category: 'crisis', title: STRIKE_NEWS[result], a: enemy });
    this.changed();
    return result;
  }

  update({ day }: ClockSnapshot) {
    this.day = day;
    const me = this.player();
    if (!me) return;
    if (day % WING_DAYS === 0) this.downed = Object.fromEntries(Object.entries(this.downed).flatMap(([c, n]) => (n > 1 ? [[c, n - 1]] : [])));
    // Raids fall between the naval sorties.
    if (day % RAID_DAYS === RAID_DAYS / 2) for (const enemy of new Set(war.allWars().map((w) => w.enemy))) {
      if (this.wings(enemy)) chronicle.addOnce({ category: 'crisis', title: RAID_NEWS[this.sortie(enemy, me)], a: enemy });
    }
    this.changed();
  }

  saveState() { return { version: 1, downed: this.downed, ready: this.ready, results: this.results, tallies: this.tallies, day: this.day }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; downed?: Record<string, number>; ready?: Record<string, number>; results?: Record<string, AirResult>; tallies?: Record<string, Tally>; day?: number } | null;
    if (s?.version !== 1 || !s.downed || !s.ready) throw new Error('Invalid air state');
    this.downed = { ...s.downed }; this.ready = { ...s.ready }; this.results = { ...s.results }; this.tallies = { ...s.tallies }; this.day = s.day ?? 0; this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const air = new AirSystem();
