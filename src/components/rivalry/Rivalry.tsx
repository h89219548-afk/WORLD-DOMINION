import { useEffect } from 'react';
import { useLang } from '../../i18n';
import { politics } from '../../systems/politics/PoliticalSystem';
import { wingOf } from '../../systems/politics/realParliaments';
import { PLOT_AMBITION, PLOT_LOYALTY, rivalry } from '../../systems/rivalry/RivalrySystem';
import { useSystems } from '../../ui/store';
import '../politics/parliament-hall.css';
import '../power/power.css';
import './rivalry.css';

const WING = { left: 'يسار', centre: 'وسط', right: 'يمين' } as const;

/** Asked once, right after the country is chosen. */
export function PartyPicker({ countryId, onOpen }: { countryId: string; onOpen(): void }) {
  useSystems('rivalry', 'politics');
  const { tr } = useLang();
  const show = !rivalry.of(countryId);
  useEffect(() => { if (show) { politics.ensureCountry(countryId); onOpen(); } }, [show, countryId]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = politics.get(countryId);
  if (!show || !s) return null;
  return <div className="party-pick" role="dialog" aria-label={tr('اختر حزبك')}>
    <b>{tr('إلى أي حزب تنضم؟')}</b>
    {s.parties.map((p) => <button key={p.id} onClick={() => rivalry.join(countryId, p.id)}>
      <span>{tr(p.name)}</span><small>{tr(WING[wingOf(p.ideology.economic)])} · <bdi>{Math.round(p.popularity)}%</bdi></small>
    </button>)}
  </div>;
}

export function RivalryPanel({ countryId }: { countryId: string }) {
  useSystems('rivalry', 'politics', 'economy');
  const { tr } = useLang();
  const c = rivalry.of(countryId), s = politics.get(countryId);
  if (!c || !s) return null;
  const party = (id: string) => tr(s.parties.find((p) => p.id === id)?.name ?? id);
  return (
    <div className="hall-wrap"><section className="hall power">
      <div className="hall-card">
        <b>{tr('حزبك')}: {party(c.party)}</b>
        <small>{tr(rivalry.inPower(countryId) ? 'في الحكم' : 'في المعارضة')}</small>
        <div className="power-row">
          <button disabled={rivalry.waiting(countryId, 'campaign')} onClick={() => rivalry.campaign(countryId)}>{tr('حملة دعائية')}</button>
          {!rivalry.inPower(countryId) && <button onClick={() => politics.formCoalition(countryId, [c.party, ...[...s.parties].filter((p) => p.id !== c.party).sort((a, b) => b.seats - a.seats).slice(0, 2).map((p) => p.id)])}>{tr('ابنِ ائتلافًا للعودة')}</button>}
        </div>
      </div>
      <div className="hall-card">
        <b>{tr('الأحزاب')}</b>
        {[...s.parties].sort((a, b) => b.popularity - a.popularity).map((p) => <div key={p.id} className="rival-row">
          <span>{tr(p.name)}{p.id === c.party ? ' ◆' : ''} <bdi>{Math.round(p.popularity)}%</bdi><progress max={100} value={p.popularity} /></span>
          {p.id !== c.party && <button disabled={rivalry.waiting(countryId, 'attack')} onClick={() => rivalry.attack(countryId, p.id)}>{tr('هاجمه')}</button>}
        </div>)}
      </div>
      <div className="hall-card">
        <b>{tr('الجنرالات')}</b>
        {c.generals.map((g) => <div key={g.name} className={`rival-row${g.ambition >= PLOT_AMBITION && g.loyalty <= PLOT_LOYALTY ? ' rival-row--danger' : ''}`}>
          <span>{tr(g.name)} <small>({party(g.party)})</small><small>{tr('الولاء')} <bdi>{Math.round(g.loyalty)}</bdi> · {tr('الطموح')} <bdi>{Math.round(g.ambition)}</bdi></small></span>
          <span className="power-row">
            <button disabled={rivalry.waiting(countryId, `promote:${g.name}`)} onClick={() => rivalry.promote(countryId, g.name)}>{tr('رقّه')}</button>
            <button className="danger" onClick={() => rivalry.retire(countryId, g.name)}>{tr('أقله')}</button>
          </span>
        </div>)}
      </div>
      {!!c.reports.length && <div className="hall-card">
        <b>{tr('آخر التحركات')}</b>
        {c.reports.map((r, i) => <small key={i}><bdi>{r.date}</bdi> — {tr(r.who)} {tr(r.text)} {r.whom ? tr(r.whom) : ''}</small>)}
      </div>}
    </section></div>
  );
}
