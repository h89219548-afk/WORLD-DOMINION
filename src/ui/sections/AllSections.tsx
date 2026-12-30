import { useLang } from '../../i18n';
import { GROUPS, SECTIONS, type SectionId } from './list';
import { SectionArt } from './SectionArt';

/** Every destination on one screen, grouped, with its picture and name. */
export function AllSections({ current, onPick, onClose }: { current?: SectionId | null; onPick(id: SectionId): void; onClose(): void }) {
  const { tr } = useLang();
  return <div className="all-sections" role="dialog" aria-label={tr('كل الأقسام')}>
    <header><h2>{tr('كل الأقسام')}</h2><button onClick={onClose} aria-label={tr('إغلاق')}>✕</button></header>
    {GROUPS.map((g) => <section key={g.title}>
      <h3>{tr(g.title)}</h3>
      <div>{g.ids.map((id) => <button key={id} data-go={id} aria-current={current === id || undefined} onClick={() => onPick(id)}>
        <SectionArt id={id} /><span>{tr(SECTIONS.find((s) => s[0] === id)![1])}</span></button>)}</div>
    </section>)}
  </div>;
}
