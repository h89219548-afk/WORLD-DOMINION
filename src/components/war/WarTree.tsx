import { useState } from 'react';
import { number, useLang } from '../../i18n';
import { economy } from '../../systems/economy/EconomySystem';
import { arsenal, MAX_FIRE_SUPPORT, modelsOf, priceOf, researchCost, researchDays } from '../../systems/arsenal/ArsenalSystem';
import { BATCH } from '../../systems/army/ArmySystem';
import { BRANCHES, FAMILIES, family, modelName, type Branch } from '../../systems/arsenal/weapons';
import { military, type Point } from '../../systems/military/MilitarySystem';
import { useSystems } from '../../ui/store';
import { WeaponArt } from './WeaponArt';
import '../politics/parliament-hall.css';
import './war-tree.css';

export function WarTree({ countryId, home }: { countryId: string; home?: Point }) {
  useSystems('arsenal', 'economy', 'military');
  const { tr } = useLang();
  const own = FAMILIES.find((f) => countryId.endsWith(`:${f.iso}`));
  const [familyId, setFamily] = useState(own?.id ?? 'ru');
  const [wanted, setBranch] = useState<Branch>('tank');
  const [picked, setPicked] = useState(1);
  const f = family(familyId);
  const branch = f.models[wanted] ? wanted : 'tank';
  const models = modelsOf(familyId, branch);
  const tier = Math.min(picked, models.length);
  const s = economy.get(countryId);
  const have = arsenal.tier(countryId, familyId, branch);
  const job = arsenal.of(countryId).job;
  const here = job?.line === `${familyId}:${branch}`;
  const [name, features] = models[tier - 1]!.split('|');
  const cost = (share: number) => s && <bdi>{number(s.gdp.nominal * share)}</bdi>;
  const units = military.all().filter((u) => u.owner === countryId).length;
  const forces = military.forces(countryId);

  return (
    <div className="hall-wrap"><section className="hall war">
      <div className="war-head"><span>{tr('قوة العتاد')}: <bdi>{arsenal.power(countryId)}</bdi></span>
        <small>{tr('الوحدات البرية')} <bdi dir="ltr">{units}/{military.unitLimit(countryId)}</bdi> · {tr('القوات الجوية')} <bdi>{forces.air}</bdi> · {tr('القوات البحرية')} <bdi>{forces.navy}</bdi></small></div>
      <div className="war-families">{FAMILIES.map((x) => <button key={x.id} aria-pressed={x.id === familyId} onClick={() => { setFamily(x.id); setPicked(1); }}>{tr(x.title)}{x.id === own?.id && ' ★'}</button>)}</div>
      <div className="war-tabs" role="tablist">{BRANCHES.filter(([b]) => f.models[b]).map(([b, title]) => <button key={b} role="tab" aria-selected={branch === b} onClick={() => { setBranch(b); setPicked(1); }}>{tr(title)}</button>)}</div>
      <div className="war-tree">{models.map((entry, i) => {
        const [model, shape] = entry.split('|'), n = i + 1;
        const state = n <= have ? 'done' : n === have + 1 ? (here ? 'busy' : 'open') : 'locked';
        return <button key={model} className={`war-node war-node--${state}`} aria-pressed={tier === n} onClick={() => setPicked(n)}>
          <WeaponArt branch={branch} features={shape} colour={f.colour} tier={n} /><bdi>{model}</bdi>{arsenal.count(countryId, modelName(entry)) > 0 && <b><bdi>{number(arsenal.count(countryId, modelName(entry)) * BATCH[branch])}</bdi></b>}
        </button>;
      })}</div>
      <div className="hall-card war-card">
        <WeaponArt branch={branch} features={features} colour={f.colour} />
        <b><bdi>{name}</bdi></b>
        {tier <= have ? <>
          <small>{tr('الدفعة')}: <bdi>{number(BATCH[branch])}</bdi> · {tr('سعر الدفعة')} {cost(priceOf(countryId, familyId, tier))}{familyId !== own?.id && <> ({tr('استيراد')})</>} · {tr('القوة')} <bdi>+{tier}</bdi></small>
          <button className="primary" disabled={!s} onClick={() => arsenal.buy(countryId, familyId, branch, tier, home)}>{tr('اصنع')} <bdi>{number(BATCH[branch])}</bdi></button>
          <button disabled={!s} onClick={() => { for (let i = 0; i < 10 && arsenal.buy(countryId, familyId, branch, tier, home); i++); }}>{tr('اصنع')} <bdi>{number(BATCH[branch] * 10)}</bdi></button>
        </> : tier > have + 1 ? <span>{tr('مقفول. ابحث المستوى السابق أولًا.')}</span>
          : here && job ? <span><progress max={researchDays(tier)} value={researchDays(tier) - job.daysLeft} /> <bdi>{job.daysLeft}</bdi> {tr('يوماً')}</span>
            : <>
              <small>{tr('البحث')}: <bdi>{researchDays(tier)}</bdi> {tr('يوماً')} · {tr('التكلفة')} {cost(researchCost(tier))}</small>
              <button className="primary" disabled={!s || !!job} onClick={() => arsenal.research(countryId, familyId, branch)}>{tr(job ? 'هناك بحث جارٍ' : 'ابدأ البحث')}</button>
            </>}
      </div>
      <small>{tr('كل 4 نقاط قوة أكثر من العدو تعطيك دعم مهاجم واحد في المعركة، حتى')} <bdi>{MAX_FIRE_SUPPORT}</bdi>.</small>
    </section></div>
  );
}
