import { useState } from 'react';
import { number, useLang } from '../../i18n';
import { economy } from '../../systems/economy/EconomySystem';
import { development, MAX_LEVEL, PROJECTS } from '../../systems/development/DevelopmentSystem';
import { useSystems } from '../../ui/store';
import '../politics/parliament-hall.css';
import './tech-tree.css';

/** One branch per technology project; its five levels are the nodes, researched in order. */
const BRANCHES: Record<string, [title: string, ...nodes: string[]]> = {
  techIndustry: ['الصناعة', 'ورش حديثة', 'خطوط التجميع', 'الأتمتة', 'الروبوتات', 'المصانع الذكية'],
  techEnergy: ['الطاقة', 'شبكات محسّنة', 'الطاقة الشمسية', 'طاقة الرياح', 'تخزين الطاقة', 'طاقة المستقبل'],
  techFarm: ['الزراعة', 'أسمدة', 'ري حديث', 'بذور محسّنة', 'زراعة ذكية', 'زراعة عمودية'],
  techMilitary: ['الجيش', 'عتاد حديث', 'رادارات', 'طائرات مسيّرة', 'صواريخ دقيقة', 'حرب إلكترونية'],
};

export function TechTree({ countryId }: { countryId: string }) {
  useSystems('development', 'economy');
  const { tr } = useLang();
  const [pick, setPick] = useState<{ id: string; level: number }>({ id: 'techIndustry', level: 1 });
  const s = economy.get(countryId);
  const running = development.active(countryId);
  const project = PROJECTS.find((p) => p.id === pick.id)!;
  const level = development.level(countryId, pick.id);
  const job = running.find((r) => r.type === pick.id);

  return (
    <div className="hall-wrap"><section className="hall tech">
      <b className="tech-root">{tr('شجرة التكنولوجيا')}</b>
      <div className="tech-tree">{Object.entries(BRANCHES).map(([id, [title, ...nodes]]) => {
        const have = development.level(countryId, id), busy = running.some((r) => r.type === id);
        return <div className="tech-branch" key={id}>
          <b>{tr(title)}</b>
          {nodes.slice(0, MAX_LEVEL).map((name, i) => {
            const state = i < have ? 'done' : i === have ? (busy ? 'busy' : 'open') : 'locked';
            return <button key={name} className={`tech-node tech-node--${state}`} aria-pressed={pick.id === id && pick.level === i + 1} onClick={() => setPick({ id, level: i + 1 })}>{tr(name)}</button>;
          })}
        </div>;
      })}</div>
      <div className="hall-card tech-card">
        <b>{tr(BRANCHES[pick.id]![pick.level]!)}</b>
        <small>{tr(project.effect)} · <bdi>{project.days}</bdi> {tr('يوماً')}{s && <> · {tr('التكلفة')} <bdi>{number(s.gdp.nominal * project.cost)}</bdi></>}</small>
        {pick.level <= level ? <span>{tr('تم البحث')}</span>
          : pick.level > level + 1 ? <span>{tr('مقفول. ابحث المستوى السابق أولًا.')}</span>
            : job ? <span><progress max={project.days} value={project.days - job.daysLeft} /> <bdi>{job.daysLeft}</bdi> {tr('يوماً')}</span>
              : <button className="primary" disabled={!s} onClick={() => development.start(countryId, pick.id)}>{tr('ابدأ البحث')}</button>}
      </div>
    </section></div>
  );
}
