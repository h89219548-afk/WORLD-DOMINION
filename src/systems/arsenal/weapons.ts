export type Branch = 'tank' | 'air' | 'navy' | 'sub' | 'artillery' | 'missile' | 'defence' | 'drone';
export const BRANCHES: [Branch, string][] = [['tank', 'دبابات'], ['air', 'طائرات'], ['navy', 'سفن'], ['sub', 'غواصات'], ['artillery', 'مدفعية'], ['missile', 'صواريخ'], ['defence', 'دفاع جوي'], ['drone', 'مسيّرات']];

/**
 * Real equipment names; strength and price are game values. Each entry is "name|drawing features", weakest first.
 * Drawing features: tank and air give the shape id used in WeaponArt; navy, sub, artillery, missile, defence and drone give a shape id used in WeaponArt.
 */
export const FAMILIES: { id: string; iso: string; title: string; colour: string; models: Partial<Record<Branch, string[]>> }[] = [
  { id: 'ru', iso: 'RUS', title: 'روسية', colour: '#6f7d4f', models: {
    tank: ['T-72B3|t72', 'T-80BVM|t80', 'T-90M|t90', 'T-14 Armata|t14'],
    air: ['MiG-29|mig29', 'Su-30SM|su30', 'Su-35|su35', 'Su-57|su57'],
    navy: ['Steregushchiy|steregushchiy', 'Admiral Grigorovich|grigorovich', 'Admiral Gorshkov|gorshkov', 'Kirov|kirov'],
    sub: ['Kilo|kilo', 'Lada|lada', 'Akula|akula', 'Yasen-M|yasen', 'Borei-A|borei'],
    artillery: ['BM-21 Grad|grad', '2S19 Msta|msta', 'BM-30 Smerch|smerch', '2S35 Koalitsiya|koalitsiya'],
    missile: ['Scud-B|scud', 'Iskander|iskander', 'Kalibr|kalibr', 'Kinzhal|kinzhal'], defence: ['Pantsir-S1|pantsir', 'Buk-M3|buk', 'S-300|s300', 'S-400|s400', 'S-500|s500'], drone: ['Orlan-10|orlan', 'Forpost|forpost', 'Lancet|lancet', 'Orion|orion', 'Geran-2|geran', 'S-70 Okhotnik|okhotnik'] } },
  { id: 'us', iso: 'USA', title: 'أمريكية', colour: '#a8946a', models: {
    tank: ['M60A3|m60', 'M1A1 Abrams|m1', 'M1A2 Abrams|m1a2'],
    air: ['F-16|f16', 'F-15EX|f15', 'F-22|f22', 'F-35|f35'],
    navy: ['Arleigh Burke|burke', 'Ticonderoga|tico', 'Zumwalt|zumwalt', 'Nimitz|nimitz', 'Gerald R. Ford|ford'],
    sub: ['Los Angeles|la', 'Seawolf|seawolf', 'Virginia|virginia', 'Ohio|ohio', 'Columbia|columbia'],
    artillery: ['M109A6|m109', 'M270 MLRS|m270', 'HIMARS|himars'],
    missile: ['ATACMS|atacms', 'JASSM|jassm', 'Tomahawk|tomahawk'], defence: ['Avenger|avenger', 'NASAMS|nasams', 'Patriot|patriot', 'THAAD|thaad'], drone: ['RQ-11 Raven|raven', 'Switchblade 600|switchblade', 'MQ-1C Gray Eagle|grayeagle', 'MQ-9 Reaper|reaper', 'RQ-170 Sentinel|rq170', 'RQ-4 Global Hawk|globalhawk'] } },
  { id: 'de', iso: 'DEU', title: 'ألمانية', colour: '#56684a', models: {
    tank: ['Leopard 1|leo1', 'Leopard 2A4|leo4', 'Leopard 2A6|leo6', 'Leopard 2A7|leo7', 'KF51 Panther|kf51'],
    air: ['Tornado|tornado', 'Eurofighter|typhoon'], navy: ['Braunschweig|braunschweig', 'Brandenburg|brandenburg', 'Sachsen|sachsen'],
    sub: ['Type 206|t206', 'Type 209|t209', 'Type 214|t214', 'Type 212A|t212'],
    artillery: ['MARS II|mars', 'PzH 2000|pzh'], missile: ['Taurus KEPD 350|taurus'], defence: ['Gepard|gepard', 'IRIS-T SLM|iris'], drone: ['KZO|kzo', 'LUNA NG|luna'] } },
  { id: 'fr', iso: 'FRA', title: 'فرنسية', colour: '#5f7350', models: {
    tank: ['AMX-30|amx', 'Leclerc|leclerc', 'Leclerc XLR|xlr'], air: ['Mirage 2000|mirage', 'Rafale|rafale'],
    navy: ['La Fayette|lafayette', 'FREMM|fremm', 'Charles de Gaulle|cdg'], sub: ['Agosta 90B|agosta', 'Rubis|rubis', 'Suffren|suffren', 'Le Triomphant|triomphant'],
    artillery: ['CAESAR|caesar'],
    missile: ['Exocet|exocet', 'SCALP|scalp'], defence: ['Crotale|crotale', 'SAMP/T|sampt'], drone: ['Patroller|patroller', 'nEUROn|neuron'] } },
  { id: 'cn', iso: 'CHN', title: 'صينية', colour: '#7a7048', models: {
    tank: ['Type 15|zt15', 'Type 96|zt96', 'Type 99A|zt99'], air: ['J-10C|j10', 'J-16|su30', 'J-20|j20', 'J-35|f35'],
    navy: ['Type 056|t056', 'Type 054A|t054', 'Type 052D|t052', 'Type 055|t055', 'Fujian|fujian'], sub: ['Type 039A|yuan', 'Type 093|t093', 'Type 094|t094'],
    artillery: ['PLZ-05|plz05', 'PHL-03|phl03'],
    missile: ['DF-15|df15', 'DF-17|df17', 'DF-21D|df21'], defence: ['HQ-17|hq17', 'HQ-16|hq16', 'HQ-9|hq9'], drone: ['CH-4|ch4', 'Wing Loong II|wingloong', 'WZ-7|wz7', 'GJ-11|gj11'] } },
  { id: 'gb', iso: 'GBR', title: 'بريطانية', colour: '#6a6f55', models: {
    tank: ['Chieftain|chieftain', 'Challenger 2|chal2', 'Challenger 3|chal3'], air: ['Harrier|harrier', 'Typhoon FGR4|typhoon', 'F-35B|f35'],
    navy: ['Type 23|t23', 'Type 45|t45', 'Queen Elizabeth|qe'], sub: ['Trafalgar|trafalgar', 'Astute|astute', 'Vanguard|vanguard'],
    artillery: ['AS-90|as90'], missile: ['Storm Shadow|scalp'], defence: ['Starstreak|starstreak', 'Sky Sabre|skysabre'], drone: ['Watchkeeper|watchkeeper', 'Protector RG1|protector'] } },
  { id: 'tr', iso: 'TUR', title: 'تركية', colour: '#8a7a55', models: {
    tank: ['M60T Sabra|sabra', 'Altay|altay'], air: ['KAAN|kaan'], navy: ['Ada|ada', 'Istif|istif', 'TCG Anadolu|anadolu'],
    sub: ['Preveze|t209', 'Reis|t214'],
    artillery: ['T-155 Firtina|firtina'], missile: ['SOM|som', 'Bora|bora'], defence: ['Hisar|hisar', 'Siper|siper'], drone: ['Bayraktar TB2|tb2', 'Anka|anka', 'Bayraktar TB3|tb3', 'Akinci|akinci', 'Kizilelma|kizilelma'] } },
  { id: 'kr', iso: 'KOR', title: 'كورية', colour: '#55704f', models: {
    tank: ['K1A2|k1', 'K2 Black Panther|k2'], air: ['FA-50|fa50', 'KF-21|kf21'], navy: ['Daegu|daegu', 'Sejong the Great|sejong'],
    sub: ['Chang Bogo|t209', 'Son Won-il|t214', 'Dosan Ahn Changho|dosan'],
    artillery: ['K9 Thunder|k9'], missile: ['Hyunmoo|hyunmoo'], defence: ['Cheongung|cheongung'], drone: ['RQ-101|rq101', 'KUS-FS|kusfs'] } },
  { id: 'ir', iso: 'IRN', title: 'إيرانية', colour: '#8b7b50', models: {
    tank: ['Zulfiqar|zulf', 'Karrar|karrar'], air: ['Kowsar|f5'], navy: ['Moudge|moudge'], sub: ['Ghadir|ghadir', 'Fateh|fateh', 'Tareq|kilo'], missile: ['Shahab-3|shahab', 'Fattah|fattah'], defence: ['Bavar-373|bavar'], drone: ['Mohajer-6|mohajer', 'Shahed-129|shahed129', 'Shahed-136|shahed136'] } },
];
export const modelName = (entry: string) => entry.split('|')[0]!;
export const family = (id: string) => FAMILIES.find((f) => f.id === id)!;
