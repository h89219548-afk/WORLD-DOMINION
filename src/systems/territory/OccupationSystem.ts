import type { GameSystem } from '../../core/types/system';
import { economy } from '../economy/EconomySystem';
import { military } from '../military/MilitarySystem';
import { territory } from './TerritorySystem';

/** Share of an occupied country's monthly GDP paid to its occupier. */
export const TRIBUTE = 0.05;
/** Days an occupied country may be left without a garrison before it breaks free. */
export const REVOLT_DAYS = 180;
/** Guarded days after which a place is integrated: it no longer revolts and pays double. */
export const INTEGRATE_DAYS = 720;

/** Makes occupation pay, and makes it cost troops to keep. */
export class OccupationSystem implements GameSystem {
  readonly id = 'occupation';
  private unguarded: Record<string, number> = {};
  /** Guarded days, keyed by owner@place so a new owner starts again. */
  private guarded: Record<string, number> = {};
  /** Set by the composition root: the player's country is freed by the player, not by this revolt. */
  player: () => string | null | undefined = () => undefined;

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.unguarded = {}; this.guarded = {}; }
  integrated(place: string) { return (this.guarded[`${territory.ownerOf(place)}@${place}`] ?? 0) >= INTEGRATE_DAYS; }

  /** Days left before the place revolts, or undefined while it is guarded. */
  daysToRevolt(place: string) { const d = this.unguarded[place]; return d ? REVOLT_DAYS - d : undefined; }

  update(time?: { date: string }) {
    const monthly = !!time?.date.endsWith('-01');
    const held = [...new Set(military.all().filter((u) => !u.to).map((u) => `${u.owner}@${u.at}`))];
    const next: Record<string, number> = {}, kept: Record<string, number> = {};
    for (const place of territory.occupied()) {
      if (place === this.player()) continue;
      const owner = territory.ownerOf(place);
      const key = `${owner}@${place}`, guard = held.includes(key), done = this.integrated(place);
      if (guard || done) kept[key] = (this.guarded[key] ?? 0) + 1;
      if (!guard && !done) {
        const days = (this.unguarded[place] ?? 0) + 1;
        if (days >= REVOLT_DAYS) { territory.release(place, time?.date); continue; }
        next[place] = days;
      }
      const s = economy.get(place);
      if (monthly && s) economy.transfer(place, owner, s.gdp.nominal * TRIBUTE * (done ? 2 : 1));
    }
    this.unguarded = next;
    this.guarded = kept;
  }

  saveState() { return { version: 1, unguarded: this.unguarded, guarded: this.guarded }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; unguarded?: Record<string, number>; guarded?: Record<string, number> } | null;
    if (s?.version !== 1 || !s.unguarded || typeof s.unguarded !== 'object') throw new Error('Invalid occupation state');
    this.unguarded = { ...s.unguarded };
    this.guarded = { ...s.guarded };
  }
}

export const occupation = new OccupationSystem();
