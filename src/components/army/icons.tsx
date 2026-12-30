import { renderToStaticMarkup } from 'react-dom/server';
import type { Equipment } from '../../systems/army/ArmySystem';
import { WeaponArt } from '../war/WeaponArt';

const cache = new Map<string, string>();
/** The war tree's own drawing as a picture the map can paint. */
export function artUrl(item: Pick<Equipment, 'branch' | 'features' | 'colour'>): string {
  const key = `${item.branch}|${item.features}|${item.colour}`;
  let url = cache.get(key);
  if (!url) {
    const svg = renderToStaticMarkup(<WeaponArt branch={item.branch} features={item.features} colour={item.colour} />).replace('<svg ', '<svg width="288" height="152" ');
    cache.set(key, (url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`));
  }
  return url;
}
