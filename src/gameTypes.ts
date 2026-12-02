export type GameModeId =
  | 'campaign'
  | 'survival'
  | 'blitz'
  | 'siege'
  | 'boss'
  | 'team2v2'
  | 'team3v3'
  | 'country_wars'
  | 'continent_wars';

export type MapEventKind = 'vault' | 'sandstorm' | 'volcano' | 'fortress';
export type PowerupKind = 'freeze' | 'rush' | 'shield' | 'sabotage';

export interface AreaScalePreset {
  players: number;
  areaKm2: number;
  labelEn: string;
  labelAr: string;
  territories: number;
}

export const AREA_SCALE_PRESETS: AreaScalePreset[] = [
  { players: 2, areaKm2: 500_000, labelEn: '1v1 · 500,000 km²', labelAr: '1 ضد 1 · 500,000 كم²', territories: 10 },
  { players: 3, areaKm2: 1_000_000, labelEn: '3 Players · 1,000,000 km²', labelAr: '3 لاعبين · 1,000,000 كم²', territories: 14 },
  { players: 4, areaKm2: 2_000_000, labelEn: '4 Players / 2v2 · 2,000,000 km²', labelAr: '4 لاعبين / 2ضد2 · 2,000,000 كم²', territories: 18 },
  { players: 5, areaKm2: 3_000_000, labelEn: '5 Players · 3,000,000 km²', labelAr: '5 لاعبين · 3,000,000 كم²', territories: 22 },
  { players: 6, areaKm2: 4_000_000, labelEn: '6 Players · 4,000,000 km²', labelAr: '6 لاعبين · 4,000,000 كم²', territories: 26 },
];

export function getTerritoryCountForArea(areaKm2: number): number {
  if (areaKm2 === 800_000) return 13;
  return AREA_SCALE_PRESETS.find((p) => p.areaKm2 === areaKm2)?.territories ?? 18;
}

export function createSeededRng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface GeneratedArenaTerritory {
  name: string;
  polygon: Array<{ x: number; y: number }>;
  nodePos: { x: number; y: number };
  slotOwner: number; // -1 for neutral, 0..5 for player/AI slots
  troops: number;
}

export function generateDeterministicArenaStates(
  seed: number,
  playerCount: number,
  mapAreaKm2: number
): GeneratedArenaTerritory[] {
  const rng = createSeededRng(seed);
  const count = getTerritoryCountForArea(mapAreaKm2);
  const cols = count <= 10 ? 4 : count <= 16 ? 4 : count <= 20 ? 5 : 6;
  const rows = Math.ceil(count / cols);

  const marginX = 115;
  const marginY = 95;
  const cellW = (1000 - marginX * 2) / cols;
  const cellH = (700 - marginY * 2) / rows;

  const centers: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < count; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const jitterX = (rng() - 0.5) * cellW * 0.34;
    const jitterY = (rng() - 0.5) * cellH * 0.34;
    centers.push({
      x: marginX + (c + 0.5) * cellW + jitterX,
      y: marginY + (r + 0.5) * cellH + jitterY,
    });
  }

  const baseIndices: number[] = [];
  const cx = 500;
  const cy = 350;
  for (let slot = 0; slot < playerCount; slot++) {
    const targetAngle = (slot / playerCount) * Math.PI * 2 - Math.PI * 0.75;
    const tx = cx + Math.cos(targetAngle) * 320;
    const ty = cy + Math.sin(targetAngle) * 220;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < centers.length; i++) {
      if (baseIndices.includes(i)) continue;
      const d = Math.hypot(centers[i].x - tx, centers[i].y - ty);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    baseIndices.push(bestIdx);
  }

  const slotAtIndex = new Map<number, number>();
  baseIndices.forEach((idx, slot) => slotAtIndex.set(idx, slot));

  const sectorNames = [
    'North Bastion', 'Cobalt Ridge', 'Amber Valley', 'Iron Citadel', 'Crest Harbor', 'Zenith Gate',
    'Solar Plains', 'Azure Reach', 'Granite Peak', 'Emerald Basin', 'Crimson Steppe', 'Silver Ford',
    'Obsidian Pass', 'Jade Mesa', 'Coral Cape', 'Titan Bluff', 'Vanguard Keep', 'Horizon Bay',
    'Aurora Downs', 'Sovereign Spire', 'Frost Hollow', 'Canyon Watch', 'Beacon Isle', 'Apex Point',
  ];

  const territories: GeneratedArenaTerritory[] = [];
  for (let i = 0; i < count; i++) {
    const center = centers[i];
    const radiusX = cellW * (0.48 + rng() * 0.08);
    const radiusY = cellH * (0.48 + rng() * 0.08);
    const sides = 6;
    const poly: Array<{ x: number; y: number }> = [];
    const rotOffset = (rng() - 0.5) * 0.25;
    for (let k = 0; k < sides; k++) {
      const ang = (k / sides) * Math.PI * 2 + rotOffset;
      const radNoise = 0.88 + rng() * 0.22;
      poly.push({
        x: Math.round(center.x + Math.cos(ang) * radiusX * radNoise),
        y: Math.round(center.y + Math.sin(ang) * radiusY * radNoise),
      });
    }

    const slot = slotAtIndex.has(i) ? slotAtIndex.get(i)! : -1;
    territories.push({
      name: sectorNames[i % sectorNames.length],
      polygon: poly,
      nodePos: { x: Math.round(center.x), y: Math.round(center.y) },
      slotOwner: slot,
      troops: slot >= 0 ? 18 : 6 + Math.floor(rng() * 6),
    });
  }

  return territories;
}

const SECTOR_AR_MAP: Record<string, string> = {
  'North Bastion': 'الحصن الشمالي',
  'Cobalt Ridge': 'مرتفعات الكوبالت',
  'Amber Valley': 'وادي العنبر',
  'Iron Citadel': 'القلعة الحديدية',
  'Crest Harbor': 'ميناء القمة',
  'Zenith Gate': 'بوابة الذروة',
  'Solar Plains': 'السهول الشمسية',
  'Azure Reach': 'المدى اللازوردي',
  'Granite Peak': 'قمة الجرانيت',
  'Emerald Basin': 'حوض الزمرد',
  'Crimson Steppe': 'السهوب القرمزية',
  'Silver Ford': 'المعبر الفضي',
  'Obsidian Pass': 'ممر الأوبسيديان',
  'Jade Mesa': 'هضبة اليشم',
  'Coral Cape': 'رأس المرجان',
  'Titan Bluff': 'جرف العمالقة',
  'Vanguard Keep': 'برج الطليعة',
  'Horizon Bay': 'خليج الأفق',
  'Aurora Downs': 'تلال الشفق',
  'Sovereign Spire': 'برج السيادة',
  'Frost Hollow': 'وادي الصقيع',
  'Canyon Watch': 'مرصد الوادي',
  'Beacon Isle': 'جزيرة المنارة',
  'Apex Point': 'نقطة الذروة',
};

export function getLocalizedSectorName(name: string, isAr: boolean): string {
  if (!isAr) return name;
  return SECTOR_AR_MAP[name] ?? name;
}
