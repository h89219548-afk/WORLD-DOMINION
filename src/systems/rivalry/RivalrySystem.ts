import type { ClockSnapshot } from '../../core/time/GameClock';
import type { GameSystem } from '../../core/types/system';
import { economy } from '../economy/EconomySystem';
import { politics } from '../politics/PoliticalSystem';
import { clamp, seededUnit } from '../politics/model';
import { power } from '../power/PowerSystem';

export const GENERAL_NAMES = ['اللواء سليم', 'العقيد مراد', 'الجنرال فارس', 'اللواء ناصر', 'الفريق كمال', 'العميد رشيد', 'اللواء طارق', 'العقيد ياسين'];
/** Shares of yearly GDP. */
export const PROMOTE_COST = 0.001;
/** Days before the player may campaign or attack again. */
export const COOLDOWN = 30;
/** A general this ambitious and this disloyal plots. */
export const PLOT_AMBITION = 70, PLOT_LOYALTY = 35;

export interface General { name: string; ambition: number; loyalty: number; party: string }
export type Move = 'smear' | 'protest' | 'courtGeneral' | 'generalFeud';
export interface Report { date: string; text: string; who: string; whom?: string }
interface Career { party: string; generals: General[]; hired: number; used: Record<string, number>; reports: Report[] }

/** The player's own party, the parties fighting it and the generals fighting each other. */
export class RivalrySystem implements GameSystem {
  readonly id = 'rivalry';
  private careers: Record<string, Career> = {};
  private day = 0;
  private date = '';
  private version = 0;
  private listeners = new Set<() => void>();
  player: () => string | null | undefined = () => undefined;

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.careers = {}; this.changed(); }
  of(country: string): Career | undefined { return this.careers[country]; }
  inPower(country: string) { const c = this.of(country); return !!c && !!politics.get(country)?.government.coalition.includes(c.party); }

  private general(n: number, parties: { id: string }[], seed: string): General {
    const roll = (k: string) => seededUnit(`${seed}:${n}:${k}`);
    return { name: GENERAL_NAMES[n % GENERAL_NAMES.length]!, ambition: Math.round(35 + roll('a') * 45), loyalty: Math.round(40 + roll('l') * 40), party: parties[Math.floor(roll('p') * parties.length)]!.id };
  }

  /** Joining a party puts it at the head of the government. */
  join(country: string, party: string): boolean {
    const s = politics.ensureCountry(country);
    if (!s || this.careers[country] || !s.parties.some((p) => p.id === party)) return false;
    politics.act(country, (p) => {
      const chosen = p.parties.find((x) => x.id === party)!;
      const rest = p.parties.filter((x) => x.id !== party).sort((a, b) => b.seats - a.seats);
      const coalition = [party];
      let seats = chosen.seats;
      for (const x of rest) if (p.government.type !== 'one_party' && seats <= p.legislature.totalSeats / 2) { coalition.push(x.id); seats += x.seats; }
      p.government.coalition = coalition;
      p.government.opposition = p.government.type === 'one_party' ? [] : p.parties.filter((x) => !coalition.includes(x.id)).map((x) => x.id);
      p.government.headOfGovernment = chosen.leader;
      return true;
    });
    this.careers = { ...this.careers, [country]: { party, generals: [0, 1, 2, 3].map((n) => this.general(n, s.parties, country)), hired: 4, used: {}, reports: [] } };
    this.changed();
    return true;
  }

  private edit(country: string, change: (c: Career) => void) {
    const next = structuredClone(this.careers[country]!);
    change(next);
    this.careers = { ...this.careers, [country]: next };
    this.changed();
  }
  private ready(country: string, key: string) { const last = this.of(country)?.used[key]; return !!this.of(country) && (last === undefined || this.day - last >= COOLDOWN); }
  waiting(country: string, key: string) { return !this.ready(country, key); }

  campaign(country: string): boolean {
    const c = this.of(country);
    if (!c || !this.ready(country, 'campaign') || !politics.campaign(country, c.party, 10)) return false;
    politics.changePartyPopularity(country, c.party, 3);
    this.edit(country, (x) => { x.used.campaign = this.day; });
    return true;
  }
  /** Attacking a rival hurts it, and costs some public trust. */
  attack(country: string, rival: string): boolean {
    const c = this.of(country);
    if (!c || rival === c.party || !this.ready(country, 'attack') || !politics.changePartyPopularity(country, rival, -4)) return false;
    politics.act(country, (s) => { const p = s.parties.find((x) => x.id === c.party)!; p.publicTrust = clamp(p.publicTrust - 3); return true; });
    this.edit(country, (x) => { x.used.attack = this.day; });
    return true;
  }
  /** Raising one general makes the others jealous. */
  promote(country: string, name: string): boolean {
    if (!this.of(country)?.generals.some((g) => g.name === name) || !this.ready(country, `promote:${name}`) || !economy.charge(country, PROMOTE_COST)) return false;
    this.edit(country, (c) => {
      for (const g of c.generals) {
        if (g.name === name) { g.loyalty = clamp(g.loyalty + 20); g.ambition = clamp(g.ambition + 6); }
        else g.loyalty = clamp(g.loyalty - 5);
      }
      c.used[`promote:${name}`] = this.day;
    });
    return true;
  }
  /** A newcomer takes the place; the army does not like it. */
  retire(country: string, name: string): boolean {
    const c = this.of(country), s = politics.get(country);
    const at = c?.generals.findIndex((g) => g.name === name) ?? -1;
    if (!c || !s || at < 0) return false;
    let n = c.hired;
    while (c.generals.some((g) => g.name === GENERAL_NAMES[n % GENERAL_NAMES.length])) n++;
    this.edit(country, (x) => {
      x.generals[at] = this.general(n, s.parties, `${country}:${this.day}`);
      x.generals.forEach((g, i) => { if (i !== at) g.loyalty = clamp(g.loyalty - 8); });
      x.hired = n + 1;
    });
    return true;
  }
  /** The general who would lead a coup today. */
  plotter(country: string) {
    return [...(this.of(country)?.generals ?? [])].sort((a, b) => (b.ambition - b.loyalty) - (a.ambition - a.loyalty))[0]?.name;
  }

  /** Each month the two strongest rivals move, and one general challenges another. */
  update({ day, date }: ClockSnapshot) {
    this.day = day; this.date = date;
    const me = this.player();
    if (!me || day % 30) return;
    const c = this.of(me), s = politics.get(me);
    if (!c || !s) return;
    const mine = c.party, ruling = this.inPower(me);
    const rivals = s.parties.filter((p) => p.id !== mine).sort((a, b) => b.popularity - a.popularity).slice(0, 2);
    const next = structuredClone(c);
    const report = (text: string, who: string, whom?: string) => { next.reports = [{ date, text, who, whom }, ...next.reports].slice(0, 12); };
    const roll = (k: string) => seededUnit(`${me}:${day}:${k}`);
    for (const r of rivals) {
      const move = (['smear', 'protest', 'courtGeneral'] as const)[Math.floor(roll(r.id) * 3)]!;
      if (move === 'smear') { politics.changePartyPopularity(me, mine, -1.5); report('يشن حملة تشويه على حزبك', r.name); }
      else if (move === 'protest') {
        politics.changePartyPopularity(me, r.id, 1.5);
        politics.act(me, (p) => { p.government.approval = clamp(p.government.approval - (ruling ? 1.5 : 0)); return true; });
        report('ينظم مظاهرات في الشارع', r.name);
      } else {
        const g = next.generals[Math.floor(roll(`${r.id}:g`) * next.generals.length)]!;
        g.party = r.id; g.loyalty = clamp(g.loyalty - 7); g.ambition = clamp(g.ambition + 4);
        report('يستميل', r.name, g.name);
      }
    }
    const [a, b] = [...next.generals].sort((x, y) => y.ambition - x.ambition);
    if (a && b && roll('feud') < 0.35) {
      const [up, down] = roll('winner') < 0.5 ? [a, b] : [b, a];
      up.ambition = clamp(up.ambition + 5); down.loyalty = clamp(down.loyalty - 6);
      report('ينتصر في صراع النفوذ على', up.name, down.name);
    }
    for (const g of next.generals) {
      // Generals of the ruling side settle down; the others drift away.
      g.loyalty = clamp(g.loyalty + (s.government.coalition.includes(g.party) ? 1 : -1) + (s.government.approval - 50) * 0.04);
    }
    const bold = next.generals.find((g) => g.ambition >= PLOT_AMBITION && g.loyalty <= PLOT_LOYALTY);
    if (bold && roll('plot') < 0.25 && power.startPlot(me)) report('يحضّر لانقلاب عليك', bold.name);
    this.careers = { ...this.careers, [me]: next };
    this.changed();
  }

  saveState() { return { version: 1, day: this.day, date: this.date, careers: this.careers }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; day?: number; date?: string; careers?: Record<string, Career> } | null;
    if (s?.version !== 1 || !s.careers || Object.values(s.careers).some((c) => !c?.party || !Array.isArray(c.generals) || !Array.isArray(c.reports) || !c.used)) throw new Error('Invalid rivalry state');
    this.careers = structuredClone(s.careers); this.day = s.day ?? 0; this.date = s.date ?? ''; this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const rivalry = new RivalrySystem();
