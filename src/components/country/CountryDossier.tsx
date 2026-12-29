import { war } from '../../systems/war/WarSystem';
import { useState } from 'react';
import { number, percent, useLang } from '../../i18n';
import { economy, population, unemploymentRate } from '../../systems/economy/EconomySystem';
import { politics } from '../../systems/politics/PoliticalSystem';
import { diplomacy, THRESHOLD, type Pact } from '../../systems/diplomacy/DiplomacySystem';
import { intelligence } from '../../systems/intelligence/IntelligenceSystem';
import { development, PROJECTS } from '../../systems/development/DevelopmentSystem';
import { chronicle, PACT_LABEL } from '../../systems/chronicle/ChronicleSystem';
import { military, type Point } from '../../systems/military/MilitarySystem';
import { trade } from '../../systems/trade/TradeSystem';
import { territory } from '../../systems/territory/TerritorySystem';
import { useSystems } from '../../ui/store';
import { useEntryTitle } from '../../ui/Events';
import { GOVERNMENT_TYPES } from '../politics/PoliticsPanel';
import '../politics/parliament-hall.css';

const TABS = ['السياسة', 'الاقتصاد', 'الجيش', 'الدبلوماسية', 'أخبار'] as const;
const RESOURCE: Record<string, string> = { oil: 'النفط', gas: 'الغاز', coal: 'الفحم', iron: 'الحديد', copper: 'النحاس', bauxite: 'البوكسيت', phosphate: 'الفوسفات', rare_earths: 'العناصر النادرة', lithium: 'الليثيوم', gold: 'الذهب', cobalt: 'الكوبالت', nickel: 'النيكل', uranium: 'اليورانيوم', timber: 'الأخشاب' };

/** A foreign country's file: public figures are always shown, secret ones only as dated by the player's last intelligence report. */
export function CountryDossier({ id, playerId, nameOf, home, center, date = '' }: { id: string; playerId: string; nameOf(id: string): string; home?: Point; center?: Point; date?: string }) {
  useSystems('economy', 'politics', 'diplomacy', 'development', 'chronicle', 'military', 'trade', 'territory', 'intelligence');
  const { tr } = useLang();
  const title = useEntryTitle(nameOf);
  const [tab, setTab] = useState<(typeof TABS)[number]>('السياسة');
  const [note, setNote] = useState<{ id: string; text: string }>();
  const [armed, setArmed] = useState<string>();
  const s = economy.get(id), p = politics.get(id), r = diplomacy.get(playerId, id);
  const report = intelligence.reports(playerId).filter((x) => x.target === id).at(-1);
  const mission = intelligence.pending(playerId).find((m) => m.target === id);
  const none = tr('غير متوفر');
  const owner = territory.ownerOf(id);
  const sanctioning = r.sanctionsBy.includes(playerId);
  const deals = trade.all().filter((d) => d.a === id || d.b === id).length;
  const resources = s?.deposits.map((d) => tr(RESOURCE[d.type] ?? d.type)) ?? [];
  const built = PROJECTS.filter((x) => x.group === 'infrastructure').map((x) => [x.label, development.level(id, x.id)] as const).filter(([, l]) => l > 0);
  const events = chronicle.all().filter((e) => e.a === id || e.b === id).slice(0, 6);
  const parties = p ? [...p.parties].sort((a, b) => b.seats - a.seats).slice(0, 5) : [];

  const holder = owner, ours = territory.ownerOf(playerId);
  const army = military.all().filter((u) => u.owner === playerId);
  const there = army.filter((u) => !u.to && u.at === id).length, onWay = army.filter((u) => u.to === id);
  const ready = army.find((u) => !u.to && u.at !== id);
  const defence = 1 + military.all().filter((u) => u.owner === holder && !u.to && u.at === id).length;
  const pact = r.pacts.includes('alliance') || r.pacts.includes('nonAggression');
  const myGdp = economy.get(playerId)?.gdp.nominal ?? 0, gift = myGdp * 0.01;
  const programs = diplomacy.allAid(playerId).filter((a) => a.recipient === id);
  const sendAid = (kind: 'development' | 'humanitarian' | 'infrastructure') => {
    const plan = diplomacy.proposeAid(playerId, id, kind, gift, 4);
    if (!plan) return say('تعذّر إرسال المساعدة');
    const yes = r.score > -30 && !r.sanctionsBy.length;
    diplomacy.acceptAid(plan.id, id, yes);
    say(yes ? 'قبلوا المساعدة. تصل على 4 دفعات، دفعة كل 30 يومًا.' : 'رفضوا المساعدة');
  };

  const say = (text: string) => setNote({ id, text });
  const answer = (x: 'accepted' | 'rejected' | 'unavailable') => say(x === 'accepted' ? 'وافقوا' : x === 'rejected' ? 'رفضوا' : 'غير ممكن الآن');
  /** Two taps for actions that damage relations. */
  const risky = (key: string, label: string, run: () => void) => (
    <button className="danger" onClick={() => { if (armed !== `${id}:${key}`) return setArmed(`${id}:${key}`); setArmed(undefined); run(); }}>
      {armed === `${id}:${key}` ? tr('اضغط مرة أخرى للتأكيد') : label}
    </button>
  );
  const rows = (list: [string, string | number][]) => <dl className="dossier-rows">{list.map(([k, v]) => <div key={k}><dt>{tr(k)}</dt><dd><bdi>{v}</bdi></dd></div>)}</dl>;
  const secret = (list: [string, string | number | undefined][]) => (
    <div className="hall-card">
      <b>{tr('ملف سري')}</b>
      {report ? <small>{tr('تقرير بتاريخ')} <bdi>{report.date}</bdi></small> : <small>{tr('مقفول. أرسل جاسوسًا لكشفه.')}</small>}
      {rows(list.map(([k, v]) => [k, report ? v ?? none : '؟؟؟']))}
      {mission
        ? <p className="hall-result">{tr('الجاسوس في المهمة. الأيام الباقية')}: <bdi>{mission.daysLeft}</bdi></p>
        : <button className="primary" onClick={() => say(intelligence.launch(playerId, id) ? 'انطلق الجاسوس. يعود بعد 30 يومًا.' : 'تعذّر إرسال الجاسوس')}>{tr(report ? 'تجسس من جديد' : 'أرسل جاسوسًا')}</button>}
    </div>
  );

  return (
    <div className="hall-wrap"><section className="hall dossier">
      {owner !== id && <p role="alert">{tr('تحت سيطرة')} {nameOf(owner)}</p>}
      <div className="dossier-tabs" role="tablist">{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setNote(undefined); setArmed(undefined); }}>{tr(t)}</button>)}</div>
      <div className="dossier-body">
        {tab === 'السياسة' && (p ? <>
          {rows([['نوع الحكم', tr(GOVERNMENT_TYPES[p.government.type] ?? p.government.type)], ['رأس الدولة', tr(p.government.headOfState)], ['رئيس الحكومة', tr(p.government.headOfGovernment)], ['الاستقرار', percent(p.stability.political / 100, 0)], ['رضا الشعب', percent(p.government.approval / 100, 0)]])}
          <div className="hall-card"><b>{tr('أكبر الأحزاب')}</b>{parties.map((x) => <span key={x.id}>{tr(x.name)}: <bdi>{x.seats}</bdi></span>)}</div>
        </> : <p>{none}</p>)}
        {tab === 'الاقتصاد' && <>
          {rows([['السكان', s ? number(population(s), 2) : none], ['الناتج (شهري)', s ? number(s.gdp.nominal) : none], ['البطالة', s ? percent(unemploymentRate(s)) : none], ['التضخم', s ? percent(s.inflation) : none], ['اتفاقيات تجارية', deals], ['الموارد الوطنية', resources.join(' · ') || none], ['البنية التحتية', built.map(([label, level]) => `${tr(label)} ${level}`).join(' · ') || none]])}
          {secret([['الخزينة', report?.treasury === undefined ? undefined : number(report.treasury)], ['الدين العام', report?.debt === undefined ? undefined : number(report.debt)]])}
        </>}
        {tab === 'الجيش' && <>
          {secret([['الوحدات البرية', report?.army], ['القوات الجوية', report?.air], ['القوات البحرية', report?.navy]])}
          <div className="hall-card">
            <b>{tr('الهجوم')}</b>
            {holder === ours ? <span>{tr('هذه الأرض تحت سيطرتك')}</span> : <>
              {rows([['قواتك هناك', there], ['في الطريق', onWay.length], ['الدفاع', there ? defence : '؟']])}
              {onWay[0] && <small>{tr('الأيام المتبقية')}: <bdi>{Math.min(...onWay.map((u) => u.days - u.progress))}</bdi></small>}
              {pact ? <span>{tr('بينكما اتفاق. انقضه من خانة الدبلوماسية قبل الهجوم.')}</span> : <div className="dossier-actions">
                <button disabled={!home || !myGdp || army.length >= 10} onClick={() => { if (home && military.recruit(playerId, home)) { economy.applyPolicyEffects(playerId, {}, 0.001); say('جُنّدت وحدة'); } }}>{tr('جنّد وحدة')} <small><bdi>{army.length}</bdi>/10</small></button>
                <button disabled={!center || !ready} onClick={() => { if (ready && center && military.move(ready.id, id, center)) say('تحركت وحدة'); }}>{tr('أرسل وحدة')}</button>
                {risky('attack', tr('اهجم واحتل'), () => { if (military.attack(playerId, id, holder)) { war.occupy(playerId, id); say('انتصرت واحتللت الأرض'); } else say('قواتك لا تكفي. لازم تكون أكثر من الدفاع.'); })}
              </div>}
            </>}
          </div>
        </>}
        {tab === 'الدبلوماسية' && <>
          {rows([['العلاقة مع دولتك', r.score], ['الثقة', r.trust], ['التوتر', r.tension], ['الاتفاقيات', r.pacts.map((x) => tr(PACT_LABEL[x])).join(' · ') || none], ['العقوبات', r.sanctionsBy.map(nameOf).join(' · ') || none]])}
          <div className="dossier-actions">
            <button onClick={() => answer(diplomacy.mission(playerId, id))}>{tr('بعثة حسن نية')}</button>
            <button onClick={() => say(diplomacy.setRepresentation(playerId, id, 'embassy') ? 'فُتحت السفارة وسُجلت كلفتها' : 'تعذّر فتح السفارة')}>{tr('فتح سفارة')}</button>
            {(['nonAggression', 'alliance'] as Pact[]).map((x) => r.pacts.includes(x)
              ? <span key={x}>{risky(x, `${tr('نقض')}: ${tr(PACT_LABEL[x])}`, () => { setNote(undefined); diplomacy.breakPact(playerId, id, x); })}</span>
              : <button key={x} onClick={() => answer(diplomacy.propose(playerId, id, x))}>{tr('اعرض')}: {tr(PACT_LABEL[x])} <small>(≥{THRESHOLD[x]})</small></button>)}
            {sanctioning
              ? <button onClick={() => { setNote(undefined); diplomacy.lift(playerId, id); }}>{tr('رفع العقوبات')}</button>
              : risky('sanction', tr('فرض عقوبات'), () => { setNote(undefined); diplomacy.sanction(playerId, id); })}
          </div>
        </>}
        {tab === 'الدبلوماسية' && <div className="hall-card">
          <b>{tr('المساعدات')}</b>
          <small>{tr('1% من ناتجك الشهري على 4 دفعات')}: <bdi>{number(gift)}</bdi></small>
          <div className="dossier-actions">
            {([['development', 'تنمية'], ['humanitarian', 'إنسانية'], ['infrastructure', 'بنية تحتية']] as const).map(([k, label]) => <button key={k} disabled={!gift || programs.some((a) => a.status === 'active' && a.deliveredInstallments < a.installments)} onClick={() => sendAid(k)}>{tr(label)}</button>)}
          </div>
          {programs.filter((a) => a.status === 'active').map((a) => <span key={a.id}>{tr('وصلت الدفعات')}: <bdi>{a.deliveredInstallments}/{a.installments}</bdi></span>)}
        </div>}
        {tab === 'أخبار' && (events.length ? events.map((e) => <p key={e.id} className="hall-card"><bdi>{e.date}</bdi> {title(e)}</p>) : <p>{tr('لا أحداث بعد.')}</p>)}
        {note?.id === id && <p className="hall-result" role="status">{tr(note.text)}</p>}
      </div>
    </section></div>
  );
}
