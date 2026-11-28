import type { LangCode } from './i18n';

export type AvatarFrameId = 'wood' | 'crystal' | 'diamond';
export type AvatarCategory = 'heraldic_crest' | 'diamond_shield';
export type AvatarUnlockType = 'free' | 'countries' | 'wins' | 'coins';

export interface AvatarPreset {
  id: string;
  num: number;
  category: AvatarCategory;
  shapeIdx: number; // 0..9 within category
  finishIdx: number; // 0..4 palette finish
  labelEn: string;
  labelAr: string;
  bgFrom: string;
  bgTo: string;
  accent: string;
  rimHighlight: string;
  unlockType: AvatarUnlockType;
  unlockReq: number;
}

interface FinishPalette {
  en: string;
  ar: string;
  bgFrom: string;
  bgTo: string;
  accent: string;
  rimHighlight: string;
}

const AVATAR_FINISHES: FinishPalette[] = [
  {
    en: 'Sapphire',
    ar: 'اللازوردي',
    bgFrom: '#0F2E5A',
    bgTo: '#2563EB',
    accent: '#BAE6FD',
    rimHighlight: '#E0F2FE',
  },
  {
    en: 'Crimson',
    ar: 'القرمزي',
    bgFrom: '#58111A',
    bgTo: '#DC2626',
    accent: '#FDE047',
    rimHighlight: '#FEF08A',
  },
  {
    en: 'Emerald',
    ar: 'الزمردي',
    bgFrom: '#064E3B',
    bgTo: '#10B981',
    accent: '#A7F3D0',
    rimHighlight: '#ECFDF5',
  },
  {
    en: 'Imperial Gold',
    ar: 'الذهب الإمبراطوري',
    bgFrom: '#451A03',
    bgTo: '#D97706',
    accent: '#FEF3C7',
    rimHighlight: '#FFFBEB',
  },
  {
    en: 'Amethyst',
    ar: 'الجمشت الملكي',
    bgFrom: '#3B0764',
    bgTo: '#9333EA',
    accent: '#E9D5FF',
    rimHighlight: '#FAF5FF',
  },
];

const HERALDIC_SHAPES: Array<[string, string]> = [
  ['Hex Bastion', 'السداسي المنيع'],
  ['Crescent Star', 'الهلال النجمي'],
  ['Sovereign Crown', 'التاج السيادي'],
  ['Prism Starburst', 'نجمة الكريستال'],
  ['Twin Sabers', 'النصلان المتقاطعان'],
  ['Citadel Spire', 'برج القلعة'],
  ['Solar Phoenix', 'شعار اللهب'],
  ['Quantum Reactor', 'نواة المفاعل'],
  ['Vanguard Wings', 'أجنحة الطليعة'],
  ['Apex Chevron', 'شارة الذروة'],
];

const DIAMOND_SHIELD_SHAPES: Array<[string, string]> = [
  ['Diamond Aegis', 'درع الألماس'],
  ['Faceted Kite', 'الدرع الماسي المضلّع'],
  ['Obsidian Buckler', 'ترس السبج'],
  ['Prism Heater', 'درع المنشور'],
  ['Royal Tower Plate', 'درع الحصن الملكي'],
  ['Crescent Fortress', 'درع الهلال الحصين'],
  ['Starforge Shield', 'درع النجم الحديدي'],
  ['Vortex Barrier', 'درع الدوامة'],
  ['Monolith Crest', 'درع المسلة'],
  ['Zenith Bulwark', 'درع القمة الأسمى'],
];

function buildUnlockRule(num: number): { unlockType: AvatarUnlockType; unlockReq: number } {
  if (num <= 6) return { unlockType: 'free', unlockReq: 0 };
  if (num <= 10) return { unlockType: 'wins', unlockReq: num - 1 }; // 6..9 wins
  if (num <= 25) return { unlockType: 'coins', unlockReq: (num - 9) * 200 }; // 200..3200 coins
  if (num <= 50) return { unlockType: 'countries', unlockReq: Math.max(1, Math.floor((num - 23) / 2)) }; // 1..13 countries
  if (num <= 75) return { unlockType: 'wins', unlockReq: 10 + (num - 50) * 2 }; // 12..60 wins
  if (num <= 90) return { unlockType: 'coins', unlockReq: 3500 + (num - 75) * 400 }; // 3900..9500 coins
  return { unlockType: 'countries', unlockReq: 15 + (num - 90) * 3 }; // 18..45 countries
}

function buildAvatarCatalog100(): AvatarPreset[] {
  const catalog: AvatarPreset[] = [];
  // 1..50: Faceless Heraldic & Elemental Crests
  for (let i = 0; i < 50; i++) {
    const num = i + 1;
    const shapeIdx = i % 10;
    const finishIdx = Math.floor(i / 10) % 5;
    const [shapeEn, shapeAr] = HERALDIC_SHAPES[shapeIdx];
    const finish = AVATAR_FINISHES[finishIdx];
    const rule = buildUnlockRule(num);
    catalog.push({
      id: `crest_${num}`,
      num,
      category: 'heraldic_crest',
      shapeIdx,
      finishIdx,
      labelEn: `${finish.en} ${shapeEn}`,
      labelAr: `${shapeAr} · ${finish.ar}`,
      bgFrom: finish.bgFrom,
      bgTo: finish.bgTo,
      accent: finish.accent,
      rimHighlight: finish.rimHighlight,
      unlockType: rule.unlockType,
      unlockReq: rule.unlockReq,
    });
  }
  // 51..100: 3D Faceted Diamond & Sovereign Shields
  for (let i = 0; i < 50; i++) {
    const num = 51 + i;
    const shapeIdx = i % 10;
    const finishIdx = Math.floor(i / 10) % 5;
    const [shapeEn, shapeAr] = DIAMOND_SHIELD_SHAPES[shapeIdx];
    const finish = AVATAR_FINISHES[finishIdx];
    const rule = buildUnlockRule(num);
    catalog.push({
      id: `crest_${num}`,
      num,
      category: 'diamond_shield',
      shapeIdx,
      finishIdx,
      labelEn: `${finish.en} ${shapeEn}`,
      labelAr: `${shapeAr} · ${finish.ar}`,
      bgFrom: finish.bgFrom,
      bgTo: finish.bgTo,
      accent: finish.accent,
      rimHighlight: finish.rimHighlight,
      unlockType: rule.unlockType,
      unlockReq: rule.unlockReq,
    });
  }
  return catalog;
}

export const AVATAR_CATALOG_100: AvatarPreset[] = buildAvatarCatalog100();

const LEGACY_TO_CATALOG_ID: Record<string, string> = {
  hex_bastion: 'crest_1',
  crescent_shield: 'crest_2',
  wyrm_crest: 'crest_19',
  crystal_star: 'crest_4',
  crossed_blades: 'crest_15',
  citadel_spire: 'crest_26',
  phoenix_sigil: 'crest_17',
  atomic_core: 'crest_48',
  crown_monogram: 'crest_33',
};

export function resolveAvatarPreset(avatarId: string): AvatarPreset {
  const direct = AVATAR_CATALOG_100.find((a) => a.id === avatarId);
  if (direct) return direct;
  const mappedId = LEGACY_TO_CATALOG_ID[avatarId];
  if (mappedId) {
    return AVATAR_CATALOG_100.find((a) => a.id === mappedId) ?? AVATAR_CATALOG_100[0];
  }
  return AVATAR_CATALOG_100[0];
}

export function isAvatarUnlocked(
  preset: AvatarPreset,
  stats: {
    unlockedAvatarIds: string[];
    totalWins: number;
    countriesConquered: number;
  }
): boolean {
  if (preset.unlockType === 'free') return true;
  if (stats.unlockedAvatarIds.includes(preset.id)) return true;
  if (preset.unlockType === 'wins') return stats.totalWins >= preset.unlockReq;
  if (preset.unlockType === 'countries') return stats.countriesConquered >= preset.unlockReq;
  return false;
}

// Keep AVATAR_PRESETS alias containing starter + featured presets for backward compatibility
export const AVATAR_PRESETS: AvatarPreset[] = AVATAR_CATALOG_100.slice(0, 9);

export const GLOBAL_RANK_BADGE_IMAGE = '/assets/aistudio/791322606_1795601796579062_ad2b7bfb.jpg';

export interface LegendaryImageAvatarDef {
  id: string;
  num: number;
  nameEn: string;
  nameAr: string;
  imageUrl: string;
  costCoins: number;
  accentFrom: string;
  accentTo: string;
}

export const LEGENDARY_IMAGE_AVATARS: LegendaryImageAvatarDef[] = [
  {
    id: 'leg_avatar_1',
    num: 1,
    nameEn: 'Crystal Prism Dragon',
    nameAr: 'التنين الكريستالي المنشوري',
    imageUrl: '/assets/aistudio/888597522_1795600077795369_2_ef90085a.jpg',
    costCoins: 10000,
    accentFrom: '#06B6D4',
    accentTo: '#F59E0B',
  },
  {
    id: 'leg_avatar_2',
    num: 2,
    nameEn: 'Emerald Star Wolf',
    nameAr: 'الذئب النجمي الزمردي',
    imageUrl: '/assets/aistudio/879678627_1795602607354491_3107daa7.jpg',
    costCoins: 10000,
    accentFrom: '#10B981',
    accentTo: '#FACC15',
  },
  {
    id: 'leg_avatar_3',
    num: 3,
    nameEn: 'Tidal Wave Lion',
    nameAr: 'أسد الموجة العارمة',
    imageUrl: '/assets/aistudio/796921212_1795602625156179_e2c5d1b3.jpg',
    costCoins: 10000,
    accentFrom: '#0EA5E9',
    accentTo: '#1D4ED8',
  },
  {
    id: 'leg_avatar_4',
    num: 4,
    nameEn: 'Magma Apex Rex',
    nameAr: 'ريكس الصهارة الأسطوري',
    imageUrl: '/assets/aistudio/901546255_1795602633080892_714fdeb0.jpg',
    costCoins: 10000,
    accentFrom: '#EA580C',
    accentTo: '#DC2626',
  },
  {
    id: 'leg_avatar_5',
    num: 5,
    nameEn: 'Glacial Frost Wyvern',
    nameAr: 'تنين الجليد المتجمد',
    imageUrl: '/assets/aistudio/268381396_1795602653110339_64eae9ac.jpg',
    costCoins: 10000,
    accentFrom: '#38BDF8',
    accentTo: '#6366F1',
  },
  {
    id: 'leg_avatar_6',
    num: 6,
    nameEn: 'Tempest Storm Eagle',
    nameAr: 'نسر العاصفة الكهربائية',
    imageUrl: '/assets/aistudio/730724973_1795602669029952_85d4afa1.jpg',
    costCoins: 10000,
    accentFrom: '#2563EB',
    accentTo: '#22D3EE',
  },
  {
    id: 'leg_avatar_7',
    num: 7,
    nameEn: 'Amethyst Flame Phoenix',
    nameAr: 'عنقاء اللهب البنفسجية',
    imageUrl: '/assets/aistudio/563250900_1795602737156543_b668a612.jpg',
    costCoins: 10000,
    accentFrom: '#9333EA',
    accentTo: '#EC4899',
  },
  {
    id: 'leg_avatar_8',
    num: 8,
    nameEn: 'Volcanic Magma Tiger',
    nameAr: 'نمر الحمم البركانية',
    imageUrl: '/assets/aistudio/418285874_1795602747636281_bb1471a4.jpg',
    costCoins: 10000,
    accentFrom: '#F97316',
    accentTo: '#991B1B',
  },
  {
    id: 'leg_avatar_9',
    num: 9,
    nameEn: 'Emerald Diamond Bear',
    nameAr: 'دب الزمرد والماس',
    imageUrl: '/assets/aistudio/962873666_1795602767596745_bf518f4a.jpg',
    costCoins: 10000,
    accentFrom: '#059669',
    accentTo: '#38BDF8',
  },
];

export function resolveLegendaryImageAvatar(avatarId: string): LegendaryImageAvatarDef | null {
  if (!avatarId.startsWith('leg_avatar_')) return null;
  return LEGENDARY_IMAGE_AVATARS.find((a) => a.id === avatarId) ?? null;
}

// ============================================================================
// TOP-200 GLOBAL LEADERBOARD CRYSTAL / COLORED BADGES & PRIZES (10-DAY & 14-DAY)
// ============================================================================

export type LeaderboardBadgeTierId = 'crystal' | 'blue' | 'gold' | 'green' | 'purple' | 'red';

export interface LeaderboardBadgeTierDef {
  id: LeaderboardBadgeTierId;
  nameEn: string;
  nameAr: string;
  rankRange: string;
  gradientFrom: string;
  gradientTo: string;
  borderHex: string;
  textColor: string;
}

export const LEADERBOARD_BADGE_TIERS: LeaderboardBadgeTierDef[] = [
  {
    id: 'crystal',
    nameEn: 'Supreme Crystal #1',
    nameAr: 'وسام الكريستال #1',
    rankRange: '#1',
    gradientFrom: '#E0F2FE',
    gradientTo: '#38BDF8',
    borderHex: '#7DD3FC',
    textColor: 'text-sky-900',
  },
  {
    id: 'blue',
    nameEn: 'Sapphire Marshal',
    nameAr: 'وسام الياقوت الأزرق',
    rankRange: '#2–3',
    gradientFrom: '#3B82F6',
    gradientTo: '#1D4ED8',
    borderHex: '#93C5FD',
    textColor: 'text-blue-900',
  },
  {
    id: 'gold',
    nameEn: 'Imperial Gold',
    nameAr: 'الوسام الذهبي',
    rankRange: '#4–10',
    gradientFrom: '#FACC15',
    gradientTo: '#D97706',
    borderHex: '#FDE047',
    textColor: 'text-amber-900',
  },
  {
    id: 'green',
    nameEn: 'Emerald Vanguard',
    nameAr: 'الوسام الزمردي',
    rankRange: '#11–50',
    gradientFrom: '#34D399',
    gradientTo: '#059669',
    borderHex: '#6EE7B7',
    textColor: 'text-emerald-900',
  },
  {
    id: 'purple',
    nameEn: 'Amethyst Strategist',
    nameAr: 'الوسام الأرجواني',
    rankRange: '#51–100',
    gradientFrom: '#C084FC',
    gradientTo: '#7E22CE',
    borderHex: '#D8B4FE',
    textColor: 'text-purple-900',
  },
  {
    id: 'red',
    nameEn: 'Crimson Conqueror',
    nameAr: 'الوسام القرمزي',
    rankRange: '#101–200',
    gradientFrom: '#FB7185',
    gradientTo: '#E11D48',
    borderHex: '#FDA4AF',
    textColor: 'text-rose-900',
  },
];

export function getLeaderboardTierForRank(rank: number): LeaderboardBadgeTierId | null {
  if (rank <= 0 || rank > 200) return null;
  if (rank === 1) return 'crystal';
  if (rank <= 3) return 'blue';
  if (rank <= 10) return 'gold';
  if (rank <= 50) return 'green';
  if (rank <= 100) return 'purple';
  return 'red';
}

export function getLeaderboardCoinReward(rank: number): number {
  if (rank <= 0 || rank > 200) return 0;
  if (rank === 1) return 50_000;
  if (rank === 2) return 40_000;
  if (rank === 3) return 32_000;
  if (rank <= 10) return 28_000 - (rank - 4) * 1_500;
  if (rank <= 50) return 18_000 - (rank - 11) * 200;
  if (rank <= 100) return 10_000 - (rank - 51) * 70;
  return Math.max(5_000, 6_500 - (rank - 101) * 15);
}

export function getClanCompetitionCoinPool(rank: number): number {
  if (rank <= 0 || rank > 200) return 0;
  return Math.max(100_000, Math.round(900_000 - (rank - 1) * 4_020));
}

export function formatCycleCountdown(endsAtMs: number, isAr: boolean, now = Date.now()): string {
  const rem = Math.max(0, endsAtMs - now);
  const totalMin = Math.floor(rem / 60000);
  const days = Math.floor(totalMin / (60 * 24));
  const hrs = Math.floor((totalMin % (60 * 24)) / 60);
  const mins = totalMin % 60;
  if (isAr) {
    return `${days}ي ${String(hrs).padStart(2, '0')}س ${String(mins).padStart(2, '0')}د`;
  }
  return `${days}d ${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`;
}


export interface AvatarFrameDef {
  id: AvatarFrameId;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  unlockMissionId?: string;
  minProfileLevel: number;
  ringStyle: string;
  badgeStyle: string;
}

export const AVATAR_FRAMES: AvatarFrameDef[] = [
  {
    id: 'wood',
    nameEn: 'Carved Wood Frame',
    nameAr: 'الإطار الخشبي',
    descEn: 'Starter oak & bronze tactical ring',
    descAr: 'إطار البلوط والبرونز للمبتدئين',
    minProfileLevel: 1,
    ringStyle: 'bg-gradient-to-br from-[#92400E] via-[#B45309] to-[#451A03] ring-2 ring-[#FDE68A]/50 shadow-md',
    badgeStyle: 'bg-amber-900 text-amber-100',
  },
  {
    id: 'crystal',
    nameEn: 'Crystal Frame',
    nameAr: 'الإطار الكريستالي',
    descEn: 'Unlock at Profile Lv.3 or "Capture 30 Territories"',
    descAr: 'يُفتح عند المستوى 3 أو مهمة 30 إقليم',
    unlockMissionId: 'c_cap_30',
    minProfileLevel: 3,
    ringStyle:
      'bg-gradient-to-br from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] ring-2 ring-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.55)]',
    badgeStyle: 'bg-cyan-600 text-white',
  },
  {
    id: 'diamond',
    nameEn: 'Diamond Frame',
    nameAr: 'الإطار الماسي',
    descEn: 'Unlock at Profile Lv.5 or "Conquer 5 Countries"',
    descAr: 'يُفتح عند المستوى 5 أو فتح 5 دول',
    unlockMissionId: 'c_country_5',
    minProfileLevel: 5,
    ringStyle:
      'bg-gradient-to-tr from-[#E0F2FE] via-[#FDE047] to-[#EC4899] ring-2 ring-white shadow-[0_0_20px_rgba(250,204,21,0.65)]',
    badgeStyle: 'bg-gradient-to-r from-sky-500 to-amber-500 text-white',
  },
];

// ============================================================================
// NO-FACE COSMETIC SKINS CATALOG (Troop Visuals, Capture FX, Color Palettes)
// ============================================================================

export type TroopSkinId = 'default_capsule' | 'flaming_meteors' | 'laser_bolts' | 'crystal_cubes' | 'mini_spaceships';
export type CaptureFxId = 'default_burst' | 'lightning_strike' | 'black_hole' | 'golden_rain' | 'nuclear_explosion' | 'clapping_hands';
export type FactionPaletteId = 'classic_sky' | 'neon_cyber' | 'emerald_vanguard' | 'imperial_gold' | 'crimson_obsidian';

export interface CosmeticSkinDef<T extends string = string> {
  id: T;
  nameEn: string;
  nameAr: string;
  costCoins: number;
  previewHex: string;
}

export const TROOP_SKINS: CosmeticSkinDef<TroopSkinId>[] = [
  { id: 'default_capsule', nameEn: 'Tactical Capsule', nameAr: 'الكبسولة التكتيكية', costCoins: 0, previewHex: '#38A3FF' },
  { id: 'flaming_meteors', nameEn: 'Flaming Meteors', nameAr: 'النيازك المشتعلة', costCoins: 350, previewHex: '#F97316' },
  { id: 'laser_bolts', nameEn: 'Laser Bolts', nameAr: 'أشعة الليزر', costCoins: 450, previewHex: '#06B6D4' },
  { id: 'crystal_cubes', nameEn: 'Crystal Cubes', nameAr: 'مكعبات الكريستال', costCoins: 550, previewHex: '#8B5CF6' },
  { id: 'mini_spaceships', nameEn: 'Mini Spaceships', nameAr: 'سفن الفضاء المصغرة', costCoins: 750, previewHex: '#22C55E' },
];

export const CAPTURE_FX_SKINS: CosmeticSkinDef<CaptureFxId>[] = [
  { id: 'default_burst', nameEn: 'Classic Wave', nameAr: 'الموجة الكلاسيكية', costCoins: 0, previewHex: '#38A3FF' },
  { id: 'clapping_hands', nameEn: '3D Clapping Hands', nameAr: 'أيدي التصفيق ثلاثية الأبعاد', costCoins: 250, previewHex: '#F59E0B' },
  { id: 'lightning_strike', nameEn: 'Lightning Strike', nameAr: 'صاعقة البرق', costCoins: 400, previewHex: '#38BDF8' },
  { id: 'black_hole', nameEn: 'Black Hole Vortex', nameAr: 'الثقب الأسود', costCoins: 550, previewHex: '#7E22CE' },
  { id: 'golden_rain', nameEn: 'Golden Rain', nameAr: 'المطر الذهبي', costCoins: 650, previewHex: '#FACC15' },
  { id: 'nuclear_explosion', nameEn: 'Nuclear Explosion', nameAr: 'الانفجار النووي', costCoins: 800, previewHex: '#EA580C' },
];

export type BallSkinRarity = 'rare' | 'epic' | 'mythic' | 'legendary';

export type BallSkinId =
  | 'ball_rare_plasma'
  | 'ball_rare_flame'
  | 'ball_rare_steel'
  | 'ball_rare_emerald'
  | 'ball_rare_frost'
  | 'ball_epic_arc'
  | 'ball_epic_magma'
  | 'ball_epic_crystal'
  | 'ball_epic_laser'
  | 'ball_epic_vortex'
  | 'ball_mythic_plasma3d'
  | 'ball_mythic_darkmatter'
  | 'ball_mythic_gold'
  | 'ball_mythic_dragon'
  | 'ball_mythic_emerald'
  | 'ball_leg_sacred'
  | 'ball_leg_galaxy'
  | 'ball_leg_prismatic'
  | 'ball_leg_diamond'
  | 'ball_leg_nova';

export type BallSkinVfx =
  | 'plasma'
  | 'fire'
  | 'metallic'
  | 'emerald_spark'
  | 'frost_mist'
  | 'electric_arc'
  | 'magma'
  | 'crystal'
  | 'laser'
  | 'vortex'
  | 'plasma_3d'
  | 'dark_matter'
  | 'golden_sparkle'
  | 'dragon_flame'
  | 'emerald_shockwave'
  | 'sacred_flame'
  | 'cosmic_galaxy'
  | 'prismatic_dragon'
  | 'diamond_lightning'
  | 'volcanic_nova';

export interface BallSkinDef {
  id: BallSkinId;
  num: number;
  rarity: BallSkinRarity;
  costCoins: number;
  nameAr: string;
  nameEn: string;
  vfx: BallSkinVfx;
  effectEn: string;
  effectAr: string;
  primaryHex: string;
  secondaryHex: string;
  glowHex: string;
  imageUrl?: string;
}

export const BALL_SKINS_CATALOG: BallSkinDef[] = [
  // RARE (1,000 Coins) — Uploaded Cutouts #1–#5
  {
    id: 'ball_rare_plasma',
    num: 1,
    rarity: 'rare',
    costCoins: 1000,
    nameAr: 'كرة الطاقة الزرقاء النهدية',
    nameEn: 'Blue Plasma Pulse Orb',
    vfx: 'plasma',
    effectEn: 'Blue Plasma Pulse',
    effectAr: 'نبضة بلازما زرقاء',
    primaryHex: '#0EA5E9',
    secondaryHex: '#38BDF8',
    glowHex: '#0284C7',
    imageUrl: '/assets/aistudio/1000122594-cutout_1741bb76.png',
  },
  {
    id: 'ball_rare_flame',
    num: 2,
    rarity: 'rare',
    costCoins: 1000,
    nameAr: 'شعلة اللهب البرتقالي الصغير',
    nameEn: 'Runed Flame Core',
    vfx: 'fire',
    effectEn: 'Small Fire Trail',
    effectAr: 'أثر لهب ناري',
    primaryHex: '#F97316',
    secondaryHex: '#FACC15',
    glowHex: '#EA580C',
    imageUrl: '/assets/aistudio/1000122604-cutout_8ac5de01.png',
  },
  {
    id: 'ball_rare_steel',
    num: 3,
    rarity: 'rare',
    costCoins: 1000,
    nameAr: 'الكرة الفولاذية المصقولة',
    nameEn: 'Polished Steel Sphere',
    vfx: 'metallic',
    effectEn: 'Metallic Reflection',
    effectAr: 'انعكاس معدني',
    primaryHex: '#94A3B8',
    secondaryHex: '#F1F5F9',
    glowHex: '#64748B',
    imageUrl: '/assets/aistudio/1000122607-cutout_3e71b09d.png',
  },
  {
    id: 'ball_rare_emerald',
    num: 4,
    rarity: 'rare',
    costCoins: 1000,
    nameAr: 'نبضة البرق الخضراء',
    nameEn: 'Emerald Lightning Pulse',
    vfx: 'emerald_spark',
    effectEn: 'Emerald Spark',
    effectAr: 'شرارة زمردية',
    primaryHex: '#10B981',
    secondaryHex: '#6EE7B7',
    glowHex: '#059669',
    imageUrl: '/assets/aistudio/1000122629-cutout_3630e5d8.png',
  },
  {
    id: 'ball_rare_frost',
    num: 5,
    rarity: 'rare',
    costCoins: 1000,
    nameAr: 'كرة الجليد الصقيعية الخفيفة',
    nameEn: 'Glacial Frost Sphere',
    vfx: 'frost_mist',
    effectEn: 'Frost Mist',
    effectAr: 'ضباب صقيعي',
    primaryHex: '#38BDF8',
    secondaryHex: '#E0F2FE',
    glowHex: '#7DD3FC',
    imageUrl: '/assets/aistudio/1000122598-cutout_3f1c9216.png',
  },

  // EPIC (2,000 Coins) — Uploaded Cutouts #6–#10
  {
    id: 'ball_epic_arc',
    num: 6,
    rarity: 'epic',
    costCoins: 2000,
    nameAr: 'كرة الصاعقة الكهربائية المركزة',
    nameEn: 'Concentrated Arc Sphere',
    vfx: 'electric_arc',
    effectEn: 'Electric Arc Sparks',
    effectAr: 'شرر قوس كهربائي',
    primaryHex: '#2563EB',
    secondaryHex: '#93C5FD',
    glowHex: '#1D4ED8',
    imageUrl: '/assets/aistudio/1000122608-cutout_3f3a624d.png',
  },
  {
    id: 'ball_epic_magma',
    num: 7,
    rarity: 'epic',
    costCoins: 2000,
    nameAr: 'نيزك الحمم البركانية المتوهجة',
    nameEn: 'Glowing Magma Meteor',
    vfx: 'magma',
    effectEn: 'Magma Flow Trail',
    effectAr: 'سيل حمم متوهج',
    primaryHex: '#EA580C',
    secondaryHex: '#FDE047',
    glowHex: '#DC2626',
    imageUrl: '/assets/aistudio/1000122600-cutout_83a91ec4.png',
  },
  {
    id: 'ball_epic_crystal',
    num: 8,
    rarity: 'epic',
    costCoins: 2000,
    nameAr: 'كرة الطاقة الكريستالية البنفسجية',
    nameEn: 'Amethyst Crystal Orb',
    vfx: 'crystal',
    effectEn: 'Crystal Refraction',
    effectAr: 'انكسار كريستالي',
    primaryHex: '#9333EA',
    secondaryHex: '#E9D5FF',
    glowHex: '#7E22CE',
    imageUrl: '/assets/aistudio/1000122601-cutout_be145a7f.png',
  },
  {
    id: 'ball_epic_laser',
    num: 9,
    rarity: 'epic',
    costCoins: 2000,
    nameAr: 'قذيفة الليزر القرمزي الحادة',
    nameEn: 'Crimson Laser Shell',
    vfx: 'laser',
    effectEn: 'Crimson Laser Beam',
    effectAr: 'شعاع ليزر قرمزي',
    primaryHex: '#E11D48',
    secondaryHex: '#FDA4AF',
    glowHex: '#BE123C',
    imageUrl: '/assets/aistudio/1000122609-cutout_97c26893.png',
  },
  {
    id: 'ball_epic_vortex',
    num: 10,
    rarity: 'epic',
    costCoins: 2000,
    nameAr: 'عاصفة الرياح الدوامية المصغرة',
    nameEn: 'Miniature Vortex Storm',
    vfx: 'vortex',
    effectEn: 'Vortex Wind Swirl',
    effectAr: 'دوامة رياح عاصفة',
    primaryHex: '#0D9488',
    secondaryHex: '#99F6E4',
    glowHex: '#14B8A6',
    imageUrl: '/assets/aistudio/1000122603-cutout_e2820f52.png',
  },

  // MYTHIC (4,000 Coins) — Uploaded Custom Cutouts #11–#15
  {
    id: 'ball_mythic_plasma3d',
    num: 11,
    rarity: 'mythic',
    costCoins: 4000,
    nameAr: 'نواة البلازما المشتعلة ثلاثية الأبعاد',
    nameEn: '3D Blazing Plasma Core',
    vfx: 'plasma_3d',
    effectEn: '3D Plasma Core',
    effectAr: 'نواة بلازما ثلاثية الأبعاد',
    primaryHex: '#06B6D4',
    secondaryHex: '#F43F5E',
    glowHex: '#8B5CF6',
    imageUrl: '/assets/aistudio/1000122637-cutout_e3a49b35.png',
  },
  {
    id: 'ball_mythic_darkmatter',
    num: 12,
    rarity: 'mythic',
    costCoins: 4000,
    nameAr: 'كرة المادة المظلمة المشعة',
    nameEn: 'Radiant Dark Matter Orb',
    vfx: 'dark_matter',
    effectEn: 'Dark Matter Ripple',
    effectAr: 'تموج المادة المظلمة',
    primaryHex: '#312E81',
    secondaryHex: '#C084FC',
    glowHex: '#6D28D9',
    imageUrl: '/assets/aistudio/1000122638-cutout_4adb207e.png',
  },
  {
    id: 'ball_mythic_gold',
    num: 13,
    rarity: 'mythic',
    costCoins: 4000,
    nameAr: 'نيزك الذهب الخالص المتطاير',
    nameEn: 'Pure Gold Meteor',
    vfx: 'golden_sparkle',
    effectEn: 'Golden Sparkle',
    effectAr: 'بريق الذهب الخالص',
    primaryHex: '#F59E0B',
    secondaryHex: '#FEF08A',
    glowHex: '#D97706',
    imageUrl: '/assets/aistudio/1000122639-cutout_0c466ce4.png',
  },
  {
    id: 'ball_mythic_dragon',
    num: 14,
    rarity: 'mythic',
    costCoins: 4000,
    nameAr: 'شعلة التنين البركانية المزدوجة',
    nameEn: 'Twin Dragon Flame',
    vfx: 'dragon_flame',
    effectEn: 'Double Dragon Flame',
    effectAr: 'لهب التنين المزدوج',
    primaryHex: '#DC2626',
    secondaryHex: '#FB923C',
    glowHex: '#991B1B',
    imageUrl: '/assets/aistudio/1000122640-cutout_0c4429be.png',
  },
  {
    id: 'ball_mythic_emerald',
    num: 15,
    rarity: 'mythic',
    costCoins: 4000,
    nameAr: 'كرة الزمرد المتوهجة بطاقة أرضية',
    nameEn: 'Gaia Emerald Orb',
    vfx: 'emerald_shockwave',
    effectEn: 'Emerald Shockwave',
    effectAr: 'موجة صدمة زمردية',
    primaryHex: '#059669',
    secondaryHex: '#A7F3D0',
    glowHex: '#047857',
    imageUrl: '/assets/aistudio/1000122641-cutout_fef25b35.png',
  },

  // LEGENDARY (6,000 Coins) — Uploaded Custom Cutouts #16–#20
  {
    id: 'ball_leg_sacred',
    num: 16,
    rarity: 'legendary',
    costCoins: 6000,
    nameAr: 'التاج الكريستالي المحاط بلهب مقدس',
    nameEn: 'Sacred Flame Crystal Crown',
    vfx: 'sacred_flame',
    effectEn: 'Sacred Flame & Crystal',
    effectAr: 'تاج كريستالي ولهب مقدس',
    primaryHex: '#FBBF24',
    secondaryHex: '#FFFBEB',
    glowHex: '#F59E0B',
    imageUrl: '/assets/aistudio/1000122647-cutout_f475366a.png',
  },
  {
    id: 'ball_leg_galaxy',
    num: 17,
    rarity: 'legendary',
    costCoins: 6000,
    nameAr: 'نواة المجرة الكونيه الدوارة',
    nameEn: 'Spinning Cosmic Galaxy Core',
    vfx: 'cosmic_galaxy',
    effectEn: 'Cosmic Galaxy Swirl',
    effectAr: 'دوامة المجرة الكونية',
    primaryHex: '#4F46E5',
    secondaryHex: '#F472B6',
    glowHex: '#38BDF8',
    imageUrl: '/assets/aistudio/1000122643-cutout_47d21471.png',
  },
  {
    id: 'ball_leg_prismatic',
    num: 18,
    rarity: 'legendary',
    costCoins: 6000,
    nameAr: 'كرة التنين الكريستالي المنشوري الأسطوري',
    nameEn: 'Prismatic Dragon Orb',
    vfx: 'prismatic_dragon',
    effectEn: 'Prismatic Dragon Aura',
    effectAr: 'هالة التنين المنشورية',
    primaryHex: '#EC4899',
    secondaryHex: '#22D3EE',
    glowHex: '#A855F7',
    imageUrl: '/assets/aistudio/1000122644-cutout_9d78cdc0.png',
  },
  {
    id: 'ball_leg_diamond',
    num: 19,
    rarity: 'legendary',
    costCoins: 6000,
    nameAr: 'قذيفة البرق المطلق والزجاج الماسي',
    nameEn: 'Absolute Diamond Lightning',
    vfx: 'diamond_lightning',
    effectEn: 'Diamond Lightning Storm',
    effectAr: 'عاصفة برق ماسية',
    primaryHex: '#38BDF8',
    secondaryHex: '#FFFFFF',
    glowHex: '#0EA5E9',
    imageUrl: '/assets/aistudio/1000122645-cutout_bb651522.png',
  },
  {
    id: 'ball_leg_nova',
    num: 20,
    rarity: 'legendary',
    costCoins: 6000,
    nameAr: 'إمبراطور النجوم المطلق بالزجاج البركاني',
    nameEn: 'Supreme Volcanic Star Nova',
    vfx: 'volcanic_nova',
    effectEn: 'Volcanic Glass Nova',
    effectAr: 'مستعر الزجاج البركاني',
    primaryHex: '#F97316',
    secondaryHex: '#FDE047',
    glowHex: '#E11D48',
    imageUrl: '/assets/aistudio/1000122648-cutout_0e296705.png',
  },
];

export function getBallSkinDef(id: string | null | undefined): BallSkinDef | undefined {
  if (!id) return undefined;
  return BALL_SKINS_CATALOG.find((b) => b.id === id);
}

export interface FactionPaletteDef extends CosmeticSkinDef<FactionPaletteId> {
  fill: string;
  fillLight: string;
  node: string;
  unit: string;
  unitTip: string;
  arrow: string;
}

export const FACTION_PALETTES: FactionPaletteDef[] = [
  {
    id: 'classic_sky',
    nameEn: 'Classic Sky Blue',
    nameAr: 'الأزرق السماوي الكلاسيكي',
    costCoins: 0,
    previewHex: '#38A3FF',
    fill: '#38A3FF',
    fillLight: '#6AC0FF',
    node: '#1B4F72',
    unit: '#38A3FF',
    unitTip: '#1B4F72',
    arrow: '#38A3FF',
  },
  {
    id: 'neon_cyber',
    nameEn: 'Neon Cyber Cyan',
    nameAr: 'السيان السيبراني',
    costCoins: 300,
    previewHex: '#06B6D4',
    fill: '#06B6D4',
    fillLight: '#67E8F9',
    node: '#164E63',
    unit: '#06B6D4',
    unitTip: '#0E7490',
    arrow: '#22D3EE',
  },
  {
    id: 'emerald_vanguard',
    nameEn: 'Emerald Vanguard',
    nameAr: 'طليعة الزمرد',
    costCoins: 400,
    previewHex: '#10B981',
    fill: '#10B981',
    fillLight: '#6EE7B7',
    node: '#064E3B',
    unit: '#10B981',
    unitTip: '#065F46',
    arrow: '#34D399',
  },
  {
    id: 'imperial_gold',
    nameEn: 'Imperial Amber',
    nameAr: 'العنبر الإمبراطوري',
    costCoins: 550,
    previewHex: '#F59E0B',
    fill: '#F59E0B',
    fillLight: '#FCD34D',
    node: '#78350F',
    unit: '#F59E0B',
    unitTip: '#92400E',
    arrow: '#FBBF24',
  },
  {
    id: 'crimson_obsidian',
    nameEn: 'Crimson Obsidian',
    nameAr: 'القرمزي الداكن',
    costCoins: 650,
    previewHex: '#E11D48',
    fill: '#F43F5E',
    fillLight: '#FDA4AF',
    node: '#881337',
    unit: '#F43F5E',
    unitTip: '#9F1239',
    arrow: '#FB7185',
  },
];

// ============================================================================
// 6-TIER PROGRESSION & MISSIONS
// ============================================================================

export interface ProgressionTierDef {
  id: 'rare' | 'epic' | 'mythic' | 'legendary' | 'ultra' | 'supreme';
  order: number;
  nameEn: string;
  nameAr: string;
  reqCountries: number;
  reqAreaNoteEn: string;
  reqAreaNoteAr: string;
  rewardCoins: number;
  titleEn: string;
  titleAr: string;
  cardBg: string;
  border: string;
  badgeBg: string;
}

export const PROGRESSION_TIERS: ProgressionTierDef[] = [
  {
    id: 'rare',
    order: 1,
    nameEn: 'Rare',
    nameAr: 'نادر',
    reqCountries: 10,
    reqAreaNoteEn: '10 Countries · Area Milestone > 10M / 15M / 20M km²',
    reqAreaNoteAr: '10 دول · معيار المساحة > 10 أو 15 أو 20 مليون كم²',
    rewardCoins: 1000,
    titleEn: 'Snake Slayer',
    titleAr: 'قاتل الافاعي',
    cardBg: 'bg-sky-50',
    border: 'border-sky-300',
    badgeBg: 'bg-sky-600',
  },
  {
    id: 'epic',
    order: 2,
    nameEn: 'Epic',
    nameAr: 'بالغ الندرة',
    reqCountries: 20,
    reqAreaNoteEn: '20 Conquered Countries',
    reqAreaNoteAr: 'فتح 20 دولة إضافية/إجمالية',
    rewardCoins: 2000,
    titleEn: 'War Emperor',
    titleAr: 'امبراطور الحرب',
    cardBg: 'bg-indigo-50',
    border: 'border-indigo-300',
    badgeBg: 'bg-indigo-600',
  },
  {
    id: 'mythic',
    order: 3,
    nameEn: 'Mythic',
    nameAr: 'استثنائي',
    reqCountries: 30,
    reqAreaNoteEn: '30 Conquered Countries',
    reqAreaNoteAr: 'فتح 30 دولة',
    rewardCoins: 3000,
    titleEn: 'Phantom Strategist',
    titleAr: 'مهندس الفتوحات',
    cardBg: 'bg-fuchsia-50',
    border: 'border-fuchsia-300',
    badgeBg: 'bg-fuchsia-600',
  },
  {
    id: 'legendary',
    order: 4,
    nameEn: 'Legendary',
    nameAr: 'خرافي',
    reqCountries: 40,
    reqAreaNoteEn: '40 Conquered Countries',
    reqAreaNoteAr: 'فتح 40 دولة',
    rewardCoins: 5000,
    titleEn: 'Titan Sovereign',
    titleAr: 'سيد الخرافة',
    cardBg: 'bg-amber-50',
    border: 'border-amber-300',
    badgeBg: 'bg-amber-600',
  },
  {
    id: 'ultra',
    order: 5,
    nameEn: 'Ultra-Legendary',
    nameAr: 'أسطوري',
    reqCountries: 50,
    reqAreaNoteEn: '50 Conquered Countries',
    reqAreaNoteAr: 'فتح 50 دولة',
    rewardCoins: 8000,
    titleEn: 'Apex Conqueror',
    titleAr: 'الفاتح الأسطوري',
    cardBg: 'bg-orange-50',
    border: 'border-orange-400',
    badgeBg: 'bg-orange-600',
  },
  {
    id: 'supreme',
    order: 6,
    nameEn: 'Supreme-Legendary',
    nameAr: 'أسطوري فائق',
    reqCountries: 100,
    reqAreaNoteEn: '100 Conquered Countries',
    reqAreaNoteAr: 'فتح 100 دولة',
    rewardCoins: 20000,
    titleEn: 'Supreme Marshal of Earth',
    titleAr: 'المشير الأعلى للأرض',
    cardBg: 'bg-rose-50',
    border: 'border-rose-400',
    badgeBg: 'bg-gradient-to-r from-rose-600 to-amber-500',
  },
];

export interface MissionDef {
  id: string;
  kind: 'daily' | 'career';
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  metric:
    | 'dailyWins'
    | 'dailyNeutral'
    | 'dailyEnemy'
    | 'totalWins'
    | 'totalTerritories'
    | 'cosmeticsOwned'
    | 'countriesConquered'
    | 'conqueredAreaMillion';
  target: number;
  rewardXp: number;
  rewardCoins: number;
  rewardTickets?: number;
  rewardGems?: number;
  unlockFrame?: AvatarFrameId;
}

export const MISSIONS_CATALOG: MissionDef[] = [
  {
    id: 'd_win_1',
    kind: 'daily',
    titleEn: 'Daily Frontline Victory',
    titleAr: 'نصر الجبهة اليومي',
    descEn: 'Win 1 battle today',
    descAr: 'حقق انتصاراً واحداً اليوم',
    metric: 'dailyWins',
    target: 1,
    rewardXp: 150,
    rewardCoins: 100,
  },
  {
    id: 'd_neutral_6',
    kind: 'daily',
    titleEn: 'Neutral Border Sweep',
    titleAr: 'ضم الأقاليم المحايدة',
    descEn: 'Capture 6 neutral territories today',
    descAr: 'سيطر على 6 أقاليم محايدة اليوم',
    metric: 'dailyNeutral',
    target: 6,
    rewardXp: 120,
    rewardCoins: 100,
    rewardTickets: 2,
  },
  {
    id: 'd_enemy_6',
    kind: 'daily',
    titleEn: 'Rival Bastion Breaker',
    titleAr: 'تحطيم معاقل الخصوم',
    descEn: 'Capture 6 enemy territories today',
    descAr: 'سيطر على 6 أقاليم للخصوم اليوم',
    metric: 'dailyEnemy',
    target: 6,
    rewardXp: 180,
    rewardCoins: 300,
  },
  {
    id: 'c_win_3',
    kind: 'career',
    titleEn: 'Commander Initiation',
    titleAr: 'تأهيل القائد',
    descEn: 'Win 3 tactical battles',
    descAr: 'فز في 3 معارك تكتيكية',
    metric: 'totalWins',
    target: 3,
    rewardXp: 250,
    rewardCoins: 300,
    unlockFrame: 'wood',
  },
  {
    id: 'c_cap_30',
    kind: 'career',
    titleEn: 'Conquest Architect',
    titleAr: 'مهندس التوسع',
    descEn: 'Capture 30 territories across all battles',
    descAr: 'سيطر على 30 إقليماً في المعارك',
    metric: 'totalTerritories',
    target: 30,
    rewardXp: 400,
    rewardCoins: 300,
    unlockFrame: 'crystal',
  },
  {
    id: 'c_arsenal_3',
    kind: 'career',
    titleEn: 'Style Quartermaster',
    titleAr: 'خبير المظاهر التجميلية',
    descEn: 'Own 3 Cosmetic Skins, Capture FX, or Color Palettes',
    descAr: 'امتلك 3 مظاهر أو تأثيرات أو ألوان تجميلية من المتجر',
    metric: 'cosmeticsOwned',
    target: 3,
    rewardXp: 350,
    rewardCoins: 500,
  },
  {
    id: 'c_country_1',
    kind: 'career',
    titleEn: 'First Sovereign Flag',
    titleAr: 'أول دولة مفتوحة',
    descEn: 'Conquer 1 full country campaign',
    descAr: 'أكمل فتح دولة واحدة بالكامل',
    metric: 'countriesConquered',
    target: 1,
    rewardXp: 500,
    rewardCoins: 500,
    rewardGems: 5,
  },
  {
    id: 'c_country_5',
    kind: 'career',
    titleEn: 'Continental Sovereign',
    titleAr: 'سيد القارات',
    descEn: 'Conquer 5 countries to unlock the Diamond Frame',
    descAr: 'افتح 5 دول للحصول على الإطار الماسي',
    metric: 'countriesConquered',
    target: 5,
    rewardXp: 900,
    rewardCoins: 500,
    unlockFrame: 'diamond',
  },
  {
    id: 'c_area_10m',
    kind: 'career',
    titleEn: '10M km² Landmass Empire',
    titleAr: 'إمبراطورية 10 مليون كم²',
    descEn: 'Conquer 10 million km² of cumulative territory',
    descAr: 'سيطر على 10 مليون كم² من مساحة الدول',
    metric: 'conqueredAreaMillion',
    target: 10,
    rewardXp: 1200,
    rewardCoins: 500,
  },
];

export interface ClanPerkChestDef {
  id: string;
  reqTreasury: number;
  reqLevel: number;
  titleEn: string;
  titleAr: string;
  perkDescEn: string;
  perkDescAr: string;
  rewardCoins: number;
  rewardGems: number;
  rewardTickets: number;
}

export const CLAN_PERK_CHESTS: ClanPerkChestDef[] = [
  {
    id: 'perk_supply_1000',
    reqTreasury: 1000,
    reqLevel: 1,
    titleEn: 'Vanguard Supply Chest',
    titleAr: 'صندوق إمداد الطليعة',
    perkDescEn: '+5% War Bonus Treasury Tier',
    perkDescAr: 'مكافأة خزينة الطليعة (+5% غنائم)',
    rewardCoins: 200,
    rewardGems: 1,
    rewardTickets: 1,
  },
  {
    id: 'perk_bastion_2500',
    reqTreasury: 2500,
    reqLevel: 2,
    titleEn: 'Iron Bastion Vault',
    titleAr: 'خزينة الحصن المنيع',
    perkDescEn: 'Lv.2 Clan Emblem Shielding',
    perkDescAr: 'مكافأة المستوى 2 للعشيرة',
    rewardCoins: 450,
    rewardGems: 2,
    rewardTickets: 2,
  },
  {
    id: 'perk_legion_5000',
    reqTreasury: 5000,
    reqLevel: 3,
    titleEn: 'Imperial Legion Coffer',
    titleAr: 'صندوق الفيلق الإمبراطوري',
    perkDescEn: 'Lv.3 Clan War Chest',
    perkDescAr: 'مكافأة المستوى 3 للحروب',
    rewardCoins: 800,
    rewardGems: 3,
    rewardTickets: 3,
  },
  {
    id: 'perk_sovereign_10000',
    reqTreasury: 10000,
    reqLevel: 5,
    titleEn: 'Sovereign Apex Treasury',
    titleAr: 'خزينة السيادة العظمى',
    perkDescEn: 'Max Lv.5 Clan Sovereignty',
    perkDescAr: 'الحد الأقصى للمستوى 5 للسيادة',
    rewardCoins: 1500,
    rewardGems: 5,
    rewardTickets: 5,
  },
];

export function getProfileLevelFromXp(xp: number): { level: number; currentXp: number; nextLevelXp: number } {
  const safeXp = Math.max(0, Math.floor(xp));
  const perLevel = 250;
  const level = Math.floor(safeXp / perLevel) + 1;
  return {
    level,
    currentXp: safeXp % perLevel,
    nextLevelXp: perLevel,
  };
}

// ============================================================================
// HEALTHY PLAYTIME REMINDER SYSTEM (UNIVERSAL, NON-RELIGIOUS, LOCALIZED)
// ============================================================================

export interface WellnessReminderStrings {
  title: string;
  bodyOneHour: string;
  bodyThreeHours: string;
  exitBtn: string;
  stayBtn: string;
  breakScreenTitle: string;
  breakScreenSub: string;
  resumeGameBtn: string;
}

const WELLNESS_LOCALE: Partial<Record<LangCode, WellnessReminderStrings>> = {
  en: {
    title: 'Healthy Playtime Reminder',
    bodyOneHour: 'You have been playing for a full hour! Would you like to take a short break so you don’t lose track of time?',
    bodyThreeHours: 'You have played for 3 hours today. This is our final gentle reminder to rest your eyes and take a break.',
    exitBtn: 'Exit Game',
    stayBtn: 'Stay in Game',
    breakScreenTitle: 'Break Time — Rest & Recharge',
    breakScreenSub: 'Stretch, hydrate, and rest your eyes. Your campaign progress is safely saved.',
    resumeGameBtn: 'Return to Lobby',
  },
  ar: {
    title: 'تذكير باللعب الصحي',
    bodyOneHour: 'لقد لعبت ساعة كاملة! هل تريد أخذ استراحة قصيرة من اللعبة حتى لا يضيع وقتك؟',
    bodyThreeHours: 'لقد لعبت 3 ساعات متواصلة! هذا آخر تذكير لطيف لأخذ استراحة قصيرة وإراحة عينيك.',
    exitBtn: 'خروج من اللعبة',
    stayBtn: 'البقاء في اللعبة',
    breakScreenTitle: 'وقت الاستراحة — أرح عينيك',
    breakScreenSub: 'تقدمك محفوظ بأمان. اشرب الماء وخذ قسطاً من الراحة قبل العودة.',
    resumeGameBtn: 'العودة إلى اللوبي',
  },
  es: {
    title: 'Recordatorio de Tiempo Saludable',
    bodyOneHour: '¡Llevas una hora completa jugando! ¿Te gustaría tomar un breve descanso para no perder la noción del tiempo?',
    bodyThreeHours: 'Has jugado 3 horas seguidas. Este es nuestro último recordatorio amable para descansar la vista.',
    exitBtn: 'Salir del juego',
    stayBtn: 'Seguir jugando',
    breakScreenTitle: 'Tiempo de Descanso',
    breakScreenSub: 'Tu progreso está guardado. Estírate, hidrátate y descansa unos minutos.',
    resumeGameBtn: 'Volver al lobby',
  },
  fr: {
    title: 'Rappel de Jeu Sain',
    bodyOneHour: 'Vous jouez depuis une heure complète ! Souhaitez-vous faire une courte pause pour ne pas perdre la notion du temps ?',
    bodyThreeHours: 'Vous avez joué 3 heures au total. Voici notre dernier rappel amical pour reposer vos yeux.',
    exitBtn: 'Quitter le jeu',
    stayBtn: 'Rester en jeu',
    breakScreenTitle: 'Pause Bien-être',
    breakScreenSub: 'Votre progression est sauvegardée. Prenez quelques minutes pour vous reposer.',
    resumeGameBtn: 'Retour au salon',
  },
  de: {
    title: 'Gesunde Spielzeit-Erinnerung',
    bodyOneHour: 'Du spielst schon eine ganze Stunde! Möchtest du eine kurze Pause machen, um die Zeit nicht aus den Augen zu verlieren?',
    bodyThreeHours: 'Du hast 3 Stunden gespielt. Dies ist die letzte freundliche Erinnerung, eine Pause einzulegen.',
    exitBtn: 'Spiel verlassen',
    stayBtn: 'Im Spiel bleiben',
    breakScreenTitle: 'Kurze Pause',
    breakScreenSub: 'Dein Fortschritt ist gespeichert. Gönne deinen Augen ein paar Minuten Ruhe.',
    resumeGameBtn: 'Zurück zur Lobby',
  },
  zh: {
    title: '健康游戏时间提醒',
    bodyOneHour: '您已经连续游玩整整一小时了！是否要短暂休息一下，避免时间在不知不觉中流逝？',
    bodyThreeHours: '您已累计游玩 3 小时。这是最后一次温馨提醒，建议放松双眼、适当休息。',
    exitBtn: '退出游戏',
    stayBtn: '留在游戏中',
    breakScreenTitle: '休息一下 — 恢复精力',
    breakScreenSub: '您的战役进度已安全保存，起身活动、喝口水再继续吧。',
    resumeGameBtn: '返回大厅',
  },
  hi: {
    title: 'स्वस्थ खेल समय अनुस्मारक',
    bodyOneHour: 'आप पूरे एक घंटे से खेल रहे हैं! क्या आप थोड़ा ब्रेक लेना चाहेंगे ताकि समय का ध्यान बना रहे?',
    bodyThreeHours: 'आप 3 घंटे खेल चुके हैं। आँखों को आराम देने के लिए यह हमारा अंतिम विनम्र अनुस्मारक है।',
    exitBtn: 'गेम से बाहर निकलें',
    stayBtn: 'गेम में बने रहें',
    breakScreenTitle: 'विश्राम का समय',
    breakScreenSub: 'आपकी प्रगति सुरक्षित है। थोड़ी देर आराम करें और पानी पिएं।',
    resumeGameBtn: 'लॉबी में लौटें',
  },
  pt: {
    title: 'Lembrete de Jogo Saudável',
    bodyOneHour: 'Você está jogando há uma hora inteira! Gostaria de fazer uma pequena pausa para não perder a noção do tempo?',
    bodyThreeHours: 'Você jogou por 3 horas. Este é nosso último lembrete gentil para descansar os olhos.',
    exitBtn: 'Sair do Jogo',
    stayBtn: 'Ficar no Jogo',
    breakScreenTitle: 'Hora da Pausa',
    breakScreenSub: 'Seu progresso foi salvo. Alongue-se e descanse alguns minutos.',
    resumeGameBtn: 'Voltar ao Lobby',
  },
  ru: {
    title: 'Напоминание о перерыве',
    bodyOneHour: 'Вы играете уже целый час! Хотите сделать короткий перерыв, чтобы не терять счет времени?',
    bodyThreeHours: 'Вы играете уже 3 часа. Это последнее мягкое напоминание дать глазам отдохнуть.',
    exitBtn: 'Выйти из игры',
    stayBtn: 'Остаться в игре',
    breakScreenTitle: 'Время перерыва',
    breakScreenSub: 'Ваш прогресс сохранён. Сделайте разминку и отдохните пару минут.',
    resumeGameBtn: 'Вернуться в лобби',
  },
  ja: {
    title: '健やかなプレイ時間のお知らせ',
    bodyOneHour: 'プレイ開始から1時間が経過しました！時間を忘れてしまわないよう、少し休憩しませんか？',
    bodyThreeHours: '合計3時間プレイしました。目を休めるための最後のお知らせです。',
    exitBtn: 'ゲームを終了',
    stayBtn: 'ゲームを続ける',
    breakScreenTitle: '休憩タイム',
    breakScreenSub: '進行状況は保存されています。少し目を休めてリフレッシュしましょう。',
    resumeGameBtn: 'ロビーに戻る',
  },
  ko: {
    title: '건강한 플레이 시간 알림',
    bodyOneHour: '한 시간 동안 플레이하셨습니다! 시간 가는 줄 모르지 않도록 잠시 휴식을 취하시겠어요?',
    bodyThreeHours: '총 3시간 동안 플레이하셨습니다. 눈을 쉬게 해 드리는 마지막 안내입니다.',
    exitBtn: '게임 나가기',
    stayBtn: '게임 계속하기',
    breakScreenTitle: '잠깐의 휴식 시간',
    breakScreenSub: '진행 상황이 안전하게 저장되었습니다. 가볍게 스트레칭하고 쉬어 가세요.',
    resumeGameBtn: '로비로 돌아가기',
  },
  tr: {
    title: 'Sağlıklı Oyun Süresi Hatırlatıcısı',
    bodyOneHour: 'Tam bir saattir oynuyorsunuz! Zamanın nasıl geçtiğini unutmamak için kısa bir mola vermek ister misiniz?',
    bodyThreeHours: 'Toplam 3 saattir oynuyorsunuz. Gözlerinizi dinlendirmeniz için son nazik hatırlatmamızdır.',
    exitBtn: 'Oyundan Çık',
    stayBtn: 'Oyunda Kal',
    breakScreenTitle: 'Kısa Mola Zamanı',
    breakScreenSub: 'İlerlemeniz güvenle kaydedildi. Biraz dinlenip su içebilirsiniz.',
    resumeGameBtn: 'Lobiye Dön',
  },
  fa: {
    title: 'یادآور زمان بازی سالم',
    bodyOneHour: 'یک ساعت کامل است که در حال بازی هستید! آیا مایلید استراحت کوتاهی داشته باشید تا زمان از دست نرود؟',
    bodyThreeHours: 'در مجموع ۳ ساعت بازی کرده‌اید. این آخرین یادآور دوستانه برای استراحت چشم‌هاست.',
    exitBtn: 'خروج از بازی',
    stayBtn: 'ماندن در بازی',
    breakScreenTitle: 'زمان استراحت',
    breakScreenSub: 'پیشرفت شما ذخیره شده است. چند دقیقه استراحت کنید و آب بنوشید.',
    resumeGameBtn: 'بازگشت به لابی',
  },
};

export function getWellnessStrings(lang: LangCode): WellnessReminderStrings {
  return WELLNESS_LOCALE[lang] ?? WELLNESS_LOCALE.en!;
}
