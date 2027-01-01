import { number, useLang } from '../../i18n';
import { BRANCHES } from '../../systems/arsenal/weapons';
import { air } from '../../systems/air/AirSystem';
import { army, armyName, BASE_SOLDIERS, RANKS, TROOPS, type Equipment } from '../../systems/army/ArmySystem';
import { economy } from '../../systems/economy/EconomySystem';
import { military } from '../../systems/military/MilitarySystem';
import { coastal, naval } from '../../systems/naval/NavalSystem';
import { war } from '../../systems/war/WarSystem';
import { provincesOf } from '../../systems/war/geo';
import { useSystems } from '../../ui/store';
import { WeaponArt } from '../war/WeaponArt';
import './army.css';

/** One or more armies standing together, or the national air force or navy. */
export type ArmyTarget = { ids: number[] } | { force: 'air' | 'navy' };

export function ArmyCard({ countryId, target, nameOf, onPick, onMove, onClose }: {
  countryId: string; target: ArmyTarget; nameOf(id: string): string; onPick(target: ArmyTarget): void; onMove(unit: number): void; onClose(): void;
}) {
  useSystems('army', 'arsenal', 'military', 'economy', 'naval', 'war', 'air');
  const { tr } = useLang();
  const gear = (list: Equipment[], unit?: number) => BRANCHES.filter(([b]) => list.some((e) => e.branch === b)).map(([b, title]) => <div key={b} className="army-group">
    <b>{tr(title)}: <bdi>{number(list.filter((e) => e.branch === b).reduce((n, e) => n + e.count, 0))}</bdi></b>
    {list.filter((e) => e.branch === b).map((e) => <figure key={e.model}>
      <WeaponArt branch={e.branch} features={e.features} colour={e.colour} />
      <figcaption><bdi>{e.model}</bdi><bdi>× {number(e.count)}</bdi></figcaption>
      {unit !== undefined && <div className="army-assign">
        <button onClick={() => army.assign(countryId, unit, e.model, 1)}>{tr('أضف دفعة لهذا الجيش')}</button>
        <button disabled={!army.assigned(unit, e.model)} onClick={() => army.assign(countryId, unit, e.model, -1)}>{tr('أرجع دفعة')}</button>
      </div>}
    </figure>)}
  </div>);
  const head = (title: string) => <header><b>{title}</b><button onClick={onClose} aria-label={tr('إغلاق')}>×</button></header>;

  if ('force' in target) {
    const flying = target.force === 'air', list = army.stock(countryId, flying ? ['air'] : ['navy', 'sub']);
    return <aside className="army-card">
      {head(tr(flying ? 'القوات الجوية' : 'القوات البحرية'))}
      <span><bdi>{military.forces(countryId)[target.force]}</bdi> {tr(flying ? 'سرب' : 'أسطول')}</span>
      {list.length ? gear(list) : <small>{tr('لا عتاد بعد. اصنعه من شجرة الحرب.')}</small>}
      {flying && <div className="army-group">
        <b>{tr('المعارك الجوية')}</b>
        {!war.allWars().length ? <small>{tr('تبدأ المعارك الجوية عند الحرب.')}</small> : [...new Set(war.allWars().map((w) => w.enemy))].map((enemy) => <span key={enemy}>
          <bdi>{nameOf(enemy)}</bdi><bdi>{tr('أسرابه')}: {air.wings(enemy)}</bdi>
          <button disabled={!air.wings(countryId) || !!air.wait(enemy)} onClick={() => air.strike(enemy)}>{air.wait(enemy) ? <>{tr('الأيام المتبقية')}: <bdi>{air.wait(enemy)}</bdi></> : tr('اقصف')}</button>
          <small>{tr('خسائرك')}: <bdi>{air.tally(enemy).wings}</bdi> {tr('سرب')}، <bdi>{air.tally(enemy).armies}</bdi> {tr('جيش')} · {tr('خسائر العدو')}: <bdi>{air.tally(enemy).theirWings}</bdi> {tr('سرب')}، <bdi>{air.tally(enemy).theirArmies}</bdi> {tr('جيش')}</small>
          {air.last(enemy) && <small>{tr(air.last(enemy)!).replace('{a}', nameOf(enemy))}</small>}
        </span>)}
        {!air.wings(countryId) && <small>{tr('تحتاج سربا واحدا على الأقل.')}</small>}
      </div>}
      {!flying && <div className="army-group">
        <b>{tr('المعارك البحرية')}</b>
        {!coastal(countryId) ? <small>{tr('بلدك بلا ساحل.')}</small> : !war.allWars().some((w) => coastal(w.enemy)) ? <small>{tr('تبدأ المعارك البحرية عند الحرب مع دولة لها ساحل.')}</small> : [...new Set(war.allWars().map((w) => w.enemy))].filter(coastal).map((enemy) => <span key={enemy}>
          <bdi>{nameOf(enemy)}</bdi><bdi>{tr('أساطيله')}: {naval.fleets(enemy)}</bdi>
          <small>{tr('خسائرك')}: <bdi>{naval.tally(enemy).mine}</bdi> {tr('أسطول')} · {tr('خسائر العدو')}: <bdi>{naval.tally(enemy).theirs}</bdi> {tr('أسطول')}</small>
          <button disabled={!naval.fleets(countryId) || !!naval.wait(enemy)} onClick={() => naval.engage(enemy)}>{naval.wait(enemy) ? <>{tr('الأيام المتبقية')}: <bdi>{naval.wait(enemy)}</bdi></> : tr(naval.fleets(enemy) ? 'اشتبك' : 'حاصر')}</button>
        </span>)}
        {!naval.fleets(countryId) && coastal(countryId) && <small>{tr('تحتاج أسطولا واحدا على الأقل.')}</small>}
      </div>}
    </aside>;
  }

  const tapped = military.all().filter((u) => target.ids.includes(u.id));
  const units = tapped.filter((u) => u.owner === countryId);
  const unit = units[0];
  if (!unit) {
    // Another country's armies: only their number until spied on.
    const other = tapped[0]?.owner;
    if (!other) return null;
    const known = army.known(other);
    return <aside className="army-card">
      {head(nameOf(other))}
      <span>{tr('جيوش هنا')}: <bdi>{tapped.length}</bdi></span>
      {!known ? <button className="army-move" onClick={() => army.spy(countryId, other)}>{tr('تجسس على جيشه')}</button> : <>
        <span>{tr('قوة الدفاع هنا')}: <bdi>{military.garrison(tapped[0]!.at, other)}</bdi></span>
        <span>{tr('الجنود')}: <bdi>{number(tapped.reduce((n, u) => n + army.soldiers(u.id), 0))}</bdi></span>
        {gear(army.stock(other, ['tank', 'artillery', 'missile', 'defence', 'drone', 'air', 'navy', 'sub']))}
      </>}
    </aside>;
  }
  const list = army.equipmentOf(countryId, unit.id), troops = army.troopsOf(unit.id);
  const place = (id: string, region?: number) => [region === undefined ? '' : provincesOf(id)[region]?.[0], nameOf(id)].filter(Boolean).join('، ');
  return <aside className="army-card">
    {head(armyName(unit.num ?? unit.id, tr))}
    {units.length > 1 && <div className="army-tabs">{units.map((u) => <button key={u.id} aria-pressed={u.id === unit.id} onClick={() => onPick({ ids: [u.id, ...target.ids.filter((i) => i !== u.id)] })}>{armyName(u.num ?? u.id, tr)}</button>)}</div>}
    <small><bdi>{place(unit.at, unit.region)}</bdi>{unit.to && <> ← <bdi>{place(unit.to, unit.toRegion)}</bdi> · {tr('الأيام المتبقية')}: <bdi>{unit.days - unit.progress}</bdi></>}</small>
    <small>{tr(RANKS[army.rank(unit.id)]!)} <bdi>{'◆'.repeat(army.rank(unit.id))}</bdi> · {tr('معارك رابحة')}: <bdi>{army.victoriesOf(unit.id)}</bdi></small>
    <button className="army-move" disabled={!!unit.to} onClick={() => onMove(unit.id)}>{tr('حرّك الجيش')}</button>
    <div className="army-group">
      <b>{tr('الجنود')}: <bdi>{number(army.soldiers(unit.id))}</bdi> · {tr('قوة إضافية')} <bdi>+{army.bonus([unit])}</bdi></b>
      {TROOPS.map((k) => <span key={k.id}>{tr(k.name)}<bdi>{number(troops[k.id])}</bdi>
        <button disabled={!economy.get(countryId)} onClick={() => army.recruit(countryId, unit.id, k.id)}>+<bdi>{number(k.size)}</bdi></button></span>)}
      <small>{tr('كل جيش يبدأ بهذا العدد من المشاة')}: <bdi>{number(BASE_SOLDIERS)}</bdi></small>
    </div>
    {list.length ? <><small>{tr('كل 500 قطعة مخصصة لهذا الجيش تزيد قوته 1.')}</small>{gear(list, unit.id)}</> : <small>{tr('لا عتاد بعد. اصنعه من شجرة الحرب.')}</small>}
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
    <button className="relation-row" onClick={() => window.dispatchEvent(new CustomEvent('wd-army', { detail: 'air' }))}><span>{tr('القوات الجوية')}</span><span>{tr('المعارك الجوية')}</span></button>
    <button className="relation-row" onClick={() => window.dispatchEvent(new CustomEvent('wd-army', { detail: 'navy' }))}><span>{tr('القوات البحرية')}</span><span>{tr('المعارك البحرية')}</span></button>
  </section>;
}
