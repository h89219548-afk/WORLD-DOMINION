import { diplomacy } from '../diplomacy/DiplomacySystem';
import { army, BATCH } from '../army/ArmySystem';
import { chronicle } from '../chronicle/ChronicleSystem';
import { economy } from '../economy/EconomySystem';
import type { Point } from '../military/MilitarySystem';
import { war } from '../war/WarSystem';
import { arsenal, buyCost, IMPORT_MARKUP, modelsOf } from './ArsenalSystem';
import { FAMILIES, family, modelName, type Branch } from './weapons';

/** A seller pays half the price for second-hand equipment. */
export const RESALE = 0.5;
export const sellers = (me: string) => FAMILIES.map((f) => ({ family: f.id, country: `country:${f.iso}` })).filter((s) => s.country !== me);

/** Why a country will not sell to you, or nothing if it will. */
export function refusal(me: string, seller: string): string | undefined {
  const r = diplomacy.get(me, seller);
  if (war.atWar(seller)) return 'أنتم في حرب';
  if (r.sanctionsBy.length) return 'توجد عقوبات بينكما';
  if (r.score <= -30) return 'العلاقات عدائية';
  return undefined;
}
/** Share of your monthly output one batch costs: friends sell cheaper. */
export const marketPrice = (me: string, seller: string, tier: number) =>
  buyCost(tier) * IMPORT_MARKUP * (1 - Math.max(-30, Math.min(50, diplomacy.get(me, seller).score)) / 250);

export function buyFrom(me: string, familyId: string, branch: Branch, tier: number, home?: Point): boolean {
  const seller = `country:${family(familyId).iso}`;
  if (seller === me || refusal(me, seller) || !arsenal.purchase(me, seller, familyId, branch, tier, marketPrice(me, seller, tier), home)) return false;
  diplomacy.adjust(me, seller, 1, 'Arms deal');
  chronicle.addOnce({ category: 'decision', title: 'صفقة سلاح مع {a}', a: seller });
  return true;
}

/** Sells one batch that no army has set aside. */
export function sell(me: string, familyId: string, branch: Branch, tier: number): boolean {
  const entry = modelsOf(familyId, branch)[tier - 1], s = economy.get(me);
  if (!entry || !s) return false;
  const model = modelName(entry);
  if (army.free(me, model) < BATCH[branch]) return false;
  arsenal.lose(me, model, 1);
  economy.earn(me, s.gdp.nominal * buyCost(tier) * RESALE);
  return true;
}
