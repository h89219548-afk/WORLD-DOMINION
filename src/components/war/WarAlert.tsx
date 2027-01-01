import { WarForces } from './WarBoard';
import { useEffect, useState } from 'react';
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
  const [opened, setOpened] = useState<number>();
  // A protest can wait: it shows as a small button and does not stop the game. War news opens at once.
  const minor = item?.kind === 'dispute';
  useEffect(() => { if (item && !minor) onNews(); }, [item?.seq]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!item) return null;
  if (minor && opened !== item.seq) return <button className="news-chip" onClick={() => { setOpened(item.seq); onNews(); }}>! {nameOf(item.enemy)}</button>;
  const cause = war.disputeWith(item.enemy)?.cause ?? war.allWars().find((w) => w.enemy === item.enemy)?.cause;
  return <div className="war-news" style={{ maxHeight: '82vh', overflowY: 'auto' }} role="alertdialog" aria-label={tr('أخبار عاجلة')}>
    <b>{nameOf(item.enemy)} {tr(item.text)}{item.province ? ` ${item.province}` : ''}</b>
    {item.kind !== 'dispute' && <WarForces me={countryId} enemy={item.enemy} nameOf={nameOf} />}
    {cause && <small>{tr('السبب')}: {tr(cause)}</small>}
    {item.kind === 'dispute' && war.disputeWith(item.enemy) && <DisputeButtons countryId={countryId} rival={item.enemy} />}
    <button onClick={() => war.read(item.seq)}>{tr(item.kind === 'dispute' ? 'لاحقًا (عندك شهر)' : 'حسنًا')}</button>
  </div>;
}
