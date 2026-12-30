import type { GameSystem } from '../../core/types/system';
import { economy } from '../economy/EconomySystem';
import { military } from '../military/MilitarySystem';
import { provincesOf } from '../war/geo';
import { territory } from './TerritorySystem';

/** Share of an occupied country's monthly GDP paid to its occupier. */
export const TRIBUTE = 0.05;
/** Days an occupied country may be left without a garrison before it breaks free. */
export const REVOLT_DAYS = 180;
/** Guarded days after which a place is integrated: it no longer revolts and pays double. */
export const INTEGRATE_DAYS = 720;

/** Share of an integrated country's people and production that joins its owner, once. */
export const ABSORB = 0.5;

/** Makes occupation pay, and makes it cost troops to keep. */
export class OccupationSystem implements GameSystem {
  readonly id = 'occupation';
  private unguarded: Record<string, number> = {};
  /** Guarded days, keyed by owner@place so a new owner starts again. */
  private guarded: Record<string, number> = {};
  /** Places whose economy already joined an owner: never split twice. */
  private absorbed: string[] = [];
  /** Set by the composition root: the player's country is freed by the player, not by this revolt. */
  player: () => string | null | undefined = () => undefined;

  /** Set by the composition root: tells the player a province slipped away. */
  revolted: (country: string, holder: string, name: string) => void = () => {};

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.unguarded = {}; this.guarded = {}; this.absorbed = []; }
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
      if ((kept[key] ?? 0) >= INTEGRATE_DAYS && !this.absorbed.includes(place) && economy.absorb(place, owner, ABSORB)) this.absorbed.push(place);
      const s = economy.get(place);
      if (monthly && s) economy.transfer(place, owner, s.gdp.nominal * TRIBUTE * (done ? 2 : 1));
    }
    // Provinces of a country that has not fallen yet pay their share and need the same garrison.
    for (const [region, owner] of Object.entries(territory.regions())) {
      const [iso, index] = region.split(':'), place = `country:${iso}`;
      // The player takes their own provinces back by fighting.
      if (place === this.player()) continue;
      const key = `${owner}@${region}`, guard = held.includes(`${owner}@${place}`), done = (this.guarded[key] ?? 0) >= INTEGRATE_DAYS;
      if (guard || done) kept[key] = (this.guarded[key] ?? 0) + 1;
      else {
        const days = (this.unguarded[region] ?? 0) + 1;
        if (days >= REVOLT_DAYS) {
          territory.setRegion(place, Number(index), territory.ownerOf(place));
          this.revolted(place, owner, provincesOf(place)[Number(index)]?.[0] ?? '');
          continue;
        }
        next[region] = days;
      }
      const s = economy.get(place), parts = provincesOf(place).length;
      if (monthly && s && parts) economy.transfer(place, owner, s.gdp.nominal * TRIBUTE * (done ? 2 : 1) / parts);
    }
    this.unguarded = next;
    this.guarded = kept;
  }

  saveState() { return { version: 1, unguarded: this.unguarded, guarded: this.guarded, absorbed: this.absorbed }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; unguarded?: Record<string, number>; guarded?: Record<string, number>; absorbed?: string[] } | null;
    if (s?.version !== 1 || !s.unguarded || typeof s.unguarded !== 'object') throw new Error('Invalid occupation state');
    this.unguarded = { ...s.unguarded };
    this.guarded = { ...s.guarded };
    this.absorbed = [...(s.absorbed ?? [])];
  }
}

export const occupation = new OccupationSystem();
