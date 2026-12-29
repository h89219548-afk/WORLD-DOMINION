import { useEffect } from 'react';
import { useLang } from '../../i18n';
import { war } from '../../systems/war/WarSystem';
import { useSystems } from '../../ui/store';
import { DisputeButtons } from './Relations';
import '../power/power.css';

/** Tells the player what a neighbour is doing, and why, before anything happens to their land. */
export function WarAlert({ countryId, nameOf, onNews }: { countryId: string; nameOf(id: string): string; onNews(): void }) {
  useSystems('war');
  const { tr } = useLang();
  const item = war.news()[0];
  useEffect(() => { if (item) onNews(); }, [item?.seq]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!item) return null;
  const cause = war.disputeWith(item.enemy)?.cause ?? war.allWars().find((w) => w.enemy === item.enemy)?.cause;
  return <div className="war-news" role="alertdialog" aria-label={tr('أخبار عاجلة')}>
    <b>{nameOf(item.enemy)} {tr(item.text)}{item.province ? ` ${item.province}` : ''}</b>
    {cause && <small>{tr('السبب')}: {tr(cause)}</small>}
    {item.kind === 'dispute' && war.disputeWith(item.enemy) && <DisputeButtons countryId={countryId} rival={item.enemy} />}
    <button onClick={() => war.read(item.seq)}>{tr(item.kind === 'dispute' ? 'لاحقًا (عندك شهر)' : 'حسنًا')}</button>
  </div>;
}
