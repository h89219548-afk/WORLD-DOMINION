import { useLang } from '../../i18n';
import { power } from '../../systems/power/PowerSystem';
import { useSystems } from '../../ui/store';
import './power.css';

/** Shown wherever the player is, so a coup is never missed. */
export function PlotAlert({ countryId }: { countryId: string }) {
  useSystems('power');
  const { tr } = useLang();
  if (power.of(countryId).plot === undefined) return null;
  return <div className="plot-alert" role="alert">
    <b>{tr('محاولة انقلاب!')}</b>
    <button onClick={() => power.suppress(countryId)}>{tr('اقمعها بالجيش')}</button>
    <button onClick={() => power.concede(countryId)}>{tr('تنازل وأجرِ انتخابات')}</button>
  </div>;
}
