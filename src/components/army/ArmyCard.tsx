import { number, useLang } from '../../i18n';
import { BRANCHES } from '../../systems/arsenal/weapons';
import { army, armyName, BASE_SOLDIERS, TROOPS, type Equipment } from '../../systems/army/ArmySystem';
import { economy } from '../../systems/economy/EconomySystem';
import { military } from '../../systems/military/MilitarySystem';
import { provincesOf } from '../../systems/war/geo';
import { useSystems } from '../../ui/store';
import { WeaponArt } from '../war/WeaponArt';
import './army.css';

/** One or more armies standing together, or the national air force or navy. */
export type ArmyTarget = { ids: number[] } | { force: 'air' | 'navy' };

export function ArmyCard({ countryId, target, nameOf, onPick, onMove, onClose }: {
  countryId: string; target: ArmyTarget; nameOf(id: string): string; onPick(target: ArmyTarget): void; onMove(unit: number): void; onClose(): void;
}) {
  useSystems('army', 'arsenal', 'military', 'economy');
  const { tr } = useLang();
  const gear = (list: Equipment[]) => BRANCHES.filter(([b]) => list.some((e) => e.branch === b)).map(([b, title]) => <div key={b} className="army-group">
    <b>{tr(title)}: <bdi>{number(list.filter((e) => e.branch === b).reduce((n, e) => n + e.count, 0))}</bdi></b>
    {list.filter((e) => e.branch === b).map((e) => <figure key={e.model}>
      <WeaponArt branch={e.branch} features={e.features} colour={e.colour} />
      <figcaption><bdi>{e.model}</bdi><bdi>× {number(e.count)}</bdi></figcaption>
    </figure>)}
  </div>);
  const head = (title: string) => <header><b>{title}</b><button onClick={onClose} aria-label={tr('إغلاق')}>✕</button></header>;

  if ('force' in target) {
    const air = target.force === 'air', list = army.stock(countryId, air ? ['air'] : ['navy', 'sub']);
    return <aside className="army-card">
      {head(tr(air ? 'القوات الجوية' : 'القوات البحرية'))}
      <span><bdi>{military.forces(countryId)[target.force]}</bdi> {tr(air ? 'سرب' : 'أسطول')}</span>
      {list.length ? gear(list) : <small>{tr('لا عتاد بعد. اصنعه من شجرة الحرب.')}</small>}
    </aside>;
  }

  const units = military.all().filter((u) => u.owner === countryId && target.ids.includes(u.id));
  const unit = units[0];
  if (!unit) return null;
  const list = army.equipmentOf(countryId, unit.id), troops = army.troopsOf(unit.id);
  const place = (id: string, region?: number) => [region === undefined ? '' : provincesOf(id)[region]?.[0], nameOf(id)].filter(Boolean).join('، ');
  return <aside className="army-card">
    {head(armyName(unit.num ?? unit.id, tr))}
    {units.length > 1 && <div className="army-tabs">{units.map((u) => <button key={u.id} aria-pressed={u.id === unit.id} onClick={() => onPick({ ids: [u.id, ...target.ids.filter((i) => i !== u.id)] })}>{armyName(u.num ?? u.id, tr)}</button>)}</div>}
    <small><bdi>{place(unit.at, unit.region)}</bdi>{unit.to && <> ← <bdi>{place(unit.to, unit.toRegion)}</bdi> · {tr('الأيام المتبقية')}: <bdi>{unit.days - unit.progress}</bdi></>}</small>
    <button className="army-move" disabled={!!unit.to} onClick={() => onMove(unit.id)}>{tr('حرّك الجيش')}</button>
    <div className="army-group">
      <b>{tr('الجنود')}: <bdi>{number(army.soldiers(unit.id))}</bdi> · {tr('قوة إضافية')} <bdi>+{army.bonus([unit])}</bdi></b>
      {TROOPS.map((k) => <span key={k.id}>{tr(k.name)}<bdi>{number(troops[k.id])}</bdi>
        <button disabled={!economy.get(countryId)} onClick={() => army.recruit(countryId, unit.id, k.id)}>+<bdi>{number(k.size)}</bdi></button></span>)}
      <small>{tr('كل جيش يبدأ بهذا العدد من المشاة')}: <bdi>{number(BASE_SOLDIERS)}</bdi></small>
    </div>
    {list.length ? gear(list) : <small>{tr('لا عتاد بعد. اصنعه من شجرة الحرب.')}</small>}
  </aside>;
}

/** The player's armies in the military section: tap one to open its card. */
export function ArmyList({ countryId }: { countryId: string }) {
  useSystems('army', 'military');
  const { tr } = useLang();
  const units = military.all().filter((u) => u.owner === countryId);
  return <section className="card army-list">
    <h2>{tr('جيوشك')}</h2>
    {!units.length && <p><small>{tr('لا جيوش بعد. جنّد وحدة أو اصنع دبابات.')}</small></p>}
    {units.map((u) => <button key={u.id} className="relation-row" onClick={() => window.dispatchEvent(new CustomEvent('wd-army', { detail: u.id }))}>
      <span>{armyName(u.num ?? u.id, tr)}</span><span><bdi>{number(army.soldiers(u.id))}</bdi> {tr('جندي')}</span></button>)}
  </section>;
}
