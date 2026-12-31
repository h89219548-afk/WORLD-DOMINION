import { GameSelect } from '../../ui/controls/GameSelect';
import { useState } from 'react';
import { useLang } from '../../i18n';
import { MAX_BASES, security } from '../../systems/security/SecuritySystem';
import { useSystems } from '../../ui/store';
import { ask } from '../../ui/ask';
import '../politics/parliament-hall.css';
import '../power/power.css';

export function SecurityPanel({ countryId, countries }: { countryId: string; countries: { id: string; name: string }[] }) {
  useSystems('security', 'military', 'diplomacy', 'economy', 'power');
  const { tr } = useLang();
  const [host, setHost] = useState('');
  const name = (id: string) => countries.find((c) => c.id === id)?.name ?? id;
  const bases = security.basesOf(countryId);
  const why = host ? security.baseBlocked(countryId, host) : null;
  const orgs = [...security.all()].sort((a, b) => Number(b.at === countryId) - Number(a.at === countryId) || b.strength - a.strength);

  return (
    <div className="hall-wrap"><section className="hall power">
      <div className="hall-card">
        <b>{tr('القواعد العسكرية')} <bdi dir="ltr">{bases.length}/{MAX_BASES}</bdi></b>
        <GameSelect value={host} onChange={(e) => setHost(e.target.value)}>
          <option value="">{tr('اختر دولة')}</option>
          {countries.filter((c) => c.id !== countryId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </GameSelect>
        {host && <><button className="primary" disabled={!!why} onClick={() => { security.build(countryId, host); setHost(''); }}>{tr('ابنِ قاعدة')}</button>{why && <small>{tr(why)}</small>}</>}
        {bases.map((id) => <div key={id} className="power-row">
          <span>{name(id)} · {tr('وحدات')} <bdi>{security.unitsAt(countryId, id)}</bdi></span>
          <button onClick={() => security.deploy(countryId, id)}>{tr('أرسل وحدة')}</button>
          <button onClick={() => void ask(tr('إغلاق القاعدة وحل وحداتها؟'), tr('نعم'), tr('إلغاء')).then((ok) => { if (ok) security.close(countryId, id); })}>{tr('أغلق')}</button>
        </div>)}
      </div>
      <div className="hall-card">
        <b>{tr('التنظيمات الإرهابية')}</b>
        {!orgs.length && <small>{tr('لا توجد تنظيمات نشطة حاليًا.')}</small>}
        {orgs.map((o) => {
          const reachable = (o.at === countryId || security.hasBase(countryId, o.at)) && security.unitsAt(countryId, o.at) > 0;
          return <div key={o.id}>
            <b>{tr(o.name)}</b> <small>{name(o.at)}{o.at === countryId && ` · ${tr('داخل بلادك!')}`} · {tr('القوة')} <bdi dir="ltr">{o.strength}/10</bdi></small>
            <div className="power-row">
              <button className="danger" disabled={!reachable} onClick={() => security.raid(countryId, o.id)}>{tr('داهم بالجيش')}</button>
              <button onClick={() => security.infiltrate(countryId, o.id)}>{tr('اخترقه بالمخابرات')}</button>
            </div>
          </div>;
        })}
        <small>{tr('المداهمة تحتاج وحدات في بلد التنظيم: بلادك أو قاعدة لك.')}</small>
      </div>
    </section></div>
  );
}
