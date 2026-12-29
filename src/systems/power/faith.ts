/** Broad majority tradition per country, a game simplification. Countries not listed are treated as mixed. */
export type Faith = 'islam' | 'christian' | 'buddhist' | 'hindu' | 'jewish';
const LISTS: Record<Faith, string> = {
  islam: 'DZA EGY LBY TUN MAR ESH MRT SDN SAU YEM OMN ARE QAT BHR KWT IRQ SYR JOR PSE LBN TUR IRN AFG PAK BGD IDN MYS BRN MDV UZB TKM TJK KGZ KAZ AZE ALB KOS XKX SEN GMB GIN MLI NER BFA TCD SOM DJI COM SLE',
  christian: 'USA CAN MEX GTM BLZ HND SLV NIC CRI PAN CUB DOM HTI JAM TTO BHS BRB ATG DMA GRD KNA LCA VCT COL VEN GUY SUR ECU PER BOL BRA PRY CHL ARG URY GBR IRL FRA ESP PRT ITA DEU AUT CHE BEL NLD LUX DNK NOR SWE FIN ISL POL LTU LVA SVK SVN HRV HUN ROU BGR GRC CYP MLT SRB MNE MKD MDA UKR BLR RUS GEO ARM AND MCO SMR LIE VAT PHL TLS PNG FJI WSM TON VUT SLB KIR MHL FSM NRU PLW TUV AUS NZL ZAF NAM BWA LSO SWZ ZWE ZMB MWI MOZ AGO COD COG GAB GNQ CMR CAF SSD ETH ERI KEN UGA RWA BDI TZA GHA LBR CIV CPV STP SYC MDG',
  buddhist: 'THA MMR KHM LKA LAO BTN MNG', hindu: 'IND NPL MUS', jewish: 'ISR',
};
export const UNION_NAME: Record<Faith, string> = { islam: 'الخلافة', christian: 'الاتحاد المسيحي', buddhist: 'الرابطة البوذية', hindu: 'الرابطة الهندوسية', jewish: 'الدولة الدينية' };
export const faithOf = (country: string): Faith | null => {
  const iso = country.slice(country.indexOf(':') + 1);
  return (Object.keys(LISTS) as Faith[]).find((f) => LISTS[f].split(' ').includes(iso)) ?? null;
};
