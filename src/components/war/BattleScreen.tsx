import { useState } from 'react';
import { number, useLang } from '../../i18n';
import { army, type Losses } from '../../systems/army/ArmySystem';
import { BRANCHES } from '../../systems/arsenal/weapons';
import { chronicle } from '../../systems/chronicle/ChronicleSystem';
import { artUrl } from '../army/icons';
import { BOMBARD_COST, military, PLANS, type PlanId } from '../../systems/military/MilitarySystem';
import { CountUp } from './CountUp';
import { WarForces } from './WarBoard';
import { war } from '../../systems/war/WarSystem';
import { provincesOf } from '../../systems/war/geo';
import { territory } from '../../systems/territory/TerritorySystem';
import { economy } from '../../systems/economy/EconomySystem';
import { useSystems } from '../../ui/store';
import '../politics/parliament-hall.css';
import './battle.css';

interface Props { playerId: string; date: string; home?: [number, number]; nameOf(id: string): string }

const Tank = ({ x, y, art, flip, dead }: { x: number; y: number; art: string; flip?: boolean; dead?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} className={dead ? 'battle-dead' : undefined}>
    <image href={art} x="-34" y="-20" width="68" height="36" />
  </g>
);
/** The best tank a side owns; a plain one if it has built none. */
const tankArt = (owner: string, colour: string) => {
  const [best] = army.stock(owner, ['tank']).sort((a, b) => b.tier - a.tier);
  return artUrl(best ?? { branch: 'tank', features: '', colour });
};

/** A button on the map for every place where the player's units face another holder, and the battle screen it opens. */
export function BattleScreen({ playerId, date, home, nameOf }: Props) {
  useSystems('military', 'territory', 'war');
  const { tr } = useLang();
  const [open, setOpen] = useState<string>();
  const [won, setWon] = useState<{ place: string; holder: string; mine: number; theirs: number; lost: number; taken: string; report: Record<string, Losses>; spoils: number }>();
  const ours = territory.ownerOf(playerId);
  const occupied = ours !== playerId;
  const [exile, setExile] = useState(false);
  const [plan, setPlan] = useState<PlanId>('direct');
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
  const enough = mine + support > theirs + PLANS[plan].need;
  const armed = plan !== 'bombard' || military.forces(playerId).air > 0;
  // Rivals march on the player: say so while there is still time to defend.
  const threats = [...new Set(military.all().filter((u) => u.owner !== playerId && (u.to === playerId || (!u.to && u.at === playerId))).map((u) => u.owner))];
  const close = () => { setOpen(undefined); setWon(undefined); };

  const attack = () => {
    if (!place) return;
    army.report = {};
    if (!armed || !military.attack(playerId, place, holder, PLANS[plan])) return;
    if (plan === 'bombard') economy.charge(playerId, BOMBARD_COST);
    const report = army.report;
    const before = territory.ownerOf(place);
    const taken = war.occupy(playerId, place) ?? '';
    // A country taken for the first time pays its treasury to the winner.
    const first = before !== ours && territory.ownerOf(place) === ours && territory.events().filter((e) => e.type === 'annexed' && e.target === place && e.by === ours).length === 1;
    const spoils = first ? (economy.get(place)?.gdp.nominal ?? 0) * 0.3 : 0;
    if (spoils) { economy.earn(playerId, spoils); chronicle.add({ category: 'decision', title: 'غنائم ضم {a}', a: place }); }
    setWon({ place, holder, mine, theirs, lost: report[playerId]?.armies ?? 0, taken, report, spoils });
  };
  const retreat = () => {
    if (home) military.all().filter((u) => u.owner === playerId && !u.to && u.at === place).forEach((u) => military.move(u.id, playerId, home));
    close();
  };
  const losses = (title: string, l?: Losses) => <p className="hall-result"><b>{title}</b>: {l ? <>
    {tr('الجيوش')} <bdi><CountUp to={l.armies} /></bdi> · {tr('الجنود')} <bdi><CountUp to={l.soldiers} /></bdi>
    {BRANCHES.filter(([b]) => l.equipment[b]).map(([b, name]) => <span key={b}> · {tr(name)} <bdi><CountUp to={l.equipment[b]!} /></bdi></span>)}
  </> : tr('لا جيوش نظامية، سقطت الميليشيا المحلية')}</p>;
  /** At most five tanks a side are drawn; the exact numbers are written underneath. */
  const side = (art: string, n: number, x: number, flip: boolean, dead: number) => Array.from({ length: Math.min(5, n) }, (_, i) => <Tank key={i} art={art} x={x + (i % 2) * (flip ? -20 : 20)} y={30 + i * 26} flip={flip} dead={i < dead} />);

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
          <path d="M0 150 Q80 135 160 150 T320 148 V165 H0Z" fill="#37496e" />
          <g>{side(tankArt(playerId, '#8a8a4a'), mine, 50, false, won?.lost ?? 0)}</g>
          <g>{side(tankArt(holder, '#8a5a4a'), theirs, 270, true, won ? theirs : 0)}</g>
          {won && [0, 1, 2, 3].map((i) => <circle key={i} className="battle-shot" cx="90" cy={34 + i * 30} r="4" fill="#ffcc55" style={{ animationDelay: `${i * 0.18}s` }} />)}
          {won && [0, 1, 2].map((i) => <circle key={i} className="battle-blast" cx={255 - i * 12} cy={45 + i * 40} r="16" fill="#ff8a3d" style={{ animationDelay: `${0.5 + i * 0.2}s` }} />)}
        </svg>
        <div className="battle-score"><span>{tr('قواتك')}: <bdi>{mine}</bdi>{support > 0 && <> +<bdi>{support}</bdi></>}</span><span>{nameOf(holder)}: <bdi>{theirs}</bdi></span></div>
        {won ? <>
          <p className="hall-result" role="status">{tr('انتصرت واحتللت محافظة')} {won.taken}</p>
          {losses(tr('خسائرك'), won.report[playerId])}
          {losses(tr('خسائر العدو'), won.report[won.holder])}
          <p className="hall-result">{tr('جيوشك الباقية في الميدان')}: <bdi>{military.all().filter((u) => u.owner === playerId && u.at === won.place).length}</bdi></p>
          <WarForces me={playerId} enemy={won.holder} nameOf={nameOf} />
          {won.spoils > 0 && <p className="hall-result">{tr('ضممت الدولة كاملة! الغنائم')}: <bdi>${number(Math.round(won.spoils / 1e6))}</bdi> {tr('مليون')}</p>}
          <button className="primary" onClick={close}>{tr('إغلاق')}</button>
        </> : <>
          <WarForces me={playerId} enemy={holder} nameOf={nameOf} />
          <div className="battle-plans" role="radiogroup" aria-label={tr('خطة المعركة')}>
            {([['direct', 'هجوم مباشر', 'الخسائر كاملة'], ['flank', 'التفاف', 'يلزم قوة أكثر وتخسر جيشا أقل'], ['bombard', 'قصف أولًا', 'يلزم طيران ومال، ويضعف الدفاع']] as const).map(([id, name, note]) =>
              <button key={id} role="radio" aria-checked={plan === id} onClick={() => setPlan(id)}><b>{tr(name)}</b><small>{tr(note)}</small></button>)}
          </div>
          {!enough && <p className="hall-result">{tr('قواتك لا تكفي. لازم تكون أكثر من الدفاع.')}</p>}
          <div className="battle-actions">
            <button className="danger" disabled={!enough || !armed} onClick={attack}>{tr('اهجم')}</button>
            <button disabled={!home} onClick={retreat}>{tr('انسحب')}</button>
            <button onClick={close}>{tr('لاحقًا')}</button>
          </div>
        </>}
      </div>
    </div>}
  </>;
}
