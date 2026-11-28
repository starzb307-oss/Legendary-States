import { COUNTRY_GEO_PROFILES } from './countryMaps';

export type Continent =
  | 'Africa'
  | 'Asia'
  | 'Europe'
  | 'North America'
  | 'South America'
  | 'Oceania';

export interface CountryDef {
  code: string;
  name: string;
  continent: Continent;
  areaKm2: number;
  lon: number;
  lat: number;
  isIsland?: boolean;
  aspect?: [number, number];
}

/**
 * Dynamic Procedural Level Scaling Formula:
 * Total Levels = max(5, Round(Land Area in Million km² × 10))
 * - 1.0M km² (e.g., Egypt) -> 10 levels
 * - 2.0M km² (e.g., Mexico) -> 20 levels
 * - ~10M km² (e.g., Canada / USA / China) -> 96–100 levels
 */
export function getCountryTotalLevels(areaKm2: number): number {
  return Math.max(5, Math.round((areaKm2 / 1_000_000) * 10));
}

export function formatAreaKm2(areaKm2: number): string {
  return Math.round(areaKm2).toLocaleString('en-US');
}

// Comprehensive database of all 195 sovereign countries across continents,
// ordered in an escalating global conquest tour starting with iconic starter nations
// through 10-, 20-, 30-, and 80–171-level superpowers.
export const WORLD_COUNTRIES: CountryDef[] = [
  // --- CAMPAIGN #1 & #2: EGYPT -> ETHIOPIA ---
  { code: 'EG', name: 'Egypt', continent: 'Africa', areaKm2: 1002450, lon: 30.8, lat: 26.8, aspect: [1.05, 0.98] },
  { code: 'ET', name: 'Ethiopia', continent: 'Africa', areaKm2: 1104300, lon: 39.6, lat: 9.1, aspect: [1.1, 0.92] },

  // --- TIER 1: STARTER & ISLAND CAMPAIGNS (5-8 LEVELS) ---
  { code: 'PT', name: 'Portugal', continent: 'Europe', areaKm2: 92212, lon: -8.2, lat: 39.6, aspect: [0.68, 1.15] },
  { code: 'GR', name: 'Greece', continent: 'Europe', areaKm2: 131957, lon: 22.4, lat: 39.1, isIsland: true, aspect: [0.95, 1.05] },
  { code: 'KR', name: 'South Korea', continent: 'Asia', areaKm2: 100210, lon: 127.8, lat: 36.2, aspect: [0.75, 1.12] },
  { code: 'GB', name: 'United Kingdom', continent: 'Europe', areaKm2: 242495, lon: -2.2, lat: 54.0, isIsland: true, aspect: [0.72, 1.18] },
  { code: 'IT', name: 'Italy', continent: 'Europe', areaKm2: 301340, lon: 12.6, lat: 42.8, aspect: [0.72, 1.22] },
  { code: 'JP', name: 'Japan', continent: 'Asia', areaKm2: 377975, lon: 138.2, lat: 36.4, isIsland: true, aspect: [0.92, 1.12] },
  { code: 'DE', name: 'Germany', continent: 'Europe', areaKm2: 357588, lon: 10.4, lat: 51.1, aspect: [0.85, 1.1] },
  { code: 'ES', name: 'Spain', continent: 'Europe', areaKm2: 505992, lon: -3.7, lat: 40.3, aspect: [1.14, 0.9] },
  { code: 'FR', name: 'France', continent: 'Europe', areaKm2: 551695, lon: 2.3, lat: 46.6, aspect: [1.0, 1.0] },
  { code: 'TR', name: 'Turkey', continent: 'Asia', areaKm2: 783562, lon: 35.2, lat: 39.0, aspect: [1.3, 0.72] },

  // --- TIER 2: REGIONAL POWERS (10-35 LEVELS) ---
  { code: 'CO', name: 'Colombia', continent: 'South America', areaKm2: 1141748, lon: -74.1, lat: 4.6, aspect: [0.88, 1.12] },
  { code: 'ZA', name: 'South Africa', continent: 'Africa', areaKm2: 1221037, lon: 24.5, lat: -29.0, aspect: [1.15, 0.9] },
  { code: 'PE', name: 'Peru', continent: 'South America', areaKm2: 1285216, lon: -75.0, lat: -9.8, aspect: [0.8, 1.18] },
  { code: 'IR', name: 'Iran', continent: 'Asia', areaKm2: 1648195, lon: 53.7, lat: 32.4, aspect: [1.15, 0.92] },
  { code: 'ID', name: 'Indonesia', continent: 'Asia', areaKm2: 1904569, lon: 114.5, lat: -2.5, isIsland: true, aspect: [1.32, 0.72] },
  { code: 'MX', name: 'Mexico', continent: 'North America', areaKm2: 1964375, lon: -102.5, lat: 23.6, aspect: [1.18, 0.88] },
  { code: 'SA', name: 'Saudi Arabia', continent: 'Asia', areaKm2: 2149690, lon: 45.1, lat: 23.9, aspect: [1.15, 0.9] },
  { code: 'CD', name: 'DR Congo', continent: 'Africa', areaKm2: 2344858, lon: 23.6, lat: -3.2, aspect: [1.0, 1.0] },
  { code: 'DZ', name: 'Algeria', continent: 'Africa', areaKm2: 2381741, lon: 2.6, lat: 28.0, aspect: [1.05, 0.96] },
  { code: 'KZ', name: 'Kazakhstan', continent: 'Asia', areaKm2: 2724900, lon: 66.9, lat: 48.0, aspect: [1.3, 0.74] },
  { code: 'AR', name: 'Argentina', continent: 'South America', areaKm2: 2780400, lon: -64.2, lat: -36.4, aspect: [0.66, 1.24] },
  { code: 'IN', name: 'India', continent: 'Asia', areaKm2: 3287263, lon: 78.9, lat: 21.5, aspect: [0.9, 1.12] },

  // --- TIER 3: CONTINENTAL GIANTS (77-171 LEVELS) ---
  { code: 'AU', name: 'Australia', continent: 'Oceania', areaKm2: 7692024, lon: 134.5, lat: -25.3, aspect: [1.2, 0.86] },
  { code: 'BR', name: 'Brazil', continent: 'South America', areaKm2: 8515767, lon: -51.9, lat: -14.2, aspect: [1.06, 0.98] },
  { code: 'CN', name: 'China', continent: 'Asia', areaKm2: 9596961, lon: 104.2, lat: 35.8, aspect: [1.24, 0.82] },
  { code: 'US', name: 'United States', continent: 'North America', areaKm2: 9833517, lon: -98.5, lat: 39.5, aspect: [1.28, 0.78] },
  { code: 'CA', name: 'Canada', continent: 'North America', areaKm2: 9984670, lon: -106.3, lat: 57.5, aspect: [1.3, 0.78] },
  { code: 'RU', name: 'Russia', continent: 'Europe', areaKm2: 17098246, lon: 96.0, lat: 61.5, aspect: [1.34, 0.7] },

  // --- FULL GLOBAL ATLAS: REMAINING UN SOVEREIGN COUNTRIES ---
  // Africa
  { code: 'NG', name: 'Nigeria', continent: 'Africa', areaKm2: 923768, lon: 8.7, lat: 9.1 },
  { code: 'TZ', name: 'Tanzania', continent: 'Africa', areaKm2: 945087, lon: 34.9, lat: -6.4 },
  { code: 'NE', name: 'Niger', continent: 'Africa', areaKm2: 1267000, lon: 8.1, lat: 17.6 },
  { code: 'TD', name: 'Chad', continent: 'Africa', areaKm2: 1284000, lon: 18.7, lat: 15.5, aspect: [0.8, 1.15] },
  { code: 'ML', name: 'Mali', continent: 'Africa', areaKm2: 1240192, lon: -3.9, lat: 17.6 },
  { code: 'AO', name: 'Angola', continent: 'Africa', areaKm2: 1246700, lon: 17.9, lat: -11.2 },
  { code: 'LY', name: 'Libya', continent: 'Africa', areaKm2: 1759540, lon: 17.2, lat: 26.3 },
  { code: 'SD', name: 'Sudan', continent: 'Africa', areaKm2: 1861484, lon: 30.2, lat: 15.6 },
  { code: 'MR', name: 'Mauritania', continent: 'Africa', areaKm2: 1030700, lon: -10.9, lat: 20.3 },
  { code: 'MZ', name: 'Mozambique', continent: 'Africa', areaKm2: 801590, lon: 35.5, lat: -18.7, aspect: [0.72, 1.2] },
  { code: 'NA', name: 'Namibia', continent: 'Africa', areaKm2: 825615, lon: 18.5, lat: -22.9 },
  { code: 'ZM', name: 'Zambia', continent: 'Africa', areaKm2: 752618, lon: 27.8, lat: -13.1 },
  { code: 'SO', name: 'Somalia', continent: 'Africa', areaKm2: 637657, lon: 46.2, lat: 5.2, aspect: [0.75, 1.15] },
  { code: 'CF', name: 'Central African Republic', continent: 'Africa', areaKm2: 622984, lon: 20.9, lat: 6.6 },
  { code: 'SS', name: 'South Sudan', continent: 'Africa', areaKm2: 644329, lon: 31.3, lat: 6.9 },
  { code: 'MG', name: 'Madagascar', continent: 'Africa', areaKm2: 587041, lon: 46.9, lat: -18.8, isIsland: true, aspect: [0.68, 1.22] },
  { code: 'BW', name: 'Botswana', continent: 'Africa', areaKm2: 581730, lon: 24.7, lat: -22.3 },
  { code: 'KE', name: 'Kenya', continent: 'Africa', areaKm2: 580367, lon: 37.9, lat: -0.02 },
  { code: 'CM', name: 'Cameroon', continent: 'Africa', areaKm2: 475442, lon: 12.4, lat: 7.4 },
  { code: 'MA', name: 'Morocco', continent: 'Africa', areaKm2: 446550, lon: -7.1, lat: 31.8 },
  { code: 'ZW', name: 'Zimbabwe', continent: 'Africa', areaKm2: 390757, lon: 29.2, lat: -19.0 },
  { code: 'CG', name: 'Republic of the Congo', continent: 'Africa', areaKm2: 342000, lon: 15.8, lat: -0.2 },
  { code: 'CI', name: "Côte d'Ivoire", continent: 'Africa', areaKm2: 322463, lon: -5.5, lat: 7.5 },
  { code: 'BF', name: 'Burkina Faso', continent: 'Africa', areaKm2: 274200, lon: -1.6, lat: 12.2 },
  { code: 'GA', name: 'Gabon', continent: 'Africa', areaKm2: 267668, lon: 11.6, lat: -0.8 },
  { code: 'GN', name: 'Guinea', continent: 'Africa', areaKm2: 245857, lon: -9.7, lat: 9.9 },
  { code: 'GH', name: 'Ghana', continent: 'Africa', areaKm2: 238533, lon: -1.0, lat: 7.9 },
  { code: 'UG', name: 'Uganda', continent: 'Africa', areaKm2: 241038, lon: 32.3, lat: 1.4 },
  { code: 'SN', name: 'Senegal', continent: 'Africa', areaKm2: 196722, lon: -14.5, lat: 14.5 },
  { code: 'TN', name: 'Tunisia', continent: 'Africa', areaKm2: 163610, lon: 9.5, lat: 33.9 },
  { code: 'MW', name: 'Malawi', continent: 'Africa', areaKm2: 118484, lon: 34.3, lat: -13.3 },
  { code: 'ER', name: 'Eritrea', continent: 'Africa', areaKm2: 117600, lon: 39.8, lat: 15.2 },
  { code: 'BJ', name: 'Benin', continent: 'Africa', areaKm2: 114763, lon: 2.3, lat: 9.3 },
  { code: 'LR', name: 'Liberia', continent: 'Africa', areaKm2: 111369, lon: -9.4, lat: 6.4 },
  { code: 'SL', name: 'Sierra Leone', continent: 'Africa', areaKm2: 71740, lon: -11.8, lat: 8.5 },
  { code: 'TG', name: 'Togo', continent: 'Africa', areaKm2: 56785, lon: 0.8, lat: 8.6 },
  { code: 'GW', name: 'Guinea-Bissau', continent: 'Africa', areaKm2: 36125, lon: -15.2, lat: 11.8 },
  { code: 'LS', name: 'Lesotho', continent: 'Africa', areaKm2: 30355, lon: 28.2, lat: -29.6 },
  { code: 'GQ', name: 'Equatorial Guinea', continent: 'Africa', areaKm2: 28051, lon: 10.3, lat: 1.7 },
  { code: 'BI', name: 'Burundi', continent: 'Africa', areaKm2: 27834, lon: 29.9, lat: -3.4 },
  { code: 'RW', name: 'Rwanda', continent: 'Africa', areaKm2: 26338, lon: 29.9, lat: -1.9 },
  { code: 'DJ', name: 'Djibouti', continent: 'Africa', areaKm2: 23200, lon: 42.6, lat: 11.8 },
  { code: 'SZ', name: 'Eswatini', continent: 'Africa', areaKm2: 17364, lon: 31.5, lat: -26.5 },
  { code: 'GM', name: 'Gambia', continent: 'Africa', areaKm2: 11295, lon: -15.3, lat: 13.4 },
  { code: 'CV', name: 'Cabo Verde', continent: 'Africa', areaKm2: 4033, lon: -23.6, lat: 15.1, isIsland: true },
  { code: 'MU', name: 'Mauritius', continent: 'Africa', areaKm2: 2040, lon: 57.6, lat: -20.3, isIsland: true },
  { code: 'KM', name: 'Comoros', continent: 'Africa', areaKm2: 1862, lon: 43.3, lat: -11.6, isIsland: true },
  { code: 'ST', name: 'São Tomé & Príncipe', continent: 'Africa', areaKm2: 964, lon: 6.6, lat: 0.2, isIsland: true },
  { code: 'SC', name: 'Seychelles', continent: 'Africa', areaKm2: 452, lon: 55.5, lat: -4.6, isIsland: true },

  // Asia
  { code: 'MN', name: 'Mongolia', continent: 'Asia', areaKm2: 1564116, lon: 103.8, lat: 46.9, aspect: [1.28, 0.78] },
  { code: 'PK', name: 'Pakistan', continent: 'Asia', areaKm2: 881913, lon: 69.3, lat: 30.4 },
  { code: 'MM', name: 'Myanmar', continent: 'Asia', areaKm2: 676578, lon: 95.9, lat: 21.9, aspect: [0.72, 1.2] },
  { code: 'AF', name: 'Afghanistan', continent: 'Asia', areaKm2: 652230, lon: 67.7, lat: 33.9 },
  { code: 'YE', name: 'Yemen', continent: 'Asia', areaKm2: 527968, lon: 48.5, lat: 15.6 },
  { code: 'TH', name: 'Thailand', continent: 'Asia', areaKm2: 513120, lon: 100.9, lat: 15.9, aspect: [0.76, 1.18] },
  { code: 'TM', name: 'Turkmenistan', continent: 'Asia', areaKm2: 488100, lon: 59.6, lat: 38.9 },
  { code: 'UZ', name: 'Uzbekistan', continent: 'Asia', areaKm2: 447400, lon: 64.6, lat: 41.4 },
  { code: 'IQ', name: 'Iraq', continent: 'Asia', areaKm2: 438317, lon: 43.7, lat: 33.2 },
  { code: 'VN', name: 'Vietnam', continent: 'Asia', areaKm2: 331212, lon: 108.3, lat: 14.1, aspect: [0.65, 1.26] },
  { code: 'MY', name: 'Malaysia', continent: 'Asia', areaKm2: 330803, lon: 101.9, lat: 4.2, isIsland: true },
  { code: 'OM', name: 'Oman', continent: 'Asia', areaKm2: 309500, lon: 55.9, lat: 21.5 },
  { code: 'PH', name: 'Philippines', continent: 'Asia', areaKm2: 300000, lon: 121.8, lat: 12.9, isIsland: true },
  { code: 'LA', name: 'Laos', continent: 'Asia', areaKm2: 236800, lon: 102.5, lat: 19.9 },
  { code: 'KG', name: 'Kyrgyzstan', continent: 'Asia', areaKm2: 199951, lon: 74.8, lat: 41.2 },
  { code: 'SY', name: 'Syria', continent: 'Asia', areaKm2: 185180, lon: 38.9, lat: 34.8 },
  { code: 'KH', name: 'Cambodia', continent: 'Asia', areaKm2: 181035, lon: 104.9, lat: 12.6 },
  { code: 'BD', name: 'Bangladesh', continent: 'Asia', areaKm2: 148460, lon: 90.4, lat: 23.7 },
  { code: 'NP', name: 'Nepal', continent: 'Asia', areaKm2: 147516, lon: 84.1, lat: 28.4, aspect: [1.3, 0.72] },
  { code: 'TJ', name: 'Tajikistan', continent: 'Asia', areaKm2: 143100, lon: 71.3, lat: 38.9 },
  { code: 'KP', name: 'North Korea', continent: 'Asia', areaKm2: 120538, lon: 127.5, lat: 40.3 },
  { code: 'JO', name: 'Jordan', continent: 'Asia', areaKm2: 89342, lon: 36.2, lat: 30.6 },
  { code: 'AZ', name: 'Azerbaijan', continent: 'Asia', areaKm2: 86600, lon: 47.6, lat: 40.1 },
  { code: 'AE', name: 'United Arab Emirates', continent: 'Asia', areaKm2: 83600, lon: 53.8, lat: 23.4 },
  { code: 'GE', name: 'Georgia', continent: 'Asia', areaKm2: 69700, lon: 43.4, lat: 42.3 },
  { code: 'LK', name: 'Sri Lanka', continent: 'Asia', areaKm2: 65610, lon: 80.7, lat: 7.9, isIsland: true },
  { code: 'BT', name: 'Bhutan', continent: 'Asia', areaKm2: 38394, lon: 90.4, lat: 27.5 },
  { code: 'AM', name: 'Armenia', continent: 'Asia', areaKm2: 29743, lon: 45.0, lat: 40.1 },
  { code: 'PS', name: 'Palestine', continent: 'Asia', areaKm2: 6020, lon: 35.2, lat: 31.9 },
  { code: 'IL', name: 'Israel', continent: 'Asia', areaKm2: 20770, lon: 34.9, lat: 31.0 },
  { code: 'KW', name: 'Kuwait', continent: 'Asia', areaKm2: 17818, lon: 47.5, lat: 29.3 },
  { code: 'TL', name: 'Timor-Leste', continent: 'Asia', areaKm2: 14874, lon: 125.7, lat: -8.9, isIsland: true },
  { code: 'QA', name: 'Qatar', continent: 'Asia', areaKm2: 11586, lon: 51.2, lat: 25.4 },
  { code: 'LB', name: 'Lebanon', continent: 'Asia', areaKm2: 10452, lon: 35.9, lat: 33.9 },
  { code: 'CY', name: 'Cyprus', continent: 'Asia', areaKm2: 9251, lon: 33.4, lat: 35.1, isIsland: true },
  { code: 'BN', name: 'Brunei', continent: 'Asia', areaKm2: 5765, lon: 114.7, lat: 4.5, isIsland: true },
  { code: 'BH', name: 'Bahrain', continent: 'Asia', areaKm2: 765, lon: 50.6, lat: 26.0, isIsland: true },
  { code: 'SG', name: 'Singapore', continent: 'Asia', areaKm2: 728, lon: 103.8, lat: 1.35, isIsland: true },
  { code: 'MV', name: 'Maldives', continent: 'Asia', areaKm2: 300, lon: 73.2, lat: 3.2, isIsland: true },

  // Europe
  { code: 'UA', name: 'Ukraine', continent: 'Europe', areaKm2: 603550, lon: 31.2, lat: 48.4, aspect: [1.22, 0.85] },
  { code: 'SE', name: 'Sweden', continent: 'Europe', areaKm2: 450295, lon: 18.6, lat: 60.1, aspect: [0.68, 1.24] },
  { code: 'NO', name: 'Norway', continent: 'Europe', areaKm2: 385207, lon: 8.5, lat: 60.5, aspect: [0.68, 1.24] },
  { code: 'FI', name: 'Finland', continent: 'Europe', areaKm2: 338455, lon: 25.7, lat: 61.9, aspect: [0.72, 1.2] },
  { code: 'PL', name: 'Poland', continent: 'Europe', areaKm2: 312696, lon: 19.1, lat: 51.9 },
  { code: 'RO', name: 'Romania', continent: 'Europe', areaKm2: 238397, lon: 24.9, lat: 45.9 },
  { code: 'BY', name: 'Belarus', continent: 'Europe', areaKm2: 207600, lon: 27.9, lat: 53.7 },
  { code: 'BG', name: 'Bulgaria', continent: 'Europe', areaKm2: 110879, lon: 25.5, lat: 42.7 },
  { code: 'IS', name: 'Iceland', continent: 'Europe', areaKm2: 103000, lon: -19.0, lat: 64.9, isIsland: true },
  { code: 'HU', name: 'Hungary', continent: 'Europe', areaKm2: 93028, lon: 19.5, lat: 47.2 },
  { code: 'RS', name: 'Serbia', continent: 'Europe', areaKm2: 88361, lon: 21.0, lat: 44.0 },
  { code: 'AT', name: 'Austria', continent: 'Europe', areaKm2: 83871, lon: 14.5, lat: 47.5 },
  { code: 'CZ', name: 'Czechia', continent: 'Europe', areaKm2: 78865, lon: 15.5, lat: 49.8 },
  { code: 'IE', name: 'Ireland', continent: 'Europe', areaKm2: 70273, lon: -8.2, lat: 53.4, isIsland: true },
  { code: 'LT', name: 'Lithuania', continent: 'Europe', areaKm2: 65300, lon: 23.9, lat: 55.2 },
  { code: 'LV', name: 'Latvia', continent: 'Europe', areaKm2: 64559, lon: 24.6, lat: 56.9 },
  { code: 'HR', name: 'Croatia', continent: 'Europe', areaKm2: 56594, lon: 15.2, lat: 45.1 },
  { code: 'BA', name: 'Bosnia & Herzegovina', continent: 'Europe', areaKm2: 51209, lon: 17.7, lat: 43.9 },
  { code: 'SK', name: 'Slovakia', continent: 'Europe', areaKm2: 49035, lon: 19.7, lat: 48.7 },
  { code: 'EE', name: 'Estonia', continent: 'Europe', areaKm2: 45227, lon: 25.0, lat: 58.6 },
  { code: 'DK', name: 'Denmark', continent: 'Europe', areaKm2: 43094, lon: 9.5, lat: 56.3, isIsland: true },
  { code: 'NL', name: 'Netherlands', continent: 'Europe', areaKm2: 41850, lon: 5.3, lat: 52.1 },
  { code: 'CH', name: 'Switzerland', continent: 'Europe', areaKm2: 41284, lon: 8.2, lat: 46.8 },
  { code: 'MD', name: 'Moldova', continent: 'Europe', areaKm2: 33846, lon: 28.4, lat: 47.4 },
  { code: 'BE', name: 'Belgium', continent: 'Europe', areaKm2: 30528, lon: 4.5, lat: 50.5 },
  { code: 'AL', name: 'Albania', continent: 'Europe', areaKm2: 28748, lon: 20.2, lat: 41.2 },
  { code: 'MK', name: 'North Macedonia', continent: 'Europe', areaKm2: 25713, lon: 21.7, lat: 41.6 },
  { code: 'SI', name: 'Slovenia', continent: 'Europe', areaKm2: 20273, lon: 14.9, lat: 46.2 },
  { code: 'ME', name: 'Montenegro', continent: 'Europe', areaKm2: 13812, lon: 19.4, lat: 42.7 },
  { code: 'LU', name: 'Luxembourg', continent: 'Europe', areaKm2: 2586, lon: 6.1, lat: 49.8 },
  { code: 'AD', name: 'Andorra', continent: 'Europe', areaKm2: 468, lon: 1.6, lat: 42.5 },
  { code: 'MT', name: 'Malta', continent: 'Europe', areaKm2: 316, lon: 14.4, lat: 35.9, isIsland: true },
  { code: 'LI', name: 'Liechtenstein', continent: 'Europe', areaKm2: 160, lon: 9.6, lat: 47.2 },
  { code: 'SM', name: 'San Marino', continent: 'Europe', areaKm2: 61, lon: 12.5, lat: 43.9 },
  { code: 'MC', name: 'Monaco', continent: 'Europe', areaKm2: 2, lon: 7.4, lat: 43.7 },
  { code: 'VA', name: 'Vatican City', continent: 'Europe', areaKm2: 0.49, lon: 12.45, lat: 41.9 },

  // North America
  { code: 'NI', name: 'Nicaragua', continent: 'North America', areaKm2: 130373, lon: -85.2, lat: 12.9 },
  { code: 'HN', name: 'Honduras', continent: 'North America', areaKm2: 112492, lon: -86.2, lat: 15.2 },
  { code: 'CU', name: 'Cuba', continent: 'North America', areaKm2: 109884, lon: -77.8, lat: 21.5, isIsland: true, aspect: [1.3, 0.7] },
  { code: 'GT', name: 'Guatemala', continent: 'North America', areaKm2: 108889, lon: -90.2, lat: 15.8 },
  { code: 'PA', name: 'Panama', continent: 'North America', areaKm2: 75417, lon: -80.8, lat: 8.5, aspect: [1.28, 0.7] },
  { code: 'CR', name: 'Costa Rica', continent: 'North America', areaKm2: 51100, lon: -83.8, lat: 9.7 },
  { code: 'DO', name: 'Dominican Republic', continent: 'North America', areaKm2: 48671, lon: -70.2, lat: 18.7, isIsland: true },
  { code: 'HT', name: 'Haiti', continent: 'North America', areaKm2: 27750, lon: -72.3, lat: 18.9, isIsland: true },
  { code: 'BZ', name: 'Belize', continent: 'North America', areaKm2: 22966, lon: -88.5, lat: 17.2 },
  { code: 'SV', name: 'El Salvador', continent: 'North America', areaKm2: 21041, lon: -88.9, lat: 13.8 },
  { code: 'BS', name: 'Bahamas', continent: 'North America', areaKm2: 13943, lon: -77.4, lat: 25.0, isIsland: true },
  { code: 'JM', name: 'Jamaica', continent: 'North America', areaKm2: 10991, lon: -77.3, lat: 18.1, isIsland: true },
  { code: 'TT', name: 'Trinidad & Tobago', continent: 'North America', areaKm2: 5130, lon: -61.2, lat: 10.7, isIsland: true },
  { code: 'DM', name: 'Dominica', continent: 'North America', areaKm2: 751, lon: -61.4, lat: 15.4, isIsland: true },
  { code: 'LC', name: 'Saint Lucia', continent: 'North America', areaKm2: 616, lon: -60.9, lat: 13.9, isIsland: true },
  { code: 'AG', name: 'Antigua & Barbuda', continent: 'North America', areaKm2: 442, lon: -61.8, lat: 17.1, isIsland: true },
  { code: 'BB', name: 'Barbados', continent: 'North America', areaKm2: 430, lon: -59.5, lat: 13.2, isIsland: true },
  { code: 'VC', name: 'St. Vincent & Grenadines', continent: 'North America', areaKm2: 389, lon: -61.2, lat: 13.2, isIsland: true },
  { code: 'GD', name: 'Grenada', continent: 'North America', areaKm2: 344, lon: -61.7, lat: 12.1, isIsland: true },
  { code: 'KN', name: 'Saint Kitts & Nevis', continent: 'North America', areaKm2: 261, lon: -62.7, lat: 17.3, isIsland: true },

  // South America
  { code: 'BO', name: 'Bolivia', continent: 'South America', areaKm2: 1098581, lon: -63.6, lat: -16.3 },
  { code: 'VE', name: 'Venezuela', continent: 'South America', areaKm2: 916445, lon: -66.6, lat: 6.4 },
  { code: 'CL', name: 'Chile', continent: 'South America', areaKm2: 756102, lon: -71.5, lat: -35.7, aspect: [0.58, 1.32] },
  { code: 'PY', name: 'Paraguay', continent: 'South America', areaKm2: 406752, lon: -58.4, lat: -23.4 },
  { code: 'EC', name: 'Ecuador', continent: 'South America', areaKm2: 283561, lon: -78.2, lat: -1.8 },
  { code: 'GY', name: 'Guyana', continent: 'South America', areaKm2: 214969, lon: -58.9, lat: 4.9 },
  { code: 'UY', name: 'Uruguay', continent: 'South America', areaKm2: 176215, lon: -55.8, lat: -32.5 },
  { code: 'SR', name: 'Suriname', continent: 'South America', areaKm2: 163820, lon: -56.0, lat: 3.9 },

  // Oceania
  { code: 'PG', name: 'Papua New Guinea', continent: 'Oceania', areaKm2: 462840, lon: 143.9, lat: -6.3, isIsland: true },
  { code: 'NZ', name: 'New Zealand', continent: 'Oceania', areaKm2: 270467, lon: 174.9, lat: -40.9, isIsland: true, aspect: [0.76, 1.18] },
  { code: 'SB', name: 'Solomon Islands', continent: 'Oceania', areaKm2: 28896, lon: 160.2, lat: -9.6, isIsland: true },
  { code: 'FJ', name: 'Fiji', continent: 'Oceania', areaKm2: 18274, lon: 178.1, lat: -17.7, isIsland: true },
  { code: 'VU', name: 'Vanuatu', continent: 'Oceania', areaKm2: 12189, lon: 166.9, lat: -15.4, isIsland: true },
  { code: 'WS', name: 'Samoa', continent: 'Oceania', areaKm2: 2831, lon: -172.1, lat: -13.8, isIsland: true },
  { code: 'KI', name: 'Kiribati', continent: 'Oceania', areaKm2: 811, lon: -157.4, lat: 1.9, isIsland: true },
  { code: 'TO', name: 'Tonga', continent: 'Oceania', areaKm2: 747, lon: -175.2, lat: -21.2, isIsland: true },
  { code: 'FM', name: 'Micronesia', continent: 'Oceania', areaKm2: 702, lon: 150.6, lat: 7.4, isIsland: true },
  { code: 'PW', name: 'Palau', continent: 'Oceania', areaKm2: 459, lon: 134.6, lat: 7.5, isIsland: true },
  { code: 'MH', name: 'Marshall Islands', continent: 'Oceania', areaKm2: 181, lon: 171.2, lat: 7.1, isIsland: true },
  { code: 'TV', name: 'Tuvalu', continent: 'Oceania', areaKm2: 26, lon: 177.6, lat: -7.1, isIsland: true },
  { code: 'NR', name: 'Nauru', continent: 'Oceania', areaKm2: 21, lon: 166.9, lat: -0.5, isIsland: true },
];

export function projectLonLat(lon: number, lat: number): { x: number; y: number } {
  // Equirectangular projection mapped cleanly into 1000x500 world canvas
  const x = ((lon + 180) / 360) * 1000;
  const y = ((82 - lat) / 145) * 500;
  return {
    x: Math.max(24, Math.min(976, x)),
    y: Math.max(24, Math.min(476, y)),
  };
}

// Stylized continent background landmasses for the 1000x500 World Atlas SVG
export const WORLD_CONTINENT_PATHS: { name: Continent; d: string }[] = [
  {
    name: 'North America',
    d: 'M72,58 L145,42 L265,36 L345,62 L320,115 L292,155 L268,195 L235,235 L258,268 L225,274 L196,245 L172,220 L132,188 L95,128 L54,96 Z',
  },
  {
    name: 'South America',
    d: 'M262,272 L308,262 L352,292 L386,326 L362,382 L328,432 L292,474 L276,442 L284,382 L268,332 L252,298 Z',
  },
  {
    name: 'Europe',
    d: 'M468,142 L485,102 L528,62 L592,52 L612,92 L588,136 L558,158 L512,166 L472,162 Z',
  },
  {
    name: 'Africa',
    d: 'M454,182 L505,172 L565,182 L596,216 L622,256 L598,314 L574,368 L544,404 L518,376 L508,320 L482,274 L444,244 Z',
  },
  {
    name: 'Asia',
    d: 'M594,54 L710,42 L855,58 L924,84 L896,126 L868,176 L836,222 L788,246 L748,268 L718,248 L674,232 L636,212 L598,178 L586,124 Z',
  },
  {
    name: 'Oceania',
    d: 'M818,334 L886,328 L918,364 L904,406 L844,412 L812,380 Z M944,398 L964,390 L972,418 L948,432 Z',
  },
];

// ============================================================================
// DETERMINISTIC PROCEDURAL COUNTRY-LEVEL GENERATOR
// ============================================================================

export interface Point2D {
  x: number;
  y: number;
}

export interface GeneratedStateBlueprint {
  name: string;
  polygon: Point2D[];
  nodePos?: Point2D;
  owner: 'neutral' | 'player' | 'enemy1' | 'enemy2' | 'enemy3' | 'enemy4';
  troops: number;
}

export interface GeneratedLevelConfig {
  id: number; // 1-based within country
  name: string;
  regionLabel: string;
  reward: number;
  aiIntervalMin: number;
  aiIntervalMax: number;
  aiMultiChance: number;
  states: GeneratedStateBlueprint[];
}

function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clipHalfPlane2D(
  poly: Point2D[],
  px: number,
  py: number,
  nx: number,
  ny: number
): Point2D[] {
  if (poly.length === 0) return [];
  const out: Point2D[] = [];
  const inside = (pt: Point2D) => (pt.x - px) * nx + (pt.y - py) * ny >= 0;
  const intersect = (a: Point2D, b: Point2D): Point2D => {
    const da = (a.x - px) * nx + (a.y - py) * ny;
    const db = (b.x - px) * nx + (b.y - py) * ny;
    const denom = da - db;
    const t = Math.abs(denom) < 1e-9 ? 0.5 : da / denom;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  };

  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const curIn = inside(cur);
    const prevIn = inside(prev);
    if (curIn) {
      if (!prevIn) out.push(intersect(prev, cur));
      out.push(cur);
    } else if (prevIn) {
      out.push(intersect(prev, cur));
    }
  }
  return out;
}

function makeOrganicHull(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  count: number,
  rng: () => number
): Point2D[] {
  const pts: Point2D[] = [];
  const p1 = rng() * Math.PI * 2;
  const p2 = rng() * Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const wobble = 0.84 + 0.14 * Math.sin(a * 3 + p1) + 0.08 * Math.cos(a * 5 + p2);
    pts.push({
      x: Math.round(cx + Math.cos(a) * rx * wobble),
      y: Math.round(cy + Math.sin(a) * ry * wobble),
    });
  }
  return pts;
}

const REGION_PREFIXES = [
  'North',
  'South',
  'East',
  'West',
  'Central',
  'Highland',
  'Coastal',
  'Valley',
  'Delta',
  'Harbor',
  'Ridge',
  'Plains',
  'Bay',
  'Frontier',
  'Mesa',
  'Capital',
];

function pointInsidePoly(px: number, py: number, poly: Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function distToPolyEdges(px: number, py: number, poly: Point2D[]): number {
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    const t = len2 < 1e-6 ? 0 : Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / len2));
    const d = Math.hypot(px - (a.x + dx * t), py - (a.y + dy * t));
    if (d < best) best = d;
  }
  return best;
}

function polyCentroid2D(poly: Point2D[]): Point2D {
  let area = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const cross = a.x * b.y - b.x * a.y;
    area += cross;
    cx += (a.x + b.x) * cross;
    cy += (a.y + b.y) * cross;
  }
  area *= 0.5;
  if (Math.abs(area) < 1e-5) {
    return {
      x: poly.reduce((s, p) => s + p.x, 0) / Math.max(1, poly.length),
      y: poly.reduce((s, p) => s + p.y, 0) / Math.max(1, poly.length),
    };
  }
  return { x: cx / (6 * area), y: cy / (6 * area) };
}

function closestHullIdx(x: number, y: number, hulls: Point2D[][]): number {
  if (hulls.length <= 1) return 0;
  for (let h = 0; h < hulls.length; h++) {
    if (pointInsidePoly(x, y, hulls[h])) return h;
  }
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let h = 0; h < hulls.length; h++) {
    const d = distToPolyEdges(x, y, hulls[h]);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = h;
    }
  }
  return bestIdx;
}

export function generateCountryLevelConfig(
  country: CountryDef,
  levelIdxZeroBased: number,
  totalLevels: number
): GeneratedLevelConfig {
  const seed = hashString(`${country.code}:${levelIdxZeroBased}:${country.areaKm2}`);
  const rng = mulberry32(seed);
  const progress = totalLevels > 1 ? levelIdxZeroBased / (totalLevels - 1) : 0;
  const geoProfile = COUNTRY_GEO_PROFILES[country.code];

  const [ax, ay] = country.aspect ?? [1.0, 1.0];
  let hulls: Point2D[][] = [];
  const seeds: { name: string; x: number; y: number; hullIdx: number }[] = [];

  if (geoProfile) {
    // Use authentic real-world country coastline / border silhouette + real governorates/provinces!
    hulls = geoProfile.hulls.map((h) => h.map((p) => ({ ...p })));

    // Farthest-point sampling seeded by level number so every level mixes real subdivisions
    // cleanly without overlapping node circles, covering all provinces across the campaign!
    const allSubs = geoProfile.subdivisions;
    const targetCount = Math.min(allSubs.length, Math.max(9, Math.round(10 + progress * 6)));
    const picked: typeof allSubs = [];
    const used = new Set<number>();

    const firstIdx = (levelIdxZeroBased * 3) % allSubs.length;
    picked.push(allSubs[firstIdx]);
    used.add(firstIdx);

    while (picked.length < targetCount) {
      let bestIdx = -1;
      let bestScore = -1;
      for (let i = 0; i < allSubs.length; i++) {
        if (used.has(i)) continue;
        const cand = allSubs[i];
        let minDist = Infinity;
        for (const p of picked) {
          const d = Math.hypot(cand.x - p.x, cand.y - p.y);
          if (d < minDist) minDist = d;
        }
        // Small deterministic jitter based on levelIdx so adjacent levels showcase varied governorates
        const jitter = ((i + levelIdxZeroBased * 7) % 13) * 1.4;
        const score = minDist + jitter;
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
      if (bestIdx === -1) break;
      used.add(bestIdx);
      picked.push(allSubs[bestIdx]);
    }

    for (const sub of picked) {
      seeds.push({
        name: sub.name,
        x: sub.x,
        y: sub.y,
        hullIdx: closestHullIdx(sub.x, sub.y, hulls),
      });
    }
  } else {
    const useTwoIslands = Boolean(country.isIsland) && (levelIdxZeroBased % 2 === 1 || rng() < 0.5);
    if (useTwoIslands) {
      hulls.push(makeOrganicHull(285, 355, 200 * Math.min(1.15, ax), 225 * Math.min(1.1, ay), 10, rng));
      hulls.push(makeOrganicHull(725, 345, 195 * Math.min(1.15, ax), 225 * Math.min(1.1, ay), 10, rng));
    } else {
      const rx = Math.min(410, 340 * ax);
      const ry = Math.min(265, 228 * ay);
      hulls.push(makeOrganicHull(500, 352, rx, ry, 14, rng));
    }

    const territoryCount = Math.min(16, Math.max(8, Math.round(8 + progress * 8)));
    for (let i = 0; i < territoryCount; i++) {
      const hullIdx = hulls.length > 1 ? (i < Math.ceil(territoryCount / 2) ? 0 : 1) : 0;
      const h = hulls[hullIdx];
      const minX = Math.min(...h.map((p) => p.x)) + 45;
      const maxX = Math.max(...h.map((p) => p.x)) - 45;
      const minY = Math.min(...h.map((p) => p.y)) + 45;
      const maxY = Math.max(...h.map((p) => p.y)) - 45;

      const hullCenter = polyCentroid2D(h);
      let bestPt = pointInsidePoly(hullCenter.x, hullCenter.y, h)
        ? hullCenter
        : { x: (minX + maxX) * 0.5, y: (minY + maxY) * 0.5 };
      let bestMinDist = -1;
      for (let attempt = 0; attempt < 48; attempt++) {
        const cx = minX + rng() * Math.max(20, maxX - minX);
        const cy = minY + rng() * Math.max(20, maxY - minY);
        if (!pointInsidePoly(cx, cy, h)) continue;
        const edgeDist = distToPolyEdges(cx, cy, h);
        if (edgeDist < 18 && attempt < 36) continue;
        let dMin = Infinity;
        for (const s of seeds) {
          if (s.hullIdx !== hullIdx) continue;
          const d = Math.hypot(s.x - cx, s.y - cy);
          if (d < dMin) dMin = d;
        }
        const score = dMin + Math.min(25, edgeDist) * 0.3;
        if (score > bestMinDist) {
          bestMinDist = score;
          bestPt = { x: cx, y: cy };
        }
      }
      const prefix = REGION_PREFIXES[(i + levelIdxZeroBased) % REGION_PREFIXES.length];
      seeds.push({ name: `${prefix} ${country.code}`, x: bestPt.x, y: bestPt.y, hullIdx });
    }
  }

  // Pick Player & Enemy corners maximizing separation (up to 4 AI factions!)
  const enemyCount =
    seeds.length >= 12 && (progress >= 0.72 || levelIdxZeroBased >= 6)
      ? 4
      : progress >= 0.52 || levelIdxZeroBased >= 4
      ? 3
      : progress >= 0.22 || levelIdxZeroBased >= 2
      ? 2
      : 1;

  // Rotate axis subtly by levelIdx so player starts in different real provinces across levels
  const angle = (levelIdxZeroBased * 0.9) % (Math.PI * 2);
  const dirX = Math.cos(angle);
  const dirY = Math.sin(angle);
  const sortedIndices = seeds
    .map((s, idx) => ({ idx, proj: s.x * dirX + s.y * dirY }))
    .sort((a, b) => a.proj - b.proj)
    .map((o) => o.idx);

  const playerIdx = sortedIndices[0];
  const enemy1Idx = sortedIndices[sortedIndices.length - 1];
  const enemy2Idx = enemyCount >= 2 ? sortedIndices[Math.floor(sortedIndices.length * 0.52)] : -1;
  const enemy3Idx = enemyCount >= 3 ? sortedIndices[Math.floor(sortedIndices.length * 0.28)] : -1;
  const enemy4Idx = enemyCount >= 4 ? sortedIndices[Math.floor(sortedIndices.length * 0.74)] : -1;

  const states: GeneratedStateBlueprint[] = seeds.map((seed, idx) => {
    let poly = hulls[seed.hullIdx].map((p) => ({ ...p }));
    for (let j = 0; j < seeds.length; j++) {
      if (j === idx || seeds[j].hullIdx !== seed.hullIdx) continue;
      const o = seeds[j];
      poly = clipHalfPlane2D(poly, (seed.x + o.x) * 0.5, (seed.y + o.y) * 0.5, seed.x - o.x, seed.y - o.y);
    }

    if (poly.length < 3) {
      const r = 38;
      poly = [
        { x: seed.x - r, y: seed.y - r },
        { x: seed.x + r, y: seed.y - r },
        { x: seed.x + r, y: seed.y + r },
        { x: seed.x - r, y: seed.y + r },
      ];
    }

    let owner: GeneratedStateBlueprint['owner'] = 'neutral';
    let troops = 7 + Math.floor(rng() * 7) + Math.floor(progress * 6);

    if (idx === playerIdx) {
      owner = 'player';
      troops = 16 + Math.floor(progress * 6);
    } else if (idx === enemy1Idx) {
      owner = 'enemy1';
      troops = 14 + Math.floor(progress * 10);
    } else if (idx === enemy2Idx) {
      owner = 'enemy2';
      troops = 14 + Math.floor(progress * 9);
    } else if (idx === enemy3Idx) {
      owner = 'enemy3';
      troops = 14 + Math.floor(progress * 9);
    } else if (idx === enemy4Idx) {
      owner = 'enemy4';
      troops = 14 + Math.floor(progress * 9);
    }

    const centroid = polyCentroid2D(poly);
    let safePos: Point2D = pointInsidePoly(seed.x, seed.y, poly) ? { x: seed.x, y: seed.y } : centroid;
    // Pull node gently away from polygon edges so node circles & labels always sit strictly inside the colored territory
    if (distToPolyEdges(safePos.x, safePos.y, poly) < 18 && pointInsidePoly(centroid.x, centroid.y, poly)) {
      safePos = {
        x: safePos.x * 0.55 + centroid.x * 0.45,
        y: safePos.y * 0.55 + centroid.y * 0.45,
      };
    }
    if (!pointInsidePoly(safePos.x, safePos.y, poly)) {
      const avgPt = {
        x: poly.reduce((s, p) => s + p.x, 0) / poly.length,
        y: poly.reduce((s, p) => s + p.y, 0) / poly.length,
      };
      if (pointInsidePoly(avgPt.x, avgPt.y, poly)) {
        safePos = avgPt;
      } else {
        for (let k = 0; k < poly.length; k++) {
          const mid = {
            x: (poly[k].x + poly[(k + 2) % poly.length].x) * 0.5,
            y: (poly[k].y + poly[(k + 2) % poly.length].y) * 0.5,
          };
          if (pointInsidePoly(mid.x, mid.y, poly)) {
            safePos = mid;
            break;
          }
        }
      }
    }

    return {
      name: seed.name,
      polygon: poly,
      nodePos: safePos,
      owner,
      troops,
    };
  });

  const aiIntervalMin = Math.max(1.75, 3.1 - progress * 1.1);
  const aiIntervalMax = aiIntervalMin + 0.9;
  const aiMultiChance = Math.min(0.68, 0.14 + progress * 0.5);

  return {
    id: levelIdxZeroBased + 1,
    name: `${country.name} · #${levelIdxZeroBased + 1}`,
    regionLabel: country.name,
    reward: 200,
    aiIntervalMin,
    aiIntervalMax,
    aiMultiChance,
    states,
  };
}

// ============================================================================
// CONTINENT WARS ENGINE (5 CONTINENTS, REAL NATION PROVINCE VORONOI MAPS)
// ============================================================================

export type ContinentWarId = 'Africa' | 'Asia' | 'Europe' | 'Americas' | 'Australia';

export interface ContinentWarDef {
  id: ContinentWarId;
  nameEn: string;
  nameAr: string;
  territoriesCount: number;
  arenaNodesCount: number;
  mapScaleLabelEn: string;
  mapScaleLabelAr: string;
  areaKm2: number;
  emoji: string;
  accentHex: string;
  hull: Point2D[];
}

export const CONTINENT_WAR_DEFS: ContinentWarDef[] = [
  {
    id: 'Africa',
    nameEn: 'Africa',
    nameAr: 'أفريقيا',
    territoriesCount: 54,
    arenaNodesCount: 20,
    mapScaleLabelEn: '15m Scale · 54 Nations',
    mapScaleLabelAr: 'نطاق 15 مليون · 54 دولة',
    areaKm2: 15_000_000,
    emoji: '🌍',
    accentHex: '#F59E0B',
    hull: [
      { x: 165, y: 120 },
      { x: 470, y: 92 },
      { x: 745, y: 125 },
      { x: 865, y: 270 },
      { x: 765, y: 455 },
      { x: 640, y: 605 },
      { x: 470, y: 625 },
      { x: 350, y: 475 },
      { x: 155, y: 310 },
    ],
  },
  {
    id: 'Asia',
    nameEn: 'Asia',
    nameAr: 'آسيا',
    territoriesCount: 48,
    arenaNodesCount: 20,
    mapScaleLabelEn: '20m Scale · 48 Nations',
    mapScaleLabelAr: 'نطاق 20 مليون · 48 دولة',
    areaKm2: 20_000_000,
    emoji: '🌏',
    accentHex: '#EC4899',
    hull: [
      { x: 120, y: 135 },
      { x: 440, y: 85 },
      { x: 830, y: 115 },
      { x: 900, y: 265 },
      { x: 825, y: 495 },
      { x: 615, y: 605 },
      { x: 365, y: 585 },
      { x: 145, y: 435 },
    ],
  },
  {
    id: 'Europe',
    nameEn: 'Europe',
    nameAr: 'أوروبا',
    territoriesCount: 44,
    arenaNodesCount: 18,
    mapScaleLabelEn: '12m Scale · 44 Nations',
    mapScaleLabelAr: 'نطاق 12 مليون · 44 دولة',
    areaKm2: 12_000_000,
    emoji: '🏰',
    accentHex: '#3B82F6',
    hull: [
      { x: 155, y: 160 },
      { x: 450, y: 95 },
      { x: 825, y: 115 },
      { x: 870, y: 350 },
      { x: 750, y: 565 },
      { x: 430, y: 595 },
      { x: 155, y: 530 },
      { x: 125, y: 335 },
    ],
  },
  {
    id: 'Americas',
    nameEn: 'Americas',
    nameAr: 'الأمريكتين',
    territoriesCount: 35,
    arenaNodesCount: 18,
    mapScaleLabelEn: '10m Scale · 35 Nations',
    mapScaleLabelAr: 'نطاق 10 مليون · 35 دولة',
    areaKm2: 10_000_000,
    emoji: '🌎',
    accentHex: '#10B981',
    hull: [
      { x: 140, y: 105 },
      { x: 520, y: 92 },
      { x: 695, y: 235 },
      { x: 845, y: 390 },
      { x: 745, y: 610 },
      { x: 525, y: 625 },
      { x: 410, y: 430 },
      { x: 175, y: 270 },
    ],
  },
  {
    id: 'Australia',
    nameEn: 'Australia',
    nameAr: 'أستراليا',
    territoriesCount: 28,
    arenaNodesCount: 16,
    mapScaleLabelEn: '8.5m Scale · 28 Territories',
    mapScaleLabelAr: 'نطاق 8.5 مليون · 28 إقليم',
    areaKm2: 8_500_000,
    emoji: '🦘',
    accentHex: '#8B5CF6',
    hull: [
      { x: 150, y: 155 },
      { x: 420, y: 115 },
      { x: 760, y: 140 },
      { x: 870, y: 315 },
      { x: 785, y: 545 },
      { x: 520, y: 605 },
      { x: 225, y: 550 },
      { x: 135, y: 345 },
    ],
  },
];

export function getContinentWarDef(id: ContinentWarId): ContinentWarDef {
  return CONTINENT_WAR_DEFS.find((c) => c.id === id) ?? CONTINENT_WAR_DEFS[0];
}

export function getCountriesForContinentWar(id: ContinentWarId): CountryDef[] {
  if (id === 'Americas') {
    return WORLD_COUNTRIES.filter((c) => c.continent === 'North America' || c.continent === 'South America');
  }
  if (id === 'Australia') {
    return WORLD_COUNTRIES.filter((c) => c.continent === 'Oceania');
  }
  return WORLD_COUNTRIES.filter((c) => c.continent === id);
}

export function generateContinentWarLevelConfig(params: {
  continentId: ContinentWarId;
  phase: 'clearing_home_territory' | 'invading_rival_continent';
  isAr: boolean;
  seed?: number;
  playerCount?: number;
}): GeneratedLevelConfig {
  const { continentId, phase, isAr, seed = Date.now() % 999999, playerCount = 4 } = params;
  const def = getContinentWarDef(continentId);
  const rng = mulberry32(hashString(`CW:${continentId}:${phase}:${seed}`));
  const hull = def.hull.map((p) => ({ ...p }));

  const minX = Math.min(...hull.map((p) => p.x)) + 44;
  const maxX = Math.max(...hull.map((p) => p.x)) - 44;
  const minY = Math.min(...hull.map((p) => p.y)) + 44;
  const maxY = Math.max(...hull.map((p) => p.y)) - 44;

  // Real nations from the selected continent sorted largest first for recognizable labels
  const realNations = [...getCountriesForContinentWar(continentId)].sort((a, b) => b.areaKm2 - a.areaKm2);
  const territoryCount = def.arenaNodesCount;
  const seeds: { name: string; x: number; y: number }[] = [];

  for (let i = 0; i < territoryCount; i++) {
    const hullCenter = polyCentroid2D(hull);
    let bestPt = pointInsidePoly(hullCenter.x, hullCenter.y, hull)
      ? hullCenter
      : { x: (minX + maxX) * 0.5, y: (minY + maxY) * 0.5 };
    let bestScore = -1;
    for (let attempt = 0; attempt < 64; attempt++) {
      const cx = minX + rng() * Math.max(24, maxX - minX);
      const cy = minY + rng() * Math.max(24, maxY - minY);
      if (!pointInsidePoly(cx, cy, hull)) continue;
      const edgeDist = distToPolyEdges(cx, cy, hull);
      if (edgeDist < 22 && attempt < 48) continue;
      let minDist = Infinity;
      for (const s of seeds) {
        const d = Math.hypot(s.x - cx, s.y - cy);
        if (d < minDist) minDist = d;
      }
      const score = minDist + Math.min(28, edgeDist) * 0.35;
      if (score > bestScore) {
        bestScore = score;
        bestPt = { x: cx, y: cy };
      }
    }
    const nation = realNations[i % realNations.length];
    seeds.push({
      name: nation ? nation.name : `${def.nameEn} #${i + 1}`,
      x: bestPt.x,
      y: bestPt.y,
    });
  }

  // Spread player & rival bases cleanly across extremes of the continent hull
  const angle = (seed * 0.017) % (Math.PI * 2);
  const dirX = Math.cos(angle);
  const dirY = Math.sin(angle);
  const sortedIndices = seeds
    .map((s, idx) => ({ idx, proj: s.x * dirX + s.y * dirY }))
    .sort((a, b) => a.proj - b.proj)
    .map((o) => o.idx);

  const clampedPlayers = Math.max(2, Math.min(5, playerCount));
  const ownerSlotMap = new Map<number, GeneratedStateBlueprint['owner']>();
  ownerSlotMap.set(sortedIndices[0], 'player');
  const enemyFactions: Array<GeneratedStateBlueprint['owner']> = ['enemy1', 'enemy2', 'enemy3', 'enemy4'];
  for (let e = 0; e < clampedPlayers - 1; e++) {
    const pos = Math.min(
      sortedIndices.length - 1,
      Math.max(1, Math.round(((e + 1) * (sortedIndices.length - 1)) / Math.max(1, clampedPlayers - 1)))
    );
    let pick = sortedIndices[pos];
    if (ownerSlotMap.has(pick)) {
      pick = sortedIndices.find((idx) => !ownerSlotMap.has(idx)) ?? pick;
    }
    ownerSlotMap.set(pick, enemyFactions[e]);
  }

  const isPhase2 = phase === 'invading_rival_continent';
  const states: GeneratedStateBlueprint[] = seeds.map((seedPt, idx) => {
    let poly = hull.map((p) => ({ ...p }));
    for (let j = 0; j < seeds.length; j++) {
      if (j === idx) continue;
      const o = seeds[j];
      poly = clipHalfPlane2D(poly, (seedPt.x + o.x) * 0.5, (seedPt.y + o.y) * 0.5, seedPt.x - o.x, seedPt.y - o.y);
    }
    if (poly.length < 3) {
      const r = 34;
      poly = [
        { x: seedPt.x - r, y: seedPt.y - r },
        { x: seedPt.x + r, y: seedPt.y - r },
        { x: seedPt.x + r, y: seedPt.y + r },
        { x: seedPt.x - r, y: seedPt.y + r },
      ];
    }

    const assignedOwner = ownerSlotMap.get(idx) ?? 'neutral';
    const troops =
      assignedOwner === 'player'
        ? isPhase2
          ? 24
          : 20
        : assignedOwner !== 'neutral'
        ? isPhase2
          ? 22
          : 16
        : 8 + Math.floor(rng() * 7) + (isPhase2 ? 3 : 0);

    const centroid = polyCentroid2D(poly);
    let safePos: Point2D = pointInsidePoly(seedPt.x, seedPt.y, poly) ? { x: seedPt.x, y: seedPt.y } : centroid;
    if (distToPolyEdges(safePos.x, safePos.y, poly) < 16 && pointInsidePoly(centroid.x, centroid.y, poly)) {
      safePos = {
        x: safePos.x * 0.5 + centroid.x * 0.5,
        y: safePos.y * 0.5 + centroid.y * 0.5,
      };
    }

    return {
      name: seedPt.name,
      polygon: poly,
      nodePos: safePos,
      owner: assignedOwner,
      troops,
    };
  });

  const contLabel = isAr ? def.nameAr : def.nameEn;
  const phaseLabel = isPhase2
    ? isAr
      ? `المرحلة 2: غزو ${contLabel}`
      : `Phase 2: Invade ${contLabel}`
    : isAr
    ? `المرحلة 1: تأمين ${contLabel}`
    : `Phase 1: Secure ${contLabel}`;

  return {
    id: isPhase2 ? 2 : 1,
    name: `${contLabel} · ${phaseLabel}`,
    regionLabel: `${contLabel} (${def.territoriesCount} ${isAr ? 'دولة' : 'Territories'})`,
    reward: 200,
    aiIntervalMin: isPhase2 ? 1.4 : 1.7,
    aiIntervalMax: isPhase2 ? 2.25 : 2.6,
    aiMultiChance: isPhase2 ? 0.5 : 0.36,
    states,
  };
}
