import type { ReactNode } from 'react';
import { GROUPS, type SectionId } from './list';

/** One colour for each group, so a picture also says where it belongs. */
const COLOURS = ['#2f5487', '#7a3f55', '#2b6b70', '#4e4a86'];
const INK = '#f2f5fa', GOLD = '#f2b84b', DARK = '#12203a';

const ART: Record<SectionId, ReactNode> = {
  // A house with a flag.
  overview: <><path d="M5 15l8-7 8 7v12H5z" fill={INK} /><path d="M11 27v-7h5v7z" fill={DARK} /><path d="M24 27V6" stroke={INK} strokeWidth="1.600" /><path d="M24 6h5l-1.500 2.500L29 11h-5z" fill={GOLD} /></>,
  // Columns under a roof.
  government: <><path d="M4 11l12-7 12 7z" fill={INK} /><path d="M7 13h3v11H7zM14.500 13h3v11h-3zM22 13h3v11h-3z" fill={INK} /><path d="M4 25h24v3H4z" fill={GOLD} /></>,
  // A pile of coins.
  economy: <><g fill={GOLD} stroke={DARK} strokeWidth=".8">{[25, 21.500, 18].map((y) => <ellipse key={y} cx="11" cy={y} rx="7" ry="3" />)}{[25, 21.500, 18, 14.500, 11].map((y) => <ellipse key={y} cx="22" cy={y} rx="6" ry="2.600" />)}</g></>,
  // Three people.
  population: <g fill={INK}><circle cx="16" cy="10" r="5" /><path d="M8 27q0-10 8-10t8 10z" /><circle cx="6.500" cy="14" r="3" /><path d="M2 26q0-7 4.500-7l2 1-3 6zM25.500 11a3 3 0 110 6 3 3 0 010-6zM30 26q0-7-4.500-7l-2 1 3 6z" /></g>,
  // An oil pump.
  resources: <><path d="M4 27h24v2H4z" fill={INK} /><path d="M10 27l5-15 5 15h-3l-2-7-2 7z" fill={INK} /><path d="M5 15l20-7 1.500 4L6.500 17z" fill={GOLD} /><path d="M24 7q6 0 4 8l-3-2z" fill={INK} /><path d="M27 15v12" stroke={INK} strokeWidth="1.400" /></>,
  // A crane.
  infrastructure: <><path d="M8 28V6h3v22zM5 28h9v2H5z" fill={INK} /><path d="M8 6h21v3H11zM11 9l8 0-8 7z" fill={GOLD} /><path d="M25 9v9" stroke={INK} strokeWidth="1.200" /><path d="M21 18h8v6h-8z" fill={INK} /></>,
  // A flask.
  technology: <><path d="M12 4h8v2h-1v7l8 13q1 3-2 3H7q-3 0-2-3l8-13V6h-1z" fill={INK} /><path d="M10 21h12l4 6H6z" fill="#69c4c9" /><circle cx="15" cy="24" r="1.400" fill={INK} /><circle cx="18" cy="17" r="1.200" fill="#69c4c9" /></>,
  // A soldier's helmet and rifle.
  military: <><path d="M6 19q0-12 10-12t10 12z" fill={INK} /><path d="M3 19h26v3H3z" fill={INK} /><path d="M16 9l1.500 3.500 3.500.3-2.700 2.400.8 3.500-3.100-1.900-3.100 1.900.8-3.500-2.700-2.400 3.500-.3z" fill={GOLD} /><path d="M9 22q7 9 14 0" fill="none" stroke={INK} strokeWidth="1.600" /></>,
  // A tank.
  arsenal: <><path d="M9 13h11l2 5H8z" fill={INK} /><path d="M19 14h12v2H20z" fill={INK} /><path d="M4 18h24l-2 4H6z" fill={GOLD} /><rect x="3" y="21" width="26" height="7" rx="3.500" fill={INK} />{[8, 13, 18, 23].map((x) => <circle key={x} cx={x} cy="24.500" r="2" fill={DARK} />)}</>,
  // A watchtower.
  security: <><path d="M8 7h16l-2-4H10zM9 8h14v7H9z" fill={INK} /><path d="M12 10h8v3h-8z" fill={DARK} /><path d="M7 15h18v2H7z" fill={GOLD} /><path d="M11 17L8 29M21 17l3 12M10 22l12 5M22 22l-12 5" stroke={INK} strokeWidth="1.800" fill="none" /></>,
  // An eye under a magnifying glass.
  intelligence: <><circle cx="14" cy="14" r="10" fill={DARK} stroke={INK} strokeWidth="2.500" /><path d="M7 14q7-8 14 0-7 8-14 0z" fill={INK} /><circle cx="14" cy="14" r="3" fill="#2b6b70" /><path d="M21 21l8 8" stroke={GOLD} strokeWidth="4" strokeLinecap="round" /></>,
  // A crown and a dagger.
  power: <><path d="M3 9l6 5 4-9 4 9 6-5-2 12H5z" fill={GOLD} /><path d="M5 22h16v3H5z" fill={GOLD} /><path d="M26 6l3 14h-6z" fill={INK} /><path d="M22 20h8v2h-8zM24.800 22h2.400v7h-2.400z" fill={INK} /></>,
  // A ballot going into a box.
  rivalry: <><path d="M10 3h12v13H10z" fill={INK} /><path d="M12.500 9l3 3 5-6" fill="none" stroke="#2f7d4f" strokeWidth="2.200" /><path d="M5 15h22v14H5z" fill={GOLD} /><path d="M9 15h14v2.500H9z" fill={DARK} /></>,
  // A warship under a crosshair.
  operations: <><path d="M3 21h26l-4 7H8z" fill={INK} /><path d="M10 16h11v5H10zM14 12h4v4h-4z" fill={INK} /><circle cx="16" cy="8" r="5" fill="none" stroke={GOLD} strokeWidth="1.800" /><path d="M16 1v5M16 10v5M9 8h5M18 8h5" stroke={GOLD} strokeWidth="1.800" /></>,
  // A megaphone.
  media: <><path d="M5 13h6l13-8v22l-13-8H5z" fill={INK} /><path d="M7 20h5l2 8h-4z" fill={INK} /><path d="M24 5h3v22h-3z" fill={GOLD} /><path d="M29 12q3 4 0 8" fill="none" stroke={GOLD} strokeWidth="1.800" /></>,
  // A white dove.
  diplomacy: <><path d="M4 18q8 0 10-4-2-7 4-11 1 8 5 10l6 1-4 3q-1 9-11 9l-8 3 4-6q-4-1-6-5z" fill={INK} /><circle cx="24" cy="15" r="1" fill={DARK} /><path d="M27 17q3 5-2 9" fill="none" stroke="#7fc77f" strokeWidth="1.600" /></>,
  // Two flags.
  relations: <><path d="M7 29V4M25 29V4" stroke={INK} strokeWidth="1.800" /><path d="M8 5h8l-2 4 2 4H8z" fill={GOLD} /><path d="M24 5h-8l2 4-2 4h8z" fill={INK} /><path d="M10 22h12M10 22l3-3M10 22l3 3M22 22l-3-3M22 22l-3 3" fill="none" stroke={INK} strokeWidth="1.800" /></>,
  // A cargo ship.
  trade: <><path d="M3 20h26l-4 7H7z" fill={INK} /><path d="M7 14h6v6H7zM14 14h6v6h-6z" fill={GOLD} /><path d="M14 8h6v6h-6z" fill="#d9735f" /><path d="M23 11h4v9h-4z" fill={INK} /><path d="M3 29q3-2 6 0t6 0 6 0 6 0" fill="none" stroke="#9fd0e8" strokeWidth="1.300" /></>,
  // A world split in two.
  coldwar: <><path d="M15 3a13 13 0 000 26z" fill="#c0453a" /><path d="M17 3a13 13 0 010 26z" fill="#3b7fc4" /><path d="M5 12h10M5 20h10M17 12h10M17 20h10M9 7q-5 9 0 18M23 7q5 9 0 18" fill="none" stroke={INK} strokeWidth=".9" /><path d="M16 1v30" stroke={INK} strokeWidth="1.600" strokeDasharray="3 2" /></>,
  // A cup.
  goals: <><path d="M9 4h14v8q0 8-7 8t-7-8z" fill={GOLD} /><path d="M9 7H4q0 8 7 8M23 7h5q0 8-7 8" fill="none" stroke={GOLD} strokeWidth="2.200" /><path d="M14 20h4v4h-4zM9 24h14v5H9z" fill={INK} /></>,
  // Rising bars.
  statistics: <><path d="M4 4v24h25" fill="none" stroke={INK} strokeWidth="2" /><path d="M8 19h4v7H8zM15 14h4v12h-4z" fill={INK} /><path d="M22 7h4v19h-4z" fill={GOLD} /></>,
  // A newspaper.
  events: <><path d="M4 6h20v22H6q-2 0-2-2z" fill={INK} /><path d="M24 11h4v15q0 2-2 2h-2z" fill={GOLD} /><path d="M7 10h14v3H7z" fill={DARK} /><path d="M7 16h6v6H7zM15 17h6M15 21h6M7 25h14" fill="#8a9a8f" stroke="#8a9a8f" strokeWidth="1.200" /></>,
  // A gear.
  settings: <><path d="M13.500 3h5l.7 3.500 2.600 1.100 3-2 3.500 3.500-2 3 1.100 2.600 3.600.8v5l-3.600.7-1.100 2.600 2 3-3.500 3.500-3-2-2.600 1.100-.7 3.600h-5l-.7-3.600-2.600-1.100-3 2-3.500-3.500 2-3-1.100-2.600L1 20.500v-5l3.600-.8 1.100-2.600-2-3 3.500-3.500 3 2 2.600-1.100z" fill={INK} /><circle cx="16" cy="18" r="5" fill={DARK} /></>,
};

export function SectionArt({ id }: { id: SectionId }) {
  const group = GROUPS.findIndex((g) => g.ids.includes(id));
  return <svg className="section-art" viewBox="0 0 32 32" aria-hidden="true">
    <rect x="-3" y="-3" width="38" height="38" rx="9" fill={COLOURS[group]} />
    <svg x="0" y="0" width="32" height="32" viewBox="0 0 32 32">{ART[id]}</svg>
  </svg>;
}
