import type { GameSystem } from '../../core/types/system';
import type { ClockSnapshot } from '../../core/time/GameClock';
import { nuclear } from '../nuclear/NuclearSystem';
import { diplomacy } from '../diplomacy/DiplomacySystem';
import { economy } from '../economy/EconomySystem';
import { politics } from '../politics/PoliticalSystem';
import { territory } from '../territory/TerritorySystem';
import { military } from '../military/MilitarySystem';
import { difficulty } from '../military/difficulty';
import { clamp, seededUnit } from '../politics/model';
import { gap, neighbours, provincesOf } from './geo';

/** Game rules: nobody fights without a stated cause, and a rival warns before it declares. */
export const NOTICE_DAYS = 30, TRUCE_DAYS = 360, COMPENSATION = 0.004, ULTIMATUM = 0.01, REPARATIONS = 0.015;
const CHANCE = { easy: 0.04, medium: 0.09, hard: 0.16 };
const GRACE = { easy: 180, medium: 90, hard: 60 };
const INCIDENTS = ['خلاف على ترسيم الحدود', 'خلاف على المياه المشتركة', 'حادثة إطلاق نار على الحدود', 'اتهامات بدعم معارضين'];

export interface Dispute { rival: string; cause: string; stage: 'protest' | 'ultimatum'; due: number }
export interface War { enemy: string; cause: string; date: string; day: number; taken: number; lost: number }
export interface News { seq: number; kind: 'dispute' | 'war' | 'province' | 'peace'; enemy: string; text: string; date: string; province?: string }

export class WarSystem implements GameSystem {
  readonly id = 'war';
  player: () => string | null | undefined = () => null;
  private disputes: Dispute[] = [];
  private wars: War[] = [];
  private truces: Record<string, number> = {};
  private inbox: News[] = [];
  private seq = 0;
  private day = 0;
  private date = '';
  private start: number | null = null;
  private version = 0;
  private listeners = new Set<() => void>();

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.disputes = []; this.wars = []; this.truces = {}; this.inbox = []; this.seq = 0; this.start = null; this.changed(); }
  disputeWith(rival: string) { return this.disputes.find((d) => d.rival === rival); }
  allDisputes(): readonly Dispute[] { return this.disputes; }
  allWars(): readonly War[] { return this.wars; }
  news(): readonly News[] { return this.inbox; }
  atWar(country: string) { return this.wars.some((w) => w.enemy === country); }
  truce(country: string) { return (this.truces[country] ?? 0) > this.day; }
  read(seq: number) { this.inbox = this.inbox.filter((n) => n.seq !== seq); this.changed(); }
  private tell(kind: News['kind'], enemy: string, text: string, province?: string) {
    this.inbox = [...this.inbox, { seq: ++this.seq, kind, enemy, text, date: this.date, province }].slice(-10);
  }

  /** Why the player may declare war on this country. Without a cause there is no war. */
  causes(me: string, other: string): string[] {
    const r = diplomacy.get(me, other), found: string[] = [];
    const theirs = provincesOf(me).some((_, i) => territory.regionOwner(me, i) === other);
    if (theirs) found.push('يحتلون أرضك');
    if (r.sanctionsBy.includes(other)) found.push('فرضوا عليك عقوبات');
    const d = this.disputeWith(other);
    if (d) found.push(d.cause);
    if (r.score <= -30) found.push('العلاقات عدائية');
    return found;
  }
  declare(me: string, other: string): boolean {
    const cause = this.causes(me, other)[0];
    if (!cause || other === me || this.atWar(other) || this.truce(other) || nuclear.deters(other, me)) return false;
    this.begin(me, other, cause);
    politics.act(me, (s) => { s.government.approval = clamp(s.government.approval - 3); return true; });
    this.tell('war', other, 'صارت في حرب معك', undefined);
    this.changed();
    return true;
  }
  private begin(me: string, enemy: string, cause: string) {
    diplomacy.adjust(me, enemy, -40, `War: ${cause}`);
    this.disputes = this.disputes.filter((d) => d.rival !== enemy);
    // Protests and ultimatums are moot once the shooting starts.
    this.inbox = this.inbox.filter((n) => n.enemy !== enemy);
    this.wars = [...this.wars, { enemy, cause, date: this.date, day: this.day, taken: 0, lost: 0 }];
  }
  /** An insult you choose to make: it can become a cause. */
  provoke(me: string, other: string) {
    if (this.atWar(other)) return false;
    diplomacy.adjust(me, other, -15, 'Ambassador recalled');
    this.changed();
    return true;
  }

  answer(me: string, rival: string, reply: 'pay' | 'talk' | 'reject'): 'settled' | 'escalated' | 'blocked' {
    const d = this.disputeWith(rival);
    if (!d) return 'blocked';
    let settled = false;
    if (reply === 'pay') {
      if (!economy.charge(me, d.stage === 'protest' ? COMPENSATION : ULTIMATUM)) return 'blocked';
      settled = true;
    } else if (reply === 'talk') {
      if (d.stage !== 'protest') return 'blocked';
      settled = seededUnit(`${me}:${rival}:talk:${this.day}`) < 0.5 + diplomacy.get(me, rival).score / 200;
    }
    this.inbox = this.inbox.filter((n) => n.enemy !== rival);
    if (settled) {
      this.disputes = this.disputes.filter((x) => x.rival !== rival);
      this.truces = { ...this.truces, [rival]: this.day + 180 };
      diplomacy.adjust(me, rival, 10, 'Dispute settled');
    } else this.escalate(me, d);
    this.changed();
    return settled ? 'settled' : 'escalated';
  }
  private escalate(me: string, d: Dispute) {
    // The bomb ends a quarrel before it becomes a war.
    if (nuclear.deters(me, d.rival)) { this.disputes = this.disputes.filter((x) => x.rival !== d.rival); this.inbox = this.inbox.filter((n) => n.enemy !== d.rival); return; }
    if (d.stage === 'protest') {
      diplomacy.adjust(me, d.rival, -15, `Ultimatum: ${d.cause}`);
      this.disputes = this.disputes.map((x) => (x.rival === d.rival ? { ...x, stage: 'ultimatum', due: this.day + NOTICE_DAYS } : x));
      this.tell('dispute', d.rival, 'وجهت لك إنذارًا أخيرًا');
    } else {
      this.begin(me, d.rival, d.cause);
      this.tell('war', d.rival, 'أعلنت عليك الحرب');
    }
  }

  /** Reparations always end a war; without them the other side agrees only when it is tired or behind. */
  peace(me: string, enemy: string, pay: boolean): boolean {
    const war = this.wars.find((w) => w.enemy === enemy);
    if (!war) return false;
    if (pay) { if (!economy.charge(me, REPARATIONS)) return false; }
    else {
      const age = this.day - war.day;
      if (!(war.taken > war.lost || (age >= 90 && seededUnit(`${me}:${enemy}:peace:${this.day}`) < 0.5))) return false;
    }
    this.wars = this.wars.filter((w) => w.enemy !== enemy);
    this.truces = { ...this.truces, [enemy]: this.day + TRUCE_DAYS };
    this.inbox = this.inbox.filter((n) => n.enemy !== enemy);
    diplomacy.adjust(me, enemy, 15, 'Peace treaty');
    // Armies on the other side's land go home.
    military.dismiss(enemy, me);
    this.tell('peace', enemy, 'انتهت الحرب بمعاهدة سلام');
    this.changed();
    return true;
  }

  /** Set by the composition root: provinces the attacker's armies are standing in. */
  prefer: (attacker: string, place: string) => number[] = () => [];

  /** A war is over once the enemy has fallen. */
  private settle() {
    const open = this.wars.filter((w) => territory.ownerOf(w.enemy) === w.enemy);
    if (open.length === this.wars.length) return false;
    for (const w of this.wars) if (!open.includes(w)) this.tell('peace', w.enemy, 'انتهت الحرب بسقوط الدولة');
    this.wars = open;
    return true;
  }

  /** A province the player held rose up and left. */
  revolt(country: string, holder: string, name: string) {
    if (holder === this.player()) { this.tell('province', country, 'ثارت واسترجعت محافظة', name); this.changed(); }
  }

  /** Takes one province of `place` for `attacker`; the capital falls last. Returns its name. */
  occupy(attacker: string, place: string): string | null {
    const me = this.player();
    const list = provincesOf(place);
    let name: string | null = null;
    if (!list.length) { if (!territory.annex(place, attacker, this.date)) return null; name = ''; }
    else {
      const open = list.map((r, i) => ({ r, i })).filter(({ i }) => territory.regionOwner(place, i) !== attacker);
      if (!open.length) return null;
      const home = provincesOf(attacker);
      const reach = ({ r }: { r: [string, number, number] }) => home.reduce((m, h) => Math.min(m, gap([r[1], r[2]], [h[1], h[2]])), Infinity);
      // The most central province stands for the capital.
      const cx = list.reduce((a, r) => a + r[1], 0) / list.length, cy = list.reduce((a, r) => a + r[2], 0) / list.length;
      const capital = list.reduce((best, r, i) => (gap([r[1], r[2]], [cx, cy]) < gap([list[best]![1], list[best]![2]], [cx, cy]) ? i : best), 0);
      const front = this.prefer(attacker, place), away = ({ i }: { i: number }) => Number(!front.includes(i));
      const pick = open.sort((a, b) => Number(a.i === capital) - Number(b.i === capital) || away(a) - away(b) || reach(a) - reach(b))[0]!;
      territory.setRegion(place, pick.i, attacker);
      name = pick.r[0];
      // Nothing left in other hands: the whole country changes holder.
      if (place !== attacker && list.every((_, i) => territory.regionOwner(place, i) === attacker)) territory.annex(place, attacker, this.date);
    }
    if (me) {
      const enemy = attacker === me ? place : attacker;
      this.wars = this.wars.map((w) => (w.enemy === enemy ? { ...w, taken: w.taken + Number(place === me), lost: w.lost + Number(attacker === me) } : w));
      if (place === me && attacker !== me) this.tell('province', attacker, 'احتلت محافظة', name);
      this.settle();
    }
    this.changed();
    return name;
  }

  update({ day, date }: ClockSnapshot) {
    this.day = day; this.date = date;
    const me = this.player();
    if (!me) return;
    this.start ??= day;
    let touched = this.settle();
    for (const d of this.disputes) if (day >= d.due) { this.escalate(me, d); touched = true; }
    if (day % 30 === 0 && day - this.start >= GRACE[difficulty()] && !this.wars.length && !this.disputes.length) {
      const hostile = neighbours(me).filter((id) => territory.ownerOf(id) === id && !this.truce(id) && !nuclear.deters(me, id) && !diplomacy.get(me, id).pacts.length)
        .map((id) => ({ id, r: diplomacy.get(me, id) })).sort((a, b) => a.r.score - b.r.score);
      const worst = hostile[0];
      if (worst) {
        const angry = worst.r.score <= -20 || worst.r.sanctionsBy.includes(me);
        if (angry || seededUnit(`${me}:dispute:${day}`) < CHANCE[difficulty()]) {
          const rival = angry ? worst.id : hostile[Math.floor(seededUnit(`${me}:who:${day}`) * Math.min(3, hostile.length))]!.id;
          const cause = worst.r.sanctionsBy.includes(me) && rival === worst.id ? 'فرضت عليها عقوبات' : angry ? 'تدهور العلاقات' : INCIDENTS[Math.floor(seededUnit(`${me}:why:${day}`) * INCIDENTS.length)]!;
          this.disputes = [...this.disputes, { rival, cause, stage: 'protest', due: day + NOTICE_DAYS }];
          diplomacy.adjust(me, rival, -10, cause);
          this.tell('dispute', rival, 'تحتج عليك');
          touched = true;
        }
      }
    }
    if (touched) this.changed();
  }

  saveState() { return { version: 1, disputes: this.disputes, wars: this.wars, truces: this.truces, inbox: this.inbox, seq: this.seq, day: this.day, date: this.date, start: this.start }; }
  loadState(state: unknown) {
    const s = state as (ReturnType<WarSystem['saveState']> & { version?: unknown }) | null;
    if (s?.version !== 1 || !Array.isArray(s.disputes) || !Array.isArray(s.wars) || !Array.isArray(s.inbox) || !s.truces) throw new Error('Invalid war state');
    const c = structuredClone(s);
    this.disputes = c.disputes; this.wars = c.wars; this.truces = c.truces; this.inbox = c.inbox; this.seq = c.seq; this.day = c.day; this.date = c.date; this.start = c.start; this.changed();
  }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}
export const war = new WarSystem();
