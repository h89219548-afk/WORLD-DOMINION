import type { GameSystem } from '../../core/types/system';
import { CENTERS } from '../../geography/centers';
import { chronicle } from '../chronicle/ChronicleSystem';
import { diplomacy } from '../diplomacy/DiplomacySystem';
import { economy } from '../economy/EconomySystem';
import { military, type Branch, type Point } from '../military/MilitarySystem';
import { seededUnit } from '../politics/model';
import { provincesOf } from '../war/geo';
import { war } from '../war/WarSystem';

export interface Strait { id: string; name: string; at: Point; coasts: string[] }
const c = (codes: string) => codes.split(' ').map((iso) => `country:${iso}`);
export const STRAITS: Strait[] = [
  { id: 'gibraltar', name: 'مضيق جبل طارق', at: [-5.6, 35.95], coasts: c('MAR ESP GBR') },
  { id: 'suez', name: 'قناة السويس', at: [32.35, 30.6], coasts: c('EGY') },
  { id: 'mandeb', name: 'باب المندب', at: [43.35, 12.6], coasts: c('YEM DJI ERI') },
  { id: 'hormuz', name: 'مضيق هرمز', at: [56.4, 26.6], coasts: c('IRN OMN ARE') },
  { id: 'bosphorus', name: 'مضيق البوسفور', at: [29.05, 41.1], coasts: c('TUR') },
  { id: 'dover', name: 'مضيق دوفر', at: [1.45, 51.0], coasts: c('GBR FRA') },
  { id: 'denmark', name: 'المضائق الدنماركية', at: [12.7, 55.7], coasts: c('DNK SWE') },
  { id: 'malacca', name: 'مضيق ملقا', at: [101.2, 2.5], coasts: c('MYS IDN SGP') },
  { id: 'taiwan', name: 'مضيق تايوان', at: [119.6, 24.3], coasts: c('CHN TWN') },
  { id: 'panama', name: 'قناة بنما', at: [-79.7, 9.1], coasts: c('PAN') },
];

const LANDLOCKED = new Set(c('AFG AND ARM AUT AZE BDI BFA BLR BOL BTN BWA CAF CHE CZE ETH HUN KAZ KGZ LAO LIE LSO LUX MDA MKD MLI MNG MWI NER NPL PRY RWA SMR SRB SSD SVK SWZ TCD TJK TKM UGA UZB VAT ZMB ZWE XKX'));
export const coastal = (country: string) => !LANDLOCKED.has(country);

export const TARGETS = { province: 'ولاية', port: 'ميناء', factory: 'مصنع' } as const;
export type Target = keyof typeof TARGETS;
/** Shares of monthly GDP, and days between two strikes by the same branch. */
export const DEPLOY_COST = 0.002, STRIKE_COST = 0.008, TOLL = 0.004, CHOKE = 0.004, STRIKE_DAYS = 30;

export interface Fleet { id: number; owner: string; branch: Branch; strait: string; from: Point; progress: number; days: number }
export interface Strike { seq: number; owner: string; enemy: string; branch: Branch; target: Target; region: number; at: Point; result: 'hit' | 'army' | 'shot' }

const km = ([x1, y1]: Point, [x2, y2]: Point) => 111 * Math.hypot((x2 - x1) * Math.cos(((y1 + y2) * Math.PI) / 360), y2 - y1);

/** Fleets holding straits, and air or naval strikes on a country at war. */
export class OperationsSystem implements GameSystem {
  readonly id = 'operations';
  player: () => string | null | undefined = () => null;
  private fleets: Fleet[] = [];
  private ready: Record<string, number> = {};
  private seq = 0;
  private day = 0;
  private last: Strike | null = null;
  private version = 0;
  private listeners = new Set<() => void>();

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.fleets = []; this.ready = {}; this.seq = 0; this.day = 0; this.last = null; this.changed(); }
  all(): readonly Fleet[] { return this.fleets; }
  lastStrike() { return this.last; }
  deployed(owner: string, branch: Branch) { return this.fleets.filter((f) => f.owner === owner && f.branch === branch).length; }
  /** Wings or fleets still at home. */
  free(owner: string, branch: Branch) { return Math.max(0, military.forces(owner)[branch] - this.deployed(owner, branch)); }
  /** Who holds a strait: the first fleet that arrived there. */
  holder(strait: string) { return this.fleets.find((f) => f.strait === strait && f.progress >= f.days)?.owner; }
  waitDays(owner: string, branch: Branch) { return Math.max(0, (this.ready[`${owner}:${branch}`] ?? 0) - this.day); }

  deploy(owner: string, branch: Branch, strait: string, from: Point): boolean {
    const s = STRAITS.find((x) => x.id === strait);
    if (!s || !this.free(owner, branch) || this.fleets.some((f) => f.owner === owner && f.strait === strait && f.branch === branch)) return false;
    economy.charge(owner, DEPLOY_COST);
    const days = Math.max(2, Math.ceil(km(from, s.at) / (branch === 'air' ? 3000 : 700)));
    this.fleets = [...this.fleets, { id: ++this.seq, owner, branch, strait, from, progress: 0, days }];
    this.changed();
    return true;
  }

  recall(id: number) {
    this.fleets = this.fleets.filter((f) => f.id !== id);
    this.changed();
  }

  /** Why a strike cannot be ordered now, or nothing when it can. */
  blocked(owner: string, enemy: string, branch: Branch, target: Target): string | undefined {
    if (!war.atWar(enemy)) return 'لا تقصف إلا دولة أنت في حرب معها';
    if (!this.free(owner, branch)) return branch === 'air' ? 'لا يوجد سرب جوي متاح' : 'لا يوجد أسطول متاح';
    if ((branch === 'navy' || target === 'port') && !coastal(enemy)) return 'هذه الدولة لا تطل على البحر';
    if (this.waitDays(owner, branch)) return 'القوة تستعد للضربة القادمة';
    return undefined;
  }

  strike(owner: string, enemy: string, branch: Branch, target: Target, region: number): Strike | null {
    const province = provincesOf(enemy)[region];
    if (!province || this.blocked(owner, enemy, branch, target)) return null;
    economy.charge(owner, STRIKE_COST);
    this.ready = { ...this.ready, [`${owner}:${branch}`]: this.day + STRIKE_DAYS };
    const result = this.hit(owner, enemy, branch, target, region, province);
    diplomacy.adjust(owner, enemy, -5, 'Air or naval strike');
    chronicle.add({ category: 'crisis', title: result === 'shot' ? 'أُحبطت ضربتنا على {a}' : 'قصفنا أهدافاً في {a}', a: enemy });
    this.changed();
    return this.last;
  }

  private hit(owner: string, defender: string, branch: Branch, target: Target, region: number, province: [string, number, number]) {
    // The defender's own wings or fleets may catch the attackers.
    const risk = Math.min(0.5, 0.08 + 0.05 * military.forces(defender)[branch]);
    let result: Strike['result'] = 'hit';
    if (seededUnit(`${owner}:${defender}:${branch}:${this.day}:${++this.seq}`) < risk) {
      result = 'shot';
      if (branch === 'air') military.downWing(owner); else military.sink(owner);
    } else if (target === 'province' && military.bombard(defender, region, owner)) result = 'army';
    else economy.develop(defender, target === 'port' ? { productivity: -0.012 } : target === 'factory' ? { capacity: -0.015 } : { capacity: -0.008 });
    this.last = { seq: this.seq, owner, enemy: defender, branch, target, region, at: [province[1], province[2]], result };
    return result;
  }

  /** Each month an enemy may bomb the player, or send a fleet to a strait. */
  private enemies() {
    const me = this.player();
    if (!me) return;
    for (const enemy of new Set(war.allWars().map((w) => w.enemy))) {
      const branch: Branch | undefined = this.free(enemy, 'air') ? 'air' : this.free(enemy, 'navy') && coastal(me) ? 'navy' : undefined;
      const provinces = provincesOf(me);
      if (branch && provinces.length && seededUnit(`raid:${enemy}:${this.day}`) < 0.35) {
        const region = Math.floor(seededUnit(`where:${enemy}:${this.day}`) * provinces.length);
        const target: Target = (['province', 'factory'] as const)[Math.floor(seededUnit(`what:${enemy}:${this.day}`) * 2)]!;
        const result = this.hit(enemy, me, branch, target, region, provinces[region]!);
        chronicle.add({ category: 'crisis', title: result === 'shot' ? 'أسقطنا هجوماً من {a}' : '{a} قصفت أرضنا', a: enemy });
      }
      const home = CENTERS[enemy.slice(8)];
      if (home && coastal(enemy) && this.free(enemy, 'navy') && !this.deployed(enemy, 'navy') && seededUnit(`fleet:${enemy}:${this.day}`) < 0.3) {
        // The nearest strait, preferring one on the player's own coast.
        const cost = (s: Strait) => km(home, s.at) - (s.coasts.includes(me) ? 5000 : 0);
        const to = [...STRAITS].sort((a, b) => cost(a) - cost(b))[0]!;
        this.fleets = [...this.fleets, { id: ++this.seq, owner: enemy, branch: 'navy', strait: to.id, from: home, progress: 0, days: Math.max(2, Math.ceil(km(home, to.at) / 700)) }];
      }
    }
    // A fleet goes home when its war ends.
    this.fleets = this.fleets.filter((f) => f.owner === me || war.atWar(f.owner));
  }

  /** Where the player's force and an enemy's meet, one of them is lost. */
  private battles() {
    const me = this.player();
    for (const s of STRAITS) {
      const here = this.fleets.filter((f) => f.strait === s.id && f.progress >= f.days);
      const mine = here.find((f) => f.owner === me), theirs = here.find((f) => f.owner !== me && war.atWar(f.owner));
      if (!mine || !theirs) continue;
      const lost = seededUnit(`clash:${s.id}:${this.day}`) < 0.5 ? mine : theirs;
      if (lost.branch === 'air') military.downWing(lost.owner); else military.sink(lost.owner);
      this.fleets = this.fleets.filter((f) => f !== lost);
      chronicle.add({ category: 'crisis', title: lost === mine ? 'خسرنا قوة في معركة المضيق أمام {a}' : 'أغرقنا أسطول {a} في المضيق', a: theirs.owner });
    }
  }

  private monthly() {
    for (const s of STRAITS) {
      const owner = this.holder(s.id);
      if (!owner) continue;
      const gdp = economy.get(owner)?.gdp.nominal;
      if (gdp) economy.earn(owner, gdp * TOLL);
      for (const coast of s.coasts) {
        const me = this.player();
        // An enemy holding the strait chokes the player; the player holding it chokes an enemy.
        if (coast === me && owner !== me && war.atWar(owner)) { economy.develop(me, { productivity: -CHOKE }); continue; }
        if (coast === owner || !war.atWar(coast)) continue;
        economy.develop(coast, { productivity: -CHOKE });
        // An enemy fleet on that coast fights for the strait: one side loses a ship.
        if (!military.forces(coast).navy) continue;
        const mine = this.fleets.find((f) => f.owner === owner && f.strait === s.id)!;
        if (seededUnit(`${s.id}:${coast}:${this.day}`) < 0.25) {
          if (mine.branch === 'air') military.downWing(owner); else military.sink(owner);
          this.fleets = this.fleets.filter((f) => f !== mine);
          chronicle.add({ category: 'crisis', title: 'خسرنا قوة في معركة المضيق أمام {a}', a: coast });
          break;
        }
        if (seededUnit(`${coast}:${s.id}:${this.day}`) < 0.2) military.sink(coast);
      }
    }
  }

  update(time?: { day: number; date: string }) {
    if (!time) return;
    this.day = time.day;
    let moved = false;
    this.fleets = this.fleets.map((f) => {
      if (f.progress >= f.days) return f;
      moved = true;
      const next = { ...f, progress: f.progress + 1 };
      if (next.progress >= next.days) {
        const s = STRAITS.find((x) => x.id === f.strait)!;
        for (const coast of s.coasts) if (coast !== f.owner) diplomacy.adjust(f.owner, coast, -10, 'Military deployment in a strait');
        chronicle.add({ category: 'decision', title: 'قواتنا وصلت إلى {x}', x: s.name });
      }
      return next;
    });
    // Forces lost elsewhere come out of the deployments.
    for (const f of [...this.fleets].reverse()) if (this.deployed(f.owner, f.branch) > military.forces(f.owner)[f.branch]) { this.fleets = this.fleets.filter((x) => x.id !== f.id); moved = true; }
    if (time.date.endsWith('-01')) { this.enemies(); this.battles(); this.monthly(); moved = true; }
    if (moved || Object.values(this.ready).some((d) => d >= this.day)) this.changed();
  }

  saveState() { return { version: 1, fleets: this.fleets, ready: this.ready, seq: this.seq, day: this.day }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; fleets?: Fleet[]; ready?: Record<string, number>; seq?: number; day?: number } | null;
    // Saves made before this system have nothing to restore.
    if (s && s.version !== 1) throw new Error('Invalid operations state');
    this.fleets = structuredClone(s?.fleets ?? []);
    this.ready = { ...(s?.ready ?? {}) };
    this.seq = s?.seq ?? 0;
    this.day = s?.day ?? 0;
    this.last = null;
    this.changed();
  }

  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}

export const operations = new OperationsSystem();
