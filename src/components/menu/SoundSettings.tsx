import { useEffect, useSyncExternalStore } from 'react';
import { useLang } from '../../i18n';
import { goals } from '../../systems/goals/GoalsSystem';
import { power } from '../../systems/power/PowerSystem';
import { war } from '../../systems/war/WarSystem';
import { play, setSound, soundSettings, startSound, subscribeSound } from '../../ui/sound';

/** Starts sound and rings for the events the player must not miss. */
export function useGameSound(countryId: string | null) {
  useEffect(() => startSound(), []);
  useEffect(() => {
    if (!countryId) return;
    let news = war.news().at(-1)?.seq ?? 0, plot = power.of(countryId).plot, ending = goals.ending();
    const stops = [
      war.subscribe(() => { const last = war.news().at(-1)?.seq ?? 0; if (last > news) play('alert'); news = last; }),
      power.subscribe(() => { const next = power.of(countryId).plot; if (next !== undefined && plot === undefined) play('alert'); plot = next; }),
      goals.subscribe(() => { const next = goals.ending(); if (next && next !== ending) play(next === 'defeat' ? 'lose' : 'win'); ending = next; }),
    ];
    return () => stops.forEach((stop) => stop());
  }, [countryId]);
}

export function SoundSettings() {
  const { tr } = useLang();
  const s = useSyncExternalStore(subscribeSound, soundSettings, soundSettings);
  return <section className="card"><h2>{tr('الصوت')}</h2>
    <button aria-pressed={s.music} onClick={() => setSound({ music: !s.music })}>{tr('الموسيقى')}: {tr(s.music ? 'مفعّلة' : 'متوقفة')}</button>
    <button aria-pressed={s.effects} onClick={() => setSound({ effects: !s.effects })}>{tr('المؤثرات')}: {tr(s.effects ? 'مفعّلة' : 'متوقفة')}</button>
  </section>;
}
