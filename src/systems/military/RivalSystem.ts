import type { GameSystem } from '../../core/types/system';
import type { Branch } from '../arsenal/weapons';
import { territory } from '../territory/TerritorySystem';
import { war } from '../war/WarSystem';
import { military, type Point } from './MilitarySystem';
import { difficulty, RIVALS } from './difficulty';

/** How many enemies move in the same month. */
export const FRONTS = 3;
const SUPPORT_ARMS: Branch[] = ['artillery', 'drone', 'defence'];
const TRAINING = ['mechanized', 'special', 'infantry'] as const;
type Troop = (typeof TRAINING)[number];

/** Each month the nearest enemies build and train armies, then march on the weakest place the player holds. */
export class RivalSystem implements GameSystem {
  readonly id = 'rival';
  readonly interval = 30;
  private turns = 0;
  constructor(
    private player: () => string | null | undefined,
    private countries: () => { id: string; center: Point }[],
    private peaceful: (a: string, b: string) => boolean = () => false,
    private arm: (rival: string, years: number, amount: number, branch?: Branch) => void = () => {},
    private train: (rival: string, unit: number, troop: Troop) => void = () => {},
  ) {}
  init() {}
  dispose() {}

  update() {
    const me = this.player();
    const all = this.countries();
    const home = all.find((c) => c.id === me);
    if (!me || !home || territory.ownerOf(me) !== me) return;
    const level = RIVALS[difficulty()];
    this.turns++;
    if (this.turns <= level.grace || this.turns % level.every) return;
    const distance = (p: Point) => Math.hypot(p[0] - home.center[0], p[1] - home.center[1]);
    const rivals = all.filter((c) => c.id !== me && territory.ownerOf(c.id) === c.id && !this.peaceful(c.id, me))
      .sort((a, b) => distance(a.center) - distance(b.center)).slice(0, FRONTS);
    // Against three enemies one of them rests from recruiting each month, so a wide war stays winnable.
    rivals.forEach((rival, i) => this.act(rival, me, all, level, rivals.length < FRONTS || (this.turns + i) % FRONTS !== 0));
  }

  private act(rival: { id: string; center: Point }, me: string, all: { id: string; center: Point }[], level: (typeof RIVALS)[keyof typeof RIVALS], recruiting: boolean) {
    // The player's own land and everything taken since.
    const places = all.filter((c) => c.id === me || territory.ownerOf(c.id) === me);
    for (const p of places) if (military.attack(rival.id, p.id, me)) { war.occupy(rival.id, p.id); return; }
    for (let i = 0; recruiting && i < level.recruits; i++) military.recruit(rival.id, rival.center);
    const mine = () => military.all().filter((u) => u.owner === rival.id);
    if (difficulty() !== 'easy') {
      const years = this.turns / 12;
      this.arm(rival.id, years, level.recruits);
      if (this.turns % 3 === 0) this.arm(rival.id, years, level.recruits, SUPPORT_ARMS[(this.turns / 3) % SUPPORT_ARMS.length]);
      if (this.turns % 6 === 0) { military.build(rival.id, 'air'); this.arm(rival.id, years, 1, 'air'); }
      const units = mine();
      if (units.length) this.train(rival.id, units[this.turns % units.length]!.id, TRAINING[this.turns % TRAINING.length]!);
    }
    // March on the weakest place; home is preferred unless another is clearly weaker.
    const cost = (p: { id: string }) => military.garrison(p.id, me) + (p.id === me ? 0 : 2);
    const target = [...places].sort((a, b) => cost(a) - cost(b))[0];
    if (!target) return;
    const ready = mine().filter((u) => u.at === rival.id && !u.to);
    const needed = Math.min(military.unitLimit(rival.id), Math.max(1, military.garrison(target.id, me) - military.support(rival.id, me) + level.margin - 1));
    if (ready.length >= needed) ready.forEach((u) => military.move(u.id, target.id, target.center));
  }
}
