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
  const step = 80 / t.wheels, r = Math.min(t.soviet ? 6.6 : 6, step / 2 - .2);
  const gy = t.turret === DOME || t.soviet ? 34.5 : 33.5, end = t.gun ?? 141, w = t.thick ? 3.8 : 2.8;
  const tiles = (x: number, y: number, n: number) => Array.from({ length: n }, (_, i) => <path key={`${x}-${i}`} d={`M${x + i * 6.2} ${y}h5.2l1.3 4.2h-5.2z`} fill={c} />);
  return <g stroke={EDGE} strokeWidth=".6" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="62" cy="66.5" rx="60" ry="2.2" fill="#000" opacity=".22" stroke="none" />
    {/* track, its links, sprocket (rear), idler (front) and road wheels */}
    <path d="M14 47H108C119 48 118 56 110 58L101 64Q99 66 95 66H27Q23 66 21 64L11 59C4 55 6 48 14 47Z" fill="#23261f" />
    <path d="M14 48.5H108C116 49 116 55 109 57L100 63.5Q98 64.5 95 64.5H27Q24 64.5 22 63L12 58C7 55 8 49 14 48.5Z" fill="none" stroke="#6b6f63" strokeWidth="1.6" strokeDasharray="1.2 1.6" />
    {[[14, 53.5, 4.6], [108, 52.5, 4.2]].map(([x, y, k]) => <g key={x}><circle cx={x} cy={y} r={k} fill={c} /><circle cx={x} cy={y} r={k! * .5} fill="none" stroke={EDGE} strokeDasharray="1 1" /></g>)}
    {Array.from({ length: t.wheels }, (_, i) => { const x = 22 + step * (i + .5); return <g key={i}><circle cx={x} cy={64 - r} r={r} fill="#15170f" /><circle cx={x} cy={64 - r} r={r - 1.3} fill={c} /><circle cx={x} cy={64 - r} r={r * .45} fill="none" /><circle cx={x} cy={64 - r} r="1" fill={DARK} /></g>; })}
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
    {/* headlight, tow hook and camouflage */}
    <circle cx="103" cy={deck + 1} r="1.3" fill="#e8e2b8" />
    <path d={`M24 ${deck + 1}q8 5 17 1t2 6q-12 3-19-7zM66 ${deck}q10 1 14 7l-13 1q-7-5-1-8zM49 ${33 + lift}q8-3 13 2t-5 5q-9-1-8-7z`} fill="#000" opacity=".2" stroke="none" />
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

function Sub({ f, c }: { f: string[]; c: string }) {
  const size = f[0] || 'attack';
  const x0 = size === 'small' ? 28 : size === 'ssbn' ? 3 : 14, x1 = size === 'small' ? 122 : size === 'ssbn' ? 141 : 134;
  const sail = size === 'ssbn' ? 96 : 76;
  return <g {...G} fill={c}>
    <path d="M0 24q9-3 18 0t18 0 18 0 18 0 18 0 18 0 18 0 18 0V70H0z" fill={SEA} opacity=".45" stroke="none" />
    <path d={`M${x0} 46Q${x0 + 24} 37 ${x0 + 44} 36H${x1 - 20}Q${x1} 37 ${x1} 47T${x1 - 20} 57H${x0 + 40}Q${x0 + 20} 56 ${x0} 46z`} />
    <path d={`M${x0 + 10} 50Q${x0 + 30} 55 ${x0 + 44} 57H${x1 - 20}Q${x1 - 6} 56 ${x1 - 2} 51z`} fill="#000" opacity=".3" stroke="none" />
    <path d={`M${x0 + 40} 38H${x1 - 22}`} stroke="#fff" opacity=".3" fill="none" />
    {size === 'ssbn' && <><path d="M32 37q4-6 12-6h44v6z" />{[42, 50, 58, 66, 74, 82].map((x) => <circle key={x} cx={x} cy="34" r="2" fill="none" />)}</>}
    <path d={`M${sail} 36l3-15h15l4 15z`} /><path d={`M${sail + 2} 27h17M${sail + 8} 21v-10M${sail + 12} 21v-6M${sail + 8} 11h4`} fill="none" />
    <path d={`M${x0 + 8} 42l-5-14h7l8 12zM${x0 + 8} 50l-5 12h7l8-10z`} />
    <path d={`M${x0} 37v18M${x0 - 2} 40l4 12M${x0 + 2} 40l-4 12`} fill="none" strokeWidth="1.4" />
    <path d={`M${x1 - 34} 45h10v4h-10z`} />
    {[0, 1, 2].map((i) => <circle key={i} cx={x1 - 6 - i * 5} cy="45" r="1" fill={DARK} />)}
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

function Missile({ f, c }: { f: string[]; c: string }) {
  const kind = f[0] || 'cruise';
  if (kind === 'ballistic') return <g {...G}>
    <Truck c={c} wheels={[18, 36, 88, 116]} />
    <path d="M28 49l10-9h6l-4 9z" fill={c} />
    <g transform="rotate(-17 20 44)"><Rocket c={PALE} x={16} y={38} len={86} r={5} /><path d="M22 45h80v3H22z" fill={c} /></g>
  </g>;
  if (kind === 'glide') return <g {...G}>
    <path d="M6 33h42v10H6z" fill={c} /><path d="M6 33l-4-7h10l9 7zM6 43l-4 7h10l9-7z" fill={c} /><path d="M46 33h8v10h-8z" fill={DARK} />
    <path d="M54 34L134 38L54 42z" fill={c} /><path d="M58 34L96 20h8L92 36zM58 42L96 56h8L92 40z" fill={c} /><path d="M108 36.500L134 38l-26 1.500z" fill={RED} />
    <path d="M2 34q-12 4 0 8 8-4 0-8z" fill="#e3b65c" stroke="none" />
  </g>;
  if (kind === 'stealth') return <g {...G} fill={c}>
    <path d="M14 30H104L134 38L104 46H14L8 38z" /><path d="M14 38H134" fill="none" opacity=".5" />
    <path d="M70 30L48 10H36L50 30zM70 46L48 66H36L50 46z" /><path d="M20 30L12 20h9l12 10zM20 46L12 56h9l12-10z" />
    <path d="M60 46h24l-4 6H64z" fill={DARK} /><circle cx="118" cy="37" r="2.5" fill={GLASS} />
  </g>;
  if (kind === 'antiship') return <g {...G}>
    <Rocket c={PALE} x={22} y={36} len={86} r={6} nose={DARK} />
    <path d="M66 30L54 18h10l16 12zM66 42L54 54h10l16-12z" fill={c} /><path d="M40 30h6v12h-6z" fill={c} />
  </g>;
  return <g {...G}>
    <Rocket c={PALE} x={20} y={34} len={92} r={4.5} nose={c} />
    <path d="M66 30L60 12h7l14 18zM66 38L60 56h7l14-18z" fill={c} /><path d="M46 38h20l-3 7H50z" fill={c} />
    <path d="M10 34q-10 3 0 0z" />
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
