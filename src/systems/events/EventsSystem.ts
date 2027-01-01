import type { ClockSnapshot } from '../../core/time/GameClock';
import type { GameSystem } from '../../core/types/system';
import { chronicle, type Category } from '../chronicle/ChronicleSystem';
import { economy } from '../economy/EconomySystem';
import { seededUnit } from '../politics/model';

export const EVENT_DAYS = 60;
/** An event does not return until this many others have happened. */
export const RECENT = 7;
interface WorldEvent { title: string; category: Category; gain?: { capacity?: number; productivity?: number; energy?: number; food?: number }; money?: number }
/** `money` is a share of monthly GDP added to the treasury. */
export const EVENTS: readonly WorldEvent[] = [
  { title: 'اكتشاف حقل طاقة جديد', category: 'infrastructure', gain: { energy: 0.04 } },
  { title: 'موسم فلاحي ممتاز', category: 'economy', gain: { food: 0.05 } },
  { title: 'موجة جفاف', category: 'crisis', gain: { food: -0.04 } },
  { title: 'زلزال يضرب المصانع', category: 'crisis', gain: { capacity: -0.015 } },
  { title: 'استثمار أجنبي كبير', category: 'economy', money: 0.02 },
  { title: 'اختراع يرفع الإنتاجية', category: 'infrastructure', gain: { productivity: 0.01 } },
  { title: 'إضراب عمالي', category: 'crisis', gain: { capacity: -0.006 } },
  { title: 'فيضانات واسعة', category: 'crisis', gain: { food: -0.02, capacity: -0.005 } },
  { title: 'انتعاش السياحة', category: 'economy', money: 0.01 },
  { title: 'انتشار وباء', category: 'crisis', gain: { capacity: -0.01 } },
  { title: 'عطل كبير في شبكة الكهرباء', category: 'crisis', gain: { energy: -0.03 } },
  { title: 'عقد تصدير رابح', category: 'economy', money: 0.015 },
];

/** Every few weeks something happens at home. The same game always meets the same events. */
export class EventsSystem implements GameSystem {
  readonly id = 'events';
  player: () => string | null | undefined = () => undefined;

  /** The last few events, so the same news does not keep coming. */
  private recent: string[] = [];

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.recent = []; }
  update({ day }: ClockSnapshot) {
    const me = this.player();
    if (!me || !day || day % EVENT_DAYS || !economy.get(me)) return;
    const fresh = EVENTS.filter((e) => !this.recent.includes(e.title));
    const event = fresh[Math.floor(seededUnit(`${me}:event:${day}`) * fresh.length)]!;
    this.recent = [...this.recent, event.title].slice(-RECENT);
    if (event.gain) economy.develop(me, event.gain);
    if (event.money) economy.earn(me, economy.get(me)!.gdp.nominal * event.money);
    chronicle.add({ category: event.category, title: event.title, a: me });
  }
  saveState() { return { version: 1, recent: this.recent }; }
  loadState(state: unknown) { this.recent = [...((state as { recent?: string[] } | null)?.recent ?? [])]; }
}
export const events = new EventsSystem();
