import { useLang } from '../../i18n';
import { nuclear, STEPS, WARHEAD } from '../../systems/nuclear/NuclearSystem';
import { useSystems } from '../../ui/store';
import '../politics/parliament-hall.css';
import '../power/power.css';

export function NuclearPanel({ countryId }: { countryId: string }) {
  useSystems('nuclear', 'economy');
  const { tr } = useLang();
  const p = nuclear.of(countryId), step = STEPS[p.level], next = step ?? WARHEAD;
  return (
    <div className="hall-wrap"><section className="hall power">
      <div className="hall-card">
        <b>☢ {tr('البرنامج النووي')}</b>
        <small>{STEPS.map((s, i) => `${i < p.level ? '✓' : '○'} ${tr(s.name)}`).join('  ·  ')}</small>
        {nuclear.has(countryId) && <small>{tr('أنت قوة نووية: لا يهاجمك من لا يملك القنبلة.')} {tr('الرؤوس المصنوعة')}: <bdi>{p.warheads}</bdi></small>}
        {p.daysLeft ? <><progress max={next.days} value={next.days - p.daysLeft} /><small>{tr('الأيام المتبقية')}: <bdi>{p.daysLeft}</bdi></small></>
          : <div className="power-row"><button onClick={() => nuclear.start(countryId)}>{tr(step ? step.name : 'اصنع رأسًا نوويًا')} · <bdi>{(next.cost * 100).toFixed(1)}%</bdi> {tr('من الناتج')}</button></div>}
        {nuclear.has(countryId) && <small>{tr('كل 3 رؤوس تضيف مدافعا لأراضيك، حتى 3.')}</small>}
        {!!step?.anger && <small>{tr('تحذير: هذه الخطوة تغضب القوى النووية.')}</small>}
      </div>
    </section></div>
  );
}
