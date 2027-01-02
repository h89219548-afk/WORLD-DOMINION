import { CENTERS } from '../geography/centers';
import { diplomacy } from '../systems/diplomacy/DiplomacySystem';
import { development } from '../systems/development/DevelopmentSystem';
import { intelligence } from '../systems/intelligence/IntelligenceSystem';
import { chronicle } from '../systems/chronicle/ChronicleSystem';
import { nuclear } from '../systems/nuclear/NuclearSystem';
import { coldWar } from '../systems/coldwar/ColdWarSystem';
import { goals } from '../systems/goals/GoalsSystem';
import { rivalry } from '../systems/rivalry/RivalrySystem';
import { media } from '../systems/media/MediaSystem';
import { industry } from '../systems/industry/IndustrySystem';
import { arsenal } from '../systems/arsenal/ArsenalSystem';
import { military } from '../systems/military/MilitarySystem';
import { operations } from '../systems/operations/OperationsSystem';
import { power } from '../systems/power/PowerSystem';
import { security } from '../systems/security/SecuritySystem';
import { gap, neighbours, provincesOf } from '../systems/war/geo';
import { air } from '../systems/air/AirSystem';
import { decisions } from '../systems/events/DecisionSystem';
import { events } from '../systems/events/EventsSystem';
import { naval } from '../systems/naval/NavalSystem';
import { army } from '../systems/army/ArmySystem';
import { war } from '../systems/war/WarSystem';
import { RivalSystem } from '../systems/military/RivalSystem';
import { computeBounds } from '../geography';
import { worldOrder } from '../systems/territory/WorldOrderSystem';
import { occupation } from '../systems/territory/OccupationSystem';
import { trade } from '../systems/trade/TradeSystem';
import { territory } from '../systems/territory/TerritorySystem';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { ActiveCountryManager } from '../core/player/CountryControl';
import type { GeoRepository } from '../geography';
import { economy, population } from '../systems/economy/EconomySystem';
import { politics } from '../systems/politics/PoliticalSystem';
import { Engine } from '../core/engine/Engine';

export function useEngine(repository: GeoRepository) {
  const [{ engine, active }] = useState(() => {
    const engine = new Engine({ config: { logging: { level: import.meta.env.DEV ? 'info' : 'warn' } } });
    const active = new ActiveCountryManager(repository, engine.state, engine.events);
    engine.register(active);
    engine.register(economy);
    engine.register(politics);
    engine.register(territory);
    // Armies stand in provinces.
    military.spot = (place, point, region) => {
      const list = provincesOf(place);
      const at = region !== undefined && list[region] ? region : list.reduce((best, [, x, y], i) => (gap([x, y], point) < gap([list[best]![1], list[best]![2]], point) ? i : best), 0);
      const found = list[at];
      return found ? { region: at, point: [found[1], found[2]] } : undefined;
    };
    military.bonus = (units) => army.bonus(units);
    military.victors = (units) => army.honour(units);
    military.casualties = (lost, attacker, holder) => {
      army.casualties(lost);
      const me = engine.state.getState().player.activeCountryId, mine = me ? army.report[me] : undefined;
      if (me === attacker) army.record(holder, me); else if (me === holder) army.record(attacker, me);
      if (mine && attacker !== me) chronicle.add({ category: 'crisis', title: 'خسرت {n} من جيوشك و{x} جندي أمام {a}', a: attacker, n: mine.armies, x: mine.soldiers.toLocaleString('en') });
    };
    war.prefer = (attacker, place) => military.front(attacker, place);
    engine.register(military);
    engine.register(army);
    operations.player = () => engine.state.getState().player.activeCountryId;
    engine.register(operations);
    engine.register(arsenal);
    occupation.player = () => engine.state.getState().player.activeCountryId;
    occupation.revolted = (country, holder, name) => war.revolt(country, holder, name);
    engine.register(occupation);
    worldOrder.occupy = (attacker, target) => war.occupy(attacker, target) !== null;
    worldOrder.player = occupation.player;
    worldOrder.centers = () => repository.view('country').all().flatMap((c) => { const center = CENTERS[c.id.slice(8)]; return center ? [{ id: c.id, center }] : []; });
    // Bigger populations field a bigger militia: 1 to 5.
    military.unitLimit = (owner) => 10 + territory.heldBy(owner).length;
    military.militia = (place, holder) => {
      const owner = territory.ownerOf(place);
      // Retaking your own land, or fighting someone who does not hold it, meets only one militia.
      if (holder !== owner || (owner !== place && place === engine.state.getState().player.activeCountryId)) return 1;
      const s = economy.get(place), people = s ? population(s) : 0;
      // A country fought province by province is fought many times, so each fight is a little smaller.
      const militia = provincesOf(place).length ? (people > 1e8 ? 4 : people > 3e7 ? 3 : 2) : people > 1e8 ? 5 : people > 3e7 ? 4 : people > 8e6 ? 3 : people > 2e6 ? 2 : 1;
      // A heavily armed country is harder to take.
      return militia + Math.min(3, Math.floor(arsenal.power(owner) / 60)) + worldOrder.defenceBonus(owner) + nuclear.guard(owner);
    };
    // Debt above two years of output: the player can no longer pay a large army.
    military.broke = (owner) => { const s = economy.get(owner); return owner === engine.state.getState().player.activeCountryId && !!s && s.debt > 24 * s.gdp.nominal; };
    military.fireSupport = (owner, holder) => arsenal.support(owner, holder);
    engine.register(trade);
    engine.register(diplomacy);
    engine.register(nuclear);
    engine.register(worldOrder);
    coldWar.player = occupation.player;
    engine.register(coldWar);
    goals.player = occupation.player;
    engine.register(goals);
    rivalry.player = occupation.player;
    power.plotter = (country) => rivalry.plotter(country);
    engine.register(rivalry);
    media.player = occupation.player;
    engine.register(media);
    industry.player = occupation.player;
    engine.register(industry);
    engine.register(development);
    engine.register(intelligence);
    military.upkeep = (owner, share) => { economy.charge(owner, share); };
    engine.register(new RivalSystem(() => engine.state.getState().player.activeCountryId, () => repository.view('country').all().flatMap((c) => {
      if (!c.geometry) { const center = CENTERS[c.id.slice(8)]; return center ? [{ id: c.id, center }] : []; }
      const [w, s, e, n] = computeBounds(c.geometry);
      return [{ id: c.id, center: [(w + e) / 2, (s + n) / 2] as [number, number] }];
    }), (a) => !war.atWar(a), (rival, years, amount, branch) => arsenal.grant(rival, years, amount, branch), (rival, unit, troop) => { army.recruit(rival, unit, troop); }));
    power.player = () => engine.state.getState().player.activeCountryId;
    engine.register(power);
    security.player = power.player;
    engine.register(security);
    war.player = power.player;
    engine.register(war);
    // Nothing is attacked without a war. Occupied land may always be fought over.
    military.hostile = (a, b) => war.atWar(a) || war.atWar(b) || territory.ownerOf(a) !== a || territory.ownerOf(b) !== b;
    naval.player = power.player;
    engine.register(naval);
    air.player = power.player;
    engine.register(air);
    decisions.player = power.player;
    engine.register(decisions);
    events.player = power.player;
    engine.register(events);
    // Last, so it is restored after the systems whose changes it records.
    chronicle.player = () => engine.state.getState().player.activeCountryId;
    chronicle.near = (id) => { const me = chronicle.player(); return !!me && neighbours(me).includes(id); };
    engine.register(chronicle);
    return { engine, active };
  });

  useEffect(() => {
    engine.start();
    const hide = () => { if (document.hidden) engine.pause(); };
    document.addEventListener('visibilitychange', hide);
    return () => { document.removeEventListener('visibilitychange', hide); engine.stop(); };
  }, [engine]);

  const state = useSyncExternalStore(engine.state.subscribe, engine.state.getState);
  return { engine, active, clock: state.clock, player: state.player };
}
