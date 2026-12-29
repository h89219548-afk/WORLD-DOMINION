import { REGIONS } from '../../geography/regions';

type Spot = [number, number];
export const provincesOf = (country: string) => REGIONS[country.slice(8)] ?? [];
export const gap = (a: Spot, b: Spot) => Math.hypot((a[0] - b[0]) * Math.cos(((a[1] + b[1]) * Math.PI) / 360), a[1] - b[1]);
const spots = (country: string): Spot[] => provincesOf(country).map(([, x, y]) => [x, y]);
export const distance = (a: string, b: string) => {
  const to = spots(b);
  return spots(a).reduce((best, p) => to.reduce((m, q) => Math.min(m, gap(p, q)), best), Infinity);
};
const near: Record<string, string[]> = {};
/** The countries whose land is closest. */
export function neighbours(country: string, count = 8): string[] {
  near[country] ??= Object.keys(REGIONS).map((iso) => `country:${iso}`).filter((id) => id !== country)
    .map((id) => [id, distance(country, id)] as const).sort((a, b) => a[1] - b[1]).slice(0, 12).map(([id]) => id);
  return near[country]!.slice(0, count);
}
