import { useState } from 'react';
import { number, useLang } from '../../i18n';
import { arsenal, buyCost, modelsOf } from '../../systems/arsenal/ArsenalSystem';
import { buyFrom, marketPrice, refusal, RESALE, sell, sellers } from '../../systems/arsenal/market';
import { BATCH } from '../../systems/army/ArmySystem';
import { BRANCHES, FAMILIES, family, modelName, type Branch } from '../../systems/arsenal/weapons';
import { economy } from '../../systems/economy/EconomySystem';
import type { Point } from '../../systems/military/MilitarySystem';
import { useSystems } from '../../ui/store';
import { WeaponArt } from './WeaponArt';
import './war-tree.css';

export function ArmsMarket({ countryId, home, nameOf }: { countryId: string; home?: Point; nameOf(id: string): string }) {
  useSystems('arsenal', 'economy', 'military', 'army', 'war', 'diplomacy');
  const { tr } = useLang();
  const offers = sellers(countryId);
  const [selling, setSelling] = useState(false);
  const [from, setFrom] = useState(offers[0]!.family);
  const [wanted, setBranch] = useState<Branch>('tank');
  const f = family(from);
  const branch = f.models[wanted] ? wanted : 'tank';
  const seller = `country:${f.iso}`;
  const no = refusal(countryId, seller);
  const s = economy.get(countryId);
  const money = (share: number) => <bdi>{number((s?.gdp.nominal ?? 0) * share)}</bdi>;
  const owned = FAMILIES.flatMap((x) => BRANCHES.flatMap(([b]) => modelsOf(x.id, b).map((entry, i) => ({ x, b, entry, tier: i + 1, count: arsenal.count(countryId, modelName(entry)) }))))
    .filter((item) => item.count > 0);

  return (
    <section className="hall war">
      <b>{tr('سوق السلاح')}</b>
      <div className="war-tabs" role="tablist">
        <button role="tab" aria-selected={!selling} onClick={() => setSelling(false)}>{tr('شراء')}</button>
        <button role="tab" aria-selected={selling} onClick={() => setSelling(true)}>{tr('بيع')}</button>
      </div>
      {selling ? <>
        {!owned.length && <small>{tr('لا تملك عتادا للبيع')}</small>}
        {owned.map(({ x, b, entry, tier, count }) => <div key={modelName(entry)} className="hall-card war-card">
          <b><bdi>{modelName(entry)}</bdi> · <bdi>{number(count * BATCH[b])}</bdi></b>
          <button disabled={!s} onClick={() => sell(countryId, x.id, b, tier)}>{tr('بع')} <bdi>{number(BATCH[b])}</bdi> · {money(buyCost(tier) * RESALE)}</button>
        </div>)}
      </> : <>
        <div className="war-families">{offers.map((o) => <button key={o.family} aria-pressed={o.family === from} onClick={() => setFrom(o.family)}>{nameOf(o.country)}</button>)}</div>
        <div className="war-tabs" role="tablist">{BRANCHES.filter(([b]) => f.models[b]).map(([b, title]) => <button key={b} role="tab" aria-selected={branch === b} onClick={() => setBranch(b)}>{tr(title)}</button>)}</div>
        {no && <p role="alert">{tr('يرفضون البيع لك')}: {tr(no)}</p>}
        {modelsOf(from, branch).map((entry, i) => {
          const [name, shape] = entry.split('|');
          return <div key={name} className="hall-card war-card">
            <WeaponArt branch={branch} features={shape!} colour={f.colour} tier={i + 1} />
            <b><bdi>{name}</bdi></b>
            <small>{tr('الدفعة')}: <bdi>{number(BATCH[branch])}</bdi> · {tr('القوة')} <bdi>+{i + 1}</bdi> · {tr('تملك')} <bdi>{number(arsenal.count(countryId, name!) * BATCH[branch])}</bdi></small>
            <button className="primary" disabled={!s || !!no} onClick={() => buyFrom(countryId, from, branch, i + 1, home)}>{tr('اشتر')} · {money(marketPrice(countryId, seller, i + 1))}</button>
          </div>;
        })}
      </>}
    </section>
  );
}
