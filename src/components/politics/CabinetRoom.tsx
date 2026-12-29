import { useEffect, useState } from 'react';
import { useLang } from '../../i18n';
import { politics } from '../../systems/politics/PoliticalSystem';
import { economy } from '../../systems/economy/EconomySystem';
import { members } from '../../systems/politics/estimates';
import { isBudgeted, MINISTRY_SPEND } from '../../systems/politics/ministries';
import type { PoliticalState } from '../../systems/politics/model';
import './parliament-hall.css';

export function CabinetRoom({ countryId, s }: { countryId: string; s: PoliticalState }) {
  const { tr } = useLang();
  const [picked, setPicked] = useState<string | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');
  const reset = () => { setChoosing(false); setConfirming(false); setMessage(''); };
  useEffect(() => { setPicked(null); reset(); }, [countryId]);

  const locked = ['military', 'absolute_monarchy', 'one_party'].includes(s.government.type);
  const minister = s.cabinet.find((m) => m.id === picked) ?? s.cabinet[0];
  const partyName = (id: string | null) => tr(s.parties.find((p) => p.id === id)?.name ?? 'مستقل');
  const candidates = s.government.coalition.flatMap((id) => members(s).filter((m) => m.partyId === id).slice(0, 2)).slice(0, 6);
  const state = economy.get(countryId);
  const share = minister && state && isBudgeted(minister.portfolio) ? state.params.spend[MINISTRY_SPEND[minister.portfolio][0]] : undefined;
  const budget = (delta: number) => {
    reset();
    if (!minister || share === undefined || !politics.setMinistryBudget(countryId, minister.id, Math.round((share + delta) * 1000) / 1000)) setMessage(tr('تعذر تنفيذ الخطوة.'));
  };

  return <div className="hall">
    <div className="hall-chamber">
      <div className="hall-head"><b>{tr('مجلس الوزراء')}</b><span>{tr('رئيس الحكومة')}: {tr(s.government.headOfGovernment)}</span></div>
      <div className="cabinet-table">
        {s.cabinet.map((m) => <button key={m.id} aria-pressed={m.id === minister?.id} onClick={() => { reset(); setPicked(m.id); }}>
          <i aria-hidden="true">{m.name ? m.name.trim().charAt(0) : '؟'}</i>
          <b>{tr(m.portfolio)}</b>
          <span>{m.name ? tr(m.name) : tr('الحقيبة شاغرة')}</span>
          <meter min="0" max="100" low={40} high={65} optimum={100} value={m.performance} title={tr('الأداء')} />
        </button>)}
      </div>
    </div>
    <div className="hall-side">
      {minister && <div className="hall-card">
        <b>{tr(minister.portfolio)}: {minister.name ? tr(minister.name) : tr('الحقيبة شاغرة')}</b>
        <span>{partyName(minister.partyId)}</span>
        <span>{tr('الكفاءة')} {Math.round(minister.capacity)}% · {tr('الأداء')} {Math.round(minister.performance)}% · {tr('الشعبية')} {Math.round(minister.publicRating)}%</span>
        {share !== undefined && <div className="cabinet-budget">
          <span>{tr('الميزانية (% من الناتج)')} {(share * 100).toFixed(1)}</span>
          <button onClick={() => budget(-0.005)}>−</button><button onClick={() => budget(0.005)}>+</button>
        </div>}
        {locked ? <span>{tr('هذا النظام لا يسمح بتغيير الوزراء.')}</span> : <>
          <button className="primary" onClick={() => { reset(); setChoosing(true); }}>{tr('تعيين وزير')}</button>
          {minister.name && (confirming
            ? <button className="danger" onClick={() => { reset(); if (!politics.dismissMinister(countryId, minister.id)) setMessage(tr('تعذر تنفيذ الخطوة.')); }}>{tr('تأكيد الإقالة')}</button>
            : <button className="danger" onClick={() => { reset(); setConfirming(true); }}>{tr('إقالة')}</button>)}
        </>}
      </div>}
      {choosing && minister && <div className="hall-card">
        <b>{tr('اختر من أحزاب الائتلاف')}</b>
        {candidates.map((c) => <button key={c.id} onClick={() => { reset(); if (!politics.appointMinister(countryId, minister.id, c.name, c.partyId)) setMessage(tr('تعذر تنفيذ الخطوة.')); }}>{c.name} · {partyName(c.partyId)}</button>)}
      </div>}
      {message && <p className="hall-result" role="status">{message}</p>}
    </div>
  </div>;
}
