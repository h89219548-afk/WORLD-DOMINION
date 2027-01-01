import { useState } from 'react';
import { number, useLang } from '../../i18n';
import { army } from '../../systems/army/ArmySystem';
import { military } from '../../systems/military/MilitarySystem';
import { war } from '../../systems/war/WarSystem';
import { useSystems } from '../../ui/store';

/** Both sides of one war: what stands now, and what has fallen since it began. */
export function WarForces({ me, enemy, nameOf }: { me: string; enemy: string; nameOf(id: string): string }) {
  useSystems('army', 'military');
  const { tr } = useLang();
  const fallen = army.fallenAgainst(enemy);
  const row = (id: string, lost: number, lostSoldiers: number) => {
    const units = military.all().filter((u) => u.owner === id);
    return <tr><th><bdi>{nameOf(id)}</bdi></th>
      <td><bdi>{number(units.length)}</bdi></td><td><bdi>{number(units.reduce((n, u) => n + army.soldiers(u.id), 0))}</bdi></td>
      <td><bdi>{number(lost)}</bdi></td><td><bdi>{number(lostSoldiers)}</bdi></td></tr>;
  };
  return <><table className="war-forces">
    <thead><tr><th /><th>{tr('الجيوش')}</th><th>{tr('الجنود')}</th><th>{tr('جيوش ضاعت')}</th><th>{tr('جنود ضاعوا')}</th></tr></thead>
    <tbody>{row(me, fallen.armies, fallen.soldiers)}{row(enemy, fallen.theirArmies, fallen.theirSoldiers)}</tbody>
  </table>
  <small>{tr('قوة الدفاع في بلده، مع الميليشيا')}: <bdi>{military.garrison(enemy, enemy)}</bdi></small></>;
}

/** A button that stays on screen during a war and opens the count of both armies. */
export function WarBoard({ countryId, nameOf }: { countryId: string; nameOf(id: string): string }) {
  useSystems('war');
  const { tr } = useLang();
  const [open, setOpen] = useState(false);
  const enemies = [...new Set(war.allWars().map((w) => w.enemy))];
  if (!enemies.length) return null;
  if (!open) return <button className="news-chip news-chip--war" onClick={() => setOpen(true)}>⚔ {tr('ميزان الحرب')}</button>;
  return <div className="war-news war-board" role="dialog" aria-label={tr('ميزان الحرب')}>
    <b>{tr('ميزان الحرب')}</b>
    {enemies.map((e) => <WarForces key={e} me={countryId} enemy={e} nameOf={nameOf} />)}
    <button onClick={() => setOpen(false)}>{tr('إغلاق')}</button>
  </div>;
}
