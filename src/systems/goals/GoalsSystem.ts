import type { ClockSnapshot } from '../../core/time/GameClock';
import type { GameSystem } from '../../core/types/system';
import { coldWar } from '../coldwar/ColdWarSystem';
import { economy } from '../economy/EconomySystem';
import { territory } from '../territory/TerritorySystem';

/** Countries to rule for a victory by conquest, and the share of world output for one by wealth. */
export const CONQUEST = 30;
export const WEALTH = 0.4;
/** No victory before the first year is over: a giant does not win by being picked. */
export const EARLIEST = 365;

export type Ending = 'conquest' | 'wealth' | 'coldWar' | 'defeat';

interface State { start: number | null; ending: Ending | null; read: boolean }
const clean = (): State => ({ start: null, ending: null, read: false });

/** Decides when the game is won or lost. Play may go on afterwards. */
export class GoalsSystem implements GameSystem {
  readonly id = 'goals';
  private state = clean();
  private version = 0;
  private listeners = new Set<() => void>();
  player: () => string | null | undefined = () => undefined;

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.state = clean(); this.changed(); }
  ending() { return this.state.ending; }
  unread() { return !!this.state.ending && !this.state.read; }
  read() { this.state.read = true; this.changed(); }

  progress(me: string) {
    const all = economy.entries(), world = all.reduce((n, [, s]) => n + s.gdp.nominal, 0);
    return { conquest: territory.heldBy(me).length, wealth: world ? (economy.get(me)?.gdp.nominal ?? 0) / world : 0 };
  }

  update({ day }: ClockSnapshot) {
    const me = this.player();
    if (!me) return;
    this.state.start ??= day;
    if (this.state.ending === 'defeat') return;
    let ending: Ending | null = null;
    if (territory.ownerOf(me) !== me) ending = 'defeat';
    else if (!this.state.ending && day - this.state.start >= EARLIEST && day % 30 === 0) {
      const p = this.progress(me);
      ending = p.conquest >= CONQUEST ? 'conquest' : coldWar.outcome() === 'won' ? 'coldWar' : p.wealth >= WEALTH ? 'wealth' : null;
    }
    if (!ending) return;
    this.state = { ...this.state, ending, read: false };
    this.changed();
  }

  saveState() { return { version: 1, ...this.state }; }
  loadState(value: unknown) {
    const s = value as (State & { version?: unknown }) | null;
    if (s?.version !== 1) throw new Error('Invalid goals state');
    this.state = { start: s.start ?? null, ending: s.ending ?? null, read: !!s.read }; this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const goals = new GoalsSystem();
