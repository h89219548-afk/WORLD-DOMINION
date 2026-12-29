import type { GameSystem } from '../../core/types/system';
import { diplomacy } from '../diplomacy/DiplomacySystem';
import { economy, population } from '../economy/EconomySystem';
import { military, type Point } from '../military/MilitarySystem';
import { territory } from './TerritorySystem';

/** How many of the largest economies react to an annexation. */
const POWERS = 5;
/** Days without a new annexation before the sanctions are lifted. */
export const FORGIVE_DAYS = 720;
/** Days between wars started by computer countries. */
export const AI_WAR_DAYS = 360;

/** The world answers conquest: sanctions, a harder defence, and wars the player does not start. */
export class WorldOrderSystem implements GameSystem {
  readonly id = 'world-order';
  private seen = 0;
  private days = 0;
  private sanctions: [string, string][] = [];
  private last: Record<string, number> = {};
  /** Set by the composition root. */
  player: () => string | null | undefined = () => undefined;
  centers: () => { id: string; center: Point }[] = () => [];

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.seen = 0; this.days = 0; this.sanctions = []; this.last = {}; }

  /** Extra defenders: up to 2 for the holder's alliances, up to 2 for alarm at a conqueror. */
  defenceBonus(holder: string): number {
    const allies = diplomacy.partners(holder).filter((r) => r.pacts.includes('alliance')).length;
    const most = Math.max(0, ...[...new Set(territory.occupied().map((id) => territory.ownerOf(id)))].filter((o) => o !== holder).map((o) => territory.heldBy(o).length));
    return Math.min(2, allies) + (most >= 10 ? 2 : most >= 4 ? 1 : 0);
  }

  private powers(): string[] {
    return economy.entries().sort((a, b) => b[1].gdp.nominal - a[1].gdp.nominal).slice(0, POWERS).map(([id]) => id);
  }

  private react() {
    const fresh = territory.events().filter((e) => e.id > this.seen).reverse();
    for (const e of fresh) {
      this.seen = e.id;
      if (e.type !== 'annexed') continue;
      this.last[e.by] = this.days;
      for (const power of this.powers()) {
        if (power === e.by || power === e.target || territory.ownerOf(power) !== power || diplomacy.peaceful(power, e.by)) continue;
        if (diplomacy.sanction(power, e.by)) this.sanctions.push([power, e.by]);
      }
    }
    // Forgiven once everything is given back, or after a long quiet spell.
    this.sanctions = this.sanctions.filter(([issuer, target]) => {
      if (territory.heldBy(target).length && this.days - (this.last[target] ?? 0) < FORGIVE_DAYS) return true;
      diplomacy.lift(issuer, target);
      return false;
    });
  }

  /** A large power takes its nearest much smaller neighbour. */
  private war() {
    const all = this.centers(), me = this.player();
    const free = (id: string) => id !== me && territory.ownerOf(id) === id;
    // A country with occupied provinces is someone's war already: annexing it would wipe those gains.
    const contested = (id: string) => Object.keys(territory.regions()).some((k) => k.startsWith(`${id.slice(8)}:`));
    const people = (id: string) => { const s = economy.get(id); return s ? population(s) : 0; };
    const powers = this.powers().filter(free);
    if (!powers.length) return;
    const turn = Math.floor(this.days / AI_WAR_DAYS) - 1;
    const attacker = powers[turn % powers.length]!;
    const home = all.find((c) => c.id === attacker);
    if (!home) return;
    const far = (p: Point) => Math.hypot(p[0] - home.center[0], p[1] - home.center[1]);
    const target = all.filter((c) => c.id !== attacker && free(c.id) && !contested(c.id) && !territory.heldBy(c.id).length && people(c.id) > 0
      && people(c.id) * 5 < people(attacker) && !diplomacy.peaceful(attacker, c.id) && (!me || !diplomacy.peaceful(me, c.id)) && far(c.center) < 25)
      .sort((a, b) => far(a.center) - far(b.center))[0];
    if (!target || !territory.annex(target.id, attacker)) return;
    military.recruit(attacker, home.center, target.id);
  }

  update() {
    this.days++;
    if (this.days % AI_WAR_DAYS === 0) this.war();
    this.react();
  }

  saveState() { return { version: 1, seen: this.seen, days: this.days, sanctions: this.sanctions, last: this.last }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; seen?: number; days?: number; sanctions?: [string, string][]; last?: Record<string, number> } | null;
    if (s?.version !== 1 || !Array.isArray(s.sanctions)) throw new Error('Invalid world order state');
    this.seen = s.seen ?? 0; this.days = s.days ?? 0; this.sanctions = structuredClone(s.sanctions); this.last = { ...s.last };
  }
}

export const worldOrder = new WorldOrderSystem();
