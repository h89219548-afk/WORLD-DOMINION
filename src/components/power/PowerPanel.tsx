import { useState } from 'react';
import { useLang } from '../../i18n';
import { DICTATOR_LOYALTY, MAX_GUARD, OPS, power, type Op } from '../../systems/power/PowerSystem';
import { politics } from '../../systems/politics/PoliticalSystem';
import { useSystems } from '../../ui/store';
import { ask } from '../../ui/ask';
import '../politics/parliament-hall.css';
import './power.css';

const OP_TITLE: Record<Op, string> = { sabotage: 'تخريب عسكري', assassinate: 'اغتيال رئيس الدولة', coup: 'دعم انقلاب' };

export function PowerPanel({ countryId, countries }: { countryId: string; countries: { id: string; name: string }[] }) {
  useSystems('power', 'politics', 'economy', 'intelligence');
  const { tr } = useLang();
  const [target, setTarget] = useState('');
  const [note, setNote] = useState('');
  const r = power.of(countryId);
  const s = politics.get(countryId);
  const approval = Math.round(s?.government.approval ?? 50);
  const bar = (title: string, value: number) => <label>{tr(title)} <bdi>{value}%</bdi><progress max={100} value={value} /></label>;
  const confirmed = (message: string, run: () => unknown) => () => void ask(tr(message), tr('نعم'), tr('إلغاء')).then((ok) => { if (ok) run(); });

  return (
    <div className="hall-wrap"><section className="hall power">
      {r.plot !== undefined && <div className="hall-card power-plot"><b>{tr('محاولة انقلاب! لديك شهر للرد.')}</b>
        <div className="power-row">
          <button className="danger" onClick={() => power.suppress(countryId)}>{tr('اقمعها بالجيش')}</button>
          <button onClick={() => power.concede(countryId)}>{tr('تنازل وأجرِ انتخابات')}</button>
        </div></div>}
      <div className="hall-card">
        {bar('ولاء الجيش', Math.round(r.loyalty))}
        {bar('رضا الشعب', approval)}
        <small>{tr('الحرس الرئاسي')}: <bdi dir="ltr">{r.guard}/{MAX_GUARD}</bdi> · {tr(r.previous ? 'حكم الفرد: البرلمان معطّل' : 'حكم دستوري')}</small>
        <div className="power-row">
          <button onClick={() => power.payArmy(countryId)}>{tr('ارفع رواتب الجيش')}</button>
          <button disabled={r.guard >= MAX_GUARD} onClick={() => power.guard(countryId)}>{tr('دعّم الحرس')}</button>
          {r.previous
            ? <button className="primary" onClick={() => power.restore(countryId)}>{tr('أعد الحكم الدستوري')}</button>
            : <>
              <button onClick={confirmed('تمديد العهدة يغضب الشعب. متابعة؟', () => power.extendTerm(countryId))}>{tr('مدّد العهدة سنة')}</button>
              <button className="danger" disabled={r.loyalty < DICTATOR_LOYALTY || s?.government.type === 'military'} onClick={confirmed('حل البرلمان وإلغاء الانتخابات. متابعة؟', () => power.takeOver(countryId))}>{tr('أعلن حكم الفرد')}</button>
            </>}
        </div>
        <small>{tr('حكم الفرد يحتاج ولاء جيش')} <bdi>{DICTATOR_LOYALTY}%</bdi>.</small>
      </div>
      <div className="hall-card">
        <b>{tr('عمليات سرية')}</b>
        <select value={target} onChange={(e) => { setTarget(e.target.value); setNote(''); }}>
          <option value="">{tr('اختر دولة')}</option>
          {countries.filter((c) => c.id !== countryId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {target && <>
          <div className="power-row">{(Object.keys(OPS) as Op[]).map((op) => <button key={op} disabled={!!power.blocked(countryId, target, op)}
            onClick={confirmed('إذا انكشفت العملية ستُفرض عليك عقوبات. متابعة؟', () => setNote(power.operate(countryId, target, op) === 'done' ? 'نجحت العملية' : 'فشلت العملية'))}>{tr(OP_TITLE[op])}</button>)}</div>
          <small role="status">{tr(note || power.blocked(countryId, target, 'sabotage') || 'الشبكة جاهزة')}</small>
        </>}
      </div>
      {r.clients.length > 0 && <div className="hall-card"><b>{tr('دول تابعة (لا تهاجمك)')}</b><span>{r.clients.map((id) => countries.find((c) => c.id === id)?.name ?? id).join('، ')}</span></div>}
      {r.log.length > 0 && <div className="hall-card"><b>{tr('السجل')}</b>{r.log.map((l, i) => <small key={i}><bdi>{l.date}</bdi> · {tr(l.text)}</small>)}</div>}
    </section></div>
  );
}
