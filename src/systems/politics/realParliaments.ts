import { allocateProportionalSeats, seededUnit, hashText } from './model';
import type { PoliticalState } from './model';
import { WORLD } from './worldParties';

/**
 * Party names only: real names for the listed countries, realistic generic names elsewhere.
 * Strengths, seats and left/right placement are game estimates, not election results.
 */
type Row = [name: string, economic: number, religion: number, nationalism: number, size: number];
interface Named { rows: Row[]; seats?: number; type?: PoliticalState['government']['type'] }

const DETAILED: Record<string, Named> = {
  'country:DZA': { seats: 407, type: 'semi_presidential', rows: [
    ['الحزب الاشتراكي للعمال', -80, -30, 10, 1], ['حزب العمال', -65, -15, 30, 1], ['جبهة القوى الاشتراكية', -45, -20, 10, 2], ['التجمع من أجل الثقافة والديمقراطية', -5, -45, 0, 1],
    ['جبهة التحرير الوطني', -10, 30, 60, 3], ['التجمع الوطني الديمقراطي', 20, 15, 50, 3], ['جبهة المستقبل', 8, 20, 45, 2], ['حركة مجتمع السلم', 25, 70, 35, 2], ['حركة البناء الوطني', 30, 65, 45, 2]] },
  'country:MAR': { seats: 395, type: 'constitutional_monarchy', rows: [
    ['الحزب الاشتراكي الموحد', -65, -20, 10, 1], ['التقدم والاشتراكية', -50, -30, 10, 2], ['الاتحاد الاشتراكي للقوات الشعبية', -35, -20, 20, 2], ['حزب الاستقلال', 5, 25, 50, 3],
    ['العدالة والتنمية', 10, 70, 35, 3], ['الأصالة والمعاصرة', 30, -10, 25, 3], ['الحركة الشعبية', 32, 10, 35, 2], ['التجمع الوطني للأحرار', 45, 0, 20, 3]] },
  'country:TUN': { type: 'presidential', rows: [['حزب العمال', -70, -30, 20, 1], ['حركة الشعب', -35, 5, 55, 2], ['التيار الديمقراطي', -20, -15, 15, 2], ['حركة النهضة', 15, 70, 30, 3], ['الحزب الدستوري الحر', 30, -30, 55, 3]] },
  'country:EGY': { type: 'presidential', rows: [['حزب التجمع', -55, -25, 35, 1], ['المصري الديمقراطي الاجتماعي', -30, -20, 15, 2], ['حزب الوفد', 20, 0, 40, 2], ['مستقبل وطن', 30, 10, 60, 3], ['حماة الوطن', 32, 10, 65, 2], ['حزب النور', 35, 85, 30, 1]] },
  'country:FRA': { type: 'semi_presidential', rows: [['فرنسا الأبية', -70, -30, 5, 3], ['الحزب الشيوعي الفرنسي', -65, -30, 20, 1], ['الخضر', -40, -30, -20, 1], ['الحزب الاشتراكي', -30, -25, 10, 2], ['النهضة', 10, -15, 5, 3], ['الجمهوريون', 45, 15, 40, 2], ['التجمع الوطني', 48, 10, 80, 3]] },
  'country:USA': { type: 'federal_republic', rows: [['حزب الخضر', -55, -25, -10, 0.1], ['الحزب الديمقراطي', -25, -10, 10, 3], ['الحزب الجمهوري', 40, 40, 55, 3], ['الحزب الليبرتاري', 75, -15, 10, 0.1]] },
  'country:GBR': { type: 'parliamentary_monarchy', rows: [['حزب الخضر', -55, -25, -15, 1], ['حزب العمال', -30, -15, 15, 3], ['الديمقراطيون الليبراليون', 0, -20, -10, 2], ['حزب المحافظين', 40, 15, 40, 3], ['إصلاح المملكة المتحدة', 45, 10, 75, 2]] },
  'country:DEU': { type: 'federal_republic', rows: [['اليسار', -70, -30, -10, 2], ['الحزب الاشتراكي الديمقراطي', -30, -15, 10, 3], ['الخضر', -20, -20, -20, 2], ['الاتحاد المسيحي الديمقراطي', 35, 30, 35, 3], ['الديمقراطي الحر', 60, -15, 10, 1], ['البديل من أجل ألمانيا', 45, 10, 80, 3]] },
  'country:ESP': { type: 'parliamentary_monarchy', rows: [['بوديموس', -70, -35, -10, 1], ['سومار', -50, -30, -10, 1], ['الاشتراكي العمالي', -30, -20, 10, 3], ['الحزب الشعبي', 40, 25, 45, 3], ['فوكس', 50, 45, 80, 2]] },
  'country:ITA': { type: 'parliamentary', rows: [['تحالف الخضر واليسار', -60, -30, -10, 1], ['الحزب الديمقراطي', -30, -10, 5, 3], ['حركة خمس نجوم', -20, -10, 25, 2], ['فورزا إيطاليا', 35, 20, 35, 2], ['الرابطة', 40, 25, 70, 2], ['إخوة إيطاليا', 42, 35, 80, 3]] },
  'country:TUR': { type: 'presidential', rows: [['حزب العمال التركي', -75, -40, 10, 1], ['حزب المساواة والديمقراطية للشعوب', -50, -20, -30, 2], ['حزب الشعب الجمهوري', -20, -35, 45, 3], ['الحزب الجيد', 15, 0, 65, 1], ['العدالة والتنمية', 25, 60, 55, 3], ['الحركة القومية', 27, 35, 90, 2]] },
};

const TYPES: Record<string, PoliticalState['government']['type']> = { p: 'presidential', s: 'semi_presidential', r: 'parliamentary', m: 'parliamentary_monarchy', f: 'federal_republic', c: 'constitutional_monarchy', a: 'absolute_monarchy', o: 'one_party', x: 'military' };
const ECONOMIC: Record<string, number> = { L: -50, C: 0, R: 45 };
const parsed = Object.fromEntries(WORLD.trim().split('\n').map((line): [string, Named] => {
  const [, code, type, parties] = /^(\w{3}) (\w) (.+)$/.exec(line)!;
  const rows = parties!.split(';').map((item, i): Row => [item.slice(2), ECONOMIC[item[0]!]! + i, 0, 20, 2]);
  return [`country:${code}`, { type: TYPES[type!]!, rows }];
}));

/** Every sovereign state; the hand-tuned entries above take precedence. Territories keep generic names. */
export const PARTY_LISTS: Record<string, Named> = { ...parsed, ...DETAILED };

/** Generic names for the four generated parties: left, market right, national, green. */
const GENERIC = [
  ['حزب العمال الاشتراكي', 'الحزب الاشتراكي', 'الجبهة العمالية', 'حزب العدالة الاجتماعية'],
  ['حزب المحافظين', 'الحزب الليبرالي', 'حزب التنمية والاقتصاد الحر', 'التحالف الجمهوري'],
  ['الحزب الوطني', 'حزب الوحدة الوطنية', 'الحركة القومية', 'حزب الشعب'],
  ['حزب الخضر', 'التحالف الديمقراطي الأخضر', 'حزب البيئة والتقدم', 'الحركة المدنية الديمقراطية'],
];

export type Wing = 'left' | 'centre' | 'right';
export const wingOf = (economic: number): Wing => (economic <= -20 ? 'left' : economic >= 20 ? 'right' : 'centre');

/** Names the parties of a freshly created country and seats them from left to right. */
export function applyRealParliament(s: PoliticalState): PoliticalState {
  if (!s.countryId.startsWith('country:')) return s;
  const list = PARTY_LISTS[s.countryId];
  const oneParty = s.government.type === 'one_party' && !list?.type;
  if (!list) {
    s.parties.forEach((p, i) => { p.name = GENERIC[i]![hashText(`${s.countryId}:name:${i}`) % GENERIC[i]!.length]!; p.shortName = p.name; });
    if (!oneParty) s.parties.sort((a, b) => a.ideology.economic - b.ideology.economic);
    return s;
  }
  const template = s.parties;
  if (list.type) s.government.type = list.type;
  if (list.type) s.legislature.chambers = ['federal_republic', 'constitutional_monarchy', 'parliamentary_monarchy', 'semi_presidential'].includes(list.type) ? 2 : 1;
  s.parties = [...list.rows].sort((a, b) => a[1] - b[1]).map(([name, economic, religion, nationalism, size], i) => {
    const base = structuredClone(template[i % template.length]!);
    return { ...base, id: `${s.countryId}:party:${i + 1}`, name, shortName: name, popularity: size * (6 + seededUnit(`${s.countryId}:${name}`) * 6),
      ideology: { ...base.ideology, economic, religion, nationalism, social: -religion / 2, authority: 0, environment: 0, centralization: 15, regulation: -economic / 2, welfare: -economic } };
  });
  const sum = s.parties.reduce((n, p) => n + p.popularity, 0);
  s.parties.forEach((p) => { p.popularity = (p.popularity / sum) * 100; });
  const total = list.seats ?? s.legislature.totalSeats;
  const seats = allocateProportionalSeats(s.parties, total);
  s.parties.forEach((p) => { p.seats = seats[p.id] ?? 0; });
  s.legislature.totalSeats = total;
  delete s.legislature.upperSeatsByParty;
  // The largest party governs with its closest partners until they hold a majority.
  const lead = [...s.parties].sort((a, b) => b.seats - a.seats)[0]!;
  const partners = s.parties.filter((p) => p !== lead).sort((a, b) => Math.abs(a.ideology.economic - lead.ideology.economic) - Math.abs(b.ideology.economic - lead.ideology.economic));
  const governing = [lead.id];
  let held = lead.seats;
  for (const p of partners) { if (held > total / 2) break; governing.push(p.id); held += p.seats; }
  s.government.coalition = governing;
  s.government.opposition = s.parties.filter((p) => !governing.includes(p.id)).map((p) => p.id);
  for (const r of s.regions) for (const p of s.parties) p.regionalSupport[r.id] ??= 25;
  s.cabinet.forEach((m, i) => { m.partyId = governing[i % governing.length] ?? null; });
  return s;
}
