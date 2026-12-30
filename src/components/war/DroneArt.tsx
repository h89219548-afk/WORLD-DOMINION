/** Drones seen from above (nose to the right), each from its own layout. Sizes are fitted to the card. */
const EDGE = '#11150f', DARK = '#1d221c', GLASS = '#7fb3c9', PALE = '#d4d8cd';

type Tail = 'v' | 'inv' | 't' | 'boom' | 'boomv' | 'plain' | 'none';
interface Uav {
  kind: 'prop' | 'flying' | 'delta' | 'jet' | 'x';
  /** Half wingspan, root and tip chord, wing position and sweep; fuselage nose, tail and half width. */
  half?: number; chord?: number; tip?: number; at?: number; sweep?: number; nose?: number; end?: number; fw?: number;
  tail?: Tail; bulb?: boolean; push?: boolean; tractor?: boolean; twin?: boolean; pylons?: number; winglet?: boolean; canard?: boolean; outline?: string;
}
const male: Uav = { kind: 'prop', half: 34, chord: 9, tip: 3.5, at: 72, sweep: 2, nose: 122, end: 24, fw: 4, tail: 'v', bulb: true, push: true, pylons: 2 };
export const UAVS: Record<string, Uav> = {
  orlan: { kind: 'prop', half: 27, chord: 9, tip: 6, at: 80, sweep: 1, nose: 104, end: 38, fw: 3.2, tail: 't', tractor: true },
  forpost: { kind: 'prop', half: 30, chord: 10, tip: 6, at: 76, sweep: 0, nose: 100, end: 54, fw: 4.5, tail: 'boom', push: true },
  lancet: { kind: 'x', nose: 126, end: 24, fw: 3.6, half: 28 },
  orion: { ...male, half: 33, tail: 'v' },
  geran: { kind: 'delta', outline: '126,0 116,3 92,5 42,33 30,33 33,6 24,5', winglet: true, push: true, nose: 126, end: 24 },
  shahed136: { kind: 'delta', outline: '126,0 114,3 96,4 40,31 28,31 34,5 24,4', winglet: true, push: true, nose: 126, end: 24 },
  okhotnik: { kind: 'flying', outline: '122,0 100,7 46,34 36,34 48,18 30,20 26,11 34,6 26,0' },
  raven: { kind: 'prop', half: 26, chord: 11, tip: 7, at: 78, sweep: 2, nose: 108, end: 34, fw: 2.6, tail: 'plain', push: true },
  switchblade: { kind: 'prop', half: 20, chord: 6, tip: 5, at: 92, sweep: 0, nose: 122, end: 24, fw: 3, tail: 'plain', push: true, canard: true },
  grayeagle: { ...male, half: 34, chord: 9.5, pylons: 2 },
  reaper: { ...male, half: 35, chord: 10, nose: 126, fw: 4.5, pylons: 3 },
  rq170: { kind: 'flying', outline: '108,0 98,9 62,34 50,35 56,22 46,14 48,7 40,0' },
  globalhawk: { kind: 'prop', half: 36, chord: 8, tip: 2.6, at: 72, sweep: 6, nose: 118, end: 30, fw: 5.2, tail: 'v', bulb: true },
  kzo: { kind: 'prop', half: 24, chord: 10, tip: 7, at: 66, sweep: 9, nose: 106, end: 40, fw: 5, tail: 'none', push: true, winglet: true },
  luna: { kind: 'prop', half: 28, chord: 9, tip: 4, at: 78, sweep: 1, nose: 104, end: 44, fw: 3.2, tail: 'boomv', push: true },
  patroller: { ...male, tail: 't', half: 32, fw: 3.6, bulb: false, pylons: 1 },
  neuron: { kind: 'flying', outline: '118,0 96,8 58,34 48,34 58,17 40,21 42,8 36,0' },
  ch4: { ...male, half: 33, tail: 'v', pylons: 2 },
  wingloong: { ...male, half: 35, nose: 124, pylons: 3 },
  wz7: { kind: 'prop', half: 33, chord: 9, tip: 4, at: 66, sweep: 14, nose: 122, end: 28, fw: 4, tail: 'v', bulb: true, winglet: true },
  gj11: { kind: 'flying', outline: '116,0 100,6 50,35 40,35 54,16 44,15 46,7 40,0' },
  watchkeeper: { kind: 'prop', half: 30, chord: 9, tip: 5, at: 76, sweep: 1, nose: 108, end: 52, fw: 4, tail: 'boomv', push: true },
  protector: { ...male, half: 36, tip: 3, winglet: true, pylons: 3, fw: 4.4 },
  tb2: { kind: 'prop', half: 34, chord: 10, tip: 4, at: 74, sweep: 3, nose: 108, end: 50, fw: 4.6, tail: 'boomv', push: true, pylons: 2 },
  anka: { ...male, half: 33, tail: 'v', pylons: 2, fw: 4.2 },
  tb3: { kind: 'prop', half: 33, chord: 10.5, tip: 4.5, at: 74, sweep: 4, nose: 110, end: 48, fw: 5, tail: 'boomv', push: true, pylons: 3 },
  akinci: { ...male, half: 35, chord: 11, nose: 126, fw: 5, tail: 't', twin: true, push: false, tractor: true, pylons: 3, bulb: true },
  kizilelma: { kind: 'jet', half: 26, nose: 134, end: 14, fw: 6, canard: true },
  rq101: { kind: 'prop', half: 27, chord: 9, tip: 6, at: 76, sweep: 1, nose: 102, end: 48, fw: 4, tail: 'boom', push: true },
  kusfs: { ...male, half: 34, pylons: 2, fw: 4.4 },
  mohajer: { kind: 'prop', half: 30, chord: 9, tip: 6, at: 76, sweep: 0, nose: 110, end: 46, fw: 4, tail: 'boomv', push: true, pylons: 2 },
  shahed129: { ...male, half: 34, chord: 8.5, tail: 'v', bulb: false, pylons: 2 },
};

export function DroneArt({ id, c }: { id: string; c: string }) {
  const u = UAVS[id] ?? UAVS.orion!;
  const { nose = 120, end = 24, fw = 4, half = 30, chord = 9, tip = 4, at = 74, sweep = 2 } = u;
  const prop = (x: number, y = 0, r = 9) => <g><ellipse cx={x} cy={y} rx="1.300" ry={r} fill={PALE} opacity=".65" /><path d={`M${x} ${y - r}V${y + r}`} fill="none" stroke={DARK} strokeWidth="1.400" /><circle cx={x} cy={y} r="1.800" fill={DARK} /></g>;
  const store = (x: number, y: number) => <g><path d={`M${x - 8} ${y - 1}h13l4 1-4 1h-13z`} fill={PALE} /><path d={`M${x - 8} ${y - 1}l-1-2h3l2 2M${x - 8} ${y + 1}l-1 2h3l2-2`} fill={PALE} /><path d={`M${x - 3} ${y}h4`} fill="none" strokeWidth=".4" /></g>;
  const eye = (x: number) => <><circle cx={x} cy="0" r="2.600" fill={GLASS} /><circle cx={x + .8} cy="-.8" r=".8" fill="#fff" stroke="none" /></>;
  const panel = (d: string) => <path d={d} fill="none" opacity=".45" />;
  let body;
  if (u.kind === 'flying' || u.kind === 'delta') {
    const pts = u.outline!.split(' ').map((p) => p.split(',').map(Number) as [number, number]);
    const shape = 'M' + [...pts.map(([x, y]) => `${x} ${-y}`), ...[...pts].reverse().map(([x, y]) => `${x} ${y}`)].join('L') + 'Z';
    const tipPt = pts.reduce((a, b) => (b[1] > a[1] ? b : a)), front = pts[0]![0], back = pts.at(-1)![0];
    body = <>
      <path d={shape} fill={c} />
      {[1, -1].map((m) => <g key={m} transform={`scale(1 ${m})`}>
        {panel(`M${front - 46} 6L${tipPt[0] + 1} ${tipPt[1] - 7}M${back + 12} 9L${tipPt[0] - 6} ${tipPt[1] - 5}M${back + 8} 2H${front - 20}`)}
        {u.winglet && <path d={`M${tipPt[0] + 4} ${tipPt[1] + 1.500}h-18l-2-3h16z`} fill={c} />}
      </g>)}
      <path d={`M${front - 8} 0C${front - 22} ${-7} ${front - 44} ${-7} ${back + 10} -3V3C${front - 44} 7 ${front - 22} 7 ${front - 8} 0Z`} fill={c} />
      <path d={`M${front - 8} 0C${front - 22} ${-7} ${front - 44} ${-7} ${back + 10} -3`} fill="none" stroke="#fff" opacity=".3" />
      {u.kind === 'flying' ? <><path d={`M${front - 26} -4h-9l3 4-3 4h9z`} fill={DARK} /><path d={`M${back + 2} -4h7v8h-7z`} fill={DARK} />{eye(front - 14)}</>
        : <><path d={`M${back + 4} -3h14v6h-14z`} fill={DARK} />{[-1.6, 0, 1.6].map((y) => <path key={y} d={`M${back + 7} ${y}h8`} fill="none" stroke="#777b6c" />)}{prop(back - 2, 0, 11)}<circle cx={front - 4} cy="0" r="2" fill={DARK} /></>}
    </>;
  } else if (u.kind === 'x') {
    body = <>
      {[1, -1].map((m) => <g key={m} transform={`scale(1 ${m})`}>
        {[[92, 80], [46, 34]].map(([x, tx]) => <g key={x}><path d={`M${x} -3L${tx} ${-half}h-9l5 ${half - 3}Z`} fill={c} />{panel(`M${x! - 5} -5L${tx! - 4} ${-half + 2}`)}</g>)}
      </g>)}
      <path d={`M${end} -${fw}H${nose - 10}q10 0 10 ${fw}t-10 ${fw}H${end}Z`} fill={c} />
      {panel(`M44 -${fw}V${fw}M66 -${fw}V${fw}M98 -${fw}V${fw}M46 0H94`)}{eye(nose - 4)}{prop(end - 2, 0, 9)}
    </>;
  } else if (u.kind === 'jet') {
    body = <>
      {[1, -1].map((m) => <g key={m} transform={`scale(1 ${m})`}>
        <path d="M82 -6L48 -32H36L40 -6Z" fill={c} />{panel('M74 -8L42 -30M52 -8L40 -26')}
        <path d="M108 -5L96 -17h-7l4 12Z" fill={c} />
        <path d="M34 -5L16 -18h-7l8 13Z" fill="#000" opacity=".35" />
        <path d="M86 -6L76 -11H60l4 5Z" fill={DARK} />
      </g>)}
      <path d={`M${nose} 0C118 -5 100 -${fw} 84 -${fw}H${end + 6}L${end} -3.500V3.500L${end + 6} ${fw}H84C100 ${fw} 118 5 ${nose} 0Z`} fill={c} />
      <path d={`M${end} -3.500h-5l1 3.500-1 3.500h5z`} fill="#55524a" />{panel(`M30 0H104M40 -5V5M64 -6V6M90 -6V6`)}
      <path d="M116 0q-8-4-18 0 10 4 18 0z" fill={GLASS} />
    </>;
  } else {
    const root = fw * .7, wingX = (k: number) => at - sweep * k;
    const booms = u.tail === 'boom' || u.tail === 'boomv';
    body = <>
      {[1, -1].map((m) => <g key={m} transform={`scale(1 ${m})`}>
        {booms && <><path d={`M${at - 2} -12.500L${end - 30} -12.500v-2.400L${at - 2} -15Z`} fill={c} />
          {u.tail === 'boom' ? <path d={`M${end - 22} -17h-9l-1 17h6Z`} fill={c} /> : <path d={`M${end - 20} -14L${end - 31} 0h-6l8-14Z`} fill={c} />}</>}
        <path d={`M${at + chord / 2} ${-root}L${wingX(1) + tip / 2} ${-half}h${-tip}L${at - chord / 2} ${-root}Z`} fill={c} />
        {panel(`M${at - chord * .22} ${-root - 3}L${wingX(1) - tip * .2} ${-half + 2}M${at - chord * .22 - sweep * .6} ${-half * .6}h${-chord * .25}`)}
        {u.winglet && <path d={`M${wingX(1) + tip / 2} ${-half}h${-tip - 3}l1-2h${tip}z`} fill={DARK} />}
        {u.canard && <path d={`M${nose - 14} -2L${nose - 18} -12h-4l0 10Z`} fill={c} />}
        {(u.tail === 'v' || u.tail === 'inv') && <><path d={`M${end + 14} -2L${end + 3} -15h-7L${end + 3} -2Z`} fill={c} />{panel(`M${end + 9} -3L${end} -14`)}</>}
        {u.tail === 't' && <path d={`M${end + 8} 0L${end + 4} -15h-6L${end} 0Z`} fill={c} />}
        {u.tail === 'plain' && <path d={`M${end + 9} 0L${end + 3} -11h-6L${end} 0Z`} fill={c} />}
        {Array.from({ length: u.pylons ?? 0 }, (_, i) => { const k = .3 + i * .22; return <g key={i}>{store(wingX(k) + 3, -half * k)}</g>; })}
        {u.twin && <><path d={`M${at - 6} -15h20q5 0 5 2.500t-5 2.500h-20z`} fill={c} />{prop(at + 23, -12.5, 8)}</>}
      </g>)}
      <path d={u.bulb ? `M${end} -2.200L${at - 6} ${-fw * .85}H${nose - 26}C${nose - 20} ${-fw * 1.7} ${nose} ${-fw * 1.3} ${nose} 0S${nose - 20} ${fw * 1.7} ${nose - 26} ${fw * .85}H${at - 6}L${end} 2.200Z`
        : `M${end} -2L${at - 8} ${-fw}H${nose - 10}Q${nose} ${-fw} ${nose} 0T${nose - 10} ${fw}H${at - 8}L${end} 2Z`} fill={c} />
      <path d={`M${at - 8} ${-fw * .5}H${nose - 8}`} fill="none" stroke="#fff" opacity=".35" />
      {panel(`M${at - 10} ${-fw * .8}V${fw * .8}M${at + 8} ${-fw * .8}V${fw * .8}M${end + 6} 0H${at - 12}`)}
      <path d={`M${at - 2} -2.500h9l2 2.500-2 2.500h-9z`} fill={DARK} />
      {eye(nose - 8)}
      <path d={`M${at + 14} 0h-3M${at + 18} 0l4-3`} fill="none" strokeWidth=".4" />
      {u.tractor && !u.twin && prop(nose + 2, 0, 10)}
      {u.push && prop(booms ? at - chord / 2 - 9 : end - 2, 0, booms ? 9 : 10)}
      {[1, -1].map((m) => <g key={m} transform={`scale(1 ${m})`}>
        <circle cx={wingX(.72)} cy={-half * .72} r="2.200" fill={PALE} /><circle cx={wingX(.72)} cy={-half * .72} r="1" fill="#a0433a" stroke="none" />
        <circle cx={wingX(1)} cy={-half + 1} r=".9" fill={m > 0 ? '#c0392b' : '#2f9e5b'} stroke="none" />
      </g>)}
      <circle cx={nose - 18} cy={fw * .9} r="2.600" fill={DARK} /><circle cx={nose - 17.2} cy={fw * .9} r="1" fill={GLASS} stroke="none" />
    </>;
  }
  return <g transform="translate(5 36) scale(.93 .93)" stroke={EDGE} strokeWidth=".55" strokeLinejoin="round" strokeLinecap="round">{body}</g>;
}
