import type { GameSystem } from '../../core/types/system';

export type Point = [number, number];
export interface Unit { id: number; owner: string; at: string; to?: string; from: Point; dest: Point; progress: number; days: number; region?: number; toRegion?: number; num?: number }

const km = ([x1, y1]: Point, [x2, y2]: Point) => 111 * Math.hypot((x2 - x1) * Math.cos(((y1 + y2) * Math.PI) / 360), y2 - y1);
export const positionOf = (u: Unit): Point => {
  const t = u.to ? u.progress / u.days : 0;
  return [u.from[0] + (u.dest[0] - u.from[0]) * t, u.from[1] + (u.dest[1] - u.from[1]) * t];
};

export type Branch = 'air' | 'navy';
export type Forces = Record<Branch, number>;
/** Scenario costs as a share of monthly GDP. */
export const COSTS = { army: 0.002, air: 0.004, navy: 0.006, upkeep: 0.0002 };
export const BRANCH_LIMIT = 10;
/** Units a country keeps cheaply. Each one above that costs three times as much. */
export const BASE_UNITS = 10;
/** Game days from ordering an air wing or a fleet until it is in service. */
export const BUILD_DAYS: Forces = { air: 90, navy: 180 };
export interface Order { owner: string; branch: Branch; days: number }

/** Land formations travel one step per game day; air wings and fleets are national counts. */
/** How an attack is made: `need` is the extra strength it takes, `spare` the armies it saves. */
export interface Plan { need: number; spare: number }
export const PLANS = {
  direct: { need: 0, spare: 0 },
  /** Going round takes more strength and costs one army less. */
  flank: { need: 1, spare: 1 },
  /** Shelling first softens the defence; it needs aircraft and costs money. */
  bombard: { need: -1, spare: 1 },
} as const satisfies Record<string, Plan>;
export type PlanId = keyof typeof PLANS;
/** Share of monthly GDP one bombardment costs. */
export const BOMBARD_COST = 0.01;

export class MilitarySystem implements GameSystem {
  readonly id = 'military';
  private units: Unit[] = [];
  /** Never reused, so what an army carries cannot pass to a new one. */
  private seq = 0;
  private orders: Order[] = [];
  private wings: Record<string, Forces> = {};
  private version = 0;
  private listeners = new Set<() => void>();

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.units = []; this.seq = 0; this.wings = {}; this.orders = []; this.changed(); }
  forces(owner: string): Forces { return this.wings[owner] ?? { air: 0, navy: 0 }; }
  /** What a country has in service when a game begins. */
  station(owner: string, forces: Forces) {
    this.wings = { ...this.wings, [owner]: { air: Math.min(BRANCH_LIMIT, forces.air), navy: Math.min(BRANCH_LIMIT, forces.navy) } };
    this.changed();
  }
  /** A fleet lost in battle. */
  sink(owner: string) {
    const f = this.forces(owner);
    if (!f.navy) return false;
    this.wings = { ...this.wings, [owner]: { ...f, navy: f.navy - 1 } };
    this.changed();
    return true;
  }
  /** An air wing shot down. */
  downWing(owner: string) {
    const f = this.forces(owner);
    if (!f.air) return false;
    this.wings = { ...this.wings, [owner]: { ...f, air: f.air - 1 } };
    this.changed();
    return true;
  }
  owners(): string[] { return [...new Set([...this.units.map((u) => u.owner), ...Object.keys(this.wings)])]; }
  build(owner: string, branch: Branch): boolean {
    if (this.forces(owner)[branch] + this.pending(owner, branch) >= BRANCH_LIMIT) return false;
    this.orders = [...this.orders, { owner, branch, days: BUILD_DAYS[branch] }];
    this.changed();
    return true;
  }
  pending(owner: string, branch: Branch): number { return this.orders.filter((o) => o.owner === owner && o.branch === branch).length; }
  all(): readonly Unit[] { return this.units; }

  /** Disbands an owner's units standing in one place. */
  dismiss(owner: string, place: string) {
    this.units = this.units.filter((u) => u.owner !== owner || u.to || u.at !== place);
    this.changed();
  }

  destroy(owner: string, count: number) {
    const lost = new Set(this.units.filter((u) => u.owner === owner).slice(0, count));
    if (!lost.size) return;
    this.units = this.units.filter((u) => !lost.has(u));
    this.changed();
  }

  /** Destroys one of a country's armies standing in a province, if any. */
  bombard(owner: string, region: number, attacker: string): boolean {
    const hit = this.units.find((u) => u.owner === owner && !u.to && u.at === owner && u.region === region);
    if (!hit) return false;
    this.casualties([hit], attacker, owner);
    this.units = this.units.filter((u) => u !== hit);
    this.changed();
    return true;
  }

  /** Ten units, plus one for each occupied country that needs a garrison. */
  unitLimit: (owner: string) => number = () => 10;

  /** `at` is the owner's own country unless the unit is raised at a foreign base. */
  recruit(owner: string, home: Point, at: string = owner): boolean {
    if (this.units.filter((u) => u.owner === owner).length >= this.unitLimit(owner)) return false;
    const id = this.units.reduce((m, u) => Math.max(m, u.id), this.seq) + 1;
    this.seq = id;
    const num = this.units.reduce((m, u) => (u.owner === owner ? Math.max(m, u.num ?? 0) : m), 0) + 1;
    const spot = this.spot(at, home), from = spot?.point ?? home;
    this.units = [...this.units, { id, num, owner, at, region: spot?.region, from, dest: from, progress: 0, days: 0 }];
    this.changed();
    return true;
  }

  move(id: number, to: string, point: Point, region?: number): boolean {
    const u = this.units.find((x) => x.id === id);
    if (!u || u.to) return false;
    const spot = this.spot(to, point, region);
    if (u.at === to && (!spot || spot.region === u.region)) return false;
    const dest = spot?.point ?? point;
    Object.assign(u, { to, toRegion: spot?.region, dest, progress: 0, days: Math.max(2, Math.ceil(km(u.from, dest) / 500)) });
    this.changed();
    return true;
  }

  /** Set by the composition root: the province of a place nearest a point, or the one asked for. */
  spot: (place: string, point: Point, region?: number) => { region: number; point: Point } | undefined = () => undefined;

  /** Set by the composition root: extra strength that the soldiers in these armies are worth. */
  bonus: (units: readonly Unit[]) => number = () => 0;

  private fronts: Record<string, number[]> = {};
  /** Provinces the attacker stood in when it last won at a place. */
  front(owner: string, place: string): number[] { return this.fronts[`${owner}@${place}`] ?? []; }

  /** Set by the composition root: a place's own defenders, by its size. */
  militia: (place: string, holder: string) => number = () => 1;

  /** What an attacker has to beat. */
  garrison(place: string, holder: string): number {
    const here = this.units.filter((u) => !u.to && u.at === place && u.owner === holder);
    return this.militia(place, holder) + here.length + this.bonus(here);
  }

  /** Every four air wings beyond the defender's add one point, four more fleets add one, plus better equipment. */
  support(owner: string, holder: string, place?: string): number {
    return this.bonus(this.units.filter((u) => !u.to && u.at === place && u.owner === owner)) + Math.max(0, Math.floor((this.forces(owner).air - this.forces(holder).air) / 4))
      + (this.forces(owner).navy - this.forces(holder).navy >= 4 ? 1 : 0) + this.fireSupport(owner, holder);
  }

  /** Defence is the local militia plus the holder's units there. Winning costs as many units as the defence. */
  attack(owner: string, place: string, holder: string, plan: Plan = PLANS.direct): boolean {
    if (owner === holder || !this.hostile(owner, holder)) return false;
    const here = this.units.filter((u) => !u.to && u.at === place);
    const attackers = here.filter((u) => u.owner === owner);
    const defenders = here.filter((u) => u.owner === holder);
    const defence = this.garrison(place, holder);
    if (!attackers.length || attackers.length + this.support(owner, holder, place) <= defence + plan.need) return false;
    this.fronts[`${owner}@${place}`] = attackers.flatMap((u) => (u.region === undefined ? [] : [u.region]));
    const lost = new Set([...defenders, ...attackers.slice(0, Math.max(0, Math.min(attackers.length - 1, defence - plan.spare)))]);
    this.casualties([...lost], owner, holder);
    this.units = this.units.filter((u) => !lost.has(u));
    this.victors(attackers.filter((u) => !lost.has(u)));
    this.changed();
    return true;
  }

  /** Set by the composition root: told which armies are about to fall in battle. */
  casualties: (lost: Unit[], attacker: string, holder: string) => void = () => {};

  /** Set by the composition root: told which armies came through a won battle. */
  victors: (units: Unit[]) => void = () => {};

  /** Set by the composition root: whether these two may fight at all. */
  hostile: (owner: string, holder: string) => boolean = () => true;

  /** Set by the composition root: extra attackers that better equipment is worth. */
  fireSupport: (owner: string, holder: string) => number = () => 0;

  /** Set by the composition root: receives each owner's upkeep share once a month. */
  upkeep: (owner: string, share: number) => void = () => {};

  /** Set by the composition root: whether an owner is too deep in debt to pay its army. */
  broke: (owner: string) => boolean = () => false;

  update(time?: { date: string }) {
    if (time?.date.endsWith('-01')) for (const owner of this.owners()) {
      const f = this.forces(owner);
      const mine = this.units.filter((u) => u.owner === owner).length;
      this.upkeep(owner, COSTS.upkeep * (mine + 2 * Math.max(0, mine - BASE_UNITS) + f.air + f.navy));
      // An army that cannot be paid for melts away, down to its core.
      const extra = mine - BASE_UNITS;
      if (extra > 0 && this.broke(owner)) this.destroy(owner, Math.ceil(extra / 10));
    }
    let moved = false;
    if (this.orders.length) {
      this.orders = this.orders.map((o) => ({ ...o, days: o.days - 1 }));
      for (const o of this.orders.filter((x) => x.days <= 0)) {
        const now = this.forces(o.owner);
        this.wings = { ...this.wings, [o.owner]: { ...now, [o.branch]: Math.min(BRANCH_LIMIT, now[o.branch] + 1) } };
      }
      this.orders = this.orders.filter((o) => o.days > 0);
      moved = true;
    }
    for (const u of this.units) {
      if (!u.to) continue;
      moved = true;
      if (++u.progress >= u.days) Object.assign(u, { at: u.to, region: u.toRegion, to: undefined, toRegion: undefined, from: u.dest, progress: 0, days: 0 });
    }
    if (moved) this.changed();
  }

  saveState() { return { version: 1, units: this.units, seq: this.seq, wings: this.wings, orders: this.orders }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; units?: unknown; wings?: Record<string, Forces>; orders?: Order[]; seq?: number } | null;
    if (s?.version !== 1 || !Array.isArray(s.units) || s.units.some((u) => !Array.isArray(u?.from) || !Array.isArray(u?.dest) || typeof u.owner !== 'string')) throw new Error('Invalid military state');
    this.units = structuredClone(s.units) as Unit[];
    this.seq = s.seq ?? this.units.reduce((m, u) => Math.max(m, u.id), 0);
    // Armies from older saves get their numbers in the order they were raised.
    for (const owner of new Set(this.units.map((u) => u.owner))) this.units.filter((u) => u.owner === owner).forEach((u, i) => { u.num ??= i + 1; });
    this.wings = structuredClone(s.wings ?? {});
    this.orders = structuredClone(s.orders ?? []);
    this.changed();
  }

  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}

export const military = new MilitarySystem();
