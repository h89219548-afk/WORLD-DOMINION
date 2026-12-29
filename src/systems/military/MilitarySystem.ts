import type { GameSystem } from '../../core/types/system';

export type Point = [number, number];
export interface Unit { id: number; owner: string; at: string; to?: string; from: Point; dest: Point; progress: number; days: number }

const km = ([x1, y1]: Point, [x2, y2]: Point) => 111 * Math.hypot((x2 - x1) * Math.cos(((y1 + y2) * Math.PI) / 360), y2 - y1);
export const positionOf = (u: Unit): Point => {
  const t = u.to ? u.progress / u.days : 0;
  return [u.from[0] + (u.dest[0] - u.from[0]) * t, u.from[1] + (u.dest[1] - u.from[1]) * t];
};

export type Branch = 'air' | 'navy';
export type Forces = Record<Branch, number>;
/** Scenario costs as a share of monthly GDP. */
export const COSTS = { army: 0.001, air: 0.002, navy: 0.003, upkeep: 0.0001 };
export const BRANCH_LIMIT = 10;
/** Game days from ordering an air wing or a fleet until it is in service. */
export const BUILD_DAYS: Forces = { air: 90, navy: 180 };
export interface Order { owner: string; branch: Branch; days: number }

/** Land formations travel one step per game day; air wings and fleets are national counts. */
export class MilitarySystem implements GameSystem {
  readonly id = 'military';
  private units: Unit[] = [];
  private orders: Order[] = [];
  private wings: Record<string, Forces> = {};
  private version = 0;
  private listeners = new Set<() => void>();

  init() {}
  dispose() { this.resetState(); }
  resetState() { this.units = []; this.wings = {}; this.orders = []; this.changed(); }
  forces(owner: string): Forces { return this.wings[owner] ?? { air: 0, navy: 0 }; }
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

  /** Ten units, plus one for each occupied country that needs a garrison. */
  unitLimit: (owner: string) => number = () => 10;

  /** `at` is the owner's own country unless the unit is raised at a foreign base. */
  recruit(owner: string, home: Point, at: string = owner): boolean {
    if (this.units.filter((u) => u.owner === owner).length >= this.unitLimit(owner)) return false;
    const id = this.units.reduce((m, u) => Math.max(m, u.id), 0) + 1;
    this.units = [...this.units, { id, owner, at, from: home, dest: home, progress: 0, days: 0 }];
    this.changed();
    return true;
  }

  move(id: number, to: string, point: Point): boolean {
    const u = this.units.find((x) => x.id === id);
    if (!u || u.to || u.at === to) return false;
    Object.assign(u, { to, dest: point, progress: 0, days: Math.max(2, Math.ceil(km(u.from, point) / 500)) });
    this.changed();
    return true;
  }

  /** Set by the composition root: a place's own defenders, by its size. */
  militia: (place: string, holder: string) => number = () => 1;

  /** What an attacker has to beat. */
  garrison(place: string, holder: string): number {
    return this.militia(place, holder) + this.units.filter((u) => !u.to && u.at === place && u.owner === holder).length;
  }

  /** Every four air wings beyond the defender's add one point, four more fleets add one, plus better equipment. */
  support(owner: string, holder: string): number {
    return Math.max(0, Math.floor((this.forces(owner).air - this.forces(holder).air) / 4))
      + (this.forces(owner).navy - this.forces(holder).navy >= 4 ? 1 : 0) + this.fireSupport(owner, holder);
  }

  /** Defence is the local militia plus the holder's units there. Winning costs as many units as the defence. */
  attack(owner: string, place: string, holder: string): boolean {
    if (owner === holder || !this.hostile(owner, holder)) return false;
    const here = this.units.filter((u) => !u.to && u.at === place);
    const attackers = here.filter((u) => u.owner === owner);
    const defenders = here.filter((u) => u.owner === holder);
    const defence = this.garrison(place, holder);
    if (!attackers.length || attackers.length + this.support(owner, holder) <= defence) return false;
    const lost = new Set([...defenders, ...attackers.slice(0, defence)]);
    this.units = this.units.filter((u) => !lost.has(u));
    this.changed();
    return true;
  }

  /** Set by the composition root: whether these two may fight at all. */
  hostile: (owner: string, holder: string) => boolean = () => true;

  /** Set by the composition root: extra attackers that better equipment is worth. */
  fireSupport: (owner: string, holder: string) => number = () => 0;

  /** Set by the composition root: receives each owner's upkeep share once a month. */
  upkeep: (owner: string, share: number) => void = () => {};

  update(time?: { date: string }) {
    if (time?.date.endsWith('-01')) for (const owner of this.owners()) {
      const f = this.forces(owner);
      this.upkeep(owner, COSTS.upkeep * (this.units.filter((u) => u.owner === owner).length + f.air + f.navy));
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
      if (++u.progress >= u.days) Object.assign(u, { at: u.to, to: undefined, from: u.dest, progress: 0, days: 0 });
    }
    if (moved) this.changed();
  }

  saveState() { return { version: 1, units: this.units, wings: this.wings, orders: this.orders }; }
  loadState(state: unknown) {
    const s = state as { version?: unknown; units?: unknown; wings?: Record<string, Forces>; orders?: Order[] } | null;
    if (s?.version !== 1 || !Array.isArray(s.units) || s.units.some((u) => !Array.isArray(u?.from) || !Array.isArray(u?.dest) || typeof u.owner !== 'string')) throw new Error('Invalid military state');
    this.units = structuredClone(s.units) as Unit[];
    this.wings = structuredClone(s.wings ?? {});
    this.orders = structuredClone(s.orders ?? []);
    this.changed();
  }

  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private changed() { this.version++; this.listeners.forEach((fn) => fn()); }
}

export const military = new MilitarySystem();
