/** Tank side views drawn in metres (y up, x from the hull rear) from each type's public dimensions and features.
 * Dimensions are approximate and the details simplified: illustrations, not engineering plans. */
const EDGE = '#11150f', DARK = '#1d221c', GLASS = '#7fb3c9', TRACK = '#24261f';
const S = 12, GROUND = 66;

type Skirt = 'soviet' | 'full' | 'heavy' | 'none';
interface Tank {
  /** Hull length, length with gun forward, hull deck height. */
  hl: number; ov: number; deck: number;
  /** Road wheel centres, radius and return rollers. */
  w: number[]; r: number; rollers?: number;
  /** Turret outline as x,y pairs; gun axis height and calibre. */
  t: string; gy: number; cal?: number; evac?: number;
  skirt: Skirt;
  /** Commander's cupola, gunner sight [x, height], panoramic sight, remote weapon station, roof machine gun. */
  cup?: number; sight?: [number, number]; pano?: number; rws?: number; mg?: number;
  /** Smoke launchers [x, y], turret bustle basket [from, to], slat armour [from, to, low, high]. */
  smoke?: [number, number]; basket?: [number, number]; slat?: [number, number, number, number];
  /** Reactive armour tiles [x, y, count]; arrow-shaped add-on front [x0, tip x, tip y]. */
  era?: [number, number, number][]; wedge?: [number, number, number];
  seams?: number[];
  extra?: ('drums' | 'log' | 'snorkel' | 'turbine' | 'searchlight' | 'louvre' | 'aps' | 'radar' | 'citv' | 'togs' | 'laser' | 'mantlight' | 'apu' | 'pod' | 'fender')[];
}

const even = (from: number, to: number, n: number) => Array.from({ length: n }, (_, i) => from + (i * (to - from)) / (n - 1));

export const TANKS: Record<string, Tank> = {
  t72: { hl: 6.86, ov: 9.53, deck: 1.32, w: even(1.12, 5.55, 6), r: .375, rollers: 3, t: '2.05,1.32 2.15,1.72 2.7,2.08 3.5,2.23 4.35,2.16 4.95,1.82 5.12,1.5 4.9,1.32', gy: 1.66, skirt: 'soviet', cup: 2.75, mg: 3.05, sight: [4.15, .3], smoke: [4.3, 1.82], era: [[4.3, 1.55, 3], [5.55, 1.2, 4]], extra: ['drums', 'log', 'snorkel', 'louvre'] },
  t80: { hl: 6.98, ov: 9.65, deck: 1.3, w: [1.15, 1.98, 2.86, 3.86, 4.74, 5.7], r: .335, rollers: 5, t: '2.0,1.3 2.1,1.75 2.75,2.08 3.6,2.2 4.6,2.08 5.3,1.68 5.05,1.3', gy: 1.63, skirt: 'soviet', cup: 2.8, mg: 3.1, sight: [4.2, .3], smoke: [4.35, 1.85], era: [[4.35, 1.52, 4], [3.4, 1.52, 2], [5.7, 1.18, 4]], slat: [1.55, 2.5, 1.35, 2.0], extra: ['turbine', 'log', 'snorkel'] },
  t90: { hl: 6.86, ov: 9.63, deck: 1.33, w: even(1.12, 5.55, 6), r: .375, rollers: 3, t: '1.45,1.42 1.5,2.08 2.7,2.23 4.35,2.2 5.3,1.72 5.0,1.33 2.1,1.33', gy: 1.66, skirt: 'heavy', cup: 2.9, pano: 3.05, rws: 2.45, sight: [4.2, .34], smoke: [3.55, 2.02], era: [[4.3, 1.6, 4], [5.55, 1.2, 4]], slat: [1.15, 2.1, 1.38, 2.05], seams: [2.45, 3.45], extra: ['drums', 'snorkel'] },
  t14: { hl: 8.7, ov: 10.8, deck: 1.68, w: even(1.2, 7.3, 7), r: .35, rollers: 3, t: '2.95,1.68 2.9,2.38 3.55,2.72 5.2,2.66 6.3,2.2 6.05,1.68', gy: 2.08, skirt: 'heavy', pano: 4.1, rws: 4.6, sight: [5.3, .32], slat: [.1, 2.6, .85, 1.62], seams: [3.6, 5.1], extra: ['aps', 'radar'] },
  m60: { hl: 6.95, ov: 9.44, deck: 1.72, w: even(1.2, 5.65, 6), r: .34, rollers: 3, t: '1.75,1.95 1.9,2.4 2.8,2.65 4.0,2.68 4.85,2.42 5.3,2.05 5.05,1.72 2.4,1.72', gy: 2.08, evac: .55, skirt: 'none', cup: 3.35, sight: [4.35, .22], smoke: [4.55, 2.18], basket: [1.3, 2.0], extra: ['mantlight', 'fender'] },
  sabra: { hl: 6.95, ov: 9.4, deck: 1.72, w: even(1.2, 5.65, 6), r: .34, rollers: 3, t: '1.55,1.9 1.65,2.55 3.1,2.72 4.3,2.66 5.75,2.02 5.4,1.72 2.3,1.72', gy: 2.08, skirt: 'full', cup: 3.0, pano: 3.6, sight: [4.3, .25], mg: 2.7, smoke: [4.45, 2.14], basket: [1.0, 1.65], seams: [2.4, 3.9, 4.7], extra: ['fender'] },
  m1: { hl: 7.92, ov: 9.83, deck: 1.55, w: even(1.25, 6.7, 7), r: .33, rollers: 2, t: '1.75,1.72 1.75,2.3 2.8,2.44 5.0,2.44 6.55,2.02 6.25,1.6 5.6,1.55 2.5,1.55', gy: 1.92, cal: .2, skirt: 'full', cup: 3.6, mg: 3.75, sight: [5.0, .3], smoke: [5.1, 2.1], basket: [1.15, 2.3], seams: [2.9, 4.6] },
  m1a2: { hl: 7.92, ov: 9.83, deck: 1.55, w: even(1.25, 6.7, 7), r: .33, rollers: 2, t: '1.75,1.72 1.75,2.3 2.8,2.44 5.0,2.44 6.55,2.02 6.25,1.6 5.6,1.55 2.5,1.55', gy: 1.92, cal: .2, skirt: 'heavy', cup: 3.5, rws: 3.6, sight: [5.0, .3], smoke: [5.1, 2.1], basket: [1.15, 2.3], seams: [2.9, 4.6], extra: ['citv', 'apu'] },
  leo1: { hl: 7.09, ov: 9.54, deck: 1.52, w: [1.2, 1.98, 2.72, 3.5, 4.24, 5.02, 5.76], r: .36, rollers: 4, t: '2.05,1.68 2.3,2.18 3.2,2.42 4.5,2.38 5.25,2.08 5.35,1.75 5.0,1.52 2.6,1.52', gy: 1.86, cal: .17, skirt: 'none', cup: 3.3, pano: 3.55, mg: 3.0, sight: [4.55, .22], smoke: [4.4, 1.98], basket: [1.5, 2.3], extra: ['louvre', 'fender', 'mantlight'] },
  leo4: { hl: 7.72, ov: 9.67, deck: 1.66, w: even(1.25, 6.45, 7), r: .35, rollers: 4, t: '1.95,1.66 1.95,2.46 3.0,2.5 5.25,2.48 5.45,2.3 5.45,1.66', gy: 2.02, skirt: 'full', cup: 3.3, pano: 3.55, mg: 2.85, sight: [4.75, .14], smoke: [2.45, 2.12], basket: [1.3, 1.98], seams: [3.7, 4.6], extra: ['louvre'] },
  leo6: { hl: 7.72, ov: 10.97, deck: 1.66, w: even(1.25, 6.45, 7), r: .35, rollers: 4, t: '1.95,1.66 1.95,2.46 3.0,2.5 5.25,2.48 5.45,2.3 5.45,1.66', gy: 2.02, skirt: 'full', cup: 3.3, pano: 3.55, mg: 2.85, sight: [4.75, .14], smoke: [2.45, 2.12], basket: [1.3, 1.98], wedge: [5.1, 6.45, 2.08], seams: [3.7, 4.6], extra: ['louvre'] },
  leo7: { hl: 7.72, ov: 10.97, deck: 1.66, w: even(1.25, 6.45, 7), r: .35, rollers: 4, t: '1.7,1.66 1.7,2.5 3.0,2.56 5.25,2.54 5.45,2.3 5.45,1.66', gy: 2.02, skirt: 'heavy', cup: 3.3, pano: 3.55, rws: 2.8, sight: [4.75, .16], smoke: [2.3, 2.15], wedge: [5.1, 6.5, 2.08], seams: [2.6, 3.7, 4.6], extra: ['apu'] },
  kf51: { hl: 7.72, ov: 11.0, deck: 1.66, w: even(1.25, 6.45, 7), r: .35, rollers: 4, t: '1.45,1.78 1.6,2.48 2.9,2.62 4.7,2.58 6.5,2.02 6.0,1.66 2.3,1.66', gy: 2.02, cal: .27, evac: .55, skirt: 'heavy', pano: 3.4, rws: 2.6, sight: [4.6, .26], smoke: [5.2, 2.02], seams: [2.5, 3.6, 5.0], extra: ['aps', 'pod', 'radar'] },
  amx: { hl: 6.59, ov: 9.48, deck: 1.38, w: even(1.2, 5.25, 5), r: .38, rollers: 5, t: '2.0,1.38 2.15,1.85 2.9,2.22 3.8,2.29 4.55,2.05 5.0,1.75 4.75,1.38', gy: 1.72, cal: .16, evac: -1, skirt: 'none', cup: 3.0, mg: 3.2, sight: [3.95, .14], smoke: [2.45, 1.85], basket: [1.5, 2.1], extra: ['fender', 'mantlight'] },
  leclerc: { hl: 6.88, ov: 9.87, deck: 1.54, w: even(1.15, 5.65, 6), r: .36, rollers: 3, t: '1.0,1.68 1.0,2.45 2.6,2.53 4.9,2.5 5.45,2.3 5.45,1.54 2.2,1.54', gy: 1.95, evac: -1, skirt: 'full', cup: 2.9, pano: 3.5, mg: 2.6, sight: [4.55, .22], smoke: [1.5, 2.2], seams: [1.7, 2.4, 3.1, 4.0, 4.9] },
  xlr: { hl: 6.88, ov: 9.87, deck: 1.54, w: even(1.15, 5.65, 6), r: .36, rollers: 3, t: '1.0,1.68 1.0,2.45 2.6,2.53 4.9,2.5 5.65,2.2 5.45,1.54 2.2,1.54', gy: 1.95, evac: -1, skirt: 'heavy', cup: 2.9, pano: 3.5, rws: 2.4, sight: [4.55, .22], smoke: [1.5, 2.2], slat: [.3, 1.9, 1.4, 2.4], seams: [2.4, 3.1, 4.0, 4.9] },
  zt15: { hl: 7.5, ov: 9.2, deck: 1.45, w: even(1.3, 6.1, 6), r: .33, rollers: 3, t: '2.2,1.45 2.1,2.22 3.1,2.42 4.6,2.3 5.55,1.86 5.25,1.45', gy: 1.8, cal: .16, skirt: 'full', pano: 3.4, rws: 2.85, sight: [4.3, .24], smoke: [4.5, 1.98], slat: [1.5, 2.7, 1.55, 2.2], seams: [3.2, 4.4] },
  zt96: { hl: 6.9, ov: 10.2, deck: 1.36, w: even(1.12, 5.55, 6), r: .375, rollers: 3, t: '1.85,1.36 1.9,2.12 3.0,2.3 4.45,2.26 4.85,1.95 4.75,1.36', gy: 1.7, skirt: 'soviet', cup: 2.8, pano: 3.3, mg: 2.6, sight: [3.9, .28], smoke: [2.4, 1.95], wedge: [4.55, 5.55, 1.75], era: [[5.6, 1.22, 4]], seams: [2.7, 3.8], extra: ['drums', 'log'] },
  zt99: { hl: 7.6, ov: 11.0, deck: 1.45, w: even(1.2, 6.2, 6), r: .39, rollers: 3, t: '1.6,1.55 1.7,2.25 3.1,2.37 4.7,2.33 5.2,2.1 5.1,1.45 2.3,1.45', gy: 1.82, skirt: 'heavy', cup: 2.9, pano: 3.2, rws: 2.5, sight: [4.15, .3], smoke: [2.2, 2.0], wedge: [4.9, 6.3, 1.82], era: [[6.2, 1.3, 4]], basket: [1.0, 1.65], seams: [2.6, 3.9], extra: ['laser'] },
  chieftain: { hl: 7.52, ov: 10.8, deck: 1.6, w: [1.3, 2.05, 3.05, 3.8, 4.8, 5.55], r: .37, rollers: 3, t: '2.1,1.6 1.9,2.2 2.8,2.55 3.9,2.55 5.85,1.92 5.3,1.6', gy: 1.92, evac: .6, skirt: 'full', cup: 3.0, mg: 3.15, sight: [3.8, .18], smoke: [4.25, 2.05], basket: [1.35, 2.15], extra: ['searchlight', 'fender'] },
  chal2: { hl: 8.33, ov: 11.55, deck: 1.6, w: even(1.3, 6.8, 6), r: .39, rollers: 3, t: '1.85,1.7 1.95,2.42 3.0,2.5 5.3,2.46 6.1,1.98 5.75,1.6 2.7,1.6', gy: 1.95, skirt: 'full', cup: 3.3, pano: 3.6, mg: 3.0, sight: [4.8, .2], smoke: [5.35, 2.05], basket: [1.3, 2.25], seams: [2.9, 4.4], extra: ['togs', 'drums'] },
  chal3: { hl: 8.33, ov: 10.9, deck: 1.6, w: even(1.3, 6.8, 6), r: .39, rollers: 3, t: '1.6,1.72 1.7,2.52 3.0,2.62 5.2,2.58 6.4,1.98 5.9,1.6 2.6,1.6', gy: 1.95, evac: .6, skirt: 'heavy', cup: 3.3, pano: 3.75, rws: 2.7, sight: [4.75, .26], smoke: [5.45, 2.0], seams: [2.6, 4.0, 5.0], extra: ['aps', 'apu'] },
  k1: { hl: 7.48, ov: 9.71, deck: 1.45, w: even(1.2, 6.15, 6), r: .34, rollers: 3, t: '1.9,1.55 2.0,2.15 3.0,2.27 4.9,2.22 5.75,1.82 5.4,1.45 2.6,1.45', gy: 1.8, skirt: 'full', cup: 3.2, pano: 3.55, mg: 2.9, sight: [4.45, .26], smoke: [4.9, 1.92], basket: [1.35, 2.2], seams: [2.9, 4.3] },
  k2: { hl: 7.5, ov: 10.8, deck: 1.5, w: even(1.2, 6.15, 6), r: .37, rollers: 3, t: '1.2,1.68 1.35,2.33 3.0,2.42 4.8,2.36 6.05,1.85 5.55,1.5 2.3,1.5', gy: 1.86, skirt: 'heavy', cup: 3.0, pano: 3.5, rws: 2.6, sight: [4.5, .24], smoke: [5.1, 1.92], seams: [2.2, 3.3, 4.6], extra: ['radar', 'laser'] },
  altay: { hl: 7.3, ov: 10.3, deck: 1.55, w: even(1.1, 6.1, 7), r: .33, rollers: 3, t: '1.15,1.75 1.25,2.5 2.9,2.62 4.8,2.56 5.85,2.05 5.45,1.55 2.3,1.55', gy: 1.94, skirt: 'heavy', cup: 3.0, pano: 3.45, rws: 2.55, sight: [4.4, .26], smoke: [4.9, 2.08], basket: [.75, 1.3], seams: [2.3, 3.6, 4.7] },
  zulf: { hl: 7.2, ov: 9.4, deck: 1.55, w: even(1.2, 5.9, 6), r: .34, rollers: 3, t: '1.8,1.55 1.75,2.45 4.6,2.5 5.35,2.15 5.35,1.55', gy: 1.98, skirt: 'full', cup: 3.0, mg: 3.2, sight: [4.2, .24], smoke: [4.5, 2.18], basket: [1.15, 1.8], seams: [2.8, 3.9] },
  karrar: { hl: 6.86, ov: 9.5, deck: 1.33, w: even(1.12, 5.55, 6), r: .375, rollers: 3, t: '1.55,1.45 1.6,2.15 2.8,2.3 4.5,2.26 5.45,1.72 5.0,1.33 2.2,1.33', gy: 1.68, skirt: 'heavy', cup: 2.9, pano: 3.2, rws: 2.5, sight: [4.15, .32], smoke: [3.55, 2.06], era: [[4.35, 1.55, 4], [5.55, 1.2, 4]], slat: [1.2, 2.2, 1.4, 2.1], seams: [2.4, 3.5], extra: ['laser', 'log'] },
};

const poly = (pts: string) => `M${pts.trim().split(' ').join('L')}Z`;
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;

function Wheel({ x, y, r, c, hub = true }: { x: number; y: number; r: number; c: string; hub?: boolean }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill="#161811" />
    <circle cx={x} cy={y} r={r * .8} fill={c} />
    <circle cx={x} cy={y} r={r * .8} fill="#fff" opacity=".12" />
    <circle cx={x} cy={y} r={r * .58} fill="#000" opacity=".2" stroke="none" />
    {hub && <><circle cx={x} cy={y} r={r * .26} fill={c} />{[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={x + Math.cos(k * 1.047) * r * .44} cy={y + Math.sin(k * 1.047) * r * .44} r={r * .08} fill={DARK} stroke="none" />)}</>}
  </g>;
}

export function TankArt({ id, c }: { id: string; c: string }) {
  const t = TANKS[id] ?? TANKS.t72!;
  const { hl, ov, deck, r, gy } = t;
  const has = (k: NonNullable<Tank['extra']>[number]) => !!t.extra?.includes(k);
  const pts = t.t.split(' ').map((p) => p.split(',').map(Number) as [number, number]);
  const turret = poly(t.t), xs = pts.map((p) => p[0]), back = Math.min(...xs), front = Math.max(...xs);
  /** Turret roof height at x, for things that sit on it. */
  const at = (x: number) => pts.reduce((best, [ax, ay], i) => { const [bx, by] = pts[(i + 1) % pts.length]!; return x >= Math.min(ax, bx) && x <= Math.max(ax, bx) && ax !== bx ? Math.max(best, ay + ((x - ax) * (by - ay)) / (bx - ax)) : best; }, deck);
  const cal = t.cal ?? .18, mantlet = t.wedge ? t.wedge[0] + .25 : front - .2, evac = t.evac ?? .48;
  const sprocket = .48, idler = hl - .5, wy = r + .09;
  const track = `M${sprocket - .42} .72Q${sprocket - .42} 1.08 ${sprocket} 1.08L${idler} 1.04Q${idler + .44} 1.0 ${idler + .34} .62L${t.w.at(-1)! + .3} .04L${t.w[0]! - .3} .04L${sprocket - .3} .42Q${sprocket - .45} .55 ${sprocket - .42} .72Z`;
  const hull = `M.06 .62L0 ${deck - .12}L.35 ${deck}H${hl - 1.75}L${hl} ${deck - .5}L${hl - .12} ${deck - .66}L${hl - .75} .48H.5Z`;
  const x0 = Math.max(2, (144 - ov * S) / 2);
  const seed = id.length + Math.round(hl * 10);
  const blotch = (x: number, y: number, w: number) => `M${x} ${y}q${w * .3} ${w * .28} ${w * .65} ${w * .05}t${w * .55} ${-w * .05}q${-w * .15} ${-w * .35} ${-w * .5} ${-w * .28}t${-w * .7} ${w * .28}Z`;
  return <g transform={`translate(${x0} ${GROUND}) scale(${S} ${-S})`} stroke={EDGE} strokeWidth=".045" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx={hl / 2} cy="-.02" rx={hl * .55} ry=".13" fill="#000" opacity=".22" stroke="none" />

    {/* running gear */}
    <path d={track} fill={TRACK} />
    <path d={track} fill="none" stroke="#7b7f70" strokeWidth=".13" strokeDasharray=".07 .09" />
    {/* hull, fenders and engine deck */}
    <path d={hull} fill={c} />
    {/* the lower hull sits behind the wheels, in shadow */}
    <path d={`M.3 .9H${hl - .55}L${hl - .75} .48H.5Z`} fill="#000" opacity=".45" stroke="none" />
    <path d={`M.35 ${deck}H${hl - 1.75}L${hl} ${deck - .5}L${hl - 1.8} ${deck - .1}H.3Z`} fill="#fff" opacity=".17" stroke="none" />
    <path d={`M.06 ${deck - .42}H${hl - .25}`} fill="none" />
    {[.45, .62, .79, .96, 1.13, 1.3].map((x) => <path key={x} d={`M${x} ${deck - .06}v-.22`} fill="none" />)}
    <path d={box(hl - 1.55, deck - .04, .5, .09) + box(hl - .95, deck - .34, .14, .12)} fill={c} />
    <circle cx={hl - .42} cy={deck - .3} r=".085" fill="#ece5b8" />
    <path d={`M${hl - .12} ${deck - .6}q.22 0 .2-.2M-.02 ${deck - .5}q-.2 0-.18-.22`} fill="none" strokeWidth=".07" />
    {has('fender') && [.7, 1.75, 3.0, hl - 2.4].map((x) => <path key={x} d={box(x, deck - .3, .8, .26)} fill={c} />)}
    {has('louvre') && [.3, .5, .7, .9].map((x) => <path key={x} d={`M${x} ${deck - .34}l.16 .24`} fill="none" />)}

    <Wheel x={sprocket} y={.73} r={.3} c={c} />
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={sprocket + Math.cos(i * .524) * .32} cy={.73 + Math.sin(i * .524) * .32} r=".04" fill={DARK} stroke="none" />)}
    <Wheel x={idler} y={.71} r={.28} c={c} />
    {Array.from({ length: t.rollers ?? 0 }, (_, i) => <circle key={i} cx={1.35 + (i + .5) * ((idler - 1.9) / t.rollers!)} cy=".93" r=".1" fill={c} />)}
    {t.w.map((x) => <Wheel key={x} x={x} y={wy} r={r} c={c} />)}

    {/* side skirts */}
    {t.skirt === 'soviet' && <g fill={c}>
      <path d={`M.35 1.06H${hl - 1.9}V.9${even(hl - 1.9, .35, 7).slice(1).map((x, i, a) => `Q${x + (hl - 2.25) / 12} .74 ${x} .9${i === a.length - 1 ? '' : ''}`).join('')}Z`} />
      {[0, 1, 2].map((i) => <path key={i} d={box(hl - 1.86 + i * .55, .7, .52, .38)} />)}
    </g>}
    {t.skirt === 'full' && <g fill={c}>
      <path d={`M.3 1.12H${hl - .35}L${hl - .55} .72H.85L.3 .95Z`} />
      {even(1.15, hl - 1.7, 6).map((x) => <path key={x} d={`M${x} 1.12V.72`} fill="none" />)}
    </g>}
    {t.skirt === 'heavy' && <g fill={c}>
      <path d={`M.3 1.12H${hl - 2.6}V.74H.85L.3 .95Z`} />
      {[0, 1, 2, 3].map((i) => { const x = hl - 2.6 + i * .6; return <g key={i}><path d={box(x, .64, .57, .56)} /><circle cx={x + .1} cy="1.1" r=".035" fill={DARK} /><circle cx={x + .47} cy="1.1" r=".035" fill={DARK} /></g>; })}
      {even(1.0, hl - 2.6, 5).map((x) => <path key={x} d={`M${x} 1.12V.75`} fill="none" />)}
    </g>}
    {t.skirt !== 'none' && <path d={`M.35 1.08H${hl - .5}`} fill="none" stroke="#000" strokeWidth=".09" opacity=".35" />}
    {t.skirt === 'none' && <path d={box(.1, 1.02, hl - .3, .12)} fill={c} />}

    {/* rear stowage */}
    {has('drums') && [-.55, -.12].map((x) => <g key={x}><rect x={x} y={deck - .06} width=".4" height=".55" rx=".18" fill={c} /><path d={`M${x + .12} ${deck - .06}v.55M${x + .28} ${deck - .06}v.55`} fill="none" /></g>)}
    {has('log') && <g><rect x=".05" y={deck - .42} width=".26" height=".3" rx=".1" fill="#6d5536" /><circle cx=".18" cy={deck - .27} r=".07" fill="none" /></g>}
    {has('turbine') && <g><path d={box(-.22, deck - .52, .3, .42)} fill={DARK} /><path d={`M-.2 ${deck - .38}h.26M-.2 ${deck - .24}h.26`} fill="none" stroke="#7b7f70" /></g>}
    {has('apu') && <path d={box(.15, deck, .65, .32)} fill={c} />}

    {/* gun: mantlet, thermal sleeve sections, bore evacuator, muzzle reference */}
    <path d={`M${mantlet - .5} ${gy - .3}L${front + .12} ${gy - .2}V${gy + .2}L${mantlet - .5} ${gy + .3}Z`} fill={c} />
    <path d={`M${front} ${gy - cal * .66}H${front + .7}V${gy + cal * .66}H${front}Z`} fill={c} />
    <path d={`M${front + .6} ${gy - cal / 2}H${ov}V${gy + cal / 2}H${front + .6}Z`} fill={c} />
    {evac > 0 && <rect x={front + (ov - front) * evac - .32} y={gy - cal * .92} width=".64" height={cal * 1.84} rx=".08" fill={c} />}
    {even(front + .95, ov - .45, 4).map((x) => <path key={x} d={`M${x} ${gy - cal / 2}v${cal}`} fill="none" />)}
    <path d={box(ov - .14, gy - cal * .72, .14, cal * 1.44)} fill={DARK} />
    <path d={`M${front + .6} ${gy + cal * .22}H${ov - .2}`} fill="none" stroke="#fff" opacity=".3" />

    {/* bustle basket, slat armour, turret */}
    {t.basket && <path d={`${box(t.basket[0], deck + .22, t.basket[1] - t.basket[0], .44)}M${t.basket[0]} ${deck + .44}H${t.basket[1]}${even(t.basket[0], t.basket[1], 5).slice(1, 4).map((x) => `M${x} ${deck + .22}v.44`).join('')}`} fill="none" />}
    <ellipse cx={(back + front) / 2} cy={deck} rx={(front - back) * .36} ry=".07" fill="#000" opacity=".35" stroke="none" />
    <path d={turret} fill={c} />
    <path d={turret} fill="#fff" opacity=".09" stroke="none" />
    <path d={`M${back + .25} ${deck + .14}H${front - .35}`} fill="none" stroke="#000" strokeWidth=".16" opacity=".28" />
    <path d={`M${back + .5} ${at(back + .5) - .07}L${(back + front) / 2} ${at((back + front) / 2) - .07}`} fill="none" stroke="#fff" opacity=".4" />
    {t.seams?.map((x) => <path key={x} d={`M${x} ${deck + .12}L${x} ${at(x) - .08}`} fill="none" opacity=".75" />)}
    <path d={`M${back} ${deck + .46}L${mantlet - .55} ${deck + .46}`} fill="none" opacity=".35" />
    {t.wedge && <g><path d={`M${t.wedge[0]} ${at(t.wedge[0])}L${t.wedge[1]} ${t.wedge[2]}L${t.wedge[0] + .35} ${deck + .06}L${t.wedge[0]} ${t.wedge[2] - .1}Z`} fill={c} /><path d={`M${t.wedge[0]} ${at(t.wedge[0])}L${t.wedge[1]} ${t.wedge[2]}L${t.wedge[0]} ${t.wedge[2]}Z`} fill="#fff" opacity=".2" stroke="none" /><path d={`M${t.wedge[0]} ${t.wedge[2]}H${t.wedge[1]}`} fill="none" /></g>}
    {t.era?.map(([x, y, n]) => Array.from({ length: n }, (_, i) => <path key={`${x}-${i}`} d={`M${x + i * .27} ${y}h.24l-.07 .23h-.24Z`} fill={c} />))}

    {/* camouflage */}
    <g stroke="none">
      <path d={blotch(.5 + (seed % 3) * .2, deck - .35, .9) + blotch(hl - 2.2, deck - .3, .8) + blotch(back + .7, deck + .3, .85)} fill="#4a3a26" opacity=".5" />
      <path d={blotch(2.0 + (seed % 4) * .15, deck - .4, .75) + blotch(front - 1.15, deck + .42, .6) + blotch(front + 1.1, gy - .04, .45)} fill="#171d12" opacity=".4" />
    </g>

    {/* roof: hatches, cupola, periscopes, sights and weapons */}
    <path d={box(front - 1.5, at(front - 1.5) - .02, .34, .08)} fill={c} />
    {t.cup !== undefined && <g><path d={box(t.cup - .34, at(t.cup) - .04, .68, .2)} fill={c} />{[-.25, -.05, .15].map((d) => <path key={d} d={box(t.cup! + d, at(t.cup!) + .04, .1, .08)} fill={GLASS} />)}<path d={`M${t.cup - .26} ${at(t.cup) + .16}q.26 .16 .52 0`} fill={c} /></g>}
    {t.sight && <g><path d={box(t.sight[0] - .24, at(t.sight[0]) - .06, .48, t.sight[1] + .06)} fill={c} /><path d={box(t.sight[0] + .14, at(t.sight[0]) + .02, .1, t.sight[1] - .08)} fill={GLASS} /></g>}
    {t.pano !== undefined && <g><path d={box(t.pano - .07, at(t.pano) - .02, .14, .24)} fill={DARK} /><rect x={t.pano - .17} y={at(t.pano) + .2} width=".34" height=".34" rx=".08" fill={c} /><path d={box(t.pano + .06, at(t.pano) + .27, .09, .18)} fill={GLASS} /></g>}
    {t.rws !== undefined && <g><path d={box(t.rws - .12, at(t.rws), .24, .3)} fill={DARK} /><path d={box(t.rws - .3, at(t.rws) + .28, .5, .3)} fill={c} /><path d={box(t.rws - .28, at(t.rws) + .36, .12, .12)} fill={GLASS} /><path d={`M${t.rws + .18} ${at(t.rws) + .48}h.85`} stroke={DARK} strokeWidth=".09" /></g>}
    {t.mg !== undefined && <path d={`M${t.mg} ${at(t.mg)}v.38M${t.mg - .25} ${at(t.mg) + .4}h.34M${t.mg + .06} ${at(t.mg) + .43}h.9M${t.mg - .18} ${at(t.mg) + .4}l-.08-.18`} fill="none" stroke={DARK} strokeWidth=".09" />}
    {t.smoke && [0, 1].map((row) => [0, 1, 2, 3].map((i) => <path key={`${row}${i}`} d={`M${t.smoke![0] + i * .15 - row * .06} ${t.smoke![1] - row * .17 - i * .025}l.13 .13`} stroke={DARK} strokeWidth=".1" />))}

    {/* type specific equipment */}
    {has('searchlight') && <g><path d={box(front - 1.25, deck + .5, .55, .42)} fill={c} /><circle cx={front - .8} cy={deck + .71} r=".12" fill={GLASS} /></g>}
    {has('mantlight') && <g><path d={box(front - .35, gy + .3, .42, .34)} fill={c} /><path d={box(front - .02, gy + .35, .11, .24)} fill={GLASS} /></g>}
    {has('togs') && <g><path d={box(front - .25, gy + .2, .95, .34)} fill={c} /><path d={box(front + .58, gy + .25, .1, .24)} fill={GLASS} /></g>}
    {has('snorkel') && <rect x={back - .12} y={deck + .48} width="1.25" height=".17" rx=".08" fill={c} />}
    {has('citv') && <g><rect x={front - 2.05} y={at(front - 2.05) - .02} width=".42" height=".4" rx=".1" fill={c} /><path d={box(front - 1.75, at(front - 2.05) + .08, .08, .2)} fill={GLASS} /></g>}
    {has('aps') && [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${back + 1.0 + i * .24} ${deck + .06}l.14 .3`} stroke={DARK} strokeWidth=".13" />)}
    {has('radar') && [back + .55, front - 1.35].map((x) => <path key={x} d={`M${x} ${deck + .55}h.42l-.06 .34h-.42Z`} fill="#59604f" />)}
    {has('laser') && <g><rect x={back + .75} y={at(back + .75)} width=".3" height=".28" rx=".12" fill={c} /><circle cx={back + .98} cy={at(back + .75) + .15} r=".07" fill={GLASS} /></g>}
    {has('pod') && <g><path d={box(back + .05, at(back + .5) - .02, .95, .3)} fill={c} />{[.2, .42, .64].map((d) => <path key={d} d={`M${back + d} ${at(back + .5) + .28}v-.2`} fill="none" />)}</g>}
    {t.slat && <g fill="none" stroke={DARK} strokeWidth=".06">{even(t.slat[0], t.slat[1], Math.max(3, Math.round((t.slat[1] - t.slat[0]) / .18))).map((x) => <path key={x} d={`M${x} ${t.slat![2]}V${t.slat![3]}`} />)}<path d={`M${t.slat[0]} ${t.slat[2]}H${t.slat[1]}M${t.slat[0]} ${t.slat[3]}H${t.slat[1]}`} /></g>}

    {/* aerials and wind sensor */}
    <path d={`M${back + .35} ${at(back + .35)}l-.3 1.25M${back + .8} ${at(back + .8)}l-.12 .7`} fill="none" strokeWidth=".03" />
    <path d={`M${back + 1.35} ${at(back + 1.35)}v.34m-.07 0h.14`} fill="none" strokeWidth=".05" />
    <path d={`M${front - .4} ${at(front - .4)}v.12`} fill="none" />
  </g>;
}
