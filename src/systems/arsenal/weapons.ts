export type Branch = 'tank' | 'air' | 'navy' | 'sub' | 'artillery' | 'missile' | 'defence' | 'drone';
export const BRANCHES: [Branch, string][] = [['tank', 'دبابات'], ['air', 'طائرات'], ['navy', 'سفن'], ['sub', 'غواصات'], ['artillery', 'مدفعية'], ['missile', 'صواريخ'], ['defence', 'دفاع جوي'], ['drone', 'مسيّرات']];

/**
 * Real equipment names; strength and price are game values. Each entry is "name|drawing features", weakest first.
 * Drawing features: tank and air give the shape id used in WeaponArt; navy "class(corvette|frigate|destroyer|carrier|assault)";
 * sub, artillery, missile, defence and drone give a shape id used in WeaponArt.
 */
export const FAMILIES: { id: string; iso: string; title: string; colour: string; models: Partial<Record<Branch, string[]>> }[] = [
  { id: 'ru', iso: 'RUS', title: 'روسية', colour: '#6f7d4f', models: {
    tank: ['T-72B3|t72', 'T-80BVM|t80', 'T-90M|t90', 'T-14 Armata|t14'],
    air: ['MiG-29|mig29', 'Su-30SM|su30', 'Su-35|su35', 'Su-57|su57'],
    navy: ['Steregushchiy|corvette', 'Admiral Grigorovich|frigate', 'Admiral Gorshkov|frigate', 'Kirov|destroyer'],
    sub: ['Kilo|kilo', 'Lada|lada', 'Akula|akula', 'Yasen-M|yasen', 'Borei-A|borei'],
    artillery: ['BM-21 Grad|grad', '2S19 Msta|spg', 'BM-30 Smerch|smerch', '2S35 Koalitsiya|spg2'],
    missile: ['Scud-B|scud', 'Iskander|iskander', 'Kalibr|kalibr', 'Kinzhal|kinzhal'], defence: ['Pantsir-S1|pantsir', 'Buk-M3|medium', 'S-300|long', 'S-400|long', 'S-500|long'], drone: ['Orlan-10|small', 'Forpost|boom', 'Lancet|lancet', 'Orion|male', 'Geran-2|delta', 'S-70 Okhotnik|stealth'] } },
  { id: 'us', iso: 'USA', title: 'أمريكية', colour: '#a8946a', models: {
    tank: ['M60A3|m60', 'M1A1 Abrams|m1', 'M1A2 Abrams|m1a2'],
    air: ['F-16|f16', 'F-15EX|f15', 'F-22|f22', 'F-35|f35'],
    navy: ['Arleigh Burke|destroyer', 'Ticonderoga|destroyer', 'Zumwalt|destroyer', 'Nimitz|carrier', 'Gerald R. Ford|carrier'],
    sub: ['Los Angeles|la', 'Seawolf|seawolf', 'Virginia|virginia', 'Ohio|ohio', 'Columbia|columbia'],
    artillery: ['M109A6|spg', 'M270 MLRS|mlrs', 'HIMARS|himars'],
    missile: ['ATACMS|atacms', 'JASSM|jassm', 'Tomahawk|tomahawk'], defence: ['Avenger|light', 'NASAMS|box', 'Patriot|patriot', 'THAAD|patriot'], drone: ['RQ-11 Raven|small', 'Switchblade 600|lancet', 'MQ-1C Gray Eagle|male', 'MQ-9 Reaper|male', 'RQ-170 Sentinel|stealth', 'RQ-4 Global Hawk|hale'] } },
  { id: 'de', iso: 'DEU', title: 'ألمانية', colour: '#56684a', models: {
    tank: ['Leopard 1|leo1', 'Leopard 2A4|leo4', 'Leopard 2A6|leo6', 'Leopard 2A7|leo7', 'KF51 Panther|kf51'],
    air: ['Tornado|tornado', 'Eurofighter|typhoon'], navy: ['Braunschweig|corvette', 'Brandenburg|frigate', 'Sachsen|frigate'],
    sub: ['Type 206|t206', 'Type 209|t209', 'Type 214|t214', 'Type 212A|t212'],
    artillery: ['MARS II|mlrs', 'PzH 2000|spg2'], missile: ['Taurus KEPD 350|taurus'], defence: ['Gepard|gun', 'IRIS-T SLM|box'], drone: ['KZO|small', 'LUNA NG|boom'] } },
  { id: 'fr', iso: 'FRA', title: 'فرنسية', colour: '#5f7350', models: {
    tank: ['AMX-30|amx', 'Leclerc|leclerc', 'Leclerc XLR|xlr'], air: ['Mirage 2000|mirage', 'Rafale|rafale'],
    navy: ['La Fayette|frigate', 'FREMM|frigate', 'Charles de Gaulle|carrier'], sub: ['Agosta 90B|agosta', 'Rubis|rubis', 'Suffren|suffren', 'Le Triomphant|triomphant'],
    artillery: ['CAESAR|caesar'],
    missile: ['Exocet|exocet', 'SCALP|scalp'], defence: ['Crotale|light', 'SAMP/T|patriot'], drone: ['Patroller|male', 'nEUROn|stealth'] } },
  { id: 'cn', iso: 'CHN', title: 'صينية', colour: '#7a7048', models: {
    tank: ['Type 15|zt15', 'Type 96|zt96', 'Type 99A|zt99'], air: ['J-10C|j10', 'J-16|su30', 'J-20|j20', 'J-35|f35'],
    navy: ['Type 056|corvette', 'Type 054A|frigate', 'Type 052D|destroyer', 'Type 055|destroyer', 'Fujian|carrier'], sub: ['Type 039A|yuan', 'Type 093|t093', 'Type 094|t094'],
    artillery: ['PLZ-05|spg2', 'PHL-03|smerch'],
    missile: ['DF-15|df15', 'DF-17|df17', 'DF-21D|df21'], defence: ['HQ-17|pantsir', 'HQ-16|medium', 'HQ-9|long'], drone: ['CH-4|male', 'Wing Loong II|male', 'WZ-7|hale', 'GJ-11|stealth'] } },
  { id: 'gb', iso: 'GBR', title: 'بريطانية', colour: '#6a6f55', models: {
    tank: ['Chieftain|chieftain', 'Challenger 2|chal2', 'Challenger 3|chal3'], air: ['Harrier|harrier', 'Typhoon FGR4|typhoon', 'F-35B|f35'],
    navy: ['Type 23|frigate', 'Type 45|destroyer', 'Queen Elizabeth|carrier'], sub: ['Trafalgar|trafalgar', 'Astute|astute', 'Vanguard|vanguard'],
    artillery: ['AS-90|spg'], missile: ['Storm Shadow|scalp'], defence: ['Starstreak|light', 'Sky Sabre|box'], drone: ['Watchkeeper|boom', 'Protector RG1|male'] } },
  { id: 'tr', iso: 'TUR', title: 'تركية', colour: '#8a7a55', models: {
    tank: ['M60T Sabra|sabra', 'Altay|altay'], air: ['KAAN|kaan'], navy: ['Ada|corvette', 'Istif|frigate', 'TCG Anadolu|assault'],
    sub: ['Preveze|t209', 'Reis|t214'],
    artillery: ['T-155 Firtina|spg2'], missile: ['SOM|som', 'Bora|bora'], defence: ['Hisar|medium', 'Siper|long'], drone: ['Bayraktar TB2|boom', 'Anka|male', 'Bayraktar TB3|boom', 'Akinci|male', 'Kizilelma|jet'] } },
  { id: 'kr', iso: 'KOR', title: 'كورية', colour: '#55704f', models: {
    tank: ['K1A2|k1', 'K2 Black Panther|k2'], air: ['FA-50|fa50', 'KF-21|kf21'], navy: ['Daegu|frigate', 'Sejong the Great|destroyer'],
    sub: ['Chang Bogo|t209', 'Son Won-il|t214', 'Dosan Ahn Changho|dosan'],
    artillery: ['K9 Thunder|spg2'], missile: ['Hyunmoo|hyunmoo'], defence: ['Cheongung|box'], drone: ['RQ-101|boom', 'KUS-FS|male'] } },
  { id: 'ir', iso: 'IRN', title: 'إيرانية', colour: '#8b7b50', models: {
    tank: ['Zulfiqar|zulf', 'Karrar|karrar'], air: ['Kowsar|f5'], navy: ['Moudge|frigate'], sub: ['Ghadir|ghadir', 'Fateh|fateh', 'Tareq|kilo'], missile: ['Shahab-3|shahab', 'Fattah|fattah'], defence: ['Bavar-373|long'], drone: ['Mohajer-6|boom', 'Shahed-129|male', 'Shahed-136|delta'] } },
];
export const modelName = (entry: string) => entry.split('|')[0]!;
export const family = (id: string) => FAMILIES.find((f) => f.id === id)!;
