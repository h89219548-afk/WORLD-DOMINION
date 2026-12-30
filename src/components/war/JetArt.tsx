/** Fighters seen from above, built from each type's approximate length, span and layout (metres, nose to the right). */
const EDGE = '#11150f', DARK = '#1d221c', GLASS = '#7fb3c9', PALE = '#d4d8cd';
type Surface = [rootFront: number, rootBack: number, tipFront: number, tipBack: number, half: number];
interface Jet {
  len: number; span: number; fw: number; wing: Surface; tail?: Surface; canard?: Surface;
  fins: 1 | 2; engines: 1 | 2; intake: 'side' | 'chin' | 'stealth'; lex?: number; canopy: [from: number, to: number];
  seats?: 2; stealth?: boolean; sting?: boolean; probe?: boolean; irst?: boolean; missiles?: number;
}
const SU: Jet = { len: 21.9, span: 14.7, fw: 2.0, wing: [13.4, 5.2, 7.2, 5.5, 7.35], tail: [5.6, 2.0, 2.6, 1.2, 4.9], fins: 2, engines: 2, intake: 'side', lex: 17.2, canopy: [15.6, 18.6], sting: true, irst: true, missiles: 3 };
export const JETS: Record<string, Jet> = {
  mig29: { len: 17.3, span: 11.4, fw: 1.7, wing: [10.4, 3.6, 5.6, 4.0, 5.7], tail: [4.0, 1.1, 1.6, .2, 3.9], fins: 2, engines: 2, intake: 'side', lex: 13.6, canopy: [11.9, 14.6], irst: true, missiles: 2 },
  su30: { ...SU, canard: [15.4, 13.6, 13.4, 12.8, 3.6], seats: 2, canopy: [14.6, 18.6] },
  su35: SU,
  su57: { len: 20.1, span: 14.1, fw: 2.1, wing: [13.0, 3.6, 6.2, 4.6, 7.0], tail: [4.6, 1.4, 2.0, .6, 5.2], fins: 2, engines: 2, intake: 'stealth', lex: 16.4, canopy: [14.4, 17.2], stealth: true, sting: true, irst: true },
  f16: { len: 15.1, span: 9.96, fw: 1.0, wing: [8.6, 3.2, 5.0, 3.7, 4.9], tail: [3.6, 1.3, 1.6, .6, 2.8], fins: 1, engines: 1, intake: 'chin', lex: 11.4, canopy: [9.6, 12.4], missiles: 3 },
  f15: { len: 19.4, span: 13.0, fw: 2.2, wing: [11.8, 4.6, 6.6, 5.0, 6.5], tail: [4.6, 1.6, 1.6, .4, 4.3], fins: 2, engines: 2, intake: 'side', canopy: [13.4, 16.6], seats: 2, missiles: 3 },
  f22: { len: 18.9, span: 13.6, fw: 2.3, wing: [12.4, 3.4, 6.6, 5.0, 6.8], tail: [5.6, .8, 2.2, .4, 4.4], fins: 2, engines: 2, intake: 'stealth', lex: 14.6, canopy: [13.2, 16.0], stealth: true },
  f35: { len: 15.7, span: 10.7, fw: 2.0, wing: [9.6, 3.0, 5.6, 4.2, 5.35], tail: [4.0, .7, 1.4, .2, 3.4], fins: 2, engines: 1, intake: 'stealth', canopy: [10.4, 13.0], stealth: true },
  tornado: { len: 16.7, span: 13.9, fw: 1.4, wing: [10.6, 6.0, 4.0, 2.8, 6.9], tail: [4.6, 1.4, 1.2, .2, 3.4], fins: 1, engines: 2, intake: 'side', canopy: [10.6, 13.6], seats: 2, probe: true, missiles: 1 },
  typhoon: { len: 16.0, span: 11.0, fw: 1.4, wing: [9.8, 2.2, 3.6, 2.4, 5.5], canard: [13.0, 11.6, 11.4, 11.0, 2.8], fins: 1, engines: 2, intake: 'chin', canopy: [10.4, 13.2], probe: true, irst: true, missiles: 3 },
  mirage: { len: 14.4, span: 9.1, fw: 1.0, wing: [9.6, 2.4, 3.0, 2.0, 4.55], fins: 1, engines: 1, intake: 'side', canopy: [8.6, 11.0], probe: true, missiles: 2 },
  rafale: { len: 15.3, span: 10.9, fw: 1.3, wing: [9.2, 2.2, 3.8, 2.6, 5.4], canard: [11.0, 9.4, 9.4, 8.8, 2.9], fins: 1, engines: 2, intake: 'side', canopy: [9.8, 12.6], probe: true, irst: true, missiles: 3 },
  j10: { len: 16.4, span: 9.8, fw: 1.1, wing: [9.6, 2.4, 3.6, 2.4, 4.9], canard: [12.0, 10.4, 10.2, 9.8, 2.7], fins: 1, engines: 1, intake: 'chin', canopy: [10.6, 13.4], probe: true, missiles: 3 },
  j20: { len: 21.2, span: 13.0, fw: 1.9, wing: [11.4, 2.6, 5.6, 4.2, 6.5], canard: [15.6, 13.6, 13.8, 13.0, 3.9], fins: 2, engines: 2, intake: 'stealth', lex: 16.6, canopy: [15.2, 18.0], stealth: true },
  harrier: { len: 14.1, span: 9.25, fw: 1.4, wing: [9.0, 4.6, 5.2, 4.2, 4.6], tail: [3.0, 1.4, 1.2, .4, 2.6], fins: 1, engines: 1, intake: 'side', canopy: [9.6, 12.0], probe: true, missiles: 2 },
  kaan: { len: 21.0, span: 14.0, fw: 2.3, wing: [13.6, 3.8, 6.8, 5.4, 7.0], tail: [6.0, 1.2, 2.4, .6, 4.8], fins: 2, engines: 2, intake: 'stealth', lex: 16.0, canopy: [14.8, 17.8], stealth: true },
  fa50: { len: 13.1, span: 9.45, fw: .9, wing: [7.2, 3.0, 4.6, 3.4, 4.7], tail: [3.2, 1.2, 1.4, .5, 2.7], fins: 1, engines: 1, intake: 'side', lex: 9.8, canopy: [7.6, 11.2], seats: 2, missiles: 2 },
  kf21: { len: 16.9, span: 11.2, fw: 1.8, wing: [10.4, 3.2, 5.6, 4.2, 5.6], tail: [4.4, 1.0, 1.8, .5, 3.8], fins: 2, engines: 2, intake: 'stealth', lex: 12.8, canopy: [11.6, 14.2], stealth: true, irst: true, missiles: 2 },
  f5: { len: 14.7, span: 8.1, fw: 1.3, wing: [8.0, 3.8, 5.0, 4.0, 4.05], tail: [3.0, 1.2, 1.4, .4, 2.6], fins: 2, engines: 2, intake: 'side', lex: 10.2, canopy: [9.2, 11.8], missiles: 1 },
};

export function JetArt({ id, c }: { id: string; c: string }) {
  const j = JETS[id] ?? JETS.f16!;
  const { len: L, fw } = j;
  const s = Math.min(134 / (L + (j.probe ? .8 : 0)), 66 / (j.span + .8));
  const nose = j.canopy[1] + (L - j.canopy[1]) * .25;
  const body = `M${L} 0C${L - 1.2} ${fw * .22} ${nose} ${fw * .42} ${j.canopy[0]} ${fw * .55}L${j.canopy[0] - 1.6} ${fw}L1.4 ${fw * .92}L.7 ${fw * .5}V${-fw * .5}L1.4 ${-fw * .92}L${j.canopy[0] - 1.6} ${-fw}L${j.canopy[0]} ${-fw * .55}C${nose} ${-fw * .42} ${L - 1.2} ${-fw * .22} ${L} 0Z`;
  /** A lifting surface on one side; m mirrors it. */
  const surface = ([rf, rb, tf, tb, half]: Surface, m: number, root = fw * .8) => `M${rf} ${m * root}L${tf} ${m * half}L${tb} ${m * half}L${rb} ${m * root}Z`;
  const mid = ([rf, rb, tf, tb, half]: Surface, k: number, m: number) => [((rf + (tf - rf) * k) + (rb + (tb - rb) * k)) / 2, m * (fw * .8 + (half - fw * .8) * k)] as const;
  const [wrf, wrb, wtf, wtb, wh] = j.wing;
  const [c0, c1] = j.canopy, cw = Math.min(.55, fw * .42);
  return <g transform={`translate(${(144 - L * s) / 2} 36) scale(${s})`} stroke={EDGE} strokeWidth={.55 / s} strokeLinejoin="round" strokeLinecap="round">
    {[1, -1].map((m) => <g key={m}>
      {j.tail && <><path d={surface(j.tail, m)} fill={c} /><path d={`M${(j.tail[0] + j.tail[1]) / 2 - .3} ${m * fw}L${(j.tail[2] + j.tail[3]) / 2} ${m * (j.tail[4] - .2)}`} fill="none" opacity=".6" /></>}
      <path d={surface(j.wing, m)} fill={c} />
      {/* leading edge slat, flaps and aileron */}
      <path d={`M${wrf - .5} ${m * fw}L${wtf - .25} ${m * (wh - .15)}`} fill="none" opacity=".6" />
      <path d={`M${wrb + 1.0} ${m * (fw + .2)}L${wtb + .7} ${m * (wh - .3)}`} fill="none" opacity=".75" />
      <path d={`M${wrb + .9 + (wtb - wrb) * .55} ${m * (fw + (wh - fw) * .55)}L${wrb + (wtb - wrb) * .55} ${m * (.8 * fw + (wh - .8 * fw) * .55)}`} fill="none" />
      {j.canard && <><path d={surface(j.canard, m)} fill={c} /><path d={surface(j.canard, m)} fill="#fff" opacity=".12" stroke="none" /></>}
      {j.lex && <path d={`M${j.lex} ${m * fw * .5}Q${(j.lex + wrf) / 2} ${m * fw * .95} ${wrf - 1.2} ${m * (fw * 1.25)}L${wrf - 2} ${m * fw * .7}Z`} fill={c} />}
      {/* pylons and missiles under the wing, plus the wingtip rail */}
      {Array.from({ length: j.missiles ?? 0 }, (_, i) => { const tip = i === (j.missiles ?? 0) - 1; const [x, y] = mid(j.wing, tip ? 1 : .32 + i * .3, m); const len = tip ? 2.9 : 3.4 - i * .3;
        return <g key={i}><path d={`M${x - len / 2} ${y - .14}h${len}l.45 .14-.45 .14h${-len}Z`} fill={PALE} /><path d={`M${x - len / 2} ${y - .14}l-.15-.3h.5l.2 .3M${x - len / 2} ${y + .14}l-.15 .3h.5l.2-.3M${x + len * .22} ${y - .14}l-.1-.22h.25l.15 .22M${x + len * .22} ${y + .14}l-.1 .22h.25l.15-.22`} fill={PALE} /></g>; })}
    </g>)}
    <path d={body} fill={c} />
    <path d={body} fill="#fff" opacity=".07" stroke="none" />
    {/* air intakes */}
    {[1, -1].map((m) => <g key={m}>
      {j.intake === 'chin' ? <path d={`M${c0 + .6} ${m * fw * .55}q-.5 ${m * fw * .55} -2.6 ${m * fw * .42}l-.4 ${-m * .25}z`} fill={DARK} />
        : <path d={j.intake === 'stealth' ? `M${c0 + .9} ${m * fw * .58}L${c0 - .4} ${m * fw * 1.18}L${c0 - 3.6} ${m * fw}L${c0 - 1.8} ${m * fw * .55}Z` : `M${c0 + .2} ${m * fw * .62}L${c0} ${m * fw * 1.15}L${c0 - 3.4} ${m * fw}V${m * fw * .6}Z`} fill={c} />}
      {j.intake !== 'chin' && <path d={`M${c0 + (j.intake === 'stealth' ? .9 : .2)} ${m * fw * .62}L${c0 - (j.intake === 'stealth' ? .4 : 0)} ${m * fw * 1.14}`} stroke={DARK} strokeWidth=".3" fill="none" />}
    </g>)}
    {/* vertical fins seen from above (canted on twin tails) */}
    {j.fins === 2 ? [1, -1].map((m) => <g key={m}><path d={`M${j.len * .27} ${m * fw * .72}L${j.len * .09} ${m * fw * (j.stealth ? 1.75 : 1.2)}L${j.len * .04} ${m * fw * (j.stealth ? 1.7 : 1.15)}L${j.len * .1} ${m * fw * .72}Z`} fill={c} /><path d={`M${j.len * .27} ${m * fw * .72}L${j.len * .09} ${m * fw * (j.stealth ? 1.75 : 1.2)}L${j.len * .04} ${m * fw * (j.stealth ? 1.7 : 1.15)}L${j.len * .1} ${m * fw * .72}Z`} fill="#000" opacity=".3" stroke="none" /></g>)
      : <><path d={`M${L * .33} 0L${L * .13} .17H${L * .04}V-.17H${L * .13}Z`} fill={c} /><path d={`M${L * .2} 0H${L * .05}`} fill="none" /></>}
    {/* engine nozzles with petals */}
    {(j.engines === 2 ? [fw * .46, -fw * .46] : [0]).map((y) => { const r = j.engines === 2 ? fw * .36 : Math.min(.75, fw * .6); return <g key={y}><path d={`M.9 ${y - r}L0 ${y - r * .72}V${y + r * .72}L.9 ${y + r}Z`} fill="#55524a" /><path d={`M.9 ${y - r * .5}L0 ${y - r * .36}M.9 ${y}H0M.9 ${y + r * .5}L0 ${y + r * .36}`} fill="none" /></g>; })}
    {j.sting && <path d={`M1.2 -.2L-.6 0L1.2 .2Z`} fill={c} />}
    {/* panel lines, airbrake and gun port */}
    <path d={`M2.6 ${-fw * .7}V${fw * .7}M${c0 - 4.2} ${-fw * .85}V${fw * .85}M${c0 - 1.4} ${-fw * .8}V${fw * .8}M2.6 0H${c0 - .4}`} fill="none" opacity=".35" />
    <path d={`M${c0 - 3.8} ${-fw * .3}h1.6v${fw * .6}h-1.6z`} fill="none" opacity=".45" />
    <path d={`M${c0 - .6} ${-fw * .66}h.9`} fill="none" stroke={DARK} strokeWidth=".14" />
    {/* canopy, frames and pilots */}
    <path d={`M${c1} 0C${c1 - .5} ${-cw} ${c0 + .8} ${-cw} ${c0} ${-cw * .35}V${cw * .35}C${c0 + .8} ${cw} ${c1 - .5} ${cw} ${c1} 0Z`} fill={j.stealth ? '#c9a45a' : GLASS} />
    <path d={`M${c1 - .9} ${-cw * .72}V${cw * .72}${j.seats ? `M${(c0 + c1) / 2} ${-cw * .8}V${cw * .8}` : ''}`} fill="none" />
    <circle cx={c1 - 1.45} cy="0" r={cw * .4} fill={DARK} stroke="none" />
    {j.seats && <circle cx={c0 + .8} cy="0" r={cw * .4} fill={DARK} stroke="none" />}
    <path d={`M${c1 - .7} ${-cw * .3}Q${(c0 + c1) / 2} ${-cw * .8} ${c0 + .6} ${-cw * .4}`} fill="none" stroke="#fff" opacity=".7" />
    {j.irst && <circle cx={c1 + .45} cy={fw * .12} r=".17" fill={GLASS} />}
    {j.probe && <path d={`M${c1 + .2} ${-fw * .42}H${L - .2}l.4-.15`} fill="none" stroke={DARK} strokeWidth=".14" />}
    <path d={`M${L - 1.1} ${-fw * .2}V${fw * .2}M${L} 0h.6`} fill="none" />
  </g>;
}
