import type { ClockSnapshot } from '../../core/time/GameClock';
import type { GameSystem } from '../../core/types/system';
import { chronicle } from '../chronicle/ChronicleSystem';
import { economy } from '../economy/EconomySystem';
import { politics } from '../politics/PoliticalSystem';
import { clamp, seededUnit } from '../politics/model';

export const DECISION_DAYS = 135;
type Gain = { capacity?: number; productivity?: number; energy?: number; food?: number };
/** `money` is a share of monthly GDP: positive is paid in, negative is paid out. */
export interface Choice { label: string; effect: string; money?: number; gain?: Gain; approval?: number }
export interface Dilemma { id: string; title: string; choices: readonly [Choice, Choice] }

export const DILEMMAS: readonly Dilemma[] = [
  { id: 'strike', title: 'عمال المصانع يطالبون برفع الأجور', choices: [
    { label: 'ارفع الأجور', effect: 'تدفع مالًا ويرتفع الرضا', money: -0.02, approval: 5 },
    { label: 'ارفض', effect: 'يتعطل الإنتاج ويغضب الشعب', gain: { capacity: -0.01 }, approval: -4 }] },
  { id: 'gas', title: 'شركة أجنبية تعرض استغلال حقل غاز', choices: [
    { label: 'اقبل العرض', effect: 'مال فوري وطاقة أقل لاحقًا', money: 0.08, gain: { energy: -0.02 } },
    { label: 'استغله بنفسك', effect: 'تدفع الآن وتزيد طاقتك', money: -0.03, gain: { energy: 0.06 } }] },
  { id: 'drought', title: 'الفلاحون يطلبون دعمًا عاجلًا', choices: [
    { label: 'ادعمهم', effect: 'تدفع مالًا ويزيد الغذاء', money: -0.02, gain: { food: 0.05 }, approval: 2 },
    { label: 'استورد الغذاء', effect: 'تدفع أقل ويغضب الريف', money: -0.008, approval: -3 }] },
  { id: 'students', title: 'الجامعات تطلب ميزانية للبحث', choices: [
    { label: 'موّل البحث', effect: 'تدفع مالًا وترتفع الإنتاجية', money: -0.04, gain: { productivity: 0.025 } },
    { label: 'أجّل الطلب', effect: 'يتراجع الرضا قليلًا', approval: -3 }] },
  { id: 'festival', title: 'اقتراح بتنظيم ألعاب رياضية دولية', choices: [
    { label: 'نظّمها', effect: 'تكلف كثيرًا ويفرح الشعب', money: -0.05, approval: 8, gain: { capacity: 0.008 } },
    { label: 'ارفض', effect: 'توفر المال', money: 0.005, approval: -2 }] },
  { id: 'tax', title: 'رجال الأعمال يطلبون إعفاء ضريبيًا', choices: [
    { label: 'امنح الإعفاء', effect: 'تخسر مالًا وتكبر المصانع', money: -0.03, gain: { capacity: 0.02 } },
    { label: 'ارفض', effect: 'تحصّل الضرائب كاملة', money: 0.015, gain: { capacity: -0.004 } }] },
  { id: 'corruption', title: 'فضيحة فساد تهز وزارة', choices: [
    { label: 'حاكمهم علنًا', effect: 'يرتفع الرضا ويتباطأ العمل', approval: 6, gain: { capacity: -0.005 } },
    { label: 'أغلق الملف', effect: 'يغضب الشعب', approval: -7 }] },
  { id: 'refugees', title: 'آلاف اللاجئين على الحدود', choices: [
    { label: 'استقبلهم', effect: 'تدفع الآن وتكسب أيدي عاملة', money: -0.02, gain: { capacity: 0.012 }, approval: -1 },
    { label: 'أغلق الحدود', effect: 'يرتاح بعض الشعب بلا كلفة', approval: 1 }] },
];

/** Every few months the player is asked to choose. The question waits until it is answered or replaced. */
export class DecisionSystem implements GameSystem {
  readonly id = 'decisions';
  private open: string | null = null;
  private recent: string[] = [];
  private version = 0;
  private listeners = new Set<() => void>();
  player: () => string | null | undefined = () => undefined;

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.open = null; this.recent = []; this.changed(); }
  pending(): Dilemma | undefined { return DILEMMAS.find((d) => d.id === this.open); }

  choose(index: 0 | 1): boolean {
    const me = this.player(), dilemma = this.pending(), s = me ? economy.get(me) : undefined;
    if (!me || !dilemma || !s) return false;
    const { money = 0, gain, approval } = dilemma.choices[index];
    if (money > 0) economy.earn(me, s.gdp.nominal * money);
    if (money < 0) economy.charge(me, -money);
    if (gain) economy.develop(me, gain);
    if (approval) politics.act(me, (p) => { p.government.approval = clamp(p.government.approval + approval); return true; });
    this.open = null;
    this.changed();
    return true;
  }

  update({ day }: ClockSnapshot) {
    const me = this.player();
    if (!me || !day || day % DECISION_DAYS || !economy.get(me)) return;
    const fresh = DILEMMAS.filter((d) => !this.recent.includes(d.id));
    const next = fresh[Math.floor(seededUnit(`${me}:decision:${day}`) * fresh.length)]!;
    this.open = next.id;
    this.recent = [...this.recent, next.id].slice(-5);
    chronicle.add({ category: 'decision', title: next.title, a: me });
    this.changed();
  }

  saveState() { return { version: 1, open: this.open, recent: this.recent }; }
  loadState(state: unknown) {
    const s = state as { open?: string | null; recent?: string[] } | null;
    this.open = s?.open ?? null; this.recent = [...(s?.recent ?? [])]; this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const decisions = new DecisionSystem();
