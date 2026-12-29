import type { GameSystem } from '../../core/types/system';
import type { ClockSnapshot } from '../../core/time/GameClock';
import { CENTERS } from '../../geography/centers';
import { diplomacy } from '../diplomacy/DiplomacySystem';
import { economy } from '../economy/EconomySystem';
import { military } from '../military/MilitarySystem';
import { politics } from '../politics/PoliticalSystem';
import { power } from '../power/PowerSystem';
import { clamp, seededUnit } from '../politics/model';

export const BASE_COST = 0.006, BASE_UPKEEP = 0.0002, MAX_BASES = 5, BASE_RELATION = 15;
export const INTEL_COST = 0.002, MAX_ORGS = 5;
/** Invented organisations; none stands for a real group. */
const NAMES = ['تنظيم الرمال السوداء', 'جبهة الظل', 'كتائب الليل', 'حركة العقرب', 'ميليشيا الذئب الرمادي', 'شبكة الأفعى', 'عصبة الرماد', 'جيش السراب'];
export interface Org { id: number; name: string; at: string; strength: number }

const point = (country: string) => CENTERS[country.slice(8)];

export class SecuritySystem implements GameSystem {
  readonly id = 'security';
  player: () => string | null | undefined = () => null;
  private bases: Record<string, string[]> = {};
  private orgs: Org[] = [];
  private nextId = 1;
  private day = 0;
  private version = 0;
  private listeners = new Set<() => void>();

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.bases = {}; this.orgs = []; this.nextId = 1; this.changed(); }
  basesOf(country: string): string[] { return this.bases[country] ?? []; }
  hasBase(country: string, host: string) { return this.basesOf(country).includes(host); }
  all(): readonly Org[] { return this.orgs; }

  /** A host accepts if it follows you or thinks well enough of you. Returns why not, or null. */
  baseBlocked(country: string, host: string): string | null {
    if (!host || host === country || !point(host)) return 'اختر دولة';
    if (this.hasBase(country, host)) return 'لديك قاعدة هنا';
    if (this.basesOf(country).length >= MAX_BASES) return 'بلغت الحد الأقصى للقواعد';
    const relation = diplomacy.get(country, host);
    if (!power.isClient(country, host) && !relation.pacts.length && relation.score < BASE_RELATION) return 'العلاقة لا تكفي: حسّنها أو اعقد معها اتفاقًا';
    return null;
  }
  build(country: string, host: string) {
    if (this.baseBlocked(country, host) || !economy.charge(country, BASE_COST)) return false;
    this.bases = { ...this.bases, [country]: [...this.basesOf(country), host] };
    this.changed();
    return true;
  }
  close(country: string, host: string) {
    if (!this.hasBase(country, host)) return false;
    this.bases = { ...this.bases, [country]: this.basesOf(country).filter((h) => h !== host) };
    military.dismiss(country, host);
    this.changed();
    return true;
  }
  /** A unit raised directly at a base. */
  deploy(country: string, host: string) {
    const at = point(host);
    if (!this.hasBase(country, host) || !at || !economy.get(country) || !military.recruit(country, at, host)) return false;
    economy.charge(country, 0.001);
    return true;
  }
  unitsAt(country: string, place: string) { return military.all().filter((u) => u.owner === country && !u.to && u.at === place).length; }

  /** Ground raid: needs units on the spot, at home or at a base. */
  raid(country: string, id: number) {
    const org = this.orgs.find((o) => o.id === id);
    if (!org || (org.at !== country && !this.hasBase(country, org.at))) return false;
    const units = this.unitsAt(country, org.at);
    if (!units) return false;
    this.hit(country, org, units * 2);
    return true;
  }
  /** Intelligence work reaches anywhere but hits less hard. */
  infiltrate(country: string, id: number) {
    const org = this.orgs.find((o) => o.id === id);
    if (!org || !economy.charge(country, INTEL_COST)) return false;
    this.hit(country, org, 1);
    return true;
  }
  private hit(country: string, org: Org, damage: number) {
    const strength = org.strength - damage;
    this.orgs = strength > 0 ? this.orgs.map((o) => (o.id === org.id ? { ...o, strength } : o)) : this.orgs.filter((o) => o.id !== org.id);
    if (strength <= 0) this.approve(country, 4);
    this.changed();
  }
  private approve(country: string, delta: number) {
    politics.ensureCountry(country);
    politics.act(country, (s) => { s.government.approval = clamp(s.government.approval + delta); return true; });
  }

  update({ day }: ClockSnapshot) {
    this.day = day;
    const me = this.player();
    if (!me || day % 30) return;
    for (const host of this.basesOf(me)) economy.charge(me, BASE_UPKEEP);
    // Organisations grow while left alone, and hurt the country they sit in.
    this.orgs = this.orgs.map((o) => ({ ...o, strength: Math.min(10, o.strength + (day % 90 ? 0 : 1)) }));
    if (this.orgs.some((o) => o.at === me && o.strength >= 3)) this.approve(me, -1);
    if (day % 90 === 0 && this.orgs.length < MAX_ORGS) this.spawn(me, day);
    this.changed();
  }
  private spawn(me: string, day: number) {
    const places = Object.keys(CENTERS);
    const roll = seededUnit(`org:${me}:${day}`);
    const home = roll < 0.25;
    const at = home ? me : `country:${places[Math.floor(seededUnit(`org-place:${day}`) * places.length)]}`;
    const free = NAMES.filter((n) => !this.orgs.some((o) => o.name === n));
    if (!free.length) return;
    this.orgs = [...this.orgs, { id: this.nextId++, name: free[Math.floor(seededUnit(`org-name:${day}`) * free.length)]!, at, strength: 2 + Math.floor(roll * 3) }];
  }

  saveState() { return { version: 1, bases: this.bases, orgs: this.orgs, nextId: this.nextId, day: this.day }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; bases?: Record<string, string[]>; orgs?: Org[]; nextId?: number; day?: number } | null;
    if (s?.version !== 1 || !s.bases || !Array.isArray(s.orgs) || s.orgs.some((o) => typeof o?.at !== 'string' || !(o.strength > 0))) throw new Error('Invalid security state');
    this.bases = structuredClone(s.bases); this.orgs = structuredClone(s.orgs); this.nextId = s.nextId ?? 1; this.day = s.day ?? 0; this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const security = new SecuritySystem();
