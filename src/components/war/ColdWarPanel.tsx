import { GameSelect } from '../../ui/controls/GameSelect';
import { useState } from 'react';
import { useLang } from '../../i18n';
import { AGENT_COST, CLIENT, coldWar, FUND_COST, MAX_AGENTS } from '../../systems/coldwar/ColdWarSystem';
import { useSystems } from '../../ui/store';
import '../politics/parliament-hall.css';
import '../power/power.css';

export function ColdWarPanel({ countryId, countries }: { countryId: string; countries: { id: string; name: string }[] }) {
  useSystems('coldWar', 'economy', 'territory', 'nuclear');
  const { tr } = useLang();
  const [picked, setPicked] = useState('');
  const name = (id: string) => countries.find((c) => c.id === id)?.name ?? id;
  const rival = coldWar.rival(), last = coldWar.last();
  const mine = coldWar.clients('mine'), theirs = coldWar.clients('theirs');
  const percent = (v: number) => (v * 100).toFixed(1);
  if (!rival) return (
    <div className="hall-wrap"><section className="hall power"><div className="hall-card">
      <b>{tr('الحرب الباردة')}</b>
      {coldWar.isPole(countryId)
        ? <><small>{tr('صرت قطبًا عالميًا. تقدر تنافس على العالم.')}</small><div className="power-row"><button onClick={() => coldWar.begin(countryId)}>{tr('ابدأ الحرب الباردة')}</button></div></>
        : <small>{tr('تنفتح لما تصير قطبًا: قنبلة نووية، أو من أكبر 10 اقتصادات، أو 5 دول تحت حكمك.')}</small>}
    </div></section></div>
  );
  return (
    <div className="hall-wrap"><section className="hall power">
      <div className="hall-card">
        <b>{tr('المعسكر المنافس')}: {name(rival)}</b>
        <small>{tr('دول تابعة لك')}: <bdi>{mine.length}</bdi> · {tr('دول تابعة لهم')}: <bdi>{theirs.length}</bdi></small>
        {coldWar.outcome() && <b role="status">{tr(coldWar.outcome() === 'won' ? 'انتصرت في الحرب الباردة!' : 'خسرت الحرب الباردة.')}</b>}
        <small>{tr('الفوز: نصف دول العالم تابعة لك أو تحت حكمك. كل عميل يأخذ راتبا شهريا، والنفوذ دون عملاء يتآكل.')}</small>
        {last && <small role="status">{tr(last.text)}: {name(last.country)}</small>}
      </div>
      <div className="hall-card">
        <b>{tr('النفوذ')}</b>
        <GameSelect value={picked} onChange={(e) => setPicked(e.target.value)}>
          <option value="">{tr('اختر دولة')}</option>
          {countries.filter((c) => c.id !== countryId && c.id !== rival).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </GameSelect>
        {picked && <>
          <progress max={200} value={coldWar.influence(picked) + 100} />
          <small><bdi dir="ltr">{coldWar.influence(picked)}</bdi> / <bdi>{CLIENT}</bdi> · {tr('العملاء')}: <bdi>{coldWar.agents(picked)}/{MAX_AGENTS}</bdi></small>
          <div className="power-row">
            <button onClick={() => coldWar.plant(countryId, picked)}>{tr('ازرع عميلًا')} · <bdi>{percent(AGENT_COST)}%</bdi></button>
            <button onClick={() => coldWar.fund(countryId, picked)}>{tr('موّل الحلفاء')} · <bdi>{percent(FUND_COST)}%</bdi></button>
          </div>
        </>}
      </div>
      {(mine.length > 0 || theirs.length > 0) && <div className="hall-card">
        {[...mine, ...theirs].map((id) => <button key={id} className="relation-row" onClick={() => setPicked(id)}><span>{name(id)}</span><span>{tr(mine.includes(id) ? 'تابعة لك' : 'تابعة لهم')}</span></button>)}
      </div>}
    </section></div>
  );
}
