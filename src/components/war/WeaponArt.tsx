import type { ReactNode } from 'react';
import { JetArt } from './JetArt';
import { ShipArt } from './ShipArt';
import { ArtilleryArt, DefenceArt } from './GroundArt';
import { DroneArt } from './DroneArt';
import { TankArt } from './TankArt';
import type { Branch } from '../../systems/arsenal/weapons';

/** Drawings made for this game from each type's main features. They are illustrations, not exact plans. */
interface Props { branch: Branch; features?: string; colour?: string; tier?: number }
const DARK = '#1c211d', EDGE = '#10140f';

const G = { stroke: EDGE, strokeWidth: .6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const RED = '#8f4334', SEA = '#2d648f', GLASS = '#7fb3c9';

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

function Sub({ f }: { f: string[]; c: string }) {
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
    {/* hull tiles, flood holes, escape hatch, draught marks and a safety rail */}
    <path d={Array.from({ length: Math.floor(L / 9) }, (_, i) => `M${x0 + L * .3 + i * 6} ${cy - h * .55}v${h * .9}`).filter((_, i) => x0 + L * .3 + i * 6 < x1 - 12).join('')} fill="none" stroke="#8b9496" strokeWidth=".25" opacity=".5" />
    <path d={Array.from({ length: 14 }, (_, i) => `M${x0 + L * .4 + i * 3.4} ${cy + h * .18}h1.800`).join('')} fill="none" stroke="#0d1011" strokeWidth=".9" />
    <path d={`M${x1 - 30} ${cy - h}q4-2.500 8 0`} fill="#565f61" />
    <path d={`M${x0 + L * .44} ${cy - h}v-2H${sx - 3}v2`} fill="none" strokeWidth=".35" />
    <path d={`M${x1 - 9} ${cy + 1}v${h * .6}M${x1 - 10.5} ${cy + 3}h3M${x1 - 10.5} ${cy + 5}h3`} fill="none" stroke="#e8e2b8" strokeWidth=".35" />
    <rect x={sx + sw * .3} y={top + sh * .55} width="7" height="3.500" fill="#d8ddd8" stroke="none" /><rect x={sx + sw * .3} y={top + sh * .55 + 1.200} width="7" height="1.100" fill="#a0433a" stroke="none" />
    <path d={`M${sx + 3} ${top + 4}h${sw - lean - 6}`} fill="none" stroke={GLASS} strokeDasharray="1.500 1.500" />
    <path d={`M${sx + sw * .35} ${top}v-9h3M${sx + sw * .5} ${top}v-6M${sx + sw * .66} ${top}v-4`} fill="none" />
    {t.planes && <path d={`M${sx + sw * .2} ${top + sh * .45}h${sw * .85}l-3 2.600h-${sw * .7}z`} />}
    <path d={`M${x1 - 26} ${cy + h * .2}h12l-3 3h-10z`} fill="#565f61" />
    {t.chin && <path d={`M${x1 - 18} ${cy + h - .5}q7 5 14-1z`} />}
    {[0, 1, 2].map((i) => <circle key={i} cx={x1 - 4 - i * 4} cy={cy - 2} r=".9" fill="#0d1011" />)}
  </g>;
}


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

const Artillery = ({ f, c }: { f: string[]; c: string }) => <ArtilleryArt id={f[0] ?? ''} c={c} />;
const Defence = ({ f, c }: { f: string[]; c: string }) => <DefenceArt id={f[0] ?? ''} c={c} />;
const Drone = ({ f, c }: { f: string[]; c: string }) => <DroneArt id={f[0] ?? ''} c={c} />;
const Tank = ({ f, c }: { f: string[]; c: string }) => <TankArt id={f[0] ?? ''} c={c} />;
const Jet = ({ f, c }: { f: string[]; c: string }) => <JetArt id={f[0] ?? ''} c={c} />;
const Ship = ({ f, c }: { f: string[]; c: string }) => <ShipArt id={f[0] ?? ''} c={c} />;
const DRAW = { tank: Tank, air: Jet, navy: Ship, sub: Sub, artillery: Artillery, missile: Missile, defence: Defence, drone: Drone };

export function WeaponArt({ branch, features = '', colour = 'currentColor', tier = 0 }: Props) {
  const Shape = DRAW[branch];
  // Land equipment and drones wear a mottled camouflage in their nation's colour.
  const worn = branch === 'artillery' || branch === 'defence' || branch === 'drone' ? `camo-${colour.replace(/\W/g, '')}` : '';
  return (
    <svg className="weapon-art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 76" dir="ltr" aria-hidden="true">
      {worn && <defs><pattern id={worn} width="46" height="30" patternUnits="userSpaceOnUse">
        <rect width="46" height="30" fill={colour} />
        <path d="M3 6q6-6 12-2t2 8q-9 5-13 0t-1-6zM27 17q8-5 13 1t-3 9q-10 2-12-2t2-8z" fill="#2b2f1c" opacity=".34" />
        <path d="M24 2q7-2 10 3t-4 6q-8 0-6-9zM5 20q5-3 9 2t-2 6q-8 1-7-8z" fill="#d9c796" opacity=".2" />
      </pattern></defs>}
      <Shape f={features.split(',')} c={worn ? `url(#${worn})` : colour} />
      {Array.from({ length: tier }, (_, i) => <rect key={i} x={4 + i * 9} y="71" width="7" height="3" fill="#e3b65c" />)}
    </svg>
  );
}
