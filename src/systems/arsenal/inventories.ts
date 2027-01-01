/**
 * What each country starts with, in pieces: tanks | combat aircraft | surface combatants | submarines.
 * Approximate figures for game use (large powers follow public 2025-2026 counts, the rest are rough estimates).
 * Types the game does not have stand as the closest model. A country not listed starts without heavy equipment.
 */
export const INVENTORIES = `
USA|M1A2 Abrams 2500,M1A1 Abrams 2100|F-16 1300,F-15EX 500,F-22 180,F-35 700|Arleigh Burke 75,Ticonderoga 9,Nimitz 10,Gerald R. Ford 1|Virginia 25,Los Angeles 24,Seawolf 3,Ohio 18
RUS|T-72B3 3800,T-80BVM 1200,T-90M 600|MiG-29 250,Su-30SM 500,Su-35 150,Su-57 25|Steregushchiy 40,Admiral Grigorovich 10,Admiral Gorshkov 5,Kirov 1|Kilo 22,Akula 10,Yasen-M 5,Borei-A 8
CHN|Type 96 3000,Type 99A 1500,Type 15 900|J-10C 600,J-16 450,J-20 300,J-35 20|Type 056 70,Type 054A 40,Type 052D 30,Type 055 8,Fujian 3|Type 039A 40,Type 093 10,Type 094 6
IND|T-90M 1200,T-72B3 2400|Su-30SM 260,MiG-29 100,Mirage 2000 45,Rafale 36|Admiral Grigorovich 14,Admiral Gorshkov 12,Charles de Gaulle 2|Kilo 10,Akula 2,Type 209 4
PRK|T-72B3 4800|MiG-29 450|Steregushchiy 5|Kilo 70
PAK|Type 99A 300,Type 96 2200|J-10C 20,F-16 85,J-16 310|Type 054A 10,Type 056 5|Agosta 90B 5,Type 039A 3
KOR|K1A2 1500,K2 Black Panther 300|F-16 170,F-15EX 60,F-35 40,FA-50 60|Sejong the Great 6,Daegu 20|Dosan Ahn Changho 3,Son Won-il 9,Chang Bogo 9
JPN|M1A1 Abrams 450|F-15EX 200,F-16 90,F-35 40|Arleigh Burke 36,Nimitz 2|Type 212A 22
EGY|M60A3 2000,M1A1 Abrams 1100,T-90M 300|F-16 210,Rafale 30,MiG-29 45,Mirage 2000 18|FREMM 13,La Fayette 5|Type 209 8
TUR|M60T Sabra 2200,Altay 20|F-16 240|Ada 10,Istif 5,TCG Anadolu 1|Preveze 10,Reis 3
IRN|Zulfiqar 1400,Karrar 500|Kowsar 120,MiG-29 35|Moudge 8|Ghadir 14,Fateh 2,Tareq 3
SAU|M1A2 Abrams 600,M60A3 400|F-15EX 230,Eurofighter 70,Tornado 60|La Fayette 7|
ISR|M1A2 Abrams 1200|F-16 170,F-15EX 70,F-35 45|Braunschweig 7|Type 212A 5
DZA|T-90M 600,T-72B3 900|Su-30SM 70,MiG-29 70,Su-35 15|Brandenburg 2,Type 056 6,Type 054A 3|Kilo 6
MAR|M1A1 Abrams 220,M60A3 400,T-72B3 130|F-16 47,Mirage 2000 25|FREMM 1,La Fayette 5|
TUN|M60A3 85|F-16 12|La Fayette 2|
LBY|T-72B3 200|MiG-29 15|Steregushchiy 2|
MRT|T-72B3 35|||
SDN|T-72B3 450,Type 96 100|MiG-29 40|Type 056 2|
SYR|T-72B3 300|MiG-29 20||
IRQ|M1A1 Abrams 130,T-90M 70,T-72B3 200|F-16 34,FA-50 10|Steregushchiy 2|
JOR|Challenger 2 350,M60A3 180|F-16 60||
LBN|M60A3 300|||
ARE|Leclerc 340|F-16 78,Mirage 2000 60,Rafale 20|Istif 9|
QAT|Leopard 2A7 62|Rafale 36,Eurofighter 24,F-15EX 36|La Fayette 6|
KWT|M1A2 Abrams 220|Eurofighter 28,F-16 30||
OMN|Challenger 2 38,M60A3 70|F-16 23,Eurofighter 12|La Fayette 5|
BHR|M60A3 180|F-16 35|La Fayette 2|
YEM|T-72B3 200|MiG-29 15||
GBR|Challenger 2 220,Challenger 3 20|Typhoon FGR4 130,F-35B 40|Type 45 6,Type 23 8,Queen Elizabeth 2|Astute 6,Vanguard 4
FRA|Leclerc 180,Leclerc XLR 40|Rafale 180,Mirage 2000 60|FREMM 9,La Fayette 5,Charles de Gaulle 1|Suffren 4,Rubis 2,Le Triomphant 4
DEU|Leopard 2A6 220,Leopard 2A7 100|Eurofighter 140,Tornado 80|Braunschweig 5,Brandenburg 4,Sachsen 3|Type 212A 6
ITA|Leopard 1 100,Leopard 2A4 130|Eurofighter 95,Tornado 35,F-35 30|FREMM 10,Charles de Gaulle 2|Type 212A 8
ESP|Leopard 2A4 100,Leopard 2A6 220|Eurofighter 70,F-16 75|Sachsen 5,Braunschweig 6,Charles de Gaulle 1|Agosta 90B 2
GRC|Leopard 2A6 170,Leopard 2A4 180,Leopard 1 500|F-16 150,Mirage 2000 25,Rafale 24|Brandenburg 9,La Fayette 4|Type 214 10
POL|K2 Black Panther 180,Leopard 2A4 240,M1A1 Abrams 120,T-72B3 300|F-16 48,FA-50 12,F-35 8|Brandenburg 2|Kilo 1
UKR|T-72B3 800,T-80BVM 200,Leopard 2A4 60|MiG-29 50,F-16 40,Mirage 2000 6||
NLD|Leopard 2A6 18|F-35 45|Sachsen 6|Type 206 3
BEL||F-16 45,F-35 8|Brandenburg 2|
NOR|Leopard 2A4 50,Leopard 2A7 20|F-35 50|Sachsen 4|Type 212A 6
SWE|Leopard 2A4 110|Eurofighter 95|Braunschweig 7|Type 209 5
FIN|Leopard 2A6 100,Leopard 2A4 100|F-16 55|Braunschweig 4|
DNK|Leopard 2A7 44|F-16 30,F-35 20|Sachsen 5|
PRT|Leopard 2A6 37|F-16 28|Brandenburg 5|Type 214 2
CHE|Leopard 2A4 130|F-16 30||
AUT|Leopard 2A4 58|Eurofighter 15||
CZE|Leopard 2A4 40,T-72B3 30|Eurofighter 14||
SVK|Leopard 2A4 15,T-72B3 30|F-16 14||
HUN|Leopard 2A7 44|Eurofighter 14||
ROU|M1A1 Abrams 54,T-72B3 250|F-16 60|Brandenburg 3|
BGR|T-72B3 90|MiG-29 14,F-16 8|Brandenburg 3|
SRB|T-72B3 220|MiG-29 14||
HRV|Leopard 2A4 40|Rafale 12||
BLR|T-72B3 500|MiG-29 35,Su-30SM 12||
CAN|Leopard 2A4 60,Leopard 2A6 20|F-16 85|Brandenburg 12|Type 209 4
AUS|M1A2 Abrams 75|F-35 70,F-15EX 24|Arleigh Burke 3,La Fayette 7|Type 214 6
NZL|||La Fayette 2|
BRA|Leopard 1 300,M60A3 60|F-16 45|Brandenburg 7,Charles de Gaulle 1|Type 209 5
ARG|M60A3 200|F-16 24|Brandenburg 8|Type 209 2
CHL|Leopard 2A4 140,Leopard 1 120|F-16 46|Brandenburg 8|Type 209 4
PER|T-72B3 160,AMX-30 100|MiG-29 19,Mirage 2000 12|Brandenburg 7|Type 209 6
COL||Mirage 2000 20|Braunschweig 5|Type 209 4
VEN|T-72B3 90,AMX-30 80|Su-30SM 21,F-16 12|Brandenburg 1|Type 209 2
ECU|AMX-30 40|Mirage 2000 6|Braunschweig 7|Type 209 2
CUB|T-72B3 500|MiG-29 15||
MEX|||Braunschweig 8|
BOL|AMX-30 40|FA-50 6||
IDN|Leopard 2A4 100|F-16 33,Su-30SM 16|Braunschweig 25,La Fayette 8|Type 209 4
MYS|T-72B3 48|Su-30SM 18,FA-50 18|La Fayette 10|Rubis 2
SGP|Leopard 2A4 170|F-16 60,F-15EX 40|La Fayette 12|Type 214 4
THA|M60A3 200,Type 15 60|F-16 50,Eurofighter 12|La Fayette 10|
VNM|T-90M 60,T-72B3 1000|Su-30SM 35|Steregushchiy 9|Kilo 6
MMR|T-72B3 200,Type 96 200|Su-30SM 6,MiG-29 30|Type 056 10|Kilo 2
PHL||FA-50 12|Daegu 6|
TWN|M1A2 Abrams 100,M60A3 500|F-16 200,Mirage 2000 55|La Fayette 26|Type 209 4
BGD|Type 96 300,Type 15 44|MiG-29 8,J-10C 20|Type 056 6,Type 054A 2|Type 039A 2
LKA|Type 96 60|J-10C 10|Type 056 4|
AFG|T-72B3 40|||
NPL||||
UZB|T-72B3 400|MiG-29 30,Su-30SM 12||
KAZ|T-72B3 600|Su-30SM 30,MiG-29 20||
TKM|T-72B3 600|MiG-29 24||
AZE|T-90M 100,T-72B3 400|MiG-29 15,J-10C 8||
ARM|T-72B3 110|Su-30SM 4||
GEO|T-72B3 120|||
NGA|T-72B3 170,Type 96 100|FA-50 12,J-10C 6|Brandenburg 2|
NER|T-72B3 20|||
MLI|T-72B3 50|||
TCD|T-72B3 60|MiG-29 6||
ZAF|Leopard 2A4 30,Leopard 1 60|Eurofighter 24|Brandenburg 4|Type 209 3
AGO|T-72B3 300|Su-30SM 18,MiG-29 20||
ETH|T-72B3 450|Su-30SM 14,MiG-29 10||
KEN|T-72B3 75|F-16 15||
TZA|Type 96 70|J-10C 12||
UGA|T-90M 44,T-72B3 100|Su-30SM 6||
RWA|T-72B3 30|||
BDI|T-72B3 10|||
ERI|T-72B3 270|MiG-29 6||
SSD|T-72B3 100|||
COD|T-72B3 120|MiG-29 6||
COG|T-72B3 40|||
CMR|Type 15 20|||
GHA|||Type 056 2|
CIV|T-72B3 10|||
SEN|T-72B3 20||Type 056 2|
ZMB|T-72B3 60|J-10C 6||
ZWE|Type 96 40|J-10C 12||
MOZ|T-72B3 60|||
NAM|T-72B3 20|J-10C 6||
BWA|Leopard 1 20|F-16 10||
`;
