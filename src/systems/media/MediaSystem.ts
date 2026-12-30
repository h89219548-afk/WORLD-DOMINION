import type { ClockSnapshot } from '../../core/time/GameClock';
import type { GameSystem } from '../../core/types/system';
import { economy } from '../economy/EconomySystem';
import { politics } from '../politics/PoliticalSystem';
import { clamp, seededUnit } from '../politics/model';
import { rivalry } from '../rivalry/RivalrySystem';
import { war } from '../war/WarSystem';

export type Policy = 'free' | 'guided' | 'censored';
/** Shares of yearly GDP. */
export const PROPAGANDA_COST = 0.001, ADS_COST = 0.001;
export const COOLDOWN = 30;

/** `who` is a country id or a party name, shown before the text. */
export interface Headline { date: string; text: string; who?: string; whom?: string }
interface Media { policy: Policy; credibility: number; used: Record<string, number>; news: Headline[] }
const fresh = (): Media => ({ policy: 'guided', credibility: 60, used: {}, news: [] });

/** The player's press: what it may say, what people believe, and what that does to them. */
export class MediaSystem implements GameSystem {
  readonly id = 'media';
  private states: Record<string, Media> = {};
  private day = 0;
  private date = '';
  private version = 0;
  private listeners = new Set<() => void>();
  player: () => string | null | undefined = () => undefined;

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.states = {}; this.changed(); }
  of(country: string): Media { return this.states[country] ?? fresh(); }
  waiting(country: string, key: string) { const last = this.of(country).used[key]; return last !== undefined && this.day - last < COOLDOWN; }

  private edit(country: string, change: (m: Media) => void) {
    const next = structuredClone(this.of(country));
    change(next);
    next.credibility = clamp(next.credibility);
    this.states = { ...this.states, [country]: next };
    this.changed();
  }
  private approve(country: string, delta: number) { politics.act(country, (s) => { s.government.approval = clamp(s.government.approval + delta); return true; }); }
  private say(m: Media, text: string, who?: string, whom?: string) { m.news = [{ date: this.date, text, who, whom }, ...m.news].slice(0, 12); }

  setPolicy(country: string, policy: Policy): boolean {
    if (this.of(country).policy === policy) return false;
    politics.ensureCountry(country);
    // People notice when the press is silenced or set free.
    this.approve(country, policy === 'censored' ? -5 : policy === 'free' ? 3 : 0);
    this.edit(country, (m) => { m.policy = policy; });
    return true;
  }
  /** Lifts approval as far as the press is believed, and wears that belief down. */
  propaganda(country: string): boolean {
    if (this.waiting(country, 'propaganda') || !politics.ensureCountry(country) || !economy.charge(country, PROPAGANDA_COST)) return false;
    this.approve(country, 8 * this.of(country).credibility / 100);
    this.edit(country, (m) => { m.used.propaganda = this.day; m.credibility -= 8; this.say(m, 'الإعلام الرسمي يشيد بإنجازات الحكومة'); });
    return true;
  }
  partyAds(country: string): boolean {
    const party = rivalry.of(country)?.party;
    if (!party || this.waiting(country, 'ads') || !economy.charge(country, ADS_COST)) return false;
    politics.changePartyPopularity(country, party, 4 * this.of(country).credibility / 100);
    this.edit(country, (m) => { m.used.ads = this.day; m.credibility -= 4; this.say(m, 'حملة إعلامية واسعة لحزبك'); });
    return true;
  }

  update({ day, date }: ClockSnapshot) {
    this.day = day; this.date = date;
    const me = this.player();
    if (!me || day % 30) return;
    const s = politics.ensureCountry(me);
    if (!s) return;
    const approval = s.government.approval, roll = (k: string) => seededUnit(`${me}:${day}:media:${k}`);
    this.edit(me, (m) => {
      const enemy = war.allWars()[0]?.enemy, move = rivalry.of(me)?.reports[0];
      if (enemy) this.say(m, 'الحرب متواصلة، والرأي العام يترقب', enemy);
      else if (move) this.say(m, move.text, move.who, move.whom);
      else this.say(m, approval >= 50 ? 'استطلاع: أغلبية راضية عن الحكومة' : 'استطلاع: الغضب يتزايد في الشارع');

      if (m.policy === 'free') {
        m.credibility += 3;
        if (roll('scandal') < 0.15) { this.approve(me, -4); this.say(m, 'الصحافة تكشف فضيحة فساد في الحكومة'); }
      } else if (m.policy === 'censored') {
        m.credibility -= 4;
        this.approve(me, 1);
        // What cannot be printed is whispered.
        if (approval < 50 && roll('rumour') < 0.25) { this.approve(me, -5); this.say(m, 'إشاعات تنتشر رغم الرقابة'); }
      } else m.credibility += m.credibility < 60 ? 1 : 0;
    });
  }

  saveState() { return { version: 1, day: this.day, date: this.date, states: this.states }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; day?: number; date?: string; states?: Record<string, Media> } | null;
    if (s?.version !== 1 || !s.states || Object.values(s.states).some((m) => !m?.used || !Array.isArray(m.news))) throw new Error('Invalid media state');
    this.states = structuredClone(s.states); this.day = s.day ?? 0; this.date = s.date ?? ''; this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const media = new MediaSystem();
