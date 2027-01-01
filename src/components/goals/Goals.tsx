import { useEffect, useState } from 'react';
import { useLang } from '../../i18n';
import { CONQUEST, goals, WEALTH, type Ending } from '../../systems/goals/GoalsSystem';
import { coldWar } from '../../systems/coldwar/ColdWarSystem';
import { useSystems } from '../../ui/store';
import '../politics/parliament-hall.css';
import '../power/power.css';
import './decision.css';
import { decisions } from '../../systems/events/DecisionSystem';

const TITLES: Record<Ending, string> = {
  conquest: 'انتصرت بالفتوحات!', wealth: 'انتصرت بالاقتصاد!', coldWar: 'انتصرت في الحرب الباردة!', defeat: 'خسرت: سقطت دولتك.',
};
const GUIDE = [
  'الوقت: اختر السرعة من الشريط العلوي، وأوقفه متى تشاء.',
  'الاقتصاد: الضرائب والإنفاق تحدد رضا الشعب والدين.',
  'الجيش: اصنع العتاد من شجرة الحرب، ثم اضغط على الجيش في الخريطة لتحريكه.',
  'الحرب: لا تعلنها دون سبب. راقب العلاقات في قسم الدبلوماسية.',
  'الاحتلال: محافظة بعد محافظة، واترك حامية حتى لا تتمرد.',
];

export function GoalsPanel({ countryId }: { countryId: string }) {
  useSystems('goals', 'economy', 'territory', 'coldWar', 'military', 'arsenal');
  const { tr } = useLang();
  const p = goals.progress(countryId), ending = goals.ending();
  return (
    <div className="hall-wrap"><section className="hall power">
      {ending && <div className="hall-card"><b role="status">{tr(TITLES[ending])}</b></div>}
      <div className="hall-card">
        <b>{tr('طرق الفوز (بعد السنة الأولى)')}</b>
        <small>{tr('الفتوحات: الدول تحت حكمك')} <bdi>{p.conquest}/{CONQUEST}</bdi></small>
        <progress max={CONQUEST} value={p.conquest} />
        <small>{tr('الاقتصاد: حصتك من ناتج العالم')} <bdi>{(p.wealth * 100).toFixed(1)}% / {WEALTH * 100}%</bdi></small>
        <progress max={WEALTH} value={p.wealth} />
        <small>{tr('الحرب الباردة: اكسب نصف دول العالم')} ({tr(coldWar.rival() ? 'جارية' : 'لم تبدأ')})</small>
        <small>{tr('الخسارة: أن تسقط دولتك كلها في يد غيرك.')}</small>
      </div>
      <div className="hall-card">
        <b>{tr('المهمات')}</b>
        {goals.missions(countryId).map((m) => <div key={m.id}>
          <small>{m.done ? '✓ ' : ''}{tr(m.title)} <bdi>{m.value}/{m.goal}</bdi></small>
          <progress max={m.goal} value={m.value} />
        </div>)}
      </div>
      <div className="hall-card">
        <b>{tr('دليل اللاعب')}</b>
        {GUIDE.map((line) => <small key={line}>• {tr(line)}</small>)}
      </div>
    </section></div>
  );
}

/** The end of the game, shown once. */
export function EndingAlert({ onEnding }: { onEnding(): void }) {
  useSystems('goals');
  const { tr } = useLang();
  const show = goals.unread(), ending = goals.ending();
  useEffect(() => { if (show) onEnding(); }, [show]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!show || !ending) return null;
  return <div className="war-news" role="alertdialog" aria-label={tr('نهاية اللعبة')}>
    <b>{tr(TITLES[ending])}</b>
    <button onClick={() => goals.read()}>{tr(ending === 'defeat' ? 'حسنًا' : 'واصل اللعب')}</button>
  </div>;
}

/** A question waiting for the player's choice. */
export function DecisionAlert() {
  useSystems('decisions');
  const { tr } = useLang();
  const [opened, setOpened] = useState<string>();
  const dilemma = decisions.pending();
  if (!dilemma) return null;
  if (opened !== dilemma.id) return <button className="news-chip news-chip--decision" onClick={() => setOpened(dilemma.id)}>❓ {tr('قرار')}</button>;
  return <div className="war-news decision" role="dialog" aria-label={tr('قرار')}>
    <b>{tr(dilemma.title)}</b>
    {dilemma.choices.map((c, i) => <button key={c.label} onClick={() => { setOpened(undefined); decisions.choose(i as 0 | 1); }}>{tr(c.label)}<small>{tr(c.effect)}</small></button>)}
  </div>;
}
