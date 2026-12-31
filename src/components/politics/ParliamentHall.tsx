import { useEffect, useState } from 'react';
import { useLang } from '../../i18n';
import { politics } from '../../systems/politics/PoliticalSystem';
import { constitutionOf } from '../../systems/politics/constitution';
import { members } from '../../systems/politics/estimates';
import { demand } from '../../systems/politics/negotiation';
import type { PoliticalState } from '../../systems/politics/model';
import { wingOf, type Wing } from '../../systems/politics/realParliaments';
import './parliament-hall.css';

const COLORS = ['#bcb66b', '#D9B46A', '#C9806B', '#8DAFC4', '#B39BC8', '#D6D3B1', '#7FB5A8', '#C79A7B', '#A7C4DF', '#C9A0AE'];
const WINGS: Array<[Wing, string]> = [['left', 'اليسار'], ['centre', 'الوسط'], ['right', 'اليمين']];
const BILLS = ['ضريبة الدخل', 'التعليم', 'الصحة', 'العمل', 'الرفاه الاجتماعي', 'البنية التحتية'];
const STEP: Record<string, string> = { registration: 'التسجيل', committee: 'اللجنة والتعديلات', debate: 'المناقشة', lower_vote: 'تصويت الغرفة الأولى', upper_vote: 'تصويت الغرفة الثانية', executive: 'موافقة السلطة التنفيذية', publication: 'النشر', vetoed: 'فيتو' };
const CAST: Record<string, [string, string]> = { y: ['نعم', '#7FD08A'], n: ['لا', '#E0705F'], a: ['امتناع', '#f0e5cc'], x: ['غائب', '#5B6663'] };

/** Seat positions of a half circle, ordered from left to right so each party forms a wedge. */
export function seatLayout(count: number) {
  const rows = Math.max(1, Math.min(8, Math.round(Math.sqrt(count) / 2)));
  const radii = Array.from({ length: rows }, (_, i) => 70 + (rows === 1 ? 40 : (i * 85) / (rows - 1)));
  const sum = radii.reduce((a, r) => a + r, 0);
  const sizes = radii.map((r) => Math.floor((count * r) / sum));
  for (let i = rows - 1, left = count - sizes.reduce((a, n) => a + n, 0); left > 0; left--, i = (i - 1 + rows) % rows) sizes[i]!++;
  const seats = radii.flatMap((r, i) => Array.from({ length: sizes[i]! }, (_, k) => {
    const a = Math.PI * (1 - (sizes[i] === 1 ? 0.5 : k / (sizes[i]! - 1)));
    return { a, x: 170 + r * Math.cos(a), y: 165 - r * Math.sin(a) };
  }));
  return { seats: seats.sort((p, q) => q.a - p.a), radius: Math.min(6, 190 / count + 2.4) };
}

export function ParliamentHall({ countryId, s }: { countryId: string; s: PoliticalState }) {
  const { tr } = useLang();
  const [picked, setPicked] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [shown, setShown] = useState<number | null>(null);
  const [voted, setVoted] = useState<string | null>(null);
  useEffect(() => { setPicked(null); setMessage(''); setConfirming(false); setShown(null); setVoted(null); }, [countryId]);

  const bill = [...s.laws].reverse().find((l) => l.status === 'proposed');
  const votedLaw = s.laws.find((l) => l.id === voted);
  const result = votedLaw?.votes?.[votedLaw.votes.length - 1];
  const all = members(s);
  const color = (id: string) => COLORS[s.parties.findIndex((p) => p.id === id) % COLORS.length];
  const cast = result && s.parties.flatMap((p) => Array.from({ length: result.seats?.[p.id] ?? 0 }, () => p.id));
  const owners = cast ?? all.map((m) => m.partyId);
  const { seats, radius } = seatLayout(owners.length);

  useEffect(() => {
    if (shown === null || shown >= owners.length) return;
    const t = setTimeout(() => setShown(shown + Math.ceil(owners.length / 40)), 50);
    return () => clearTimeout(t);
  }, [shown, owners.length]);

  const counting = shown !== null && shown < owners.length;
  const total = s.legislature.totalSeats;
  const government = s.parties.filter((p) => s.government.coalition.includes(p.id)).reduce((n, p) => n + p.seats, 0);
  const member = picked === null || result ? undefined : all[picked];
  const party = member && s.parties.find((p) => p.id === member.partyId);
  const wanted = party ? demand(s, party.id) : null;
  const canPropose = !['military', 'absolute_monarchy'].includes(s.government.type);
  const voting = bill && (bill.stage === 'lower_vote' || bill.stage === 'upper_vote');
  const canDissolve = constitutionOf(s).dissolution;
  const reset = () => { setVoted(null); setShown(null); setMessage(''); setConfirming(false); };

  const step = () => {
    if (!bill) return;
    reset();
    setPicked(null);
    if (politics.advanceBill(countryId, bill.id) === null) { setMessage(tr('تعذر تنفيذ الخطوة.')); return; }
    if (voting) { setVoted(bill.id); setShown(0); }
  };

  return <div className="hall">
    <div className="hall-chamber">
      <div className="hall-head"><b>{tr('قاعة البرلمان')}</b><span>{tr('الائتلاف')} {government} / {total} · {government > total / 2 ? tr('أغلبية') : tr('أقلية')}</span></div>
      <svg viewBox="0 0 340 178" role="img" aria-label={tr('توزيع مقاعد البرلمان')}>
        {seats.map((seat, i) => {
          const vote = result?.rollCall && shown !== null && i < shown ? CAST[result.rollCall[i] ?? 'x'] : undefined;
          return <circle key={i} cx={seat.x} cy={seat.y} r={picked === i && !result ? radius * 1.5 : radius} fill={vote ? vote[1] : color(owners[i]!)} opacity={result && !vote ? 0.3 : 1} stroke={picked === i && !result ? '#fff' : 'none'} onClick={() => { if (!counting) { reset(); setPicked(i); } }} />;
        })}
        <rect x="140" y="156" width="60" height="16" rx="4" fill="#bcb66b" />
      </svg>
      <div className="hall-wings" dir="ltr">{WINGS.map(([wing, label]) => <span key={wing}><b>{tr(label)}</b> {s.parties.filter((p) => wingOf(p.ideology.economic) === wing).reduce((n, p) => n + p.seats, 0)}</span>)}</div>
      {result && !counting && <p className="hall-result" aria-live="polite">{result.passed ? tr('أُقر') : result.quorum ? tr('رُفض') : tr('لا نصاب')} · {tr('نعم')} {result.yes} · {tr('لا')} {result.no} · {tr('امتناع')} {result.abstain} · {tr('غائب')} {result.absent}</p>}
      {WINGS.map(([wing, label]) => {
        const group = s.parties.filter((p) => wingOf(p.ideology.economic) === wing);
        return group.length > 0 && <div key={wing} className="hall-parties">
          <em>{tr(label)}</em>
          {group.map((p) => <button key={p.id} onClick={() => { reset(); setPicked(all.findIndex((m) => m.partyId === p.id)); }} disabled={!p.seats || counting}>
            <i style={{ background: color(p.id) }} />{tr(p.name)} <b>{p.seats}</b>{s.government.coalition.includes(p.id) && <small>{tr('ائتلاف')}</small>}
          </button>)}
        </div>;
      })}
    </div>
    <div className="hall-side">
      {member && party && <div className="hall-card">
        <b>{member.name}</b>
        <span>{tr(party.name)} · {tr('القائد:')} {tr(party.leader)}</span>
        <span>{tr('اللجنة:')} {tr(member.committee)} · {tr('الشعبية')} {Math.round(party.popularity)}%</span>
        {wanted !== null && <button onClick={() => setMessage(politics.negotiateCoalition(countryId, party.id, wanted).accepted ? tr('انضم الحزب إلى الائتلاف.') : tr('رفض الحزب العرض.'))}>{tr('اعرض التحالف مقابل حقائب:')} {wanted}</button>}
        {wanted === null && !s.government.coalition.includes(party.id) && <span>{tr('هذا الحزب يرفض التحالف معك.')}</span>}
      </div>}
      <div className="hall-card">
        {bill ? <>
          <b>{tr(bill.name)}</b>
          <span>{tr('المرحلة:')} {tr(STEP[bill.stage ?? 'registration'])}</span>
          {bill.stage === 'vetoed'
            ? <button disabled={counting} onClick={() => { reset(); const ok = politics.overrideVeto(countryId, bill.id); setVoted(bill.id); setShown(0); setMessage(ok ? '' : tr('لم يتم تجاوز الفيتو.')); }}>{tr('تجاوز الفيتو (ثلثان)')}</button>
            : <button className="primary" disabled={counting} onClick={step}>{voting ? tr('ابدأ التصويت') : tr('المرحلة التالية')}</button>}
        </> : canPropose ? <>
          <b>{tr('اقترح قانوناً')}</b>
          <div className="hall-bills">{BILLS.map((name, i) => <button key={name} disabled={counting} onClick={() => { reset(); if (!politics.proposeLaw(countryId, i)) setMessage(tr('تعذر تنفيذ الخطوة.')); }}>{tr(name)}</button>)}</div>
        </> : <span>{tr('هذا النظام الحكومي لا يتيح مسار اقتراح تشريعي برلماني في النموذج الحالي.')}</span>}
      </div>
      <div className="hall-card">
        {!canDissolve ? <span>{tr('دستور هذه الدولة لا يسمح بحل البرلمان.')}</span>
          : confirming ? <>
            <span>{tr('حل البرلمان وإجراء انتخابات مبكرة؟')}</span>
            <button className="danger" onClick={() => { reset(); setPicked(null); setMessage(politics.dissolveParliament(countryId) ? tr('تم حل البرلمان وظهرت نتائج الانتخابات.') : tr('تعذر تنفيذ الخطوة.')); }}>{tr('نعم، حل البرلمان')}</button>
            <button onClick={() => setConfirming(false)}>{tr('إلغاء')}</button>
          </> : <button className="danger" disabled={counting} onClick={() => setConfirming(true)}>{tr('حل البرلمان وانتخابات مبكرة')}</button>}
      </div>
      {message && <p className="hall-result" role="status">{message}</p>}
    </div>
  </div>;
}
