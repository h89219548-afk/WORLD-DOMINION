import { useEffect, useState } from 'react';
import { useLang } from '../../i18n';
import type { SaveManager } from '../../core/save/SaveManager';
import { difficulty, setDifficulty, type Difficulty } from '../../systems/military/difficulty';
import '../politics/parliament-hall.css';
import './start-menu.css';

const LEVELS: [Difficulty, string, string][] = [
  ['easy', 'سهل', 'المنافسون بطيئون، ويتركونك 6 أشهر في البداية.'],
  ['medium', 'متوسط', 'المنافسون يبنون جيوشهم ويهاجمون عند الفرصة.'],
  ['hard', 'صعب', 'المنافسون يجنّدون ضعف العدد ويهاجمون بسرعة.'],
];

interface Props { saves: SaveManager; onStart(): void; onLoad(id: string): Promise<string>; onLang(): void; langLabel: string }

export function StartMenu({ saves, onStart, onLoad, onLang, langLabel }: Props) {
  const { tr } = useLang();
  const [choosing, setChoosing] = useState(false);
  const [level, setLevel] = useState<Difficulty>(difficulty);
  const [last, setLast] = useState<string>();
  const [error, setError] = useState('');

  useEffect(() => {
    saves.list().then((list) => {
      const newest = list.flatMap((s) => (s.data ? [s.data] : [])).sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt))[0];
      setLast(newest?.id);
    }, () => setLast(undefined));
  }, [saves]);

  return (
    <div className="startMenu" role="dialog" aria-modal="true" aria-label="WORLD DOMINION">
      <div className="hall">
        <h1><bdi>WORLD DOMINION</bdi></h1>
        {!choosing ? <>
          <button className="primary" onClick={() => setChoosing(true)}>{tr('لعبة جديدة')}</button>
          <button disabled={!last} onClick={() => { if (last) onLoad(last).then(onStart, () => setError('تعذّر تحميل الحفظ')); }}>{tr('متابعة')}</button>
          <button onClick={onLang}>{langLabel}</button>
          {error && <p className="hall-result" role="alert">{tr(error)}</p>}
        </> : <>
          <b>{tr('اختر مستوى الصعوبة')}</b>
          <div className="startMenu-levels">{LEVELS.map(([id, name]) => <button key={id} aria-pressed={level === id} onClick={() => setLevel(id)}>{tr(name)}</button>)}</div>
          <p className="hall-card">{tr(LEVELS.find((l) => l[0] === level)![2])}</p>
          <button className="primary" onClick={() => { setDifficulty(level); onStart(); }}>{tr('ابدأ واختر دولتك')}</button>
          <button onClick={() => setChoosing(false)}>{tr('رجوع')}</button>
        </>}
      </div>
    </div>
  );
}
