import { useState } from 'react';
import { number, useLang } from '../../i18n';
import { army, type Losses } from '../../systems/army/ArmySystem';
import { BRANCHES } from '../../systems/arsenal/weapons';
import { military } from '../../systems/military/MilitarySystem';
import { war } from '../../systems/war/WarSystem';
import { provincesOf } from '../../systems/war/geo';
import { territory } from '../../systems/territory/TerritorySystem';
import { economy } from '../../systems/economy/EconomySystem';
import { useSystems } from '../../ui/store';
import '../politics/parliament-hall.css';
import './battle.css';

interface Props { playerId: string; date: string; home?: [number, number]; nameOf(id: string): string }

const Tank = ({ x, y, flip, dead }: { x: number; y: number; flip?: boolean; dead?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} className={dead ? 'battle-dead' : undefined}>
    <rect x="-18" y="0" width="36" height="9" rx="4" /><rect x="-9" y="-8" width="18" height="9" rx="2" /><rect x="8" y="-6" width="20" height="3" />
  </g>
);

/** A button on the map for every place where the player's units face another holder, and the battle screen it opens. */
export function BattleScreen({ playerId, date, home, nameOf }: Props) {
  useSystems('military', 'territory', 'war');
  const { tr } = useLang();
  const [open, setOpen] = useState<string>();
  const [won, setWon] = useState<{ place: string; holder: string; mine: number; theirs: number; lost: number; taken: string; report: Record<string, Losses> }>();
  const ours = territory.ownerOf(playerId);
  const occupied = ours !== playerId;
  const [exile, setExile] = useState(false);
  const still = military.all().filter((u) => !u.to);
  const fronts = [...new Set(still.filter((u) => u.owner === playerId).map((u) => u.at))]
    .filter((id) => id !== playerId && territory.ownerOf(id) !== ours && war.atWar(territory.ownerOf(id)));
  // Provinces of yours in enemy hands can be taken back.
  const invader = provincesOf(playerId).map((_, i) => territory.regionOwner(playerId, i)).find((o) => o !== ours && war.atWar(o));
  if (invader && !occupied && still.some((u) => u.owner === playerId && u.at === playerId)) fronts.unshift(playerId);

  const place = won?.place ?? (open && fronts.includes(open) ? open : undefined);
  const holder = won?.holder ?? (place === playerId ? invader ?? '' : place ? territory.ownerOf(place) : '');
  const mine = won?.mine ?? still.filter((u) => u.owner === playerId && u.at === place).length;
  const theirs = won?.theirs ?? (place ? military.garrison(place, holder) : 0);
  const support = military.support(playerId, holder, place);
  const enough = mine + support > theirs;
  // Rivals march on the player: say so while there is still time to defend.
  const threats = [...new Set(military.all().filter((u) => u.owner !== playerId && (u.to === playerId || (!u.to && u.at === playerId))).map((u) => u.owner))];
  const close = () => { setOpen(undefined); setWon(undefined); };

  const attack = () => {
    if (!place) return;
    army.report = {};
    if (!military.attack(playerId, place, holder)) return;
    const report = army.report;
    const taken = war.occupy(playerId, place) ?? '';
    setWon({ place, holder, mine, theirs, lost: Math.min(mine, theirs), taken, report });
  };
  const retreat = () => {
    if (home) military.all().filter((u) => u.owner === playerId && !u.to && u.at === place).forEach((u) => military.move(u.id, playerId, home));
    close();
  };
  const losses = (title: string, l?: Losses) => <p className="hall-result"><b>{title}</b>: {l ? <>
    {tr('الجيوش')} <bdi>{l.armies}</bdi> · {tr('الجنود')} <bdi>{number(l.soldiers)}</bdi>
    {BRANCHES.filter(([b]) => l.equipment[b]).map(([b, name]) => <span key={b}> · {tr(name)} <bdi>{number(l.equipment[b]!)}</bdi></span>)}
  </> : tr('لا جيوش')}</p>;
  /** At most five tanks a side are drawn; the exact numbers are written underneath. */
  const side = (n: number, x: number, flip: boolean, dead: number) => Array.from({ length: Math.min(5, n) }, (_, i) => <Tank key={i} x={x + (i % 2) * (flip ? -20 : 20)} y={30 + i * 26} flip={flip} dead={i < dead} />);

  // An occupied country can rise again: raise resistance units at home, then take the land back.
  const rebels = still.filter((u) => u.owner === playerId && u.at === playerId).length;
  const garrison = military.garrison(playerId, ours);
  const raised = military.all().filter((u) => u.owner === playerId).length;
  if (occupied) return exile
    ? <div className="battle-calls"><button onClick={() => setExile(false)}>{tr('أرضك محتلة')}</button></div>
    : <div className="battle" role="dialog" aria-modal="true" aria-label={tr('أرضك محتلة')}><div className="hall">
      <b>{tr('سقطت بلادك! المحتل')}: {nameOf(ours)}</b>
      <div className="battle-score"><span>{tr('المقاومة')}: <bdi>{rebels}</bdi></span><span>{tr('الدفاع')}: <bdi>{garrison}</bdi></span></div>
      <p className="hall-result">{tr('لازم المقاومة تكون أكثر من الدفاع.')}</p>
      <div className="battle-actions">
        <button disabled={!home || raised >= military.unitLimit(playerId) || !economy.get(playerId)} onClick={() => { if (home && military.recruit(playerId, home)) economy.applyPolicyEffects(playerId, {}, 0.001); }}>{tr('جنّد المقاومة')}</button>
        <button className="primary" disabled={rebels <= garrison} onClick={() => { if (military.attack(playerId, playerId, ours)) territory.release(playerId, date); }}>{tr('حرّر بلادك')}</button>
        <button onClick={() => setExile(true)}>{tr('لاحقًا')}</button>
      </div>
    </div></div>;

  return <>
    {!place && fronts.length + threats.filter((id) => war.atWar(id)).length > 0 && <div className="battle-calls">{threats.filter((id) => war.atWar(id)).map((id) => <p key={id} role="alert">{tr('خطر على أرضك من')}: {nameOf(id)}</p>)}{fronts.map((id) => <button key={id} onClick={() => setOpen(id)}>{tr('معركة')}: {nameOf(id)}</button>)}</div>}
    {place && <div className="battle" role="dialog" aria-modal="true" aria-label={tr('ساحة المعركة')}>
      <div className="hall">
        <b>{tr('ساحة المعركة')}: {nameOf(place)}</b>
        <svg viewBox="0 0 320 165" dir="ltr" className={won ? 'battle-fight' : undefined} aria-hidden="true">
          <path d="M0 150 Q80 135 160 150 T320 148 V165 H0Z" fill="#6b573a" />
          <g fill="#bcb66b">{side(mine, 50, false, won?.lost ?? 0)}</g>
          <g fill="#c0604a">{side(theirs, 270, true, won ? theirs : 0)}</g>
          {won && [0, 1, 2, 3].map((i) => <circle key={i} className="battle-shot" cx="90" cy={34 + i * 30} r="4" fill="#ffcc55" style={{ animationDelay: `${i * 0.18}s` }} />)}
          {won && [0, 1, 2].map((i) => <circle key={i} className="battle-blast" cx={255 - i * 12} cy={45 + i * 40} r="16" fill="#ff8a3d" style={{ animationDelay: `${0.5 + i * 0.2}s` }} />)}
        </svg>
        <div className="battle-score"><span>{tr('قواتك')}: <bdi>{mine}</bdi>{support > 0 && <> +<bdi>{support}</bdi></>}</span><span>{nameOf(holder)}: <bdi>{theirs}</bdi></span></div>
        {won ? <>
          <p className="hall-result" role="status">{tr('انتصرت واحتللت محافظة')} {won.taken}</p>
          {losses(tr('خسائرك'), won.report[playerId])}
          {losses(tr('خسائر العدو'), won.report[won.holder])}
          <button className="primary" onClick={close}>{tr('إغلاق')}</button>
        </> : <>
          {!enough && <p className="hall-result">{tr('قواتك لا تكفي. لازم تكون أكثر من الدفاع.')}</p>}
          <div className="battle-actions">
            <button className="danger" disabled={!enough} onClick={attack}>{tr('اهجم')}</button>
            <button disabled={!home} onClick={retreat}>{tr('انسحب')}</button>
            <button onClick={close}>{tr('لاحقًا')}</button>
          </div>
        </>}
      </div>
    </div>}
  </>;
}
