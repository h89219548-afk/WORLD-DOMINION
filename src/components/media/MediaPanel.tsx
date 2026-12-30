import { useLang } from '../../i18n';
import { media, type Policy } from '../../systems/media/MediaSystem';
import { rivalry } from '../../systems/rivalry/RivalrySystem';
import { useSystems } from '../../ui/store';
import '../politics/parliament-hall.css';
import '../power/power.css';

const POLICIES: [Policy, string, string][] = [
  ['free', 'صحافة حرة', 'الناس تصدقها أكثر، لكنها قد تفضح الفساد.'],
  ['guided', 'إعلام موجّه', 'وضع متوازن.'],
  ['censored', 'رقابة صارمة', 'تهدئة مؤقتة، والمصداقية تنهار وتنتشر الإشاعات.'],
];

export function MediaPanel({ countryId, nameOf }: { countryId: string; nameOf(id: string): string }) {
  useSystems('media', 'rivalry', 'economy', 'politics');
  const { tr } = useLang();
  const m = media.of(countryId);
  return (
    <div className="hall-wrap"><section className="hall power">
      <div className="hall-card">
        <b>{tr('سياسة الإعلام')}</b>
        <div className="power-row">{POLICIES.map(([id, title]) => <button key={id} className={m.policy === id ? 'primary' : ''} aria-pressed={m.policy === id} onClick={() => media.setPolicy(countryId, id)}>{m.policy === id ? '✓ ' : ''}{tr(title)}</button>)}</div>
        <small>{tr(POLICIES.find(([id]) => id === m.policy)![2])}</small>
        <label>{tr('مصداقية الإعلام')} <bdi>{Math.round(m.credibility)}%</bdi><progress max={100} value={m.credibility} /></label>
      </div>
      <div className="hall-card">
        <b>{tr('الدعاية')}</b>
        <div className="power-row">
          <button disabled={media.waiting(countryId, 'propaganda')} onClick={() => media.propaganda(countryId)}>{tr('دعاية للحكومة')}</button>
          <button disabled={!rivalry.of(countryId) || media.waiting(countryId, 'ads')} onClick={() => media.partyAds(countryId)}>{tr('إعلانات لحزبك')}</button>
        </div>
        <small>{tr('كل حملة تنقص المصداقية، وتعود متاحة بعد شهر.')}</small>
      </div>
      <div className="hall-card">
        <b>{tr('عناوين الأخبار')}</b>
        {m.news.length ? m.news.map((n, i) => <small key={i}><bdi>{n.date}</bdi> — {n.who ? `${n.who.startsWith('country:') ? `${nameOf(n.who)}: ` : `${tr(n.who)} `}` : ''}{tr(n.text)}{n.whom ? ` ${tr(n.whom)}` : ''}</small>)
          : <small>{tr('لا أخبار بعد. دع الوقت يمر.')}</small>}
      </div>
    </section></div>
  );
}
