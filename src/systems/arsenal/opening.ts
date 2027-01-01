import { military, type Point } from '../military/MilitarySystem';
import { coastal } from '../naval/NavalSystem';
import { arsenal, inventories } from './ArsenalSystem';

/** Aircraft in one air wing and warships in one fleet, for the opening forces. */
const PER_WING = 100, PER_FLEET = 12;

/** Sets up every country's forces once, and gives the player's country its first land armies. */
export function openingForces(me: string, home?: Point) {
  if (!arsenal.seed()) return;
  let tanks = 0;
  for (const { country, pieces } of inventories()) {
    const ships = (pieces.navy ?? 0) + (pieces.sub ?? 0);
    military.station(country, { air: Math.ceil((pieces.air ?? 0) / PER_WING), navy: coastal(country) ? Math.ceil(ships / PER_FLEET) : 0 });
    if (country === me) tanks = pieces.tank ?? 0;
  }
  if (home) for (let i = Math.min(4, Math.max(1, Math.round(tanks / 500))); i > 0; i--) military.recruit(me, home);
}
