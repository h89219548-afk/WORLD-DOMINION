/** Artillery and air defence: each system is a chassis plus its own turret, launcher or radar. */
import type { ReactNode } from 'react';
const EDGE = '#11150f', DARK = '#1d221c', GLASS = '#7fb3c9', PALE = '#d4d8cd';
const G = { stroke: EDGE, strokeWidth: .5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

const Wheel = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) => <g>
  <circle cx={x} cy={y} r={r} fill="#161811" /><circle cx={x} cy={y} r={r - 1} fill="none" stroke="#5d6156" strokeDasharray="1.2 1.4" />
  <circle cx={x} cy={y} r={r * .58} fill={c} /><circle cx={x} cy={y} r={r * .22} fill={c} />
  {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={x + Math.cos(k * 1.047) * r * .4} cy={y + Math.sin(k * 1.047) * r * .4} r=".55" fill={DARK} stroke="none" />)}
</g>;

/** Military truck facing right. `cab` changes the cab shape. */
function Truck({ c, wheels, cab = 'flat', r = 7 }: { c: string; wheels: number[]; cab?: 'flat' | 'nose' | 'low' | 'armoured'; r?: number }) {
  const shape = cab === 'nose' ? 'M104 56V37h17l4 9h11v10z' : cab === 'low' ? 'M106 56V42l4-3h24l6 9v8z' : cab === 'armoured' ? 'M102 56V40l7-7h20l9 10v13z' : 'M106 56V35l4-3h22l5 11 2 13z';
  const win = cab === 'nose' ? 'M107 40h12l3 7h-15z' : cab === 'low' ? 'M111 42h9v6h-9zM123 42h10l4 6h-14z' : cab === 'armoured' ? 'M108 41l3-4h7v7h-10zM121 37h7l6 7h-13z' : 'M110 36h9v9h-9zM122 36h9l4 9h-13z';
  return <g>
    <ellipse cx="72" cy="67.5" rx="68" ry="1.800" fill="#000" opacity=".22" stroke="none" />
    <path d="M6 52H138v4H6z" fill={DARK} />
    <path d={shape} fill={c} /><path d={win} fill={GLASS} />
    <path d="M120 45v11M108 50h4M126 50h4" fill="none" />
    <path d="M136 53h5v4h-5z" fill={DARK} /><circle cx="137" cy="50" r="1.100" fill="#ece5b8" />
    <path d="M133 41h5v1.500M137 39h2.5v7h-2.5z" fill={DARK} />
    <path d="M101 56V30h3v26" fill={DARK} /><path d="M100.5 30h4v2.500h-4z" fill={DARK} />
    <rect x="76" y="52.5" width="14" height="7" rx="3" fill={c} /><path d="M79 52.5v7M87 52.5v7" fill="none" />
    <rect x="93" y="53" width="9" height="6" fill={c} /><path d="M93 56h9M97.5 53v6" fill="none" opacity=".6" />
    <path d="M110 47h7v3h-7z" fill="none" opacity=".6" /><circle cx="128" cy="47" r="2" fill="none" stroke={PALE} strokeWidth=".7" />
    <path d="M7 56v8h3v-8z" fill={DARK} /><path d="M7 53h3" stroke="#c0392b" strokeWidth="2" />
    <path d={`M8 56h8v3H8zM${wheels[0]! + r + 2} 55h10v5h-10z`} fill={c} />
    {wheels.map((x) => <g key={x}><path d={`M${x - r - 1.5} 55q1-${r - 1} ${r + 1.5}-${r - 1}t${r + 1.5} ${r - 1}`} fill="none" stroke={c} strokeWidth="1.800" /><Wheel x={x} y={67 - r} r={r} c={c} /></g>)}
  </g>;
}

function Tracks({ c, n = 6, from = 12, to = 118 }: { c: string; n?: number; from?: number; to?: number }) {
  const step = (to - from - 22) / n, r = Math.min(6, step / 2);
  return <g>
    <ellipse cx={(from + to) / 2} cy="67.5" rx={(to - from) / 2 + 6} ry="1.800" fill="#000" opacity=".22" stroke="none" />
    <path d={`M${from + 2} 51H${to - 2}q9 2 1 8l-10 7q-2 1-5 1H${from + 14}q-3 0-5-1l-7-6q-7-7 0-9z`} fill="#24261f" />
    <path d={`M${from + 14} 66H${to - 14}`} fill="none" stroke="#7b7f70" strokeWidth="1.600" strokeDasharray="1.2 1.4" />
    <Wheel x={from + 5} y={56} r={4} c={c} /><Wheel x={to - 5} y={56} r={4} c={c} />
    {Array.from({ length: n }, (_, i) => <Wheel key={i} x={from + 11 + step * (i + .5)} y={65.5 - r} r={r} c={c} />)}
    <path d={`M${from} 52V45h${to - from - 12}l14 7z`} fill={c} />
    <path d={`M${from + 2} 52H${to}`} fill="none" strokeWidth="1.400" opacity=".4" />
    <circle cx={to - 4} cy="50" r="1.100" fill="#ece5b8" />
    {Array.from({ length: 6 }, (_, i) => { const x = from + 6 + i * ((to - from - 24) / 6); return <g key={i}><path d={`M${x} 45.5v6`} fill="none" opacity=".45" /><circle cx={x + 3} cy="50" r=".6" fill={DARK} stroke="none" /></g>; })}
    <path d={`M${from + 6} 45v-2.5h14v2.5M${to - 30} 45v-2h9v2`} fill={c} />
    <path d={`M${to} 53q4 1 2 4M${from} 48h-3v4`} fill="none" strokeWidth="1.100" />
    <rect x={from + 1} y="46" width="3" height="2.500" fill="#c0392b" />
  </g>;
}

/** Gun barrel pointing right from a pivot, raised by deg. */
const Barrel = ({ c, x, y, len, deg = 8, w = 3, brake = true, evac = true }: { c: string; x: number; y: number; len: number; deg?: number; w?: number; brake?: boolean; evac?: boolean }) =>
  <g transform={`rotate(${-deg} ${x} ${y})`}>
    <path d={`M${x} ${y - w}h9v${2 * w}h-9z`} fill={c} />
    <path d={`M${x + 8} ${y - w / 2}h${len - 8}v${w}H${x + 8}z`} fill={c} />
    {evac && <rect x={x + len * .52} y={y - w * .85} width="9" height={w * 1.7} rx="1.200" fill={c} />}
    {brake && <><path d={`M${x + len - 6} ${y - w}h6v${2 * w}h-6z`} fill={DARK} /><path d={`M${x + len - 4} ${y - w}v${2 * w}M${x + len - 2} ${y - w}v${2 * w}`} fill="none" stroke="#777b6c" /></>}
    <path d={`M${x + 9} ${y + w * .2}H${x + len - 7}`} fill="none" stroke="#fff" opacity=".3" />
  </g>;

/** Self-propelled gun: turret outline plus roof fittings on tracks. */
const Spg = ({ c, turret, pivot, len, deg, w = 3, wheels = 6, mg = 46, extra }: { c: string; turret: string; pivot: [number, number]; len: number; deg: number; w?: number; wheels?: number; mg?: number; extra?: ReactNode }) => <g>
  <Tracks c={c} n={wheels} />
  <Barrel c={c} x={pivot[0]} y={pivot[1]} len={len} deg={deg} w={w} />
  <path d={turret} fill={c} /><path d={turret} fill="#fff" opacity=".08" stroke="none" />
  <path d="M34 30h14v13H34zM54 32h8v8h-8z" fill="none" opacity=".6" />
  <path d={`M${mg} 26h8v-2.500h-8zM${mg + 3} 23.500v-3h14`} fill="none" stroke={DARK} strokeWidth="1.300" />
  <path d="M30 24L22 6" fill="none" strokeWidth=".4" />
  <path d="M20 46h8M20 48.500h8M84 46l14 1" fill="none" />
  {extra}
</g>;

/** A block of launch tubes seen from the side. */
const Tubes = ({ c, x, y, len, rows, h }: { c: string; x: number; y: number; len: number; rows: number; h: number }) => <g>
  {Array.from({ length: rows }, (_, i) => <g key={i}><rect x={x} y={y + i * h} width={len} height={h - .5} rx={(h - .5) / 2} fill={c} />
    <ellipse cx={x + len - 1} cy={y + i * h + (h - .5) / 2} rx="1.200" ry={(h - .5) / 2} fill={DARK} /><path d={`M${x + len * .25} ${y + i * h}v${h - .5}M${x + len * .7} ${y + i * h}v${h - .5}`} fill="none" /></g>)}
</g>;
const Raised = ({ deg, x, y, children }: { deg: number; x: number; y: number; children: ReactNode }) => <g transform={`rotate(${-deg} ${x} ${y})`}>{children}</g>;

/** Launch canisters stood at an angle. */
const Canisters = ({ c, x, n, w, h, deg, cap = false }: { c: string; x: number; n: number; w: number; h: number; deg: number; cap?: boolean }) =>
  <g transform={`rotate(${deg} ${x} 50)`}>{Array.from({ length: n }, (_, i) => <g key={i}>
    <rect x={x + i * (w + 1)} y={50 - h} width={w} height={h} rx={cap ? w / 2 : 1} fill={c} />
    <path d={`M${x + i * (w + 1)} ${50 - h * .82}h${w}M${x + i * (w + 1)} ${50 - h * .45}h${w}M${x + i * (w + 1)} ${50 - h * .12}h${w}`} fill="none" />
    <path d={`M${x + i * (w + 1) + 1} ${50 - h}h${w - 2}v-1.500h${-(w - 2)}z`} fill={DARK} />
  </g>)}</g>;

/** Flat radar face on a pedestal. */
const Radar = ({ c, x, y, w = 12, h = 16, mast = 10, round = false }: { c: string; x: number; y: number; w?: number; h?: number; mast?: number; round?: boolean }) => <g>
  <path d={`M${x - 3} ${y + mast}l1-${mast}h4l1 ${mast}z`} fill={DARK} />
  {round ? <ellipse cx={x} cy={y - h / 3} rx={w / 2} ry={h / 2} fill={c} /> : <path d={`M${x - w / 2} ${y - h + 4}l${w * .8}-3 ${w * .35} ${h - 3}-${w * .85} 3z`} fill={c} />}
  <path d={`M${x - w * .28} ${y - h * .6}l${w * .6}-2M${x - w * .2} ${y - h * .3}l${w * .6}-2M${x} ${y - h + 4}l${w * .25} ${h - 4}`} fill="none" opacity=".7" />
</g>;

const ART: Record<string, (c: string) => ReactNode> = {
  grad: (c) => <><Truck c={c} cab="nose" wheels={[22, 42, 112]} /><path d="M24 52V44h40v8z" fill={c} /><Raised deg={14} x={34} y={44}><Tubes c={c} x={18} y={24} len={72} rows={4} h={4.6} /><path d="M30 23v20M62 23v20M80 23v20" fill="none" strokeWidth="1.300" /></Raised></>,
  smerch: (c) => <><Truck c={c} wheels={[17, 33, 86, 118]} /><path d="M22 52V43h50v9z" fill={c} /><Raised deg={15} x={28} y={43}><Tubes c={c} x={8} y={22} len={100} rows={3} h={6.6} /><path d="M24 21v22M56 21v22M92 21v22" fill="none" strokeWidth="1.600" /></Raised></>,
  phl03: (c) => <><Truck c={c} cab="low" wheels={[17, 33, 86, 118]} /><path d="M20 52V44h56v8zM80 52V36h14v16z" fill={c} /><Raised deg={13} x={26} y={44}><path d="M8 24h86v19H8z" fill={c} /><Tubes c={c} x={10} y={25} len={88} rows={3} h={5.8} /></Raised></>,
  himars: (c) => <><Truck c={c} cab="armoured" wheels={[24, 46, 118]} /><path d="M20 52V44h56v8z" fill={c} /><Raised deg={22} x={26} y={44}><path d="M14 25h66v18H14z" fill={c} /><path d="M17 28h60v12H17zM36 25v18M58 25v18M17 34h60" fill="none" />{[31, 37].map((y) => <circle key={y} cx="79" cy={y} r="2.200" fill={DARK} />)}</Raised></>,
  m270: (c) => <><Tracks c={c} /><path d="M86 45V31h20l9 14z" fill={c} /><path d="M90 34h7v7h-7zM100 34h5l6 7h-11z" fill={GLASS} /><path d="M20 45v-6h54v6z" fill={c} /><Raised deg={24} x={28} y={40}><path d="M16 20h60v19H16z" fill={c} /><path d="M16 29.500h60M36 20v19M56 20v19" fill="none" />{[23, 26, 33, 36].map((y) => <circle key={y} cx="75" cy={y} r="1.700" fill={DARK} />)}</Raised></>,
  mars: (c) => <><Tracks c={c} /><path d="M84 45V30h22l10 15z" fill={c} /><path d="M88 33h8v7h-8zM99 33h6l6 7H99z" fill={GLASS} /><path d="M18 45v-6h58v6z" fill={c} /><Raised deg={17} x={26} y={40}><path d="M12 20h68v19H12z" fill={c} /><path d="M12 24h68M12 35h68M30 20v19M48 20v19M66 20v19" fill="none" />{[25, 34].map((y) => <circle key={y} cx="79" cy={y} r="2.800" fill={DARK} />)}</Raised></>,
  msta: (c) => <Spg c={c} turret="M24 45L26 28 38 24H72L90 33 88 45Z" pivot={[84, 33]} len={58} deg={7} extra={<><path d="M20 30h6v12h-6z" fill={c} /><path d="M70 24h8v-4h-8z" fill={c} /></>} />,
  koalitsiya: (c) => <Spg c={c} wheels={6} turret="M18 45V30L30 22H70L94 35 90 45Z" pivot={[88, 34]} len={54} deg={9} w={3.4} mg={40} extra={<><path d="M54 22v-6h10v6z" fill={c} /><path d="M66 27l14 6-2 8-12-3z" fill="none" /></>} />,
  m109: (c) => <Spg c={c} wheels={7} turret="M20 45V25L28 22H68L78 30 80 45Z" pivot={[76, 33]} len={52} deg={8} extra={<><path d="M14 30h6v14h-6zM70 22h9v6h-9z" fill={c} /></>} />,
  pzh: (c) => <Spg c={c} wheels={7} turret="M14 45V23L20 20H74L90 31V45Z" pivot={[86, 32]} len={56} deg={7} extra={<><path d="M14 33H90M32 20v25M66 20v25" fill="none" opacity=".5" /><path d="M76 20h8v6h-8z" fill={c} /></>} />,
  plz05: (c) => <Spg c={c} turret="M18 45V29L28 22H70L92 32 89 45Z" pivot={[86, 33]} len={57} deg={8} extra={<><path d="M20 28h-7v10h7M13 33h7" fill="none" /><path d="M58 22v-5h9v5z" fill={c} /></>} />,
  as90: (c) => <Spg c={c} turret="M22 45L24 24 32 21H72L86 33 84 45Z" pivot={[81, 32]} len={47} deg={10} extra={<path d="M17 29h6v13h-6z" fill={c} />} />,
  firtina: (c) => <Spg c={c} turret="M16 45V27L24 22H72L90 33 87 45Z" pivot={[85, 33]} len={57} deg={8} extra={<><path d="M16 31H86" fill="none" opacity=".5" /><path d="M44 22v-4h9v4z" fill={c} /></>} />,
  k9: (c) => <Spg c={c} turret="M15 45V26L23 21H74L91 32 88 45Z" pivot={[86, 32]} len={58} deg={6} extra={<><path d="M70 21v-6h8v6z" fill={c} /><path d="M73 16h3v3h-3z" fill={GLASS} /></>} />,
  caesar: (c) => <><Truck c={c} cab="armoured" wheels={[24, 46, 118]} /><path d="M26 52V42h18l8 10zM66 52V42h30v10z" fill={c} />{[70, 76, 82, 88].map((x) => <path key={x} d={`M${x} 44v6`} fill="none" stroke={DARK} strokeWidth="2.500" />)}<path d="M22 52L8 67h8l12-15z" fill={DARK} /><Barrel c={c} x={38} y={40} len={94} deg={16} w={3} evac={false} /><path d="M30 34h16v12H30z" fill={c} /></>,
};

const DEFENCE: Record<string, (c: string) => ReactNode> = {
  pantsir: (c) => <><Truck c={c} wheels={[17, 33, 86, 118]} /><path d="M34 52V36h38v16z" fill={c} /><path d="M44 36V24h18v12z" fill={c} /><Canisters c={c} x={26} n={2} w={4} h={28} deg={52} /><Raised deg={24} x={58} y={32}><path d="M58 30h40v2.200H58zM58 34h40v2.200H58z" fill={DARK} /></Raised><Radar c={c} x={52} y={16} w={14} h={14} mast={8} /><circle cx="66" cy="22" r="3" fill={c} /></>,
  buk: (c) => <><Tracks c={c} /><path d="M26 45V34h54v11z" fill={c} /><path d="M80 45q-3-22 20-12l4 12z" fill={PALE} /><Raised deg={20} x={38} y={34}>{[18, 27].map((y) => <g key={y}><path d={`M20 ${y + 2}h58q8 0 11 2-3 2-11 2H20z`} fill={PALE} /><path d={`M24 ${y + 2}l-4-4h7l7 4zM24 ${y + 6}l-4 4h7l7-4zM52 ${y + 2}l-3-3h6l8 3z`} fill={c} /></g>)}<path d="M30 24h44v3H30z" fill={c} /></Raised></>,
  s300: (c) => <><Truck c={c} wheels={[17, 33, 86, 118]} /><path d="M20 52V44h80v8z" fill={c} /><Canisters c={c} x={22} n={4} w={9} h={44} deg={0} cap /><path d="M70 50l-8-22" fill="none" strokeWidth="1.800" /></>,
  s400: (c) => <><Truck c={c} cab="low" wheels={[15, 31, 47, 120]} /><path d="M62 52V40h36v12z" fill={c} /><path d="M66 43h28M66 47h28" fill="none" /><Canisters c={c} x={14} n={4} w={10} h={47} deg={0} /><path d="M58 50l-4-30" fill="none" strokeWidth="2" /></>,
  s500: (c) => <><Truck c={c} cab="low" wheels={[13, 29, 45, 61, 120]} r={6.5} /><path d="M70 52V38h30v14z" fill={c} /><Canisters c={c} x={20} n={2} w={17} h={48} deg={-4} cap /></>,
  avenger: (c) => <><Truck c={c} cab="low" wheels={[30, 118]} r={8} /><path d="M24 52V44h60v8z" fill={c} /><path d="M44 44V26h18v18z" fill={c} /><path d="M48 29h10v9H48z" fill={GLASS} />{[18, 66].map((x) => <g key={x} transform={`rotate(-14 ${x + 8} 34)`}><rect x={x} y="26" width="22" height="15" rx="1.500" fill={c} /><path d={`M${x} 31h22M${x} 36h22`} fill="none" />{[28.500, 33.500, 38.500].map((y) => <circle key={y} cx={x + 21} cy={y} r="1.500" fill={DARK} />)}</g>)}</>,
  nasams: (c) => <><Truck c={c} wheels={[22, 40, 116]} /><path d="M22 52V44h64v8z" fill={c} /><Raised deg={30} x={34} y={44}>{[25, 31.5, 38].map((y) => <g key={y}><path d={`M24 ${y}h56v5.500H24z`} fill={c} /><path d={`M34 ${y}v5.500M68 ${y}v5.500`} fill="none" /><circle cx="78" cy={y + 2.7} r="1.700" fill={DARK} /></g>)}</Raised></>,
  iris: (c) => <><Truck c={c} cab="armoured" wheels={[20, 37, 92, 119]} /><path d="M20 52V43h66v9z" fill={c} /><Canisters c={c} x={30} n={4} w={8} h={40} deg={-3} /><path d="M70 50l10 14M24 52v15" fill="none" strokeWidth="2" /></>,
  patriot: (c) => <><Truck c={c} cab="nose" wheels={[20, 37, 114]} /><path d="M14 52V46h70v6z" fill={c} /><Raised deg={38} x={28} y={46}><path d="M12 27h70v19H12z" fill={c} /><path d="M12 36.500h70M32 27v19M52 27v19M68 27v19" fill="none" />{[31.7, 41.3].map((y) => <circle key={y} cx="79" cy={y} r="3" fill={DARK} />)}</Raised><path d="M30 52l14-14 8 14z" fill={c} /></>,
  thaad: (c) => <><Truck c={c} cab="low" wheels={[16, 32, 92, 118]} /><path d="M14 52V45h74v7z" fill={c} /><Raised deg={46} x={26} y={45}>{[25, 30, 35, 40].map((y) => <g key={y}><rect x="14" y={y} width="72" height="4.600" rx="2" fill={c} /><path d={`M30 ${y}v4.600M52 ${y}v4.600M70 ${y}v4.600`} fill="none" /></g>)}</Raised><path d="M28 52l20-18 6 18z" fill={DARK} /></>,
  gepard: (c) => <><Tracks c={c} n={7} /><path d="M34 45L38 28H78L88 45Z" fill={c} /><Barrel c={c} x={72} y={36} len={62} deg={14} w={2} brake={false} evac={false} /><rect x="56" y="30" width="18" height="12" rx="2" fill={c} /><ellipse cx="38" cy="18" rx="13" ry="6" fill={c} /><path d="M30 18h16M38 24v4" fill="none" /><ellipse cx="86" cy="30" rx="5" ry="8" fill={c} /></>,
  crotale: (c) => <><Truck c={c} cab="armoured" wheels={[24, 46, 118]} /><path d="M30 52V42h44v10z" fill={c} /><path d="M44 42V26h14v16z" fill={c} /><Radar c={c} x={51} y={20} w={16} h={14} mast={6} round />{[24, 62].map((x) => <g key={x} transform={`rotate(-16 ${x + 10} 36)`}>{[30, 36].map((y) => <rect key={y} x={x} y={y} width="24" height="5" rx="2.500" fill={c} />)}</g>)}</>,
  sampt: (c) => <><Truck c={c} wheels={[20, 37, 92, 119]} /><path d="M18 52V43h68v9z" fill={c} /><Canisters c={c} x={24} n={4} w={11} h={38} deg={0} />{[24, 36, 48, 60].map((x) => <path key={x} d={`M${x} 16h11`} strokeWidth="1.800" />)}</>,
  hq17: (c) => <><Tracks c={c} /><path d="M28 45V32h60v13z" fill={c} /><path d="M46 32V22h24v10z" fill={c} /><Canisters c={c} x={48} n={4} w={4} h={24} deg={0} /><Radar c={c} x={36} y={22} w={12} h={14} mast={10} /><Radar c={c} x={78} y={24} w={9} h={11} mast={8} /></>,
  hq16: (c) => <><Truck c={c} cab="low" wheels={[20, 37, 92, 119]} /><path d="M22 52V44h66v8z" fill={c} /><Canisters c={c} x={34} n={3} w={9} h={40} deg={8} cap /><path d="M70 50L52 24" fill="none" strokeWidth="2.200" /></>,
  hq9: (c) => <><Truck c={c} cab="low" wheels={[15, 31, 92, 119]} /><path d="M18 52V44h76v8z" fill={c} /><Canisters c={c} x={20} n={4} w={10.5} h={43} deg={0} cap /><path d="M68 50l8-24" fill="none" strokeWidth="2" /></>,
  starstreak: (c) => <><Tracks c={c} n={5} from={22} to={104} /><path d="M32 45V34h52v11z" fill={c} /><path d="M50 34V26h14v8z" fill={c} />{[28, 66].map((x) => <g key={x} transform={`rotate(-18 ${x + 10} 24)`}>{[18, 22, 26, 30].map((y) => <rect key={y} x={x} y={y} width="24" height="3.400" rx="1.700" fill={c} />)}</g>)}<circle cx="57" cy="22" r="4" fill={GLASS} /></>,
  skysabre: (c) => <><Truck c={c} cab="armoured" wheels={[20, 37, 92, 119]} /><path d="M20 52V43h66v9z" fill={c} /><Canisters c={c} x={34} n={6} w={5} h={36} deg={0} /></>,
  hisar: (c) => <><Tracks c={c} /><path d="M28 45V34h56v11z" fill={c} /><Canisters c={c} x={36} n={4} w={6} h={32} deg={26} /><Radar c={c} x={82} y={24} w={11} h={13} mast={11} /></>,
  siper: (c) => <><Truck c={c} cab="low" wheels={[15, 31, 92, 119]} /><path d="M18 52V44h74v8z" fill={c} /><Raised deg={52} x={30} y={44}>{[31, 38].map((y) => <rect key={y} x="22" y={y} width="56" height="6.400" rx="1.500" fill={c} />)}<path d="M36 31v13.400M62 31v13.400" fill="none" /></Raised><path d="M34 52l18-16 6 16z" fill={DARK} /></>,
  cheongung: (c) => <><Truck c={c} wheels={[20, 37, 114]} /><path d="M18 52V43h68v9z" fill={c} /><Canisters c={c} x={26} n={4} w={9} h={34} deg={4} /><path d="M62 50l6-20" fill="none" strokeWidth="1.800" /></>,
  bavar: (c) => <><Truck c={c} cab="nose" wheels={[18, 35, 62, 116]} /><path d="M14 52V44h80v8z" fill={c} /><Canisters c={c} x={18} n={2} w={15} h={40} deg={6} cap /><Radar c={c} x={78} y={30} w={16} h={22} mast={14} /></>,
};

export function ArtilleryArt({ id, c }: { id: string; c: string }) { return <g {...G}>{(ART[id] ?? ART.msta!)(c)}</g>; }
export function DefenceArt({ id, c }: { id: string; c: string }) { return <g {...G}><g transform="translate(7.2 7) scale(.9)">{(DEFENCE[id] ?? DEFENCE.patriot!)(c)}</g></g>; }
