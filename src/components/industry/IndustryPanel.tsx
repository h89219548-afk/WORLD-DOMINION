import { useEffect } from 'react';
import { useLang } from '../../i18n';
import { BUILDINGS, industry, MAX_LEVEL } from '../../systems/industry/IndustrySystem';
import { useSystems } from '../../ui/store';
import { compact } from './money';
import '../politics/parliament-hall.css';
import '../power/power.css';

export function IndustryPanel({ countryId }: { countryId: string }) {
  useSystems('industry', 'economy');
  const { tr } = useLang();
  useEffect(() => industry.open(countryId));
  const money = industry.money(countryId);
  return (
    <div className="hall-wrap"><section className="hall power">
      <div className="hall-card">
        <b>💰 {tr('مال الدولة')}: <bdi dir="ltr">{compact(money)}</bdi></b>
        <small>{tr('الدخل الشهري')}: <bdi dir="ltr">+{compact(industry.income(countryId))}</bdi></small>
        <small>{tr('يُصرف منه على البناء والتصنيع قبل الاستدانة.')}</small>
      </div>
      {BUILDINGS.map((b) => {
        const level = industry.level(countryId, b.id), price = industry.price(countryId, b.id);
        return <div key={b.id} className="hall-card">
          <b>{b.icon} {tr(b.name)} · <bdi dir="ltr">{level}/{MAX_LEVEL}</bdi></b>
          <progress max={MAX_LEVEL} value={level} />
          <div className="power-row"><button data-build={b.id} disabled={level >= MAX_LEVEL || money < price} onClick={() => industry.build(countryId, b.id)}>{tr('طوّر')} · <bdi dir="ltr">{compact(price)}</bdi></button></div>
        </div>;
      })}
    </section></div>
  );
}
