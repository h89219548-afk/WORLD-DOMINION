import type { ClockSnapshot } from '../../core/time/GameClock';
import type { GameSystem } from '../../core/types/system';
import { diplomacy } from '../diplomacy/DiplomacySystem';
import { economy } from '../economy/EconomySystem';
import { nuclear } from '../nuclear/NuclearSystem';
import { seededUnit } from '../politics/model';
import { territory } from '../territory/TerritorySystem';

export const MAX_AGENTS = 3;
/** Influence needed to make a country a client. */
export const CLIENT = 60;
/** Shares of GDP. */
export const AGENT_COST = 0.001;
export const FUND_COST = 0.003;
/** What a client pays its patron each month, as a share of the client's GDP. */
const DUES = 0.0004;
/** Monthly pay of one agent, as a share of GDP. */
export const AGENT_SALARY = 0.00008;
/** The bloc that holds this share of the world wins. Small test worlds never end. */
export const WIN_SHARE = 0.5;
const MIN_WORLD = 20;

interface State {
  rival: string | null;
  /** -100 (the rival's) to 100 (yours). */
  influence: Record<string, number>;
  agents: Record<string, number>;
  last: { country: string; text: string } | null;
  outcome?: 'won' | 'lost';
}
const clean = (): State => ({ rival: null, influence: {}, agents: {}, last: null });

/** Once the player is a world power, two blocs compete for the other countries. */
export class ColdWarSystem implements GameSystem {
  readonly id = 'cold-war';
  private state = clean();
  private version = 0;
  private listeners = new Set<() => void>();
  player: () => string | null | undefined = () => undefined;

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.state = clean(); this.changed(); }

  private largest(n: number) { return economy.entries().sort((a, b) => b[1].gdp.nominal - a[1].gdp.nominal).slice(0, n).map(([id]) => id); }
  /** A pole has the bomb, one of the ten largest economies, or five countries under its rule. */
  isPole(me: string) { return nuclear.has(me) || this.largest(10).includes(me) || territory.heldBy(me).length >= 5; }
  rival() { return this.state.rival; }
  influence(country: string) { return this.state.influence[country] ?? 0; }
  agents(country: string) { return this.state.agents[country] ?? 0; }
  last() { return this.state.last; }
  outcome() { return this.state.outcome; }
  clients(side: 'mine' | 'theirs') { return Object.keys(this.state.influence).filter((id) => (side === 'mine' ? this.influence(id) >= CLIENT : this.influence(id) <= -CLIENT)); }

  /** The strongest economy that is neither you nor your ally becomes the other pole. */
  begin(me: string): boolean {
    if (this.state.rival || !this.isPole(me)) return false;
    const rival = this.largest(10).find((id) => id !== me && territory.ownerOf(id) === id && !diplomacy.get(me, id).pacts.includes('alliance'));
    if (!rival) return false;
    this.state = { ...clean(), rival };
    diplomacy.adjust(me, rival, -20, 'الحرب الباردة');
    this.changed();
    return true;
  }

  private open(me: string, country: string) {
    return !!this.state.rival && country !== me && country !== this.state.rival && !!economy.get(country) && territory.ownerOf(country) === country;
  }
  private move(country: string, delta: number) {
    this.state.influence = { ...this.state.influence, [country]: Math.max(-100, Math.min(100, this.influence(country) + delta)) };
  }
  plant(me: string, country: string): boolean {
    if (!this.open(me, country) || this.agents(country) >= MAX_AGENTS || !economy.charge(me, AGENT_COST)) return false;
    this.state.agents = { ...this.state.agents, [country]: this.agents(country) + 1 };
    this.changed();
    return true;
  }
  fund(me: string, country: string): boolean {
    if (!this.open(me, country) || !economy.charge(me, FUND_COST)) return false;
    this.move(country, 15);
    diplomacy.adjust(me, country, 6, 'تمويل الحلفاء');
    this.changed();
    return true;
  }

  /** Each month agents work, some are caught, clients pay and the rival pushes back. */
  update({ day }: ClockSnapshot) {
    const me = this.player(), rival = this.state.rival;
    if (!me || !rival || this.state.outcome || day % 30) return;
    for (const [country, count] of Object.entries(this.state.agents)) {
      if (!count || !this.open(me, country)) continue;
      // Unpaid agents walk away.
      if (!economy.charge(me, AGENT_SALARY * count)) { this.state.agents = { ...this.state.agents, [country]: 0 }; continue; }
      if (seededUnit(`${country}:caught:${day}`) < 0.04 * count) {
        this.state.agents = { ...this.state.agents, [country]: count - 1 };
        this.state.last = { country, text: 'انكشف عميلك' };
        diplomacy.adjust(me, country, -15, 'كشف جواسيسك');
      } else this.move(country, 5 * count);
    }
    // Influence with nobody keeping it up fades.
    for (const country of Object.keys(this.state.influence)) {
      const v = this.influence(country);
      if (v && this.open(me, country) && !this.agents(country)) this.move(country, v > 0 ? -Math.min(2, v) : Math.min(2, -v));
    }
    // The rival works harder the further you get: countries already in play, then new ones.
    const effort = Math.max(1, Math.ceil(this.clients('mine').length / 8));
    for (let n = 0; n < effort + 2; n++) {
      // Finish winning over the countries it has started on, then open new ones.
      const started = Object.keys(this.state.influence).filter((id) => this.open(me, id) && this.influence(id) < 0 && this.influence(id) > -CLIENT);
      const fresh = this.largest(120).filter((id) => this.open(me, id) && !(id in this.state.influence));
      const played = Object.keys(this.state.influence).filter((id) => this.open(me, id) && this.influence(id) > -100);
      const pool = n < effort && started.length ? started : fresh.length ? fresh : played;
      if (!pool.length) continue;
      const country = pool[Math.floor(seededUnit(`${rival}:push:${day}:${n}`) * pool.length)]!;
      const before = this.influence(country);
      this.move(country, -15);
      if (before > -CLIENT && this.influence(country) <= -CLIENT) this.state.last = { country, text: 'انضم إلى المعسكر المنافس' };
    }
    for (const country of this.clients('mine')) {
      const s = economy.get(country);
      if (s && this.open(me, country)) economy.transfer(country, me, s.gdp.nominal * DUES);
    }
    const world = economy.entries().length;
    if (world >= MIN_WORLD) {
      if (this.clients('mine').length + territory.heldBy(me).length >= world * WIN_SHARE) this.state.outcome = 'won';
      else if (this.clients('theirs').length + territory.heldBy(rival).length >= world * WIN_SHARE) this.state.outcome = 'lost';
    }
    this.changed();
  }

  saveState() { return { version: 1, ...this.state }; }
  loadState(value: unknown) {
    const s = value as (State & { version?: unknown }) | null;
    if (s?.version !== 1 || !s.influence || !s.agents) throw new Error('Invalid cold war state');
    const { rival, influence, agents, last, outcome } = structuredClone(s);
    this.state = { rival, influence, agents, last, outcome }; this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const coldWar = new ColdWarSystem();
