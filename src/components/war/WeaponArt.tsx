import type { ReactNode } from 'react';
import type { Branch } from '../../systems/arsenal/weapons';

/** Drawings made for this game from each type's main features. They are illustrations, not exact plans. */
interface Props { branch: Branch; features?: string; colour?: string; tier?: number }
const DARK = '#1c211d', EDGE = '#10140f';

/** Side view: road wheels, running gear and turret outline differ per type. */
interface TankShape { wheels: number; turret: string; gun?: number; deck?: number; soviet?: boolean; era?: boolean; rws?: boolean; drums?: boolean; slat?: boolean; rack?: boolean; sight?: number; thick?: boolean; smooth?: boolean }
const DOME = 'M37 41C37 32 47 28.5 62 28.5S87 33 91 41Z';
const M1 = 'M27 40L29 30L43 27H74L101 34L97 40Z';
const LEO4 = 'M32 40L33 27.5H79L85 30V40Z';
const LEO6 = 'M31 40L32 27.5H74L100 33.5L86 40Z';
const TANKS: Record<string, TankShape> = {
  t72: { wheels: 6, turret: DOME, soviet: true, era: true, drums: true },
  t80: { wheels: 6, turret: 'M36 41C37 32 49 29 62 29S86 32 93 38L90 41Z', soviet: true, era: true, rws: true },
  t90: { wheels: 6, turret: 'M31 41L33 31L47 28H72L93 35.5L88 41Z', soviet: true, era: true, rws: true, slat: true, sight: 66 },
  t14: { wheels: 7, turret: 'M39 40L41 32L51 30L54 24H68L73 30L91 33L86 40Z', era: true, rws: true, slat: true, sight: 58, smooth: true },
  m60: { wheels: 6, turret: 'M38 40C36 27 48 23.5 64 24.5L86 31L92 40Z', deck: 39, rack: true, sight: 56 },
  sabra: { wheels: 6, turret: 'M33 40L36 26L58 24L96 33L92 40Z', deck: 39, rack: true, era: true, rws: true },
  m1: { wheels: 7, turret: M1, deck: 40, rack: true },
  m1a2: { wheels: 7, turret: M1, deck: 40, rack: true, rws: true, sight: 50, era: true },
  leo1: { wheels: 7, turret: 'M39 40L42 30L56 27.5L78 30L91 40Z', rack: true, sight: 64 },
  leo4: { wheels: 7, turret: LEO4, rack: true, sight: 66 },
  leo6: { wheels: 7, turret: LEO6, gun: 146, rack: true, sight: 60 },
  leo7: { wheels: 7, turret: LEO6, gun: 146, rack: true, sight: 60, rws: true, era: true },
  kf51: { wheels: 7, turret: 'M29 40L31 29L45 25H70L102 34L90 40Z', gun: 145, rws: true, sight: 52, thick: true, era: true },
  amx: { wheels: 5, turret: 'M41 40C42 31 52 27.5 64 28L88 34L86 40Z', sight: 56 },
  leclerc: { wheels: 6, turret: 'M32 40V29L45 26.5H79L96 32V40Z', gun: 145, rack: true, sight: 68 },
  xlr: { wheels: 6, turret: 'M29 40V29L45 26.5H79L98 32V40Z', gun: 145, rws: true, sight: 68, era: true, slat: true },
  chieftain: { wheels: 6, turret: 'M37 40L45 29H66L99 37.5L93 40Z', gun: 144, rack: true, sight: 54 },
  chal2: { wheels: 6, turret: 'M30 40L33 28H73L98 32.5L95 40Z', rack: true, sight: 58 },
  chal3: { wheels: 6, turret: 'M28 40L32 27H72L101 33L94 40Z', gun: 145, rack: true, sight: 52, rws: true, era: true },
  k1: { wheels: 6, turret: 'M34 40L38 29H73L95 34L90 40Z', rack: true, sight: 62 },
  k2: { wheels: 6, turret: 'M28 40L33 29L48 27H80L102 34.5L95 40Z', gun: 146, rack: true, sight: 62, rws: true, era: true },
  altay: { wheels: 7, turret: 'M28 40L33 28L48 26.5H80L100 34L95 40Z', gun: 145, rack: true, sight: 60, rws: true, era: true },
  zt15: { wheels: 5, turret: 'M40 40L43 30H72L90 35L86 40Z', rws: true, rack: true },
  zt96: { wheels: 6, turret: 'M36 40L38 30H72L92 34V40Z', soviet: true, era: true, drums: true },
  zt99: { wheels: 6, turret: 'M30 40L33 30L48 27.5H72L100 36L86 40Z', gun: 145, soviet: true, era: true, rws: true, sight: 58 },
  zulf: { wheels: 6, turret: 'M35 40V28H76L90 33V40Z', rack: true, sight: 60 },
  karrar: { wheels: 6, turret: 'M31 40L33 30L47 27.5H72L97 35L89 40Z', soviet: true, era: true, rws: true, slat: true, sight: 64 },
};

function Tank({ f, c }: { f: string[]; c: string }) {
  const t = TANKS[f[0] ?? ''] ?? TANKS.t72!;
  const deck = t.deck ?? (t.soviet ? 41.5 : 40.5), lift = deck - 41;
  const gunY = (t.turret === DOME || t.soviet ? 34.5 : 33.5) + lift;
  const step = 80 / t.wheels, r = Math.min(t.soviet ? 6.6 : 6, step / 2 - .2);
  const gy = t.turret === DOME || t.soviet ? 34.5 : 33.5, end = t.gun ?? 141, w = t.thick ? 3.8 : 2.8;
  const tiles = (x: number, y: number, n: number) => Array.from({ length: n }, (_, i) => <path key={`${x}-${i}`} d={`M${x + i * 6.2} ${y}h5.2l1.3 4.2h-5.2z`} fill={c} />);
  return <g stroke={EDGE} strokeWidth=".6" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="62" cy="66.5" rx="60" ry="2.2" fill="#000" opacity=".22" stroke="none" />
    {/* track, its links, sprocket (rear), idler (front) and road wheels */}
    <path d="M14 47H108C119 48 118 56 110 58L101 64Q99 66 95 66H27Q23 66 21 64L11 59C4 55 6 48 14 47Z" fill="#23261f" />
    <path d="M14 48.5H108C116 49 116 55 109 57L100 63.5Q98 64.5 95 64.5H27Q24 64.5 22 63L12 58C7 55 8 49 14 48.5Z" fill="none" stroke="#6b6f63" strokeWidth="1.6" strokeDasharray="1.2 1.6" />
    {[[14, 53.5, 4.6], [108, 52.5, 4.2]].map(([x, y, k]) => <g key={x}><circle cx={x} cy={y} r={k} fill={c} /><circle cx={x} cy={y} r={k! * .5} fill="none" stroke={EDGE} strokeDasharray="1 1" /></g>)}
    {Array.from({ length: t.wheels }, (_, i) => { const x = 22 + step * (i + .5); return <g key={i}><circle cx={x} cy={64 - r} r={r} fill="#15170f" /><circle cx={x} cy={64 - r} r={r - 1.3} fill={c} /><circle cx={x} cy={64 - r} r={r * .45} fill="none" /><circle cx={x} cy={64 - r} r="1" fill={DARK} />{[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={x + Math.cos(k * 1.047) * r * .62} cy={64 - r + Math.sin(k * 1.047) * r * .62} r=".45" fill={DARK} stroke="none" />)}<path d={`M${x - r + 2} ${64 - r - 1.500}a${r - 1.500} ${r - 1.500} 0 0 1 ${r - 2} ${-(r - 3.500)}`} fill="none" stroke="#fff" opacity=".35" /></g>; })}
    {/* hull: sloped glacis at the front */}
    <path d={`M8 50L9 ${deck + 1}L22 ${deck - 1}H92L114 ${deck + 6}L111 50Z`} fill={c} />
    <path d={`M9 ${deck + 4}H110`} fill="none" opacity=".5" />
    {/* side skirts */}
    <path d={t.soviet ? 'M12 48H109V52.5q-6 3-12 0t-12 0-12 0-12 0-12 0-12 0-12 0-13 0z' : 'M12 48H109L107 54.5H16z'} fill={c} />
    <path d="M12 48H109V50H12z" fill="#000" opacity=".3" stroke="none" />
    {[28, 43, 58, 73, 88].map((x) => <path key={x} d={`M${x} 48.5v${t.soviet ? 4 : 6}`} fill="none" />)}
    {t.drums && [9, 17].map((x) => <g key={x}><rect x={x} y={deck - 6} width="7.5" height="5.5" rx="2" fill={c} /><path d={`M${x + 2} ${deck - 6}v5.5M${x + 5.5} ${deck - 6}v5.5`} /></g>)}
    {!t.drums && <path d={`M14 ${deck - 1}h12l2-2.5H17zM10 ${deck + 2}h7v4h-7z`} fill={c} />}
    {/* gun: thermal sleeve, bore evacuator, muzzle */}
    <g transform={`translate(0 ${lift})`}>
      <path d={`M84 ${gy - 1}h10v${w + 2}H84z`} fill={c} />
      <path d={`M92 ${gy}H${end}v${w}H92z`} fill={c} />
      {!t.smooth && <rect x={(92 + end) / 2 - 3} y={gy - .9} width="10" height={w + 1.8} rx="1.2" fill={c} />}
      <path d={`M100 ${gy}v${w}M${end - 9} ${gy}v${w}`} /><path d={`M${end - 2.5} ${gy - .5}h2.5v${w + 1}h-2.5z`} fill={DARK} />
      {/* turret with light on top and shadow below */}
      <path d={t.turret} fill={c} />
      <path d={t.turret} fill="#fff" opacity=".08" stroke="none" />
      <path d="M40 39H88v2H40z" fill="#000" opacity=".28" stroke="none" />
      <path d="M44 31H72" fill="none" stroke="#fff" opacity=".3" />
      <path d="M58 30v9M76 31l4 8" fill="none" opacity=".6" />
      {/* cupola, hatch, smoke launchers, antenna */}
      <path d="M48 29v-3q5-2 10 0v3z" fill={c} /><path d="M66 29q3-2.5 8 0z" fill={c} />
      <path d="M71 33l4-1.5M74 35l4-1.5M77 37l4-1.5" stroke={DARK} strokeWidth="1.8" fill="none" />
      <path d="M38 29L31 6" fill="none" strokeWidth=".5" />
      {t.sight && <><path d={`M${t.sight} 28v-6h7v6z`} fill={c} /><path d={`M${t.sight + 4} 23.5h2v3h-2z`} fill="#7fb3c9" /></>}
      {t.rws ? <><path d="M46 26v-5h8v5z" fill={c} /><path d="M54 22h13" stroke={DARK} strokeWidth="1.4" /></> : <path d="M52 26l1-4M49 22h15" stroke={DARK} strokeWidth="1.2" fill="none" />}
      {t.rack && <path d="M31 31h-9v7h10M24 31v7M27 31v7M22 34.5h9" fill="none" />}
      {t.slat && <path d="M33 30h-9v10h9M26 30v10M29 30v10M24 33h8M24 36.5h8" fill="none" />}
      {t.era && (t.soviet ? tiles(65, 32.5, 3) : tiles(62, 34, 3))}
    </g>
    {t.era && t.soviet && tiles(91, deck + .5, 2)}
    {/* light and shade, engine grille, exhaust, tools and lifting eyes */}
    <path d={`M9 ${deck + 1}L22 ${deck - 1}H92L114 ${deck + 6}L92 ${deck + 1.500}H22z`} fill="#fff" opacity=".14" stroke="none" />
    <path d="M10 46.500H111L111 50H9z" fill="#000" opacity=".28" stroke="none" />
    <path d={`M24 ${deck + 1}v3M27 ${deck + 1}v3M30 ${deck + 1}v3M33 ${deck + 1}v3`} fill="none" />
    <path d={`M5 ${deck + 2}h4v3H5z`} fill={DARK} />
    <path d={`M42 ${deck + 2.500}h22M62 ${deck + 1}v3`} fill="none" stroke={DARK} strokeWidth="1" />
    <circle cx="96" cy={deck + 3} r="1" fill="none" /><circle cx="111" cy={deck + 7} r="1.200" fill="none" />
    {(f[0] === 'leo6' || f[0] === 'leo7' || f[0] === 'kf51') && <g transform={`translate(0 ${lift})`}><path d="M84 28.500L103 34L86 40L91 34Z" fill={c} /><path d="M84 28.500L103 34L91 34Z" fill="#fff" opacity=".18" stroke="none" /></g>}
    {(f[0] === 'm1' || f[0] === 'm1a2') && <path d={`M34 ${33 + lift}h20v5H32zM78 ${28 + lift}l19 7-4 4z`} fill="none" opacity=".7" />}
    {(f[0] === 'chal2' || f[0] === 'chal3' || f[0] === 'k2' || f[0] === 'altay') && <path d={`M80 ${28.500 + lift}l4 11M36 ${33 + lift}h18v6`} fill="none" opacity=".7" />}
    <g transform={`translate(0 ${lift})`} fill={DARK} strokeWidth=".3">{[0, 1, 2, 3].map((i) => <circle key={i} cx={74 + i * 2.6} cy={32 + i * .9} r="1.100" />)}{[44, 56, 68].map((x) => <circle key={x} cx={x} cy="39" r=".5" />)}</g>
    {/* headlight, tow hook and camouflage */}
    <circle cx="103" cy={deck + 1} r="1.3" fill="#e8e2b8" />
    <g stroke="none">
      <path d={`M20 ${deck}q9 1 16 0q3 6-5 8q-9 1-11-8zM64 ${deck}q11-1 16 4q-2 5-9 4q-8-2-7-8zM95 ${deck + 3}l12 4-4 4q-8-1-8-8zM47 ${31 + lift}q9-4 15 1q1 6-7 7q-9-1-8-8zM76 ${32 + lift}q8 0 12 3l-6 4q-6-1-6-7z`} fill="#4d3b28" opacity=".55" />
      <path d={`M36 ${deck + 1}q8 3 13 0q2 5-5 7q-7 0-8-7zM82 ${deck}q7 0 11 3l-7 3zM62 ${30 + lift}q8-2 12 2l-5 3q-6 0-7-5zM110 ${gunY}h9v2.800h-9zM126 ${gunY}h7v2.800h-7z`} fill="#161b12" opacity=".45" />
      <path d={`M28 ${51}q8-2 12 3h-12zM58 49q9 0 12 5H60zM90 49q8 0 10 3l-6 3z`} fill="#4d3b28" opacity=".5" />
    </g>
  </g>;
}

/** Top view outlines: [x, half width] from nose (right) to tail, mirrored. */
type P = [number, number];
interface JetShape { outline: P[]; twin?: boolean; canard?: number }
const FLANKER: P[] = [[142, 0], [122, 3], [104, 5], [84, 11], [58, 33], [46, 33], [47, 14], [36, 14], [18, 27], [11, 25], [20, 12], [10, 10], [10, 3], [2, 1]];
const STEALTH: P[] = [[141, 0], [118, 5], [102, 10], [90, 11], [62, 32], [52, 32], [45, 15], [36, 15], [22, 26], [12, 22], [22, 10], [12, 8], [14, 0]];
const F35: P[] = [[138, 0], [123, 6], [104, 11], [88, 12], [64, 31], [53, 31], [48, 15], [38, 14], [24, 25], [16, 23], [22, 9], [14, 6], [14, 0]];
const F16: P[] = [[141, 0], [124, 3], [106, 4], [96, 5], [74, 9], [52, 28], [42, 29], [43, 9], [34, 8], [22, 19], [14, 19], [18, 6], [10, 5], [10, 0]];
const JETS: Record<string, JetShape> = {
  f16: { outline: F16 }, fa50: { outline: F16 }, f35: { outline: F35 },
  f22: { outline: STEALTH, twin: true }, kaan: { outline: STEALTH, twin: true }, kf21: { outline: STEALTH, twin: true },
  f15: { twin: true, outline: [[141, 0], [122, 4], [101, 5], [96, 12], [80, 13], [52, 32], [42, 32], [45, 14], [34, 14], [18, 26], [10, 25], [16, 12], [8, 10], [8, 0]] },
  mig29: { twin: true, outline: [[141, 0], [122, 3], [104, 5], [80, 11], [55, 29], [45, 29], [46, 13], [36, 13], [20, 24], [13, 22], [20, 12], [8, 9], [8, 2], [22, 0]] },
  su35: { twin: true, outline: FLANKER }, su30: { twin: true, outline: FLANKER, canard: 92 },
  su57: { twin: true, outline: [[142, 0], [116, 4], [100, 12], [86, 13], [58, 32], [48, 31], [42, 15], [32, 15], [16, 27], [12, 23], [22, 11], [12, 9], [18, 2], [4, 0]] },
  typhoon: { twin: true, canard: 108, outline: [[141, 0], [120, 3], [100, 5], [88, 8], [34, 30], [26, 30], [28, 8], [14, 6], [14, 0]] },
  rafale: { twin: true, canard: 92, outline: [[141, 0], [118, 3], [96, 6], [80, 8], [58, 19], [34, 29], [26, 29], [30, 9], [16, 6], [16, 0]] },
  mirage: { outline: [[143, 0], [118, 3], [96, 5], [80, 7], [24, 31], [18, 30], [27, 7], [14, 5], [14, 0]] },
  tornado: { twin: true, outline: [[141, 0], [118, 4], [96, 6], [82, 10], [56, 31], [48, 31], [59, 10], [38, 9], [18, 24], [11, 23], [20, 7], [10, 5], [10, 0]] },
  j10: { canard: 92, outline: [[141, 0], [118, 4], [92, 6], [45, 29], [35, 29], [36, 8], [22, 15], [16, 14], [18, 5], [12, 4], [12, 0]] },
  j20: { twin: true, canard: 96, outline: [[143, 0], [120, 4], [104, 7], [84, 9], [48, 28], [38, 27], [40, 13], [32, 12], [18, 22], [12, 19], [18, 8], [12, 4], [12, 0]] },
  harrier: { outline: [[132, 0], [120, 4], [100, 8], [86, 9], [56, 31], [48, 31], [58, 9], [38, 6], [24, 20], [18, 19], [24, 5], [10, 3], [10, 0]] },
  f5: { twin: true, outline: [[141, 0], [116, 3], [90, 5], [76, 7], [62, 26], [54, 26], [52, 7], [34, 7], [24, 18], [17, 18], [22, 6], [14, 5], [14, 0]] },
};

function Jet({ f, c }: { f: string[]; c: string }) {
  const { outline, twin, canard } = JETS[f[0] ?? ''] ?? JETS.f16!;
  const shape = 'M' + [...outline.map(([x, y]) => `${x} ${36 - y}`), ...[...outline].reverse().map(([x, y]) => `${x} ${36 + y}`)].join('L') + 'Z';
  const tip = outline.reduce((a, b) => (b[1] > a[1] ? b : a));
  return <g stroke={EDGE} strokeWidth=".6" strokeLinejoin="round" strokeLinecap="round" fill={c}>
    <path d={shape} />
    <path d={shape} fill="#fff" opacity=".06" stroke="none" />
    {[1, -1].map((m) => <g key={m} transform={`matrix(1 0 0 ${m} 0 36)`}>
      {canard && <path d={`M${canard + 6} -5L${canard - 8} -17h-5l3 12z`} />}
      {/* wing-tip missile, under-wing missile and flap lines */}
      <path d={`M${tip[0] - 8} ${-tip[1] - 1.5}h16l4 1-4 1h-16z`} fill="#cfd3c8" />
      <path d={`M${tip[0] + 8} ${-tip[1] * .6 - 1}h15l4 1-4 1h-15z`} fill="#cfd3c8" />
      <path d={`M${tip[0] + 2} ${-tip[1] + 4}L${tip[0] - 4} -9M34 -9H72M96 -5L112 -3`} fill="none" opacity=".55" />
      <path d="M92 -5q-9 -5 -20 -3v4z" fill={DARK} opacity=".55" />
      {/* vertical fin seen from above */}
      {twin && <path d="M42 -7L18 -13h-5l14 6z" fill="#000" opacity=".38" />}
      <path d={twin ? 'M14 -8H4v6h10z' : 'M16 -4H6v4h10z'} fill={DARK} />
    </g>)}
    {!twin && <path d="M48 36H18l-6-1" fill="none" stroke={DARK} strokeWidth="1" opacity=".6" />}
    <path d="M124 36q-6-4.5-22-3.5v7q16 1 22-3.500z" fill="#7fb3c9" />
    <path d="M108 34.500q7 0 11 1.500" stroke="#fff" fill="none" opacity=".7" />
    <path d="M136 36h7" fill="none" />
    <path d="M46 30q14 2 20 6t-14 8q-10-5-6-14z" fill="#000" opacity=".16" stroke="none" />
  </g>;
}

const G = { stroke: EDGE, strokeWidth: .6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const RED = '#8f4334', SEA = '#2d648f', GLASS = '#7fb3c9', PALE = '#cfd3c8';

const Wheel = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) =>
  <g><circle cx={x} cy={y} r={r} fill="#15170f" /><circle cx={x} cy={y} r={r * .55} fill={c} /><circle cx={x} cy={y} r={r * .2} fill={DARK} /></g>;

/** Military truck facing right, with room for a load behind the cab. */
const Truck = ({ c, wheels }: { c: string; wheels: number[] }) => <g>
  <ellipse cx="70" cy="66" rx="66" ry="2" fill="#000" opacity=".22" stroke="none" />
  <path d="M8 49H112v6H8z" fill={DARK} />
  <path d="M104 52V34H122L133 45L135 56H104z" fill={c} /><path d="M108 37h12l8 8h-20z" fill={GLASS} /><path d="M117 37v18" fill="none" />
  <circle cx="133" cy="51" r="1.3" fill="#e8e2b8" />
  {wheels.map((x) => <Wheel key={x} x={x} y={57} r={8} c={c} />)}
</g>;

const Tracks = ({ c }: { c: string }) => <g>
  <ellipse cx="62" cy="66" rx="60" ry="2" fill="#000" opacity=".22" stroke="none" />
  <path d="M12 49H108q11 2 2 10l-11 7H26L11 59q-6-8 1-10z" fill="#23261f" />
  {[26, 40, 54, 68, 82, 96].map((x) => <Wheel key={x} x={x} y={59} r={6} c={c} />)}
  <path d="M8 50l3-8h96l8 8z" fill={c} />
</g>;

const Sea = ({ y }: { y: number }) => <path d={`M0 ${y}q9-3 18 0t18 0 18 0 18 0 18 0 18 0 18 0 18 0V70H0z`} fill={SEA} stroke="none" />;

function Ship({ f, c }: { f: string[]; c: string }) {
  const kind = f[0] || 'frigate';
  if (kind === 'carrier' || kind === 'assault') return <g {...G} fill={c}>
    <path d="M6 42H136L126 58H16z" /><path d="M9 55H129L126 60H16z" fill={RED} />
    <path d="M2 37H132L142 33V39L134 43H4z" /><path d="M8 40H128" fill="none" stroke={PALE} strokeDasharray="4 3" />
    <path d="M82 37V24H104V37zM86 24V16H98V24z" /><path d="M85 27h16M88 19h8" stroke={GLASS} strokeWidth="1.6" fill="none" />
    <path d="M92 16V4M86 8H98M88 12H96" fill="none" /><ellipse cx="92" cy="5" rx="5" ry="1.6" /><path d="M100 24l3-6h4v19h-3z" />
    {[14, 32, 50, 66, 112].map((x) => <path key={x} d={`M${x} 36l5-2 3-4h2l-1 4h6l2 2z`} fill={DARK} />)}
    {[24, 48, 72, 96].map((x) => <circle key={x} cx={x} cy="48" r="1.2" fill={DARK} />)}
    <Sea y={60} />
  </g>;
  const big = kind === 'destroyer', x0 = kind === 'corvette' ? 24 : big ? 4 : 10;
  return <g {...G} fill={c}>
    <path d={`M${x0} 47H104L142 41L128 61H${x0 + 6}z`} /><path d={`M${x0 + 4} 56H131L128 61H${x0 + 6}z`} fill={RED} />
    <path d={`M${x0 + 2} 47V44H${x0 + 24}`} fill="none" strokeDasharray="1 2" />
    <path d={`M${x0 + 26} 47V37H58V47zM64 47V32H88L94 39V47z`} /><path d={`M${x0 + 28} 38v8M68 36H84`} fill="none" />
    <path d="M70 34h16" stroke={GLASS} strokeWidth="2" fill="none" />
    <path d="M72 41l3-2h4l3 2-3 3h-4z" fill={DARK} opacity=".55" />
    <path d="M48 37l2-10h8l1 10z" /><path d="M50 27h8v2h-8z" fill={DARK} />
    <path d="M75 32l3-20h4l4 20zM72 22H90M76 16H86M80 12V4" fill="none" strokeWidth="1.1" /><ellipse cx="80" cy="10" rx="4" ry="3" />
    <path d="M98 47q0-7 7-7t7 7z" /><path d="M110 42L126 39v2l-15 3z" />
    {big && <><path d="M92 47v-5h5v5zM34 37l2-8h8v8z" /><circle cx="40" cy="26" r="3" /></>}
    {[96, 114, 118].map((x) => <path key={x} d={`M${x} 46h3`} stroke={DARK} strokeWidth="1.6" />)}
    <text x="116" y="54" fontSize="6" fill={PALE} stroke="none">{kind === 'corvette' ? '3' : big ? '9' : '7'}1</text>
    <Sea y={60} />
  </g>;
}

/** Side view. Hull, sail, tail and propulsion follow each class. */
interface SubShape { len: number; h: number; sail: [at: number, width: number, height: number, lean: number]; planes?: boolean; x?: boolean; jet?: boolean; hump?: [from: number, to: number, height: number]; hatches?: number; vls?: number; pod?: boolean; arrays?: number; fillet?: boolean; chin?: boolean }
const SUBS: Record<string, SubShape> = {
  kilo: { len: 106, h: 10.5, sail: [.52, 24, 11, 3] },
  lada: { len: 108, h: 8.5, sail: [.58, 17, 13, 2], fillet: true },
  akula: { len: 132, h: 10, sail: [.55, 30, 8, 9], pod: true, fillet: true },
  yasen: { len: 138, h: 9.5, sail: [.66, 27, 9, 7], vls: 5, fillet: true, chin: true },
  borei: { len: 140, h: 10, sail: [.68, 22, 12, 9], hump: [.3, .66, 5], hatches: 8, jet: true },
  la: { len: 134, h: 8.5, sail: [.66, 15, 16, 1], planes: true, vls: 3 },
  seawolf: { len: 124, h: 11.5, sail: [.66, 19, 13, 1], jet: true, fillet: true, arrays: 3 },
  virginia: { len: 132, h: 9.5, sail: [.66, 18, 13, 1], jet: true, vls: 2, arrays: 3 },
  ohio: { len: 140, h: 10.5, sail: [.74, 14, 15, 1], planes: true, hump: [.2, .7, 3], hatches: 12 },
  columbia: { len: 142, h: 10.5, sail: [.74, 16, 14, 2], x: true, jet: true, hump: [.22, .7, 3], hatches: 8, arrays: 3 },
  t206: { len: 82, h: 7.5, sail: [.52, 16, 11, 2], chin: true },
  t209: { len: 96, h: 8, sail: [.54, 17, 14, 1] },
  t214: { len: 104, h: 8.5, sail: [.56, 21, 13, 2] },
  t212: { len: 100, h: 9, sail: [.6, 20, 13, 6], x: true, planes: true, fillet: true },
  agosta: { len: 108, h: 8, sail: [.52, 22, 13, 2], chin: true },
  rubis: { len: 110, h: 9, sail: [.6, 17, 14, 1], planes: true },
  suffren: { len: 124, h: 10, sail: [.62, 23, 11, 6], x: true, jet: true, fillet: true },
  triomphant: { len: 138, h: 10.5, sail: [.72, 18, 13, 4], planes: true, jet: true, hump: [.34, .7, 4], hatches: 8 },
  yuan: { len: 112, h: 9, sail: [.55, 20, 14, 7], fillet: true },
  t093: { len: 130, h: 9.5, sail: [.62, 22, 12, 4], planes: true, hump: [.4, .6, 3], hatches: 4, arrays: 3 },
  t094: { len: 138, h: 9.5, sail: [.68, 20, 13, 3], planes: true, hump: [.28, .66, 7], hatches: 6 },
  trafalgar: { len: 118, h: 9.5, sail: [.6, 21, 11, 2], jet: true, chin: true },
  astute: { len: 132, h: 11, sail: [.62, 29, 11, 4], x: true, jet: true, arrays: 4 },
  vanguard: { len: 138, h: 11, sail: [.72, 17, 14, 2], jet: true, hump: [.32, .7, 4], hatches: 8 },
  dosan: { len: 116, h: 9, sail: [.62, 24, 12, 4], x: true, vls: 3 },
  ghadir: { len: 66, h: 6.5, sail: [.52, 14, 8, 3] },
  fateh: { len: 84, h: 7.5, sail: [.54, 18, 11, 6], x: true, chin: true },
};

function Sub({ f, c }: { f: string[]; c: string }) {
  const t = SUBS[f[0] ?? ''] ?? SUBS.kilo!;
  const cy = 49, h = t.h, x0 = 74 - t.len / 2, x1 = x0 + t.len, L = t.len;
  const hull = `M${x0} ${cy}C${x0 + L * .12} ${cy - h * .25} ${x0 + L * .24} ${cy - h} ${x0 + L * .42} ${cy - h}H${x1 - h * 1.7}C${x1 - h * .5} ${cy - h} ${x1} ${cy - h * .6} ${x1} ${cy}S${x1 - h * .7} ${cy + h} ${x1 - h * 1.9} ${cy + h}H${x0 + L * .42}C${x0 + L * .24} ${cy + h} ${x0 + L * .12} ${cy + h * .25} ${x0} ${cy}Z`;
  const [at, sw, sh, lean] = t.sail, sx = x0 + L * at - sw / 2, top = cy - h - sh;
  const sail = `M${sx} ${cy - h + 1}L${sx + lean * .3} ${top + 1.5}q1-1.500 3-1.500H${sx + sw - lean - 2}q2 0 2.500 2L${sx + sw} ${cy - h + 1}Z`;
  const fin = t.x ? `M${x0 + 16} ${cy - h * .35}L${x0 + 3} ${cy - h - 6}h6L${x0 + 25} ${cy - h * .65}ZM${x0 + 16} ${cy + h * .35}L${x0 + 3} ${cy + h + 6}h6L${x0 + 25} ${cy + h * .65}Z`
    : `M${x0 + 10} ${cy - 2}L${x0 + 7} ${cy - h - 5}h8L${x0 + 23} ${cy - h * .6}ZM${x0 + 10} ${cy + 2}L${x0 + 7} ${cy + h + 3}h8L${x0 + 23} ${cy + h * .6}Z`;
  return <g {...G} fill="#3d4547">
    <path d="M0 15q9-3 18 0t18 0 18 0 18 0 18 0 18 0 18 0 18 0V72H0z" fill={SEA} opacity=".38" stroke="none" />
    <path d={fin} />
    {t.pod && <ellipse cx={x0 + 10} cy={cy - h - 6} rx="9" ry="3" />}
    {t.jet ? <><path d={`M${x0 - 4} ${cy - 6}h9v12h-9z`} /><path d={`M${x0 - 1} ${cy - 6}v12M${x0 + 2} ${cy - 6}v12`} fill="none" stroke="#8b9496" /></>
      : <><path d={`M${x0 - 1} ${cy}c-6-2-4-9-1-9s3 6 1 9c2 3 2 9-1 9s-5-7 1-9z`} fill="#a58a4e" /><circle cx={x0} cy={cy} r="1.5" fill="#a58a4e" /></>}
    {t.hump && <path d={`M${x0 + L * t.hump[0] - 7} ${cy - h + 1}q4-${t.hump[2] + 1} 10-${t.hump[2] + 1}H${x0 + L * t.hump[1]}l4 ${t.hump[2] + 1}z`} />}
    <path d={hull} />
    {/* red anti-fouling paint below the waterline, light along the back */}
    <path d={`M${x0 + L * .14} ${cy + h * .38}C${x0 + L * .26} ${cy + h} ${x0 + L * .34} ${cy + h} ${x0 + L * .42} ${cy + h}H${x1 - h * 1.9}Q${x1 - h} ${cy + h} ${x1 - h * .4} ${cy + h * .42}Z`} fill={RED} />
    <path d={`M${x0 + L * .34} ${cy - h + 2}H${x1 - h * 1.5}q${h} 0 ${h * 1.2} ${h * .5}`} fill="none" stroke="#c9d2d4" strokeWidth="1.3" opacity=".45" />
    <path d={`M${x0 + L * .16} ${cy}H${x1 - 3}`} fill="none" opacity=".35" />
    {t.hatches && Array.from({ length: t.hatches }, (_, i) => { const [a, b, up] = t.hump!; const x = x0 + L * a + 4 + i * ((L * (b - a) - 8) / (t.hatches! - 1)); return <path key={i} d={`M${x - 1.8} ${cy - h - up + 1.5}h3.600v${up + 1}`} fill="none" stroke="#9aa3a5" strokeWidth=".5" />; })}
    {t.vls && Array.from({ length: t.vls }, (_, i) => <rect key={i} x={sx - (t.planes ? -sw - 6 - i * 6 : 8 + i * 6)} y={cy - h + .8} width="4" height="2.200" fill="#1c2224" />)}
    {t.arrays && Array.from({ length: t.arrays }, (_, i) => <rect key={i} x={x0 + L * .36 + i * 17} y={cy - 1.500} width="10" height="3.500" rx="1" fill="#565f61" />)}
    {t.fillet && <path d={`M${sx - 6} ${cy - h + .5}l7-4v4zM${sx + sw - .5} ${cy - h - 3}l6 3.500h-6z`} stroke="none" />}
    <path d={sail} />
    <path d={`M${sx + 3} ${top + 4}h${sw - lean - 6}`} fill="none" stroke={GLASS} strokeDasharray="1.500 1.500" />
    <path d={`M${sx + sw * .35} ${top}v-9h3M${sx + sw * .5} ${top}v-6M${sx + sw * .66} ${top}v-4`} fill="none" />
    {t.planes && <path d={`M${sx + sw * .2} ${top + sh * .45}h${sw * .85}l-3 2.600h-${sw * .7}z`} />}
    <path d={`M${x1 - 26} ${cy + h * .2}h12l-3 3h-10z`} fill="#565f61" />
    {t.chin && <path d={`M${x1 - 18} ${cy + h - .5}q7 5 14-1z`} />}
    {[0, 1, 2].map((i) => <circle key={i} cx={x1 - 4 - i * 4} cy={cy - 2} r=".9" fill="#0d1011" />)}
  </g>;
}

function Artillery({ f, c }: { f: string[]; c: string }) {
  const kind = f[0] || 'spg';
  if (kind === 'grad' || kind === 'smerch') {
    const big = kind === 'smerch';
    return <g {...G} fill={c}>
      <Truck c={c} wheels={big ? [20, 39, 88, 116] : [24, 44, 116]} />
      <path d="M40 49l8-11h18l4 11z" />
      <g transform="rotate(-13 52 36)">
        {(big ? [0, 1, 2] : [0, 1, 2, 3]).map((i) => { const h = big ? 6 : 4.2, y = 20 + i * h; return <g key={i}><path d={`M${big ? 14 : 26} ${y}H${big ? 108 : 88}v${h - .6}H${big ? 14 : 26}z`} /><ellipse cx={big ? 108 : 88} cy={y + (h - .6) / 2} rx="1.4" ry={(h - .6) / 2} fill={DARK} /></g>; })}
        <path d="M38 19v19M70 19v19" fill="none" strokeWidth="1.4" />
      </g>
    </g>;
  }
  if (kind === 'himars' || kind === 'mlrs') return <g {...G} fill={c}>
    {kind === 'himars' ? <Truck c={c} wheels={[24, 46, 116]} /> : <><Tracks c={c} /><path d="M88 42V31h18l9 11z" /><path d="M93 34h11l5 6H93z" fill={GLASS} /></>}
    <path d="M44 49l6-9h14l4 9z" />
    <g transform="rotate(-20 56 34)"><path d="M22 22h62v18H22z" /><path d="M22 31h62M38 22v18M68 22v18" fill="none" />
      {[25, 31, 36].map((y) => <g key={y}><circle cx="80" cy={y} r="2.2" fill={DARK} /></g>)}</g>
  </g>;
  if (kind === 'caesar') return <g {...G} fill={c}>
    <Truck c={c} wheels={[24, 46, 116]} />
    <path d="M26 49V40h20l6 9zM70 49V40h30v9z" />{[74, 80, 86, 92].map((x) => <path key={x} d={`M${x} 42v5`} fill="none" />)}
    <g transform="rotate(-19 40 38)"><path d="M30 35h26v8H30z" /><path d="M50 37H134v3.500H50z" /><path d="M132 35.500h8v6.500h-8z" fill={DARK} /></g>
    <path d="M14 49L6 66h8l6-16z" fill={DARK} />
  </g>;
  const long = kind === 'spg2';
  return <g {...G} fill={c}>
    <Tracks c={c} />
    <path d={long ? 'M16 42V24L26 21H74L88 30V42z' : 'M22 42L24 26L34 23H70L86 32L84 42z'} />
    <path d="M30 27h18v11H30zM56 24q5-4 10 0z" fill="none" /><path d="M60 23l1-5M58 18h14" fill="none" stroke={DARK} strokeWidth="1.3" />
    <g transform="rotate(-9 82 33)"><path d="M80 29h14v8H80z" /><path d={`M92 31H${long ? 142 : 132}v3.6H92z`} /><path d="M104 30h10v5.600h-10z" /><path d={`M${long ? 137 : 127} 29.500h7v6.600h-7z`} fill={DARK} /></g>
    <path d="M38 24L31 6" fill="none" strokeWidth=".5" />
  </g>;
}

/** A body of revolution pointing right, with its nose and tail fins. */
const Rocket = ({ c, x, y, len, r, nose = RED }: { c: string; x: number; y: number; len: number; r: number; nose?: string }) => <g>
  <path d={`M${x} ${y - r}H${x + len}v${2 * r}H${x}z`} fill={c} />
  <path d={`M${x + len} ${y - r}q${r * 4} 0 ${r * 4.5} ${r}q${-r * .5} ${r} ${-r * 4.5} ${r}z`} fill={nose} />
  <path d={`M${x} ${y - r}l-4 ${-r}h7l7 ${r}zM${x} ${y + r}l-4 ${r}h7l7 ${-r}z`} fill={c} />
  <path d={`M${x} ${y - r * .5}h-4v${r}h4M${x + len * .3} ${y - r}v${2 * r}M${x + len * .72} ${y - r}v${2 * r}`} fill={DARK} />
  <path d={`M${x + 2} ${y - r * .45}H${x + len}`} stroke="#fff" opacity=".35" fill="none" />
</g>;

const FLAME = ({ x, y }: { x: number; y: number }) => <g stroke="none"><path d={`M${x} ${y - 4}q-16 1-22 4 6 3 22 4z`} fill="#e08a3c" /><path d={`M${x} ${y - 2}q-9 0-13 2 4 2 13 2z`} fill="#f6dc8b" /></g>;
/** An 8x8 launcher vehicle with a flat bed, cab at the front. */
const Tel = ({ c, boxed }: { c: string; boxed?: boolean }) => <g>
  <ellipse cx="72" cy="68" rx="68" ry="2" fill="#000" opacity=".22" stroke="none" />
  <path d="M6 52H116v6H6z" fill={DARK} />
  {boxed ? <><path d="M6 36H104v18H6z" fill={c} /><path d="M24 36v18M44 36v18M64 36v18M84 36v18" fill="none" opacity=".45" /></> : <path d="M6 48H112v6H6z" fill={c} />}
  <path d="M108 56V38l5-4h19l6 9 2 13z" fill={c} /><path d="M113 37h8v7h-9zM124 37h7l5 7h-12z" fill={GLASS} /><path d="M108 49h31" fill="none" opacity=".5" />
  <circle cx="137" cy="52" r="1.200" fill="#e8e2b8" />
  {[19, 39, 92, 118].map((x) => <Wheel key={x} x={x} y={59} r={8.500} c={c} />)}
</g>;
/** Body of a missile pointing right: ogive or cone nose, tail fins and panel lines. */
const Body = ({ x, y, len, r, fill, nose = 'ogive', tip = fill, fins = 1 }: { x: number; y: number; len: number; r: number; fill: string; nose?: 'ogive' | 'cone' | 'round' | 'chisel'; tip?: string; fins?: number }) => {
  const n = x + len;
  const head = nose === 'cone' ? `M${n} ${y - r}L${n + r * 4} ${y}L${n} ${y + r}Z` : nose === 'round' ? `M${n} ${y - r}q${r * 2} 0 ${r * 2} ${r}t${-r * 2} ${r}z`
    : nose === 'chisel' ? `M${n} ${y - r}l${r * 2.6} ${r * .5}v${r * .6}l${-r * 2.6} ${r * .9}z` : `M${n} ${y - r}q${r * 2.6} 0 ${r * 4.6} ${r}q${-r * 2} ${r} ${-r * 4.6} ${r}z`;
  return <g>
    {fins > 0 && <path d={`M${x + 1} ${y - r}l${-3 * fins} ${-r * 1.3 * fins}h${6 * fins}l${6 * fins} ${r * 1.3 * fins}zM${x + 1} ${y + r}l${-3 * fins} ${r * 1.3 * fins}h${6 * fins}l${6 * fins} ${-r * 1.3 * fins}z`} fill={fill} />}
    <path d={`M${x} ${y - r}H${n}v${r * 2}H${x}z`} fill={fill} />
    <path d={head} fill={tip} />
    <path d={`M${x - 3} ${y - r * .6}h3v${r * 1.2}h-3z`} fill={DARK} />
    <path d={`M${x + len * .22} ${y - r}v${r * 2}M${x + len * .55} ${y - r}v${r * 2}M${x + len * .8} ${y - r}v${r * 2}`} fill="none" opacity=".55" />
    <path d={`M${x + 2} ${y - r * .5}H${n}`} fill="none" stroke="#fff" opacity=".5" />
    <path d={`M${x} ${y + r * .55}H${n}`} fill="none" stroke="#000" opacity=".2" strokeWidth={r * .5} />
  </g>;
};

function Missile({ f, c }: { f: string[]; c: string }) {
  const kind = f[0] || 'tomahawk';
  const white = '#dfe2d9', grey = '#9aa19a';
  const lift = (deg: number, children: ReactNode, x = 14, y = 46) => <g transform={`rotate(${-deg} ${x} ${y})`}>{children}</g>;
  /** Raised launchers need headroom: the whole vehicle is drawn a little smaller. */
  const fit = (children: ReactNode) => <g {...G}><g transform="translate(14 13.6) scale(.8)">{children}</g></g>;
  const rail = (x: number, len: number) => <path d={`M${x} 46h${len}v3h${-len}z`} fill={DARK} />;
  if (kind === 'scud') return fit(<><Tel c={c} /><path d="M42 50l12-13h5l-4 13z" fill={DARK} />
    {lift(21, <>{rail(12, 100)}<Body x={16} y={40} len={82} r={5.500} fill={c} tip={c} /><path d="M60 34.500v11M64 34.500v11" fill="none" /></>)}</>);
  if (kind === 'iskander') return fit(<><Tel c={c} boxed /><path d="M22 36l-8-13h6l12 13zM98 36l10-11h5l-7 11z" fill={c} />
    {lift(24, <>{[0, 7].map((d) => <Body key={d} x={20 + d} y={36 - d} len={62} r={3.800} fill={d ? '#7d857a' : white} nose="cone" tip={d ? DARK : grey} fins={.8} />)}</>, 20, 38)}</>);
  if (kind === 'atacms') return fit(<><Tracks c={c} /><path d="M90 42V30h19l9 12z" fill={c} /><path d="M94 33h13l6 7H94z" fill={GLASS} />
    {lift(24, <><path d="M18 27h58v17H18z" fill={c} /><path d="M22 30h50v11H22zM38 27v17M56 27v17" fill="none" opacity=".6" /><Body x={84} y={35} len={30} r={3.800} fill={white} tip={grey} fins={.8} /><FLAME x={82} y={35} /></>, 30, 42)}</>);
  if (kind === 'df15') return fit(<><Tel c={c} />
    {lift(18, <>{rail(10, 102)}<Body x={13} y={40} len={78} r={5} fill={white} nose="cone" tip={c} /><path d="M97 37l-3-5 8 6.500M97 43l-3 5 8-6.500" fill={white} /></>)}</>);
  if (kind === 'df17') return fit(<><Tel c={c} />
    {lift(18, <>{rail(10, 102)}<Body x={13} y={41} len={70} r={5.500} fill={white} nose="round" fins={.9} />
      <path d="M78 36L128 39l-46 6-8-3z" fill="#3b4040" /><path d="M84 36l-8-8h8l16 9z" fill="#3b4040" /><path d="M84 39H118" fill="none" stroke="#fff" opacity=".4" /></>)}</>);
  if (kind === 'df21') return fit(<><Tel c={c} />
    {lift(30, <><rect x="12" y="30" width="108" height="15" rx="7" fill={c} /><path d="M24 30v15M42 30v15M90 30v15M108 30v15" fill="none" strokeWidth="1.400" /><ellipse cx="119" cy="37.500" rx="2.500" ry="6.500" fill={DARK} /><path d="M20 33.500h90" fill="none" stroke="#fff" opacity=".35" /></>, 16, 44)}
    <path d="M56 50l8-20h4l-2 20z" fill={DARK} /></>);
  if (kind === 'hyunmoo') return fit(<><Tel c={c} />
    {lift(52, <>{[0, 11].map((d) => <g key={d}><rect x="40" y={30 + d} width="54" height="10" rx="1.500" fill={c} /><path d={`M46 ${30 + d}v10M62 ${30 + d}v10M78 ${30 + d}v10`} fill="none" opacity=".6" /><rect x="94" y={31 + d} width="3" height="8" fill={DARK} /></g>)}</>, 42, 46)}</>);
  if (kind === 'bora') return fit(<><Truck c={c} wheels={[20, 40, 116]} />
    {lift(27, <>{[0, 9].map((d) => <g key={d}><rect x="14" y={28 + d} width="86" height="8" rx="4" fill={d ? c : '#77734f'} /><path d={`M28 ${28 + d}v8M60 ${28 + d}v8M86 ${28 + d}v8`} fill="none" /><ellipse cx="99" cy={32 + d} rx="1.800" ry="3.500" fill={DARK} /></g>)}</>, 20, 45)}
    <path d="M44 49l10-10 6 10z" fill={DARK} /></>);
  if (kind === 'shahab') return fit(<><Truck c={c} wheels={[20, 40, 62, 116]} />
    {lift(20, <>{rail(10, 100)}<Body x={14} y={39} len={70} r={6.500} fill="#8a9066" nose="round" /><path d="M93 32.500l14 2.500v8l-14 2.500z" fill={white} /><path d="M107 35l17 4-17 4z" fill="#8a9066" /></>)}</>);
  if (kind === 'fattah') return <g {...G}><FLAME x={14} y={38} />
    <Body x={18} y={38} len={66} r={7} fill={white} nose="round" fins={1.200} />
    <path d="M90 31h6v14h-6z" fill={DARK} /><path d="M96 33l34 5-34 5z" fill="#4a5048" /><path d="M100 33.500l-6-9h6l10 11zM100 42.500l-6 9h6l10-11z" fill={c} /><path d="M26 34h50" fill="none" stroke={c} strokeWidth="2.500" /></g>;
  if (kind === 'kinzhal') return <g {...G}><FLAME x={24} y={38} />
    <Body x={28} y={38} len={66} r={6} fill="#c3c7c1" nose="cone" tip={grey} fins={1.100} />
    <path d="M28 36.500h16v3H28z" fill="#7d857a" /></g>;
  if (kind === 'tomahawk' || kind === 'kalibr') { const k = kind === 'kalibr'; return <g {...G}>
    <path d="M64 33L58 10h8l13 23z" fill={grey} />
    <Body x={k ? 34 : 24} y={37} len={k ? 74 : 86} r={5} fill={k ? '#aab0a6' : white} nose={k ? 'ogive' : 'round'} tip={k ? '#59605a' : white} />
    <path d="M62 41L54 66h8l16-25z" fill={grey} /><path d="M46 42h22l-4 7H49z" fill={DARK} />
    {k ? <><path d="M14 31h18v12H14z" fill={c} /><path d="M10 25h8v6h-8zM10 43h8v6h-8z" fill="none" strokeDasharray="2 1" /><path d="M32 32v10" strokeWidth="2" /></> : <path d="M20 32l-8 1v8l8 1z" fill={DARK} />}
  </g>; }
  if (kind === 'exocet') return <g {...G}><FLAME x={22} y={37} />
    <Body x={26} y={37} len={78} r={6} fill={white} nose="ogive" tip="#3a4040" fins={0} />
    <path d="M58 31l-4-15h8l18 15zM58 43l-4 15h8l18-15z" fill={grey} /><path d="M28 31l-2-8h5l9 8zM28 43l-2 8h5l9-8z" fill={grey} /><path d="M46 31v12" fill="none" stroke={c} strokeWidth="4" /></g>;
  if (kind === 'taurus') return <g {...G}>
    <path d="M16 29H118l18 6v8l-10 4H16z" fill={c} /><path d="M16 29H118l18 6H20z" fill="#fff" opacity=".16" stroke="none" />
    <path d="M66 35h24l-30 23H44z" fill={grey} /><path d="M18 29L10 14h10l16 15zM18 47L10 60h10l16-13z" fill={c} /><path d="M46 47h26l-6 7H52z" fill={DARK} /><path d="M40 29v18M92 29v18M106 29v18" fill="none" opacity=".5" /><circle cx="128" cy="40" r="2" fill={DARK} /></g>;
  const jassm = kind === 'jassm', som = kind === 'som';
  return <g {...G}>
    <path d={jassm ? 'M14 32H108L136 39l-14 6H18z' : 'M14 31H106l14 2 16 5-12 7H16l-6-4z'} fill={c} />
    <path d={jassm ? 'M14 32H108L136 39H30z' : 'M14 31H106l14 2 16 5H28z'} fill="#fff" opacity=".17" stroke="none" />
    <path d={jassm ? 'M62 39h22l-36 21H36z' : 'M66 38h22l-32 22H42z'} fill={grey} />
    {jassm ? <path d="M22 32L16 12h9l14 20z" fill={c} /> : <path d="M18 31L10 18h10l16 13zM18 45L10 57h10l16-12z" fill={c} />}
    <path d="M44 45h24l-5 6H49z" fill={DARK} /><path d="M40 33v12M96 33v12" fill="none" opacity=".5" />
    {som ? <path d="M120 33l16 5-12 7h-8z" fill="#3a4040" /> : <circle cx={jassm ? 122 : 118} cy="39" r="2.200" fill={GLASS} />}
  </g>;
}

function Defence({ f, c }: { f: string[]; c: string }) {
  const kind = f[0] || 'medium';
  const radar = (x: number, y: number) => <g><path d={`M${x} ${y + 16}V${y + 4}`} fill="none" strokeWidth="2" /><path d={`M${x - 7} ${y}l12-4 4 12-12 4z`} fill={c} /><path d={`M${x - 3} ${y + 1}l7-2M${x - 1} ${y + 6}l7-2`} fill="none" /></g>;
  if (kind === 'gun') return <g {...G} fill={c}>
    <Tracks c={c} /><path d="M34 42L38 26H78L86 42z" />
    <g transform="rotate(-16 68 32)"><path d="M60 29h22v7H60z" /><path d="M80 31H136v2.500H80z" /><path d="M132 30h6v4.500h-6z" fill={DARK} /></g>
    <ellipse cx="34" cy="20" rx="12" ry="5" /><path d="M34 25v3" /><circle cx="84" cy="24" r="6" />
  </g>;
  if (kind === 'light') return <g {...G} fill={c}>
    <Truck c={c} wheels={[28, 116]} />
    <path d="M42 49V36h24v13z" />
    <g transform="rotate(-20 54 30)">{[18, 24, 30].map((y) => <g key={y}><path d={`M40 ${y}h40v5H40z`} /><circle cx="80" cy={y + 2.5} r="2" fill={DARK} /></g>)}</g>
    <circle cx="54" cy="35" r="5" fill={GLASS} />
  </g>;
  if (kind === 'pantsir') return <g {...G} fill={c}>
    <Truck c={c} wheels={[20, 39, 88, 116]} />
    <path d="M36 49V34H76V49z" />
    <g transform="rotate(-20 56 34)">{[20, 25].map((y) => <path key={y} d={`M38 ${y}h48v4H38z`} />)}<path d="M62 31h46v2H62z" fill={DARK} /></g>
    <path d="M40 34V20h12v14z" /><ellipse cx="46" cy="15" rx="11" ry="4" /><path d="M70 34v-8h9v8z" />
  </g>;
  if (kind === 'medium') return <g {...G} fill={c}>
    <Tracks c={c} /><path d="M30 42V32H76V42z" />
    <g transform="rotate(-22 46 32)">{[13, 22].map((y) => <g key={y}><Rocket c={PALE} x={24} y={y + 3} len={60} r={3} /></g>)}<path d="M36 28h40v4H36z" /></g>
    <path d="M90 42q-2-16 14-14v14z" />
  </g>;
  const patriot = kind === 'patriot', long = kind === 'long';
  return <g {...G} fill={c}>
    <Truck c={c} wheels={long ? [18, 36, 88, 116] : [22, 42, 116]} />
    {long ? <>{[22, 34, 46, 58].map((x) => <g key={x}><rect x={x} y="6" width="11" height="42" rx="3" /><path d={`M${x} 13h11M${x} 39h11`} fill="none" /></g>)}<path d="M20 48h52v3H20z" fill={DARK} /></>
      : <><g transform={`translate(6 -8) rotate(${patriot ? -38 : -48} 40 40)`}><path d="M14 24h60v22H14z" /><path d="M14 35h60M30 24v22M60 24v22" fill="none" />{[29.5, 40.5].map((y) => <circle key={y} cx="70" cy={y} r="3" fill={DARK} />)}</g><path d="M30 49l10-10 8 10z" /></>}
    {radar(92, 24)}
  </g>;
}

function Drone({ f, c }: { f: string[]; c: string }) {
  const kind = f[0] || 'male';
  const eye = (x: number) => <circle cx={x} cy="36" r="3" fill={GLASS} />;
  if (kind === 'delta') return <g {...G} fill={c}><path d="M122 33L38 6H30L34 30H22v12h12L30 66h8L122 39q10-3 0-6z" /><path d="M34 8v18M34 46v18M40 36H112" fill="none" /><path d="M20 26v20" fill="none" strokeWidth="2.5" />{eye(112)}</g>;
  if (kind === 'stealth') return <g {...G} fill={c}>
    <path d="M128 36L70 4H56L62 24L44 18L18 30L30 36L18 42L44 54L62 48L56 68H70z" /><path d="M116 36q-12-9-40-7H44v14h32q28 2 40-7z" />
    <path d="M62 24L100 34M62 48L100 38M44 29H32M44 43H32" fill="none" opacity=".6" /><path d="M86 33q12 0 16 3-4 3-16 3z" fill={DARK} />
  </g>;
  if (kind === 'lancet') return <g {...G} fill={c}>
    <path d="M84 34L70 8h-8l8 26zM84 38L70 64h-8l8-26zM34 34L22 16h-7l5 18zM34 38L22 56h-7l5-18z" />
    <path d="M18 32h92q18 1 18 4t-18 4H18z" />{eye(122)}<path d="M14 26v20" fill="none" strokeWidth="2.5" />
  </g>;
  if (kind === 'jet') return <g {...G} fill={c}>
    <path d="M136 36L108 31L96 30L50 8H40L48 30H30L18 18h-7l6 18-6 18h7l12-12h18L40 64h10L96 42l12-1z" /><path d="M110 31L98 20h-5l5 11zM110 41L98 52h-5l5-11z" />
    <path d="M122 36q-8-5-18 0 10 5 18 0z" fill={GLASS} /><path d="M14 32H6v8h8z" fill={DARK} />
  </g>;
  const hale = kind === 'hale', boom = kind === 'boom', small = kind === 'small';
  const span = hale ? 34 : small ? 26 : 33;
  return <g {...G} fill={c}>
    <path d={`M${small ? 78 : 76} 33L${hale ? 56 : 66} ${36 - span}h-7L62 33zM${small ? 78 : 76} 39L${hale ? 56 : 66} ${36 + span}h-7L62 39z`} />
    {boom ? <><path d="M66 24H20M66 48H20" fill="none" strokeWidth="2.6" stroke={c} /><path d="M26 24L16 36L26 48h-7L9 36L19 24z" /></>
      : <path d="M34 34L20 18h-6l6 18-6 18h6l14-16z" />}
    <path d={boom ? 'M40 32H98Q116 32 116 36T98 40H40z' : hale ? 'M18 32H92Q104 27 118 30Q132 36 118 42Q104 45 92 40H18z' : 'M16 33H92Q100 29 112 31Q126 36 112 41Q100 43 92 39H16z'} />
    <path d="M30 36H88" fill="none" opacity=".4" />
    {eye(boom ? 108 : 112)}
    {!hale && !small && [20, 52].map((y) => <path key={y} d={`M62 ${y - 1.5}h14l4 1.500-4 1.500H62z`} fill={PALE} />)}
    {hale ? <path d="M34 30h16v-3H36z" fill={DARK} /> : <path d={boom ? 'M38 26v20' : 'M12 26v20'} fill="none" strokeWidth="2.4" />}
  </g>;
}

const DRAW = { tank: Tank, air: Jet, navy: Ship, sub: Sub, artillery: Artillery, missile: Missile, defence: Defence, drone: Drone };

export function WeaponArt({ branch, features = '', colour = 'currentColor', tier = 0 }: Props) {
  const Shape = DRAW[branch];
  return (
    <svg className="weapon-art" viewBox="0 0 144 76" dir="ltr" aria-hidden="true">
      <Shape f={features.split(',')} c={colour} />
      {Array.from({ length: tier }, (_, i) => <rect key={i} x={4 + i * 9} y="71" width="7" height="3" fill="#e3b65c" />)}
    </svg>
  );
}
