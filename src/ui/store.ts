import { useSyncExternalStore } from 'react';
import { goals } from '../systems/goals/GoalsSystem';
import { rivalry } from '../systems/rivalry/RivalrySystem';
import { media } from '../systems/media/MediaSystem';
import { industry } from '../systems/industry/IndustrySystem';
import { air } from '../systems/air/AirSystem';
import { decisions } from '../systems/events/DecisionSystem';
import { naval } from '../systems/naval/NavalSystem';
import { army } from '../systems/army/ArmySystem';
import { arsenal } from '../systems/arsenal/ArsenalSystem';
import { chronicle } from '../systems/chronicle/ChronicleSystem';
import { coldWar } from '../systems/coldwar/ColdWarSystem';
import { development } from '../systems/development/DevelopmentSystem';
import { diplomacy } from '../systems/diplomacy/DiplomacySystem';
import { economy } from '../systems/economy/EconomySystem';
import { intelligence } from '../systems/intelligence/IntelligenceSystem';
import { nuclear } from '../systems/nuclear/NuclearSystem';
import { operations } from '../systems/operations/OperationsSystem';
import { military } from '../systems/military/MilitarySystem';
import { politics } from '../systems/politics/PoliticalSystem';
import { power } from '../systems/power/PowerSystem';
import { security } from '../systems/security/SecuritySystem';
import { war } from '../systems/war/WarSystem';
import { territory } from '../systems/territory/TerritorySystem';
import { trade } from '../systems/trade/TradeSystem';

const STORES = { operations, decisions, air, naval, army, industry, media, rivalry, goals, arsenal, chronicle, coldWar, development, diplomacy, economy, intelligence, military, nuclear, politics, power, security, territory, trade, war };
export type StoreName = keyof typeof STORES;

/** Re-renders the caller only when one of the named systems changes. */
export function useSystems(...names: StoreName[]): void {
  for (const name of names) {
    const s = STORES[name];
    // eslint-disable-next-line react-hooks/rules-of-hooks -- the list is constant per caller
    useSyncExternalStore(s.subscribe, s.getVersion, s.getVersion);
  }
}
