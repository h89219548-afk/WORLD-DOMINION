import type { ClockSnapshot } from '../../core/time/GameClock';
import type { GameSystem } from '../../core/types/system';
import { army, BATCH } from '../army/ArmySystem';
import { chronicle } from '../chronicle/ChronicleSystem';
import { economy } from '../economy/EconomySystem';
import { military } from '../military/MilitarySystem';
import { seededUnit } from '../politics/model';
import { war } from '../war/WarSystem';

/** Countries without a coast: no fleets, and no blockade can reach them. */
export const LANDLOCKED = new Set('AFG AND ARM AUT AZE BDI BFA BLR BOL BTN BWA CAF CHE CZE ETH HUN KAZ KGZ LAO LIE LSO LUX MDA MKD MLI MNG MWI NER NPL PRY RWA SMR SRB SSD SVK SWZ TCD TJK TKM UGA UZB VAT XKX ZMB ZWE'.split(' '));
export const coastal = (country: string) => !LANDLOCKED.has(country.split(':')[1] ?? country);
/** Days before the fleet can fight the same enemy again, and between enemy sorties. */
export const REFIT_DAYS = 30, SORTIE_DAYS = 60, REBUILD_DAYS = 90;
/** An AI fleet counts for this much; the player adds ships on top of ten. */
export const AI_FLEET = 16;

export type NavalResult = 'won' | 'lost' | 'blockade';

/** Fleets fight each other while there is a war; whoever rules the sea chokes the other's economy. */
export class NavalSystem implements GameSystem {
  readonly id = 'naval';
  private sunk: Record<string, number> = {};
  private ready: Record<string, number> = {};
  /** Fleets each side has lost at sea, by enemy. */
  private tallies: Record<string, { mine: number; theirs: number }> = {};
  private day = 0;
  private version = 0;
  private listeners = new Set<() => void>();
  player: () => string | null | undefined = () => undefined;

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.sunk = {}; this.ready = {}; this.tallies = {}; this.day = 0; this.changed(); }
  tally(enemy: string) { return this.tallies[enemy] ?? { mine: 0, theirs: 0 }; }

  fleets(country: string): number {
    if (!coastal(country)) return 0;
    const own = military.forces(country).navy;
    if (country === this.player()) return own;
    // Other coastal states keep a fleet in step with their economy.
    const gdp = (economy.get(country)?.gdp.nominal ?? 0) * 12;
    return Math.max(0, Math.max(own, gdp ? Math.min(8, 2 + Math.floor(gdp / 2e11)) : 0) - (this.sunk[country] ?? 0));
  }
  /** Fleets, plus every ship and submarine bought in the war tree. */
  strength(country: string): number {
    return this.fleets(country) * (country === this.player() ? 10 : AI_FLEET) + army.stock(country, ['navy', 'sub']).reduce((n, e) => n + (e.count / BATCH[e.branch]) * e.tier, 0);
  }
  wait(enemy: string) { return Math.max(0, (this.ready[enemy] ?? 0) - this.day); }

  private sink(country: string) {
    if (country === this.player()) military.sink(country);
    else this.sunk = { ...this.sunk, [country]: (this.sunk[country] ?? 0) + 1 };
  }
  private choke(country: string, share: number) { economy.develop(country, { capacity: -share }); }

  private fight(me: string, enemy: string): NavalResult {
    if (!this.fleets(enemy)) { this.choke(enemy, 0.01); return 'blockade'; }
    const roll = (who: string) => this.strength(who) * (0.5 + seededUnit(`${who}:sea:${this.day}`));
    const won = roll(me) >= roll(enemy);
    this.sink(won ? enemy : me);
    const t = this.tally(enemy);
    this.tallies = { ...this.tallies, [enemy]: won ? { ...t, theirs: t.theirs + 1 } : { ...t, mine: t.mine + 1 } };
    this.choke(won ? enemy : me, 0.01);
    return won ? 'won' : 'lost';
  }

  /** The player's order to engage an enemy at sea. */
  engage(enemy: string): NavalResult | null {
    const me = this.player();
    if (!me || !war.atWar(enemy) || !coastal(enemy) || !this.fleets(me) || this.wait(enemy)) return null;
    const result = this.fight(me, enemy);
    this.ready = { ...this.ready, [enemy]: this.day + REFIT_DAYS };
    chronicle.addOnce({ category: 'crisis', title: result === 'won' ? 'انتصار بحري على {a}' : result === 'lost' ? 'خسارة أسطول أمام {a}' : 'حصار بحري على {a}', a: enemy });
    this.changed();
    return result;
  }

  update({ day }: ClockSnapshot) {
    this.day = day;
    const me = this.player();
    if (!me) return;
    if (day % REBUILD_DAYS === 0) this.sunk = Object.fromEntries(Object.entries(this.sunk).flatMap(([c, n]) => (n > 1 ? [[c, n - 1]] : [])));
    if (day % SORTIE_DAYS || !coastal(me)) return;
    for (const enemy of new Set(war.allWars().map((w) => w.enemy))) {
      if (!this.fleets(enemy)) continue;
      // Enemy sorties: an unguarded coast is blockaded, a guarded one means a battle.
      const result = this.fleets(me) ? this.fight(me, enemy) : (this.choke(me, 0.008), 'blockade' as const);
      chronicle.addOnce({ category: 'crisis', title: result === 'won' ? 'انتصار بحري على {a}' : result === 'lost' ? 'خسارة أسطول أمام {a}' : '{a} تحاصر سواحلك', a: enemy });
    }
    this.changed();
  }

  saveState() { return { version: 1, sunk: this.sunk, ready: this.ready, tallies: this.tallies, day: this.day }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; sunk?: Record<string, number>; ready?: Record<string, number>; tallies?: Record<string, { mine: number; theirs: number }>; day?: number } | null;
    if (s?.version !== 1 || !s.sunk || !s.ready) throw new Error('Invalid naval state');
    this.sunk = { ...s.sunk }; this.ready = { ...s.ready }; this.tallies = { ...s.tallies }; this.day = s.day ?? 0; this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const naval = new NavalSystem();
