import { useState } from 'react';
import { useLang } from '../../i18n';
import type { Branch, Point } from '../../systems/military/MilitarySystem';
import { coastal, operations, STRAITS, STRIKE_COST, TARGETS, type Target } from '../../systems/operations/OperationsSystem';
import { provincesOf } from '../../systems/war/geo';
import { war } from '../../systems/war/WarSystem';
import { GameSelect } from '../../ui/controls/GameSelect';
import { useSystems } from '../../ui/store';
import '../politics/parliament-hall.css';
import '../power/power.css';

const BRANCHES: [Branch, string, string][] = [['navy', 'أسطول', '⚓'], ['air', 'سرب جوي', '✈']];
const RESULTS = { hit: 'أصابت الضربة هدفها', army: 'دمرنا جيشاً للعدو', shot: 'أسقطوا قوتنا قبل الهدف' };

export function OperationsPanel({ countryId, home, nameOf }: { countryId: string; home?: Point; nameOf(id: string): string }) {
  useSystems('operations', 'military', 'war', 'economy');
  const { tr } = useLang();
  const [foe, setFoe] = useState('');
  const [target, setTarget] = useState<Target>('factory');
  const [region, setRegion] = useState(0);
  const enemies = [...new Set(war.allWars().map((w) => w.enemy))];
  const enemy = enemies.includes(foe) ? foe : enemies[0];
  const provinces = enemy ? provincesOf(enemy) : [];
  const at = provinces[region] ? region : 0;
  const last = operations.lastStrike();
  return (
    <div className="hall-wrap"><section className="hall power">
      <div className="hall-card">
        <b>{tr('القوات المتاحة')}</b>
        <div className="power-row">{BRANCHES.map(([b, name, icon]) => <span key={b}>{icon} {tr(name)}: <bdi>{operations.free(countryId, b)}</bdi></span>)}</div>
        <small>{tr('تبنى الأساطيل والأسراب من قسم الجيش.')}</small>
      </div>

      <div className="hall-card">
        <b>{tr('القصف')}</b>
        {!enemy ? <small>{tr('لا تقصف إلا دولة أنت في حرب معها')}</small> : <>
          <GameSelect aria-label={tr('الدولة')} value={enemy} onChange={(e) => { setFoe(e.target.value); setRegion(0); }}>
            {enemies.map((id) => <option key={id} value={id}>{nameOf(id)}</option>)}
          </GameSelect>
          <GameSelect aria-label={tr('الهدف')} value={target} onChange={(e) => setTarget(e.target.value as Target)}>
            {Object.entries(TARGETS).filter(([id]) => id !== 'port' || coastal(enemy)).map(([id, name]) => <option key={id} value={id}>{tr(name)}</option>)}
          </GameSelect>
          <GameSelect aria-label={tr('الولاية')} value={at} onChange={(e) => setRegion(Number(e.target.value))}>
            {provinces.map(([name], i) => <option key={i} value={i}>{name}</option>)}
          </GameSelect>
          <div className="power-row">{BRANCHES.map(([b, , icon]) => <button key={b} disabled={!!operations.blocked(countryId, enemy, b, target)} onClick={() => operations.strike(countryId, enemy, b, target, at)}>
            {icon} {tr(b === 'air' ? 'قصف جوي' : 'قصف بحري')}</button>)}</div>
          {BRANCHES.map(([b, name]) => { const why = operations.blocked(countryId, enemy, b, target); return why ? <small key={b}>{tr(name)}: {tr(why)}{operations.waitDays(countryId, b) ? <> (<bdi>{operations.waitDays(countryId, b)}</bdi> {tr('يوم')})</> : null}</small> : null; })}
          <small>{tr('تكلفة الضربة')}: <bdi>{(STRIKE_COST * 100).toFixed(1)}%</bdi> {tr('من الناتج')}</small>
          {last?.owner === countryId && <small role="status"><b>{tr(RESULTS[last.result])}</b></small>}
        </>}
      </div>

      <div className="hall-card">
        <b>{tr('المضائق')}</b>
        <small>{tr('السيطرة على مضيق تعطيك رسوم عبور كل شهر وتخنق اقتصاد عدوك المطل عليه. الدول المطلة ستغضب.')}</small>
      </div>
      {STRAITS.map((s) => {
        const mine = operations.all().filter((f) => f.owner === countryId && f.strait === s.id);
        return <div className="hall-card" key={s.id}>
          <b>{tr(s.name)}{operations.holder(s.id) === countryId && <> — {tr('تحت سيطرتك')}</>}</b>
          <small>{s.coasts.map(nameOf).join(' · ')}</small>
          {operations.holder(s.id) && operations.holder(s.id) !== countryId && <small><b>{tr('يسيطر عليه العدو')}: <bdi>{nameOf(operations.holder(s.id)!)}</bdi></b></small>}
          {mine.map((f) => <small key={f.id}>{f.branch === 'air' ? '✈' : '⚓'} {f.progress >= f.days ? tr('متمركز') : <>{tr('في الطريق')}: <bdi>{f.days - f.progress}</bdi> {tr('يوم')}</>}</small>)}
          <div className="power-row">
            {BRANCHES.filter(([b]) => !mine.some((f) => f.branch === b)).map(([b, name, icon]) => <button key={b} disabled={!home || !operations.free(countryId, b)} onClick={() => home && operations.deploy(countryId, b, s.id, home)}>{icon} {tr('أرسل')} {tr(name)}</button>)}
            {mine.map((f) => <button key={f.id} onClick={() => operations.recall(f.id)}>{tr('اسحب')} {f.branch === 'air' ? '✈' : '⚓'}</button>)}
          </div>
        </div>;
      })}
    </section></div>
  );
}
