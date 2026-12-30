import type { GameSystem } from '../../core/types/system';
import { diplomacy } from '../diplomacy/DiplomacySystem';
import { economy } from '../economy/EconomySystem';

/** Countries that start the game as nuclear powers. */
const POWERS = ['USA', 'RUS', 'CHN', 'FRA', 'GBR', 'IND', 'PAK', 'PRK', 'ISR'];
/** Costs are shares of GDP. `anger` is what each power thinks of the step. */
export const STEPS = [
  { name: 'برنامج البحث النووي', days: 120, cost: 0.025, anger: 0 },
  { name: 'تخصيب اليورانيوم', days: 240, cost: 0.06, anger: -12 },
  { name: 'التجربة النووية', days: 180, cost: 0.075, anger: -25 },
] as const;
export const WARHEAD = { days: 90, cost: 0.02 };

interface Program { level: number; warheads: number; daysLeft?: number }

/** An abstract nuclear program. Weapons are never used: they only deter. */
export class NuclearSystem implements GameSystem {
  readonly id = 'nuclear';
  private programs: Record<string, Program> = {};
  private version = 0;
  private listeners = new Set<() => void>();

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.programs = {}; this.changed(); }
  of(country: string): Program {
    return this.programs[country] ?? (POWERS.includes(country.slice(8)) ? { level: STEPS.length, warheads: 0 } : { level: 0, warheads: 0 });
  }
  has(country: string) { return this.of(country).level >= STEPS.length; }
  /** A nuclear state cannot be attacked by one without the bomb. */
  deters(defender: string, attacker: string) { return this.has(defender) && !this.has(attacker); }

  /** Every three warheads add a defender to the owner's lands, up to three. */
  guard(country: string) { return Math.min(3, Math.floor(this.of(country).warheads / 3)); }

  /** Starts the next step, or one more warhead once the test is done. */
  start(country: string): boolean {
    const p = this.of(country), step = STEPS[p.level] ?? WARHEAD;
    if (p.daysLeft || !economy.charge(country, step.cost)) return false;
    this.programs = { ...this.programs, [country]: { ...p, daysLeft: step.days } };
    this.changed();
    return true;
  }

  private protest(country: string, delta: number) {
    for (const iso of POWERS) {
      const power = `country:${iso}`;
      if (power !== country && economy.get(power) && !diplomacy.get(country, power).pacts.includes('alliance')) diplomacy.adjust(country, power, delta, 'برنامجك النووي');
    }
  }

  update() {
    let worked = false;
    for (const [country, p] of Object.entries(this.programs)) {
      if (!p.daysLeft) continue;
      worked = true;
      const done = p.daysLeft <= 1;
      const step = STEPS[p.level];
      this.programs = { ...this.programs, [country]: !done ? { ...p, daysLeft: p.daysLeft - 1 }
        : step ? { level: p.level + 1, warheads: p.warheads } : { level: p.level, warheads: p.warheads + 1 } };
      if (done && step?.anger) this.protest(country, step.anger);
    }
    if (worked) this.changed();
  }

  saveState() { return { version: 1, programs: this.programs }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; programs?: Record<string, Program> } | null;
    if (s?.version !== 1 || !s.programs || typeof s.programs !== 'object') throw new Error('Invalid nuclear state');
    this.programs = structuredClone(s.programs); this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const nuclear = new NuclearSystem();
