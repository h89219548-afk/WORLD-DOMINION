import { GameSelect } from '../../ui/controls/GameSelect';
import { useState } from 'react';
import { useLang } from '../../i18n';
import { diplomacy } from '../../systems/diplomacy/DiplomacySystem';
import { war } from '../../systems/war/WarSystem';
import { neighbours } from '../../systems/war/geo';
import { useSystems } from '../../ui/store';
import { ask } from '../../ui/ask';
import { level } from './relationLevel';
import '../politics/parliament-hall.css';
import '../power/power.css';

export function Relations({ countryId, countries }: { countryId: string; countries: { id: string; name: string }[] }) {
  useSystems('war', 'diplomacy', 'territory', 'economy');
  const { tr } = useLang();
  const [picked, setPicked] = useState('');
  const [note, setNote] = useState('');
  const name = (id: string) => countries.find((c) => c.id === id)?.name ?? id;
  const near = neighbours(countryId);
  const listed = [...new Set([...war.allWars().map((w) => w.enemy), ...war.allDisputes().map((d) => d.rival), ...near])];
  const badge = (id: string) => {
    const r = diplomacy.get(countryId, id);
    const [label, colour] = level(r.score, war.atWar(id), r.pacts.includes('alliance'));
    return <><b style={{ color: colour }}>{tr(label)}</b> <bdi dir="ltr">{r.score > 0 ? '+' : ''}{Math.round(r.score)}</bdi></>;
  };
  const detail = picked ? (() => {
    const r = diplomacy.get(countryId, picked), w = war.allWars().find((x) => x.enemy === picked), d = war.disputeWith(picked), causes = war.causes(countryId, picked);
    return <div className="hall-card">
      <b>{name(picked)} · {badge(picked)}</b>
      <progress max={200} value={r.score + 100} />
      {w && <>
        <small>{tr('سبب الحرب')}: {tr(w.cause)} · <bdi>{w.date}</bdi></small>
        <small>{tr('محافظات خسرتها')}: <bdi>{w.taken}</bdi> · {tr('محافظات احتللتها')}: <bdi>{w.lost}</bdi></small>
        <div className="power-row">
          <button onClick={() => setNote(war.peace(countryId, picked, false) ? 'قبلوا السلام' : 'رفضوا السلام')}>{tr('اعرض السلام')}</button>
          <button onClick={() => setNote(war.peace(countryId, picked, true) ? 'قبلوا السلام' : 'تعذّر دفع التعويضات')}>{tr('سلام مقابل تعويضات')}</button>
        </div>
      </>}
      {d && <>
        <small>{tr(d.stage === 'protest' ? 'احتجاج' : 'إنذار أخير')}: {tr(d.cause)}</small>
        <DisputeButtons countryId={countryId} rival={picked} />
      </>}
      {!w && <>
        <div className="power-row">
          <button onClick={() => setNote(diplomacy.mission(countryId, picked) === 'accepted' ? 'تحسنت العلاقات' : 'رفضوا')}>{tr('بعثة حسن نية')}</button>
          <button onClick={() => { war.provoke(countryId, picked); setNote('ساءت العلاقات'); }}>{tr('استدعِ السفير')}</button>
          <button className="danger" disabled={!causes.length || war.truce(picked)} onClick={() => void ask(`${tr('إعلان الحرب على')} ${name(picked)}؟`, tr('نعم'), tr('إلغاء')).then((ok) => { if (ok) war.declare(countryId, picked); })}>{tr('أعلن الحرب')}</button>
        </div>
        <small>{war.truce(picked) ? tr('بينكم هدنة.') : causes.length ? `${tr('سبب الحرب المتاح')}: ${causes.map((c) => tr(c)).join('، ')}` : tr('لا يوجد سبب للحرب. لازم عداوة أو عقوبات أو خلاف.')}</small>
      </>}
      {note && <small role="status">{tr(note)}</small>}
    </div>;
  })() : null;

  return (
    <div className="hall-wrap"><section className="hall power">
      <div className="hall-card">
        <b>{tr('مستوى العلاقات')}</b>
        <GameSelect value={picked} onChange={(e) => { setPicked(e.target.value); setNote(''); }}>
          <option value="">{tr('اختر دولة')}</option>
          {countries.filter((c) => c.id !== countryId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </GameSelect>
      </div>
      {detail}
      <div className="hall-card">
        <b>{tr('الجيران')}</b>
        {listed.map((id) => <button key={id} className="relation-row" aria-pressed={id === picked} onClick={() => { setPicked(id); setNote(''); }}><span>{name(id)}</span><span>{badge(id)}</span></button>)}
      </div>
    </section></div>
  );
}

export function DisputeButtons({ countryId, rival }: { countryId: string; rival: string }) {
  const { tr } = useLang();
  const d = war.disputeWith(rival);
  if (!d) return null;
  return <div className="power-row">
    <button onClick={() => war.answer(countryId, rival, 'pay')}>{tr(d.stage === 'protest' ? 'اعتذر وعوّض' : 'ادفع ما يطلبون')}</button>
    {d.stage === 'protest' && <button onClick={() => war.answer(countryId, rival, 'talk')}>{tr('تفاوض')}</button>}
    <button className="danger" onClick={() => war.answer(countryId, rival, 'reject')}>{tr('ارفض')}</button>
  </div>;
}
