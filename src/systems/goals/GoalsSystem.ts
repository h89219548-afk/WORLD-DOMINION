import type { ClockSnapshot } from '../../core/time/GameClock';
import type { GameSystem } from '../../core/types/system';
import { army } from '../army/ArmySystem';
import { chronicle } from '../chronicle/ChronicleSystem';
import { military } from '../military/MilitarySystem';
import { coastal } from '../naval/NavalSystem';
import { coldWar } from '../coldwar/ColdWarSystem';
import { economy } from '../economy/EconomySystem';
import { territory } from '../territory/TerritorySystem';

/** Countries to rule for a victory by conquest, and the share of world output for one by wealth. */
export const CONQUEST = 30;
export const WEALTH = 0.4;
/** No victory before the first year is over: a giant does not win by being picked. */
export const EARLIEST = 365;

export type Ending = 'conquest' | 'wealth' | 'coldWar' | 'defeat';

interface State { start: number | null; ending: Ending | null; read: boolean; done: string[]; base: number }
const clean = (): State => ({ start: null, ending: null, read: false, done: [], base: 0 });

const MAGHREB = ['country:DZA', 'country:MAR', 'country:TUN', 'country:LBY', 'country:MRT'];
interface Mission { id: string; title: string; goal: number; reward: number; have(me: string, base: number): number; for?(me: string): boolean }
const gdp = (me: string) => economy.get(me)?.gdp.nominal ?? 0;
/** One regional ambition for players who start there: take this many of the other states around you. */
const REGIONS: readonly [string, string, string, number][] = [
  ['gulf', 'وحّد الخليج', 'SAU ARE QAT KWT BHR OMN', 4],
  ['nile', 'سيطر على وادي النيل', 'EGY SDN SSD ETH UGA', 3],
  ['levant', 'وحّد بلاد الشام والرافدين', 'SYR JOR LBN IRQ PSE', 3],
  ['europe', 'تزعّم أوروبا الغربية', 'FRA DEU ITA ESP GBR BEL NLD PRT CHE AUT', 4],
  ['balkans', 'وحّد البلقان', 'SRB HRV BIH ALB MKD MNE BGR ROU GRC', 4],
  ['east', 'سيطر على شرق أوروبا', 'RUS UKR BLR POL MDA LTU LVA EST', 3],
  ['sahel', 'وحّد الساحل الإفريقي', 'MLI NER TCD BFA SEN NGA', 3],
  ['asia', 'تزعّم شرق آسيا', 'CHN JPN KOR PRK MNG TWN', 2],
  ['south', 'وحّد جنوب آسيا', 'IND PAK BGD LKA NPL AFG', 3],
  ['latin', 'وحّد أمريكا الجنوبية', 'BRA ARG CHL PER COL VEN BOL PRY URY ECU', 4],
  ['north', 'تزعّم أمريكا الشمالية', 'USA CAN MEX CUB GTM', 2],
];
const region = (id: string, title: string, codes: string, goal: number): Mission => {
  const list = codes.split(' ').map((c) => `country:${c}`);
  return { id, title, goal, reward: 0.1, have: (me) => territory.heldBy(me).filter((c) => list.includes(c)).length, for: (me) => list.includes(me) };
};
/** Small goals on the way to victory. `reward` is a share of monthly GDP paid once. */
export const MISSIONS: readonly Mission[] = [
  { id: 'armies', title: 'امتلك 5 جيوش', goal: 5, reward: 0.01, have: (me) => military.all().filter((u) => u.owner === me).length },
  { id: 'tanks', title: 'اجمع 500 دبابة', goal: 500, reward: 0.01, have: (me) => army.stock(me, ['tank']).reduce((n, e) => n + e.count, 0) },
  { id: 'air', title: 'امتلك 4 أسراب', goal: 4, reward: 0.01, have: (me) => military.forces(me).air },
  { id: 'navy', title: 'امتلك 4 أساطيل', goal: 4, reward: 0.01, have: (me) => military.forces(me).navy, for: coastal },
  { id: 'growth', title: 'ارفع اقتصادك بنسبة 25%', goal: 25, reward: 0.03, have: (me, base) => (base ? Math.max(0, Math.floor((gdp(me) / base - 1) * 100)) : 0) },
  { id: 'first', title: 'ضم أول دولة', goal: 1, reward: 0.03, have: (me) => territory.heldBy(me).length },
  { id: 'five', title: 'احكم 5 دول', goal: 5, reward: 0.05, have: (me) => territory.heldBy(me).length },
  { id: 'maghreb', title: 'وحّد المغرب العربي', goal: 4, reward: 0.1, have: (me) => territory.heldBy(me).filter((id) => MAGHREB.includes(id)).length, for: (me) => MAGHREB.includes(me) },
  ...REGIONS.map(([id, title, codes, goal]) => region(id, title, codes, goal)),
];
export const MISSION_DAYS = 10;
/** Rewards have to be felt next to the monthly income. */
export const REWARD_SCALE = 2;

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

  missions(me: string) {
    return MISSIONS.filter((m) => !m.for || m.for(me)).map((m) => {
      const done = this.state.done.includes(m.id);
      return { ...m, done, value: done ? m.goal : Math.min(m.goal, m.have(me, this.state.base)) };
    });
  }
  private checkMissions(me: string) {
    for (const m of this.missions(me)) {
      if (m.done || m.value < m.goal) continue;
      this.state = { ...this.state, done: [...this.state.done, m.id] };
      economy.earn(me, gdp(me) * m.reward * REWARD_SCALE);
      chronicle.add({ category: 'decision', title: 'أنجزت مهمة: {x}', a: me, x: m.title });
      this.changed();
    }
  }

  progress(me: string) {
    const all = economy.entries(), world = all.reduce((n, [, s]) => n + s.gdp.nominal, 0);
    return { conquest: territory.heldBy(me).length, wealth: world ? (economy.get(me)?.gdp.nominal ?? 0) / world : 0 };
  }

  update({ day }: ClockSnapshot) {
    const me = this.player();
    if (!me) return;
    this.state.start ??= day;
    this.state.base ||= gdp(me);
    if (day % MISSION_DAYS === 0 && territory.ownerOf(me) === me) this.checkMissions(me);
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
    this.state = { start: s.start ?? null, ending: s.ending ?? null, read: !!s.read, done: [...(s.done ?? [])], base: s.base ?? 0 }; this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const goals = new GoalsSystem();
