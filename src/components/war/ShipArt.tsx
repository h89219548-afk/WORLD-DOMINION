/** Warships seen from the side (bow to the right): hull length, superstructure, masts, weapons and decks per class. */
const EDGE = '#11150f', DARK = '#1d221c', GLASS = '#7fb3c9', RED = '#8f4334', SEA = '#2d648f', PALE = '#d4d8cd';

type Gear = ['gun' | 'vls' | 'mast' | 'pyramid' | 'lattice' | 'funnel' | 'radar' | 'dome' | 'ciws' | 'sam' | 'tubes' | 'heli' | 'plate' | 'jet' | 'crane' | 'boat', number, number?];
/** Positions are fractions of the hull from the stern; blocks are [from, to, bottom level, height, bow slope]. */
interface Ship { m: number; no?: string; blocks?: [number, number, number, number, number?][]; gear: Gear[]; flat?: boolean; ramp?: boolean; bow?: 'tumble' }

export const SHIPS: Record<string, Ship> = {
  steregushchiy: { m: 105, no: '530', blocks: [[.28, .66, 0, 8, 3], [.42, .62, 8, 5, 3]], gear: [['gun', .83], ['vls', .73], ['pyramid', .53, 14], ['funnel', .36], ['ciws', .24], ['heli', .1], ['boat', .34], ['dome', .46]] },
  grigorovich: { m: 125, no: '745', blocks: [[.25, .4, 0, 8], [.45, .68, 0, 9, 3], [.5, .65, 9, 5, 2]], gear: [['gun', .86], ['vls', .76], ['sam', .71], ['mast', .57, 18], ['lattice', .38, 12], ['funnel', .33], ['ciws', .27], ['heli', .1], ['radar', .6]] },
  gorshkov: { m: 135, no: '454', blocks: [[.22, .42, 0, 8, -2], [.46, .7, 0, 10, 4]], gear: [['gun', .87], ['vls', .77], ['vls', .73], ['pyramid', .57, 17], ['plate', .58], ['funnel', .36], ['ciws', .26], ['heli', .1], ['boat', .44]] },
  kirov: { m: 252, no: '099', blocks: [[.2, .34, 0, 8], [.36, .66, 0, 9, 3], [.44, .58, 9, 8, 2]], gear: [['gun', .2, 8], ['vls', .72], ['vls', .77], ['vls', .82], ['sam', .9], ['lattice', .52, 18], ['pyramid', .4, 15], ['dome', .62], ['radar', .47], ['ciws', .34], ['ciws', .68], ['funnel', .46], ['heli', .08]] },
  burke: { m: 155, no: '51', blocks: [[.2, .38, 0, 8], [.5, .68, 0, 11, 3]], gear: [['gun', .84], ['vls', .76], ['vls', .16], ['plate', .62], ['mast', .56, 21], ['funnel', .46], ['funnel', .36], ['ciws', .7], ['radar', .53], ['heli', .07], ['boat', .43]] },
  tico: { m: 173, no: '70', blocks: [[.24, .42, 0, 10], [.54, .72, 0, 12, 3]], gear: [['gun', .88], ['gun', .12], ['vls', .8], ['vls', .18], ['plate', .65], ['lattice', .6, 20], ['lattice', .36, 17], ['funnel', .48], ['funnel', .33], ['ciws', .5], ['radar', .68], ['heli', .22]] },
  zumwalt: { m: 186, no: '1000', bow: 'tumble', blocks: [[.34, .62, 0, 18, 7]], gear: [['gun', .84], ['gun', .75], ['plate', .52], ['dome', .46], ['heli', .14], ['vls', .9]] },
  nimitz: { m: 333, no: '68', flat: true, blocks: [[.6, .72, 0, 10, 1]], gear: [['mast', .66, 17], ['radar', .63], ['dome', .7], ['lattice', .57, 9], ['jet', .1], ['jet', .2], ['jet', .3], ['jet', .42], ['jet', .8], ['jet', .9], ['ciws', .03]] },
  ford: { m: 337, no: '78', flat: true, blocks: [[.28, .36, 0, 12, 1]], gear: [['plate', .33], ['mast', .31, 14], ['jet', .1], ['jet', .2], ['jet', .46], ['jet', .56], ['jet', .66], ['jet', .82], ['jet', .91], ['ciws', .97]] },
  braunschweig: { m: 89, no: 'F260', blocks: [[.26, .68, 0, 8, 3], [.5, .64, 8, 4, 2]], gear: [['gun', .83], ['mast', .56, 17], ['dome', .46], ['funnel', .36], ['ciws', .28], ['heli', .1], ['boat', .4]] },
  brandenburg: { m: 139, no: 'F215', blocks: [[.22, .4, 0, 8], [.44, .7, 0, 9, 3]], gear: [['gun', .86], ['vls', .76], ['lattice', .58, 18], ['mast', .4, 13], ['funnel', .34], ['funnel', .5], ['dome', .65], ['ciws', .25], ['heli', .09]] },
  sachsen: { m: 143, no: 'F219', blocks: [[.22, .4, 0, 8], [.46, .72, 0, 10, 4]], gear: [['gun', .87], ['vls', .77], ['pyramid', .62, 16], ['lattice', .38, 13], ['plate', .42], ['funnel', .32], ['funnel', .5], ['dome', .68], ['ciws', .25], ['heli', .09]] },
  lafayette: { m: 125, no: 'F710', blocks: [[.28, .72, 0, 9, 5]], gear: [['gun', .84], ['mast', .58, 16], ['dome', .64], ['funnel', .42], ['ciws', .32], ['heli', .11], ['radar', .4]] },
  fremm: { m: 142, no: 'D650', blocks: [[.24, .42, 0, 9, -1], [.46, .7, 0, 11, 5]], gear: [['gun', .87], ['vls', .77], ['pyramid', .6, 18], ['dome', .6], ['funnel', .37], ['ciws', .27], ['heli', .09], ['boat', .44]] },
  cdg: { m: 261, no: 'R91', flat: true, blocks: [[.52, .66, 0, 11, 3]], gear: [['dome', .62], ['mast', .56, 16], ['radar', .54], ['jet', .1], ['jet', .2], ['jet', .3], ['jet', .76], ['jet', .86], ['ciws', .97]] },
  t056: { m: 90, no: '582', blocks: [[.34, .66, 0, 8, 3]], gear: [['gun', .82], ['mast', .55, 16], ['funnel', .4], ['ciws', .28], ['heli', .12], ['tubes', .34], ['dome', .5]] },
  t054: { m: 134, no: '530', blocks: [[.22, .42, 0, 8], [.45, .7, 0, 9, 3]], gear: [['gun', .86], ['vls', .76], ['mast', .58, 19], ['lattice', .38, 12], ['funnel', .33], ['ciws', .25], ['ciws', .72], ['dome', .48], ['heli', .09], ['tubes', .44]] },
  t052: { m: 157, no: '172', blocks: [[.22, .4, 0, 8], [.5, .7, 0, 11, 4]], gear: [['gun', .86], ['vls', .77], ['vls', .2], ['plate', .65], ['pyramid', .56, 18], ['lattice', .36, 12], ['funnel', .44], ['ciws', .72], ['radar', .34], ['heli', .08]] },
  t055: { m: 180, no: '101', blocks: [[.2, .42, 0, 9], [.46, .71, 0, 13, 6]], gear: [['gun', .87], ['vls', .78], ['vls', .74], ['vls', .17], ['plate', .64], ['pyramid', .56, 21], ['funnel', .38], ['funnel', .28], ['ciws', .73], ['heli', .07]] },
  fujian: { m: 316, no: '18', flat: true, blocks: [[.42, .55, 0, 11, 1]], gear: [['plate', .5], ['mast', .46, 16], ['jet', .08], ['jet', .18], ['jet', .3], ['jet', .64], ['jet', .74], ['jet', .86], ['dome', .43]] },
  t23: { m: 133, no: 'F229', blocks: [[.24, .4, 0, 8], [.46, .7, 0, 10, 3]], gear: [['gun', .86], ['vls', .75], ['lattice', .57, 19], ['dome', .65], ['funnel', .36], ['heli', .09], ['tubes', .44], ['ciws', .5]] },
  t45: { m: 152, no: 'D32', blocks: [[.22, .4, 0, 9], [.46, .72, 0, 11, 5]], gear: [['gun', .87], ['vls', .78], ['pyramid', .6, 20], ['dome', .6], ['radar', .34], ['lattice', .34, 11], ['funnel', .46], ['ciws', .5], ['heli', .09]] },
  qe: { m: 284, no: 'R08', flat: true, ramp: true, blocks: [[.62, .69, 0, 12, 2], [.34, .41, 0, 10, 2]], gear: [['dome', .66], ['mast', .65, 17], ['radar', .375], ['jet', .1], ['jet', .2], ['jet', .5], ['jet', .76], ['jet', .86]] },
  ada: { m: 99, no: 'F511', blocks: [[.28, .68, 0, 8, 4]], gear: [['gun', .83], ['mast', .55, 16], ['dome', .62], ['funnel', .4], ['ciws', .3], ['heli', .11], ['tubes', .36]] },
  istif: { m: 113, no: 'F515', blocks: [[.24, .7, 0, 9, 5]], gear: [['gun', .85], ['vls', .76], ['pyramid', .57, 17], ['plate', .58], ['funnel', .39], ['ciws', .68], ['ciws', .27], ['heli', .09]] },
  anadolu: { m: 232, no: 'L400', flat: true, ramp: true, blocks: [[.52, .68, 0, 11, 2]], gear: [['mast', .61, 15], ['dome', .65], ['radar', .55], ['jet', .12], ['jet', .24], ['jet', .36], ['jet', .8], ['boat', .08], ['ciws', .02]] },
  daegu: { m: 122, no: '818', blocks: [[.24, .42, 0, 8], [.46, .7, 0, 10, 4]], gear: [['gun', .86], ['vls', .75], ['pyramid', .58, 17], ['funnel', .36], ['ciws', .27], ['heli', .1], ['boat', .45]] },
  sejong: { m: 166, no: '991', blocks: [[.2, .42, 0, 10], [.5, .72, 0, 13, 4]], gear: [['gun', .88], ['vls', .79], ['vls', .16], ['plate', .65], ['mast', .57, 22], ['funnel', .46], ['funnel', .35], ['ciws', .75], ['ciws', .28], ['heli', .06]] },
  moudge: { m: 95, no: '75', blocks: [[.3, .44, 0, 7], [.48, .66, 0, 8, 2]], gear: [['gun', .85], ['lattice', .55, 17], ['mast', .38, 11], ['funnel', .42], ['ciws', .26], ['tubes', .72], ['heli', .1], ['radar', .6]] },
};

const plane = (x: number, y: number) => `M${x - 6} ${y - 1.6}l2.5-.3-.6-2.6h1.7l1.8 2.4h3.400l3.800 1.500-3.800 .7h-8.600z`;

export function ShipArt({ id, c }: { id: string; c: string }) {
  const s = SHIPS[id] ?? SHIPS.burke!;
  // Lengths are compressed so a corvette stays readable next to a carrier.
  const L = 72 + Math.sqrt((s.m - 85) / 252) * 68, x0 = (144 - L) / 2, water = 61;
  const X = (f: number) => x0 + L * f;
  const deck = s.flat ? 43 : 50;
  const top = (f: number) => (s.blocks ?? []).reduce((y, [a, b, base, h]) => (f >= a && f <= b ? Math.min(y, deck - base - h) : y), deck);
  const hull = s.flat
    ? `M${X(0)} ${deck}H${X(1)}L${X(.97)} ${deck + 4}L${X(.93)} ${water + 3}H${X(.04)}L${X(.01)} ${deck + 9}Z`
    : s.bow === 'tumble' ? `M${X(.04)} ${deck}H${X(.94)}L${X(1)} ${water + 3}H${X(.02)}L${X(0)} ${water - 3}Z`
      : `M${X(0)} ${deck + 1}H${X(.66)}L${X(.74)} ${deck - 2}L${X(1)} ${deck - 3}L${X(.9)} ${water + 3}H${X(.05)}L${X(.01)} ${water - 3}Z`;
  return <g stroke={EDGE} strokeWidth=".5" strokeLinejoin="round" strokeLinecap="round" fill={c}>
    {/* superstructure with window rows and doors */}
    {s.blocks?.map(([a, b, base, h, slope = 1], i) => <g key={i}>
      <path d={`M${X(a)} ${deck - base + .5}L${X(a) + Math.max(0, slope) * .5} ${deck - base - h}H${X(b) - Math.abs(slope)}L${X(b)} ${deck - base + .5}Z`} />
      <path d={`M${X(a) + 1} ${deck - base - h + 1}H${X(b) - Math.abs(slope) - .5}`} fill="none" stroke="#fff" opacity=".3" />
      <path d={`M${X(b) - Math.abs(slope) - 7} ${deck - base - h + 2.4}h6`} fill="none" stroke={GLASS} strokeWidth="1.5" strokeDasharray="1.1 .5" />
      {Array.from({ length: Math.floor((X(b) - X(a)) / 7) }, (_, k) => <path key={k} d={`M${X(a) + 3 + k * 7} ${deck - base - .5}v-3h1.6v3`} fill="none" opacity=".55" />)}
    </g>)}
    <path d={hull} />
    <path d={hull} fill="#fff" opacity=".07" stroke="none" />
    <path d={`M${X(.035)} ${water - .5}H${X(.955)}L${X(.9)} ${water + 3}H${X(.05)}Z`} fill={RED} />
    <path d={`M${X(.02)} ${water - .5}H${X(.96)}`} fill="none" strokeWidth=".9" />
    <path d={`M${X(.03)} ${deck + 4}H${X(.93)}`} fill="none" opacity=".35" />
    {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={X(.12 + i * .09)} cy={deck + 6.5} r=".55" fill={DARK} stroke="none" />)}
    {s.flat ? <><path d={`M${X(.02)} ${deck}H${X(.98)}`} fill="none" strokeWidth="1.3" /><path d={`M${X(.05)} ${deck - .1}H${X(.95)}`} fill="none" stroke={PALE} strokeDasharray="3 2" strokeWidth=".4" />
      {[.14, .44, .74].map((f) => <path key={f} d={`M${X(f)} ${deck + 2.5}h${L * .09}v5h${-L * .09}z`} fill={DARK} opacity=".55" />)}</>
      : <path d={`M${X(.01)} ${deck - 1}H${X(.2)}M${X(.74)} ${deck - 4}L${X(.99)} ${deck - 5}${[.02, .08, .14, .2].map((f) => `M${X(f)} ${deck + 1}v-2`).join('')}${[.76, .82, .9, .98].map((f) => `M${X(f)} ${deck - 2.5}v-2.5`).join('')}`} fill="none" strokeWidth=".3" />}
    {s.ramp && <path d={`M${X(.84)} ${deck}Q${X(.93)} ${deck - 1} ${X(1.01)} ${deck - 6}V${deck}Z`} />}

    {s.gear.map(([kind, f, h = 14], i) => {
      const x = X(f), y = top(f);
      return <g key={i}>
        {kind === 'gun' && <><path d={`M${x - 4} ${y}q.5-4.500 4-4.500t4.500 4.500z`} /><path d={`M${x + 3} ${y - 3}l${f < .3 ? -14 : 9} -1.500`} fill="none" stroke={DARK} strokeWidth="1" /></>}
        {kind === 'vls' && <><path d={`M${x - 3.5} ${y}v-1.800h7v1.800z`} /><path d={`M${x - 1.8} ${y - 1.8}v1.800M${x} ${y - 1.8}v1.800M${x + 1.8} ${y - 1.8}v1.800`} fill="none" /></>}
        {kind === 'mast' && <><path d={`M${x - 2.200} ${y}L${x - .8} ${y - h}h1.600L${x + 2.200} ${y}z`} /><path d={`M${x - 5} ${y - h * .62}h10M${x - 3.500} ${y - h * .82}h7M${x} ${y - h}v-6M${x - 5} ${y - h * .62}v-2M${x + 5} ${y - h * .62}v-2`} fill="none" /><ellipse cx={x} cy={y - h - 1} rx="2.600" ry="1.200" /></>}
        {kind === 'pyramid' && <><path d={`M${x - 6} ${y}L${x - 2} ${y - h * .8}h4L${x + 6} ${y}z`} /><path d={`M${x} ${y - h * .8}v${-h * .35}M${x - 3} ${y - h}h6M${x - 1.500} ${y - h * 1.12}h3`} fill="none" /><path d={`M${x - 3} ${y - h * .5}h6v4h-6z`} fill="#59604f" /></>}
        {kind === 'lattice' && <><path d={`M${x - 3.500} ${y}L${x - .7} ${y - h}h1.400L${x + 3.500} ${y}M${x - 2.800} ${y - h * .25}L${x + 1.800} ${y - h * .6}M${x + 2.800} ${y - h * .25}L${x - 1.800} ${y - h * .6}L${x + 1} ${y - h * .85}M${x - 4} ${y - h * .7}h8M${x} ${y - h}v-4`} fill="none" strokeWidth=".6" /><path d={`M${x - 3.500} ${y - h - 1}h7v1.800h-7z`} /></>}
        {kind === 'funnel' && <><path d={`M${x - 4} ${y}L${x - 3} ${y - 8}h5L${x + 4} ${y}z`} /><path d={`M${x - 3.200} ${y - 9.500}h5.400v1.500h-5.400z`} fill={DARK} /><path d={`M${x - 2} ${y - 6}h4M${x - 2.400} ${y - 4}h4.800`} fill="none" /></>}
        {kind === 'radar' && <><path d={`M${x} ${y}v-4`} fill="none" strokeWidth="1.2" /><path d={`M${x - 5} ${y - 8}q5 -1.500 10 0l-1.500 4.500h-7z`} /><path d={`M${x - 3} ${y - 6.500}h6`} fill="none" /></>}
        {kind === 'dome' && <><path d={`M${x - 1.200} ${y}v-2h2.400v2`} /><circle cx={x} cy={y - 4.5} r="3" fill={PALE} /></>}
        {kind === 'ciws' && <><path d={`M${x - 2} ${y}v-2.500h4V${y}z`} /><path d={`M${x - 1.500} ${y - 2.500}q0-3 1.500-3t1.500 3z`} fill={PALE} /><path d={`M${x + 1} ${y - 3}l3.500-1`} fill="none" stroke={DARK} strokeWidth=".9" /></>}
        {kind === 'sam' && <><path d={`M${x - 1.500} ${y}v-2.500h3V${y}z`} /><path d={`M${x - 3} ${y - 4}l7-2.500M${x - 3} ${y - 2.500}l7-2.500`} fill="none" stroke={PALE} strokeWidth="1" /></>}
        {kind === 'tubes' && <><path d={`M${x - 4} ${y - .5}l7-3.500M${x - 1} ${y - .5}l7-3.500`} fill="none" stroke={DARK} strokeWidth="2" /></>}
        {kind === 'heli' && <><path d={`M${x - 7} ${y - 3.500}q3-2.500 7-1.800q3 .8 3 3h-6l-4-.2zM${x - 4} ${y - 2}l-6-2`} fill={DARK} /><path d={`M${x - 10} ${y - 6.500}h16M${x - 2} ${y - 6.500}v1.500M${x - 4} ${y - .5}h5`} fill="none" /></>}
        {kind === 'plate' && <><path d={`M${x - 3} ${y + 4}l1.500-2.500h3l1.500 2.500-1.500 2.500h-3z`} fill="#59604f" /></>}
        {kind === 'jet' && <path d={plane(x, deck - (s.ramp && f > .84 ? 4 : .6))} fill={DARK} />}
        {kind === 'boat' && <path d={`M${x - 4} ${deck - 2.500}h8l-1.500 2.500h-5z`} fill={DARK} />}
      </g>;
    })}
    {s.no && <text x={X(.86)} y={deck + 6} fontSize="4.500" textAnchor="middle" fill={PALE} stroke="none">{s.no}</text>}
    <path d={`M${X(.02)} ${deck}v-8l5 1.500-5 1.500`} fill={PALE} strokeWidth=".3" />
    <path d={`M0 ${water + 1.500}q9-2.500 18 0t18 0 18 0 18 0 18 0 18 0 18 0 18 0V72H0z`} fill={SEA} stroke="none" opacity=".92" />
    <path d={`M${X(.93)} ${water + 1}q4-1 7 2M${X(.03)} ${water + 2}q-6 1-10 3`} fill="none" stroke={PALE} strokeWidth=".8" />
  </g>;
}
