import type { GameSystem } from '../../core/types/system';
import { territory } from '../territory/TerritorySystem';
import { war } from '../war/WarSystem';
import { military, type Point } from './MilitarySystem';
import { difficulty, RIVALS } from './difficulty';

/** Every 30 days the nearest foreign country builds an army, marches on the player and tries to occupy. */
export class RivalSystem implements GameSystem {
  readonly id = 'rival';
  readonly interval = 30;
  private turns = 0;
  constructor(private player: () => string | null | undefined, private countries: () => { id: string; center: Point }[], private peaceful: (a: string, b: string) => boolean = () => false, private arm: (rival: string, years: number, amount: number) => void = () => {}) {}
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
    const rival = all.filter((c) => c.id !== me && territory.ownerOf(c.id) === c.id && !this.peaceful(c.id, me))
      .sort((a, b) => distance(a.center) - distance(b.center))[0];
    if (!rival) return;
    if (military.attack(rival.id, me, me)) { war.occupy(rival.id, me); return; }
    for (let i = 0; i < level.recruits; i++) military.recruit(rival.id, rival.center);
    if (difficulty() !== 'easy') this.arm(rival.id, this.turns / 12, level.recruits);
    const needed = military.all().filter((u) => u.owner === me && u.at === me && !u.to).length + level.margin;
    const ready = military.all().filter((u) => u.owner === rival.id && u.at === rival.id && !u.to);
    if (ready.length >= needed) ready.forEach((u) => military.move(u.id, me, home.center));
  }
}
