import type { GameSystem } from '../../core/types/system';
import type { ClockSnapshot } from '../../core/time/GameClock';
import { diplomacy } from '../diplomacy/DiplomacySystem';
import { economy } from '../economy/EconomySystem';
import { intelligence } from '../intelligence/IntelligenceSystem';
import { faithOf, UNION_NAME } from './faith';
import { military } from '../military/MilitarySystem';
import { politics } from '../politics/PoliticalSystem';
import { clamp, seededUnit, type GovernmentType } from '../politics/model';

/** Game rules, not claims about any real country. Costs are shares of yearly GDP. */
export const OPS = {
  sabotage: { cost: 0.002, chance: 0.6 },
  assassinate: { cost: 0.004, chance: 0.35 },
  coup: { cost: 0.008, chance: 0.3 },
} as const;
export type Op = keyof typeof OPS;
export const PAY_COST = 0.003, GUARD_COST = 0.002, MAX_GUARD = 3, OP_COOLDOWN = 90, DICTATOR_LOYALTY = 60;
export const FAITH_COST = 0.002, RULE_AT = 50, UNION_AT = 70, UNION_APPROVAL = 55;
const GENERALS = ['اللواء سليم', 'العقيد مراد', 'الجنرال فارس', 'اللواء ناصر'];

export interface Regime {
  loyalty: number; guard: number;
  /** Government type to return to; set while the constitution is suspended. */
  previous?: GovernmentType;
  /** A coup being prepared. It succeeds if it is not answered within a month. */
  plot?: number;
  /** Weight of religious institutions, 0–100. */
  devotion?: number; religious?: boolean;
  /** Set once a religious union is declared; holds the countries that joined. */
  members?: string[];
  clients: string[]; opDay: Record<string, number>; log: { date: string; text: string }[];
}
const fresh = (): Regime => ({ loyalty: 65, guard: 0, clients: [], opDay: {}, log: [] });

export class PowerSystem implements GameSystem {
  readonly id = 'power';
  player: () => string | null | undefined = () => null;
  private states: Record<string, Regime> = {};
  private day = 0;
  private date = '';
  private version = 0;
  private listeners = new Set<() => void>();

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.states = {}; this.changed(); }
  of(country: string): Regime { return this.states[country] ?? fresh(); }
  isClient(country: string, other: string) { const r = this.of(country); return r.clients.includes(other) || !!r.members?.includes(other); }
  devotion(country: string) { return this.of(country).devotion ?? 30; }

  fundFaith(country: string) {
    if (!faithOf(country) || !economy.charge(country, FAITH_COST)) return false;
    this.edit(country, (r) => { r.devotion = clamp((r.devotion ?? 30) + 10); }, 'دعمت المؤسسات الدينية');
    this.shift(country, 1);
    return true;
  }
  secularize(country: string) {
    if (!faithOf(country) || this.of(country).members) return false;
    this.edit(country, (r) => { r.devotion = clamp((r.devotion ?? 30) - 15); delete r.religious; }, 'فصلت مؤسسات الدين عن الحكم');
    this.shift(country, this.devotion(country) > RULE_AT ? -6 : -2);
    return true;
  }
  religiousRule(country: string) {
    if (!faithOf(country) || this.of(country).religious || this.devotion(country) < RULE_AT) return false;
    this.edit(country, (r) => { r.religious = true; r.loyalty = clamp(r.loyalty - 8); }, 'سلمت الحكم للتيار الديني');
    return true;
  }
  declareUnion(country: string) {
    const faith = faithOf(country), r = this.of(country);
    if (!faith || r.members || !r.religious || this.devotion(country) < UNION_AT || this.gov(country).government.approval < UNION_APPROVAL) return false;
    this.edit(country, (x) => { x.members = []; }, `أعلنت قيام ${UNION_NAME[faith]}`);
    return true;
  }
  /** Asks a country of the same tradition to join. It decides from its relation with you and your weight. */
  invite(country: string, target: string): 'joined' | 'refused' | 'blocked' {
    const r = this.of(country), last = r.opDay[`invite:${target}`];
    if (!r.members || target === country || faithOf(target) !== faithOf(country) || this.isClient(country, target) || (last !== undefined && this.day - last < OP_COOLDOWN)) return 'blocked';
    const relation = diplomacy.get(country, target);
    const chance = 0.15 + (this.devotion(country) - UNION_AT) / 100 + relation.score / 200;
    const joined = relation.status !== 'severed' && seededUnit(`${country}:${target}:join:${this.day}`) < chance;
    const day = this.day;
    this.edit(country, (x) => { x.opDay[`invite:${target}`] = day; if (joined) x.members!.push(target); }, joined ? 'انضمت دولة جديدة إلى الاتحاد' : 'رُفضت دعوة الانضمام');
    return joined ? 'joined' : 'refused';
  }
  private edit(country: string, change: (r: Regime) => void, text?: string) {
    const r = structuredClone(this.of(country));
    change(r);
    if (text) r.log = [{ date: this.date, text }, ...r.log].slice(0, 20);
    this.states = { ...this.states, [country]: r };
    this.changed();
  }
  private gov(country: string) { return politics.ensureCountry(country)!; }
  private shift(country: string, approval: number) { politics.act(country, (s) => { s.government.approval = clamp(s.government.approval + approval); return true; }); }

  payArmy(country: string) {
    if (!economy.charge(country, PAY_COST)) return false;
    this.edit(country, (r) => { r.loyalty = clamp(r.loyalty + 12); }, 'رفعت رواتب الجيش');
    return true;
  }
  guard(country: string) {
    if (this.of(country).guard >= MAX_GUARD || !economy.charge(country, GUARD_COST)) return false;
    this.edit(country, (r) => { r.guard++; }, 'دعّمت الحرس الرئاسي');
    return true;
  }
  /** Set by the composition root: which general leads a coup. */
  plotter: (country: string) => string | undefined = () => undefined;
  /** Starts a plot against this country's government, unless one is running. */
  startPlot(country: string) {
    if (this.of(country).plot !== undefined) return false;
    this.edit(country, (r) => { r.plot = this.day; }, 'المخابرات: ضباط يحضّرون لانقلاب');
    return true;
  }
  /** Suspends parliament and elections. Needs a loyal army. */
  takeOver(country: string) {
    const s = this.gov(country);
    if (this.of(country).previous || this.of(country).loyalty < DICTATOR_LOYALTY || s.government.type === 'military') return false;
    const previous = s.government.type;
    politics.configureGovernment(country, { type: 'military' });
    this.shift(country, -15);
    this.edit(country, (r) => { r.previous = previous; }, 'حللت البرلمان وأعلنت حكم الفرد');
    return true;
  }
  restore(country: string) {
    const previous = this.of(country).previous;
    if (!previous) return false;
    this.gov(country);
    politics.configureGovernment(country, { type: previous });
    this.shift(country, 8);
    this.edit(country, (r) => { delete r.previous; }, 'أعدت الحكم الدستوري');
    return true;
  }
  /** Adds a year to the current term, at a price in approval. */
  extendTerm(country: string) {
    const s = this.gov(country);
    if (s.government.type === 'military' || s.government.type === 'absolute_monarchy') return false;
    politics.act(country, (p) => { p.government.nextElectionDay += 365; return true; });
    this.shift(country, -8);
    this.edit(country, (r) => { r.loyalty = clamp(r.loyalty - 4); }, 'مددت العهدة سنة');
    return true;
  }
  suppress(country: string): boolean {
    const r = this.of(country);
    if (r.plot === undefined) return false;
    const chance = r.loyalty / 100 + r.guard * 0.12;
    if (seededUnit(`${country}:${r.plot}:suppress`) < chance) {
      this.shift(country, -4);
      this.edit(country, (x) => { delete x.plot; x.loyalty = clamp(x.loyalty + 10); }, 'قمعت محاولة الانقلاب');
      return true;
    }
    this.overthrow(country);
    return false;
  }
  /** Ends a plot peacefully: the constitution returns and elections are held. */
  concede(country: string) {
    if (this.of(country).plot === undefined) return false;
    this.restore(country);
    this.gov(country);
    politics.holdElection(country);
    this.edit(country, (r) => { delete r.plot; r.loyalty = clamp(r.loyalty + 15); }, 'تنازلت للمتمردين وأجريت انتخابات');
    return true;
  }
  private overthrow(country: string) {
    const s = this.gov(country);
    const previous = this.of(country).previous ?? (s.government.type === 'military' ? undefined : s.government.type);
    const general = this.plotter(country) ?? GENERALS[this.day % GENERALS.length]!;
    politics.configureGovernment(country, { type: 'military', headOfState: general, approval: 35 });
    economy.charge(country, 0.02);
    military.destroy(country, 2);
    this.edit(country, (r) => { delete r.plot; delete r.religious; delete r.members; r.previous = previous; r.loyalty = 55; r.guard = 0; }, `نجح الانقلاب: ${general} استولى على السلطة`);
  }

  /** What stops an operation, or null. */
  blocked(by: string, target: string, op: Op): string | null {
    if (!target || by === target) return 'اختر دولة';
    if (!intelligence.reports(by).some((r) => r.target === target)) return 'تحتاج تقرير تجسس عن هذه الدولة أولًا';
    const last = this.of(by).opDay[target];
    if (last !== undefined && this.day - last < OP_COOLDOWN) return 'الشبكة مختبئة بعد العملية السابقة';
    if (op === 'coup' && this.isClient(by, target)) return 'هذه الدولة تابعة لك أصلًا';
    return null;
  }
  operate(by: string, target: string, op: Op): 'done' | 'failed' | 'blocked' {
    if (this.blocked(by, target, op) || !economy.charge(by, OPS[op].cost)) return 'blocked';
    const s = this.gov(target);
    // A weak government is an easier target.
    const chance = OPS[op].chance + (50 - s.government.approval) / 200;
    const won = seededUnit(`${by}:${target}:${op}:${this.day}`) < chance;
    const day = this.day;
    if (!won) {
      diplomacy.sanction(target, by);
      this.edit(by, (r) => { r.opDay[target] = day; }, 'انكشفت العملية وفرضت الدولة المستهدفة عقوبات');
      return 'failed';
    }
    if (op === 'sabotage') military.destroy(target, 1);
    else if (op === 'assassinate') {
      politics.configureGovernment(target, { headOfState: 'خليفة مؤقت' });
      this.shift(target, -20);
    } else {
      politics.configureGovernment(target, { type: 'military', headOfState: GENERALS[day % GENERALS.length]! });
      this.shift(target, -10);
    }
    this.edit(by, (r) => { r.opDay[target] = day; if (op === 'coup') r.clients.push(target); },
      op === 'sabotage' ? 'نجح تخريب وحدة عسكرية' : op === 'assassinate' ? 'نجح الاغتيال' : 'نجح الانقلاب المدعوم: دولة تابعة جديدة');
    return 'done';
  }

  update({ day, date }: ClockSnapshot) {
    this.day = day; this.date = date;
    const me = this.player();
    if (!me || day % 30) return;
    const s = this.gov(me), r = this.of(me), approval = s.government.approval;
    if (r.plot !== undefined) { this.overthrow(me); return; }
    // The army drifts towards the public mood.
    const loyalty = clamp(r.loyalty + (approval - r.loyalty) * 0.08 - (r.previous ? 1 : 0));
    const risk = (loyalty < 40 ? 0.15 : 0) + (approval < 30 ? 0.1 : 0) + (r.previous && approval < 45 ? 0.1 : 0) - r.guard * 0.05;
    const plot = seededUnit(`${me}:${day}:plot`) < risk;
    if (r.religious && this.devotion(me) >= RULE_AT) this.shift(me, 0.5);
    this.edit(me, (x) => { x.devotion = clamp(this.devotion(me) - (x.religious ? 0 : 1)); x.loyalty = loyalty; if (plot) x.plot = day; }, plot ? 'المخابرات: ضباط يحضّرون لانقلاب' : undefined);
  }

  saveState() { return { version: 1, day: this.day, date: this.date, states: this.states }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; day?: number; date?: string; states?: Record<string, Regime> } | null;
    if (s?.version !== 1 || !s.states || Object.values(s.states).some((r) => !Array.isArray(r?.clients) || !Array.isArray(r.log) || !r.opDay)) throw new Error('Invalid power state');
    this.states = structuredClone(s.states); this.day = s.day ?? 0; this.date = s.date ?? ''; this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const power = new PowerSystem();
