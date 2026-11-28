import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Settings,
  Ticket,
  Gem,
  Coins,
  ChevronLeft,
  RotateCcw,
  Volume2,
  VolumeX,
  ShoppingBag,
  Shield,
  Swords,
  Zap,
  Trophy,
  CalendarCheck,
  X,
  Check,
  Lock,
  Sparkles,
  Globe,
  Search,
  ChevronRight,
  BookOpen,
  Award,
  Target,
  Crown,
  Mic,
  MicOff,
  Users,
  Copy,
  Snowflake,
  Timer,
  Clock,
  Send,
  Plus,
  Coffee,
  ShieldAlert,
  Skull,
  Share2,
  Gift,
  Palette,
  Crosshair,
  Flame,
  Rocket,
  Bomb,
  UserPlus,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Flag,
  Tv,
  Play,
  LogOut,
  HelpCircle,
  Film,
  Video,
  Wifi,
  WifiOff,
  Radio,
} from 'lucide-react';
import {
  WEAPON_CATALOG,
  NUCLEAR_BOMB_WEAPON,
  RARITY_META,
  type WeaponRarity,
} from './weapons';
import { LANGUAGES, TRANSLATIONS, WORLD_UI_LABELS, getLocalizedBattleLabels, type LangCode } from './i18n';
import {
  WORLD_COUNTRIES,
  WORLD_CONTINENT_PATHS,
  getCountryTotalLevels,
  formatAreaKm2,
  projectLonLat,
  generateCountryLevelConfig,
  CONTINENT_WAR_DEFS,
  getContinentWarDef,
  generateContinentWarLevelConfig,
  type Continent,
  type ContinentWarId,
  type CountryDef,
} from './countries';
import {
  COUNTRY_GEO_PROFILES,
  SUBDIVISION_UNIT_LABELS,
  countryCodeToFlag,
  getLocalizedCountryName,
  getSubdivisionSummary,
} from './countryMaps';
import {
  AVATAR_CATALOG_100,
  AVATAR_FRAMES,
  PROGRESSION_TIERS,
  MISSIONS_CATALOG,
  CLAN_PERK_CHESTS,
  TROOP_SKINS,
  CAPTURE_FX_SKINS,
  FACTION_PALETTES,
  LEGENDARY_IMAGE_AVATARS,
  BALL_SKINS_CATALOG,
  getBallSkinDef,
  isAvatarUnlocked,
  getLeaderboardTierForRank,
  getLeaderboardCoinReward,
  getClanCompetitionCoinPool,
  formatCycleCountdown,
  getProfileLevelFromXp,
  getWellnessStrings,
  type AvatarFrameId,
  type TroopSkinId,
  type CaptureFxId,
  type FactionPaletteId,
  type LeaderboardBadgeTierId,
  type BallSkinId,
  type BallSkinRarity,
} from './profile';
import { AvatarEmblem, LeaderboardRankBadge, DynamicGlobalRankBadge } from './AvatarEmblem';
import {
  AREA_SCALE_PRESETS,
  getDefaultAreaForPlayers,
  generateDeterministicArenaStates,
  getLocalizedSectorName,
  mpClient,
  type ActiveClanDetails,
  type ClanSummary,
  type DirectMessageItem,
  type GameModeId,
  type GenderOption,
  type GlobalLeaderboardPayload,
  type LanRoomSummary,
  type MapEventKind,
  type OnlinePlayerProfile,
  type PowerupKind,
  type RoomGameSpeed,
  type RoomInvitePayload,
  type RoomModeId,
  type RoomSnapshot,
} from './multiplayer';
import {
  AD_STORE_ITEMS,
  formatAdFreeCountdown,
  initializeAdMobSdk,
  isNativeAdMobSupported,
  loadAndShowRewardedAd,
  preloadInterstitialAd,
  removeNativeBannerAd,
  showInterstitialAdIfReady,
  subscribeBannerHeight,
  syncNativeBannerAd,
  type AdStoreItemDef,
} from './admob';
import {
  getTutorialStepPrompt,
  getNameComplimentText,
  type TutorialStepId,
} from './tutorial';
import {
  COUNTRY_WARS_NATIONS,
  drawCountryFlagInsideCurrentClip,
  getNationFlagTheme,
} from './flags';
import { SocialHub } from './SocialHub';
import { AdMobLoadingOverlay } from './AdOverlay';
import {
  loadSavedReplays,
  saveMatchReplay,
  deleteSavedReplay,
  factionToReplayCode,
  type MatchReplayFile,
  type ReplayEvent,
  type ReplayCheckpoint,
  type ReplayTerritoryInit,
} from './replay';
import { ReplayModal } from './ReplayModal';
import { preloadAllBallSkinImages, drawBallProjectileOnCanvas } from './ballRenderer';
import { BallSkinPreview } from './BallSkinPreview';
import {
  buildPlatformShareUrl,
  buildSocialShareText,
  copyShareHashtagAndCaption,
  triggerNativeShare,
  type SocialPlatformId,
} from './socialShare';

// ============================================================================
// TYPES & CONSTANTS
// ============================================================================

type Faction = 'neutral' | 'player' | 'enemy1' | 'enemy2' | 'enemy3' | 'enemy4' | 'enemy5';
type ScreenView = 'splash' | 'lobby' | 'playing' | 'break';
type GamePhase = 'playing' | 'won' | 'lost';
type LobbyTab = 'shop' | 'clans' | 'battle' | 'social' | 'codex' | 'missions' | 'upgrades';
type TacticalWeaponId =
  | 'thunderbolt'
  | 'triple_missile'
  | 'troop_surge'
  | 'speed_boost'
  | 'blizzard'
  | 'mega_nuke';

interface TacticalWeaponDef {
  id: TacticalWeaponId;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  costCoins: number;
  accentBg: string;
  targeting: 'enemy_one' | 'enemy_three' | 'friendly_one' | 'instant' | 'color_menu';
}

const TACTICAL_WEAPONS: TacticalWeaponDef[] = [
  {
    id: 'thunderbolt',
    nameEn: 'Thunderbolt',
    nameAr: 'برق صاعق رعدي',
    descEn: 'Strikes and captures 1 selected enemy territory instantly with lightning VFX.',
    descAr: 'يضرب ويستولي على إقليم عدو واحد محدد فوراً بصاعقة برق رعدية.',
    costCoins: 200,
    accentBg: 'from-sky-400 to-blue-600',
    targeting: 'enemy_one',
  },
  {
    id: 'triple_missile',
    nameEn: 'Triple Missile',
    nameAr: 'صاروخ ثلاثي',
    descEn: 'Select 3 distinct enemy territories to strike and capture simultaneously.',
    descAr: 'اختر 3 أقاليم معادية مختلفة لضربها والسيطرة عليها معاً بالصواريخ.',
    costCoins: 500,
    accentBg: 'from-orange-500 to-rose-600',
    targeting: 'enemy_three',
  },
  {
    id: 'troop_surge',
    nameEn: 'Troop Surge',
    nameAr: 'زيادة الجنود',
    descEn: 'Instantly triples the troop count of 1 selected friendly territory.',
    descAr: 'يضاعف عدد الجنود ×3 فوراً في إقليم صديق تختاره.',
    costCoins: 500,
    accentBg: 'from-emerald-500 to-teal-600',
    targeting: 'friendly_one',
  },
  {
    id: 'speed_boost',
    nameEn: 'Speed Boost',
    nameAr: 'سرعة الجنود',
    descEn: 'Multiplies troop movement speed by 4x across the map (10s).',
    descAr: 'يضاعف سرعة تحرك جنودك ×4 في الخريطة (10 ثوانٍ).',
    costCoins: 800,
    accentBg: 'from-amber-400 to-orange-600',
    targeting: 'instant',
  },
  {
    id: 'blizzard',
    nameEn: 'Blizzard',
    nameAr: 'عاصفة جليديه',
    descEn: 'Freezes all enemies completely across the map for 7 seconds.',
    descAr: 'يجمد جميع الأعداء بالكامل في كل الخريطة لمدة 7 ثوانٍ.',
    costCoins: 1000,
    accentBg: 'from-cyan-400 to-indigo-600',
    targeting: 'instant',
  },
  {
    id: 'mega_nuke',
    nameEn: 'Mega Nuke',
    nameAr: 'قنبلة عملاقة',
    descEn: 'Choose an enemy color to wipe out and conquer ALL of its territories.',
    descAr: 'اختر لون عدو لمسح والسيطرة على جميع أقاليمه بقنبلة عملاقة.',
    costCoins: 1500,
    accentBg: 'from-rose-600 to-purple-800',
    targeting: 'color_menu',
  },
];

interface Point {
  x: number;
  y: number;
}

interface FactionStyle {
  name: string;
  fill: string;
  fillLight: string;
  node: string;
  nodeBorder: string;
  unit: string;
  unitTip: string;
  arrow: string;
}

const FACTIONS: Record<Faction, FactionStyle> = {
  neutral: {
    name: 'Neutral',
    fill: '#A0A8B0',
    fillLight: '#B6BDC4',
    node: '#FFFFFF',
    nodeBorder: '#CBD5E1',
    unit: '#A0A8B0',
    unitTip: '#5F6770',
    arrow: '#88929B',
  },
  player: {
    name: 'Blue',
    fill: '#38A3FF',
    fillLight: '#6AC0FF',
    node: '#1B4F72',
    nodeBorder: '#FFFFFF',
    unit: '#38A3FF',
    unitTip: '#1B4F72',
    arrow: '#38A3FF',
  },
  enemy1: {
    name: 'Red',
    fill: '#FF5252',
    fillLight: '#FF8282',
    node: '#78281F',
    nodeBorder: '#FFFFFF',
    unit: '#FF5252',
    unitTip: '#78281F',
    arrow: '#FF5252',
  },
  enemy2: {
    name: 'Yellow',
    fill: '#FFCA28',
    fillLight: '#FFE066',
    node: '#7D6608',
    nodeBorder: '#FFFFFF',
    unit: '#FFCA28',
    unitTip: '#7D6608',
    arrow: '#FFCA28',
  },
  enemy3: {
    name: 'Purple',
    fill: '#AB47BC',
    fillLight: '#CE78DD',
    node: '#4A148C',
    nodeBorder: '#FFFFFF',
    unit: '#AB47BC',
    unitTip: '#4A148C',
    arrow: '#AB47BC',
  },
  enemy4: {
    name: 'Orange',
    fill: '#FB8C00',
    fillLight: '#FFB74D',
    node: '#7C2D12',
    nodeBorder: '#FFFFFF',
    unit: '#FB8C00',
    unitTip: '#7C2D12',
    arrow: '#FB8C00',
  },
  enemy5: {
    name: 'Teal',
    fill: '#14B8A6',
    fillLight: '#5EEAD4',
    node: '#0F766E',
    nodeBorder: '#FFFFFF',
    unit: '#14B8A6',
    unitTip: '#0F766E',
    arrow: '#14B8A6',
  },
};

function getResolvedFactionStyle(
  faction: Faction,
  paletteId: FactionPaletteId,
  countryCode?: string
): FactionStyle {
  if (countryCode && faction !== 'neutral') {
    const theme = getNationFlagTheme(countryCode);
    return {
      name: theme.nameEn,
      fill: theme.primary,
      fillLight: theme.secondary,
      node: theme.unitTip,
      nodeBorder: '#FFFFFF',
      unit: theme.unitColor,
      unitTip: theme.unitTip,
      arrow: theme.arrowColor,
    };
  }
  if (faction !== 'player') return FACTIONS[faction];
  const pal = FACTION_PALETTES.find((p) => p.id === paletteId);
  if (!pal) return FACTIONS.player;
  return {
    ...FACTIONS.player,
    name: pal.nameEn,
    fill: pal.fill,
    fillLight: pal.fillLight,
    node: pal.node,
    unit: pal.unit,
    unitTip: pal.unitTip,
    arrow: pal.arrow,
  };
}

function getFactionColorLabel(faction: Faction, paletteId: FactionPaletteId, lang: LangCode): string {
  const isAr = lang === 'ar' || lang === 'fa';
  if (faction === 'player') {
    const pal = FACTION_PALETTES.find((p) => p.id === paletteId);
    if (pal) return isAr ? pal.nameAr : pal.nameEn;
    return isAr ? 'الأزرق السماوي' : 'Blue';
  }
  const arMap: Record<Exclude<Faction, 'player'>, string> = {
    neutral: 'رمادي محايد',
    enemy1: 'الأحمر',
    enemy2: 'الأصفر',
    enemy3: 'البنفسجي',
    enemy4: 'البرتقالي',
    enemy5: 'التركوازي',
  };
  return isAr ? arMap[faction] : FACTIONS[faction].name;
}

function slotToFaction(slot: number, mySlot: number): Faction {
  if (slot < 0) return 'neutral';
  if (slot === mySlot) return 'player';
  const enemies: Faction[] = ['enemy1', 'enemy2', 'enemy3', 'enemy4', 'enemy5'];
  const idx = slot < mySlot ? slot : slot - 1;
  return enemies[idx % enemies.length];
}

function factionToSlot(faction: Faction, mySlot: number): number {
  if (faction === 'neutral') return -1;
  if (faction === 'player') return mySlot;
  const enemies: Faction[] = ['enemy1', 'enemy2', 'enemy3', 'enemy4', 'enemy5'];
  const idx = enemies.indexOf(faction);
  if (idx < 0) return -1;
  return idx < mySlot ? idx : idx + 1;
}

const LOGICAL_W = 1000;
const LOGICAL_H = 700;
const NODE_RADIUS = 16;
const BASE_REGEN_INTERVAL = 0.8;
const TROOP_SOFT_CAP = 99;
const BASE_UNIT_SPEED = 175;
const WAVE_INTERVAL = 0.075;
const COLLISION_RADIUS = 11;
const MAX_PARTICLES = 120;

function fastRemoveAt<T>(arr: T[], idx: number): void {
  const last = arr.length - 1;
  if (idx < last) arr[idx] = arr[last];
  arr.pop();
}

interface StateBlueprint {
  name: string;
  polygon: Point[];
  nodePos?: Point;
  owner: Faction;
  troops: number;
}

interface LevelDef {
  id: number;
  name: string;
  regionLabel: string;
  reward: number;
  aiIntervalMin: number;
  aiIntervalMax: number;
  aiMultiChance: number;
  states: StateBlueprint[];
}

interface TerritoryState {
  id: number;
  name: string;
  x: number;
  y: number;
  screenX: number;
  screenY: number;
  screenMaxRadius: number;
  owner: Faction;
  troops: number;
  polygon: Point[];
  screenPoly: Point[];
  maxPolyRadius: number;
  neighbors: number[];
  regenTimer: number;
  springVal: number;
  springVel: number;
  blinkTimer: number;
  isBlinking: boolean;
  sweatTimer: number;
  underAttack: boolean;
  attackingTimer: number;
  lookDx: number;
  lookDy: number;
  siegePeakTroops: number;
  lastUnderAttackAt: number;
  isSiegeBastion?: boolean;
  isBossCitadel?: boolean;
  captureWave: {
    progress: number;
    prevFill: string;
    newFill: string;
  } | null;
  outgoing: {
    targetId: number;
    faction: Faction;
    remaining: number;
    cooldown: number;
  } | null;
}

interface MarchingUnit {
  id: number;
  faction: Faction;
  sx: number;
  sy: number;
  cx: number;
  cy: number;
  tx: number;
  ty: number;
  x: number;
  y: number;
  angle: number;
  t: number;
  tSpeed: number;
  hopPhase: number;
  targetId: number;
  alive: boolean;
  power?: number;
  teleported?: boolean;
}

interface TeleportPortalPair {
  ax: number;
  ay: number;
  bx: number;
  by: number;
}

interface DustPuff {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  stars: { angle: number; dist: number; size: number; color: string }[];
}

interface LaunchedBanner {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  rotSpeed: number;
  color: string;
  life: number;
  maxLife: number;
}

interface ClapPopEffect {
  x: number;
  y: number;
  elapsed: number;
  duration: number;
}

interface MiniMushroomBlast {
  x: number;
  y: number;
  elapsed: number;
  duration: number;
  color: string;
}

interface StrikeBlast {
  x: number;
  y: number;
  radius: number;
  color: string;
  elapsed: number;
  duration: number;
}

interface BossMissileStrike {
  id: number;
  targetId: number;
  sx: number;
  sy: number;
  x: number;
  y: number;
  elapsed: number;
  warnDuration: number;
  blastRadius: number;
}

interface VictoryRecap {
  territoriesCaptured: number;
  troopsDefeated: number;
  durationSec: number;
  rank: 'S' | 'A' | 'B';
  modeLabel: string;
  mapLabel: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface ActiveMapEvent {
  id: string;
  kind: MapEventKind;
  stateId: number;
  x: number;
  y: number;
  radius: number;
  remaining: number;
  duration: number;
  claimed?: boolean;
}

interface CustomCaptureFx {
  kind: CaptureFxId;
  x: number;
  y: number;
  elapsed: number;
  duration: number;
  color: string;
}

interface LightningStrikeVfx {
  x: number;
  y: number;
  elapsed: number;
  duration: number;
  color: string;
  segments: Point[];
}

interface ActiveMissileVfx {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  cx: number;
  cy: number;
  elapsed: number;
  duration: number;
  targetId: number;
  isNuke?: boolean;
  color: string;
}

interface SurgeAuraVfx {
  x: number;
  y: number;
  elapsed: number;
  duration: number;
  color: string;
}

interface MegaNukeCloudVfx {
  x: number;
  y: number;
  elapsed: number;
  duration: number;
  color: string;
}

interface ControlStats {
  player: number;
  enemy1: number;
  enemy2: number;
  enemy3: number;
  enemy4: number;
  enemy5: number;
  neutral: number;
  activeFactions: Faction[];
}

interface SaveData {
  playerCode: string;
  playerName: string;
  countryCode: string;
  coins: number;
  gems: number;
  tickets: number;
  unlockedLevel: number;
  completedLevels: number[];
  unlockedCountryIdx: number;
  completedLevelsByCountry: Record<string, number[]>;
  conqueredProvincesByCountry: Record<string, string[]>;
  airdropUnlockedCodes: string[];
  ownedWeaponIds: string[];
  equippedWeaponId: string | null;
  equippedStrikeId: string | null;
  nukeCount: number;
  selectedClan: string;
  activeClanId: string;
  dailyClaimedDate: string;
  dailyStreakCount: number;
  dailyStreakLastClaimDate: string;
  muted: boolean;
  shakeEnabled: boolean;
  avatarId: string;
  customAvatarDataUrl: string | null;
  frameId: AvatarFrameId;
  unlockedFrames: AvatarFrameId[];
  ownedTroopSkins: TroopSkinId[];
  equippedTroopSkin: TroopSkinId;
  ownedBallSkins: BallSkinId[];
  equippedBallSkin: BallSkinId | null;
  ownedCaptureFxs: CaptureFxId[];
  equippedCaptureFx: CaptureFxId;
  ownedPalettes: FactionPaletteId[];
  equippedPalette: FactionPaletteId;
  claimedTierIds: string[];
  claimedClanPerkIds: string[];
  activeTitleEn: string;
  activeTitleAr: string;
  profileXp: number;
  totalWins: number;
  totalTerritoriesCaptured: number;
  dailyMissionDate: string;
  dailyWins: number;
  dailyNeutralCaptures: number;
  dailyEnemyCaptures: number;
  claimedMissionIds: string[];
  rareAreaThresholdM: 10 | 15 | 20;
  weaponCharges: Record<TacticalWeaponId, number>;
  friends: OnlinePlayerProfile[];
  incomingFriendRequests: OnlinePlayerProfile[];
  outgoingFriendRequests: string[];
  dmThreads: Record<string, DirectMessageItem[]>;
  completedMatchesCount: number;
  adProgress: Record<string, number>;
  adFreeUntil: number;
  pendingTroopBoostPct: number;
  unlockedAvatarIds: string[];
  badgeCounts: Record<LeaderboardBadgeTierId, number>;
  tutorialCompleted: boolean;
  playerScore: number;
  activeContinentWarSession: ContinentWarSessionState | null;
  upgrades: {
    startingTroops: number;
    marchSpeed: number;
    regenSpeed: number;
    troopArmor: number;
  };
}

interface ContinentWarSessionState {
  active: boolean;
  phase: 'clearing_home_territory' | 'invading_rival_continent';
  playerContinent: ContinentWarId;
  enemyContinent: ContinentWarId;
  opponentMode: 'bots' | 'real_players';
  voiceChatEnabled: boolean;
  homeTotalTerritories: number;
  homeTerritoriesCleared: number;
  enemyTotalTerritories: number;
  enemyTerritoriesCleared: number;
  status: 'in_progress' | 'victory' | 'lost';
  rewardCoins: number;
  bonusAwarded: boolean;
  phase1JustCompleted?: boolean;
}

interface FlyingCoin {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  delay: number;
}

const UPGRADE_BASE_COSTS: Record<keyof SaveData['upgrades'], number> = {
  startingTroops: 200,
  marchSpeed: 300,
  regenSpeed: 400,
  troopArmor: 500,
};

function getInfiniteUpgradeCost(key: keyof SaveData['upgrades'], level: number): number {
  return Math.floor(UPGRADE_BASE_COSTS[key] * Math.pow(1.5, Math.max(0, level)));
}

function generatePlayerCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'LS-';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

const STARTER_BLUE_AVATARS = [
  'crest_1',
  'crest_2',
  'crest_3',
  'crest_4',
  'crest_5',
  'crest_6',
] as const;

interface DailyStreakTier {
  day: number;
  coins: number;
  gems: number;
  tickets: number;
  weaponId: TacticalWeaponId | null;
  labelEn: string;
  labelAr: string;
}

const DAILY_STREAK_REWARDS: DailyStreakTier[] = [
  { day: 1, coins: 150, gems: 0, tickets: 0, weaponId: null, labelEn: '150 Coins', labelAr: '150 عملة' },
  { day: 2, coins: 250, gems: 0, tickets: 2, weaponId: null, labelEn: '250 Coins + 2 Tickets', labelAr: '250 عملة + 2 تذكرة' },
  { day: 3, coins: 400, gems: 0, tickets: 0, weaponId: 'thunderbolt', labelEn: '400 Coins + Thunderbolt', labelAr: '400 عملة + برق صاعق' },
  { day: 4, coins: 600, gems: 5, tickets: 0, weaponId: null, labelEn: '600 Coins + 5 Gems', labelAr: '600 عملة + 5 جواهر' },
  { day: 5, coins: 850, gems: 0, tickets: 0, weaponId: 'triple_missile', labelEn: '850 Coins + Triple Missile', labelAr: '850 عملة + صاروخ ثلاثي' },
  { day: 6, coins: 1200, gems: 10, tickets: 3, weaponId: null, labelEn: '1,200 Coins + 10 Gems + 3 Tickets', labelAr: '1,200 عملة + 10 جواهر + 3 تذاكر' },
  { day: 7, coins: 2500, gems: 25, tickets: 0, weaponId: 'mega_nuke', labelEn: '2,500 Coins + 25 Gems + Mega Nuke', labelAr: '2,500 عملة + 25 جوهرة + قنبلة كبرى' },
];

const DEFAULT_SAVE: SaveData = {
  playerCode: generatePlayerCode(),
  playerName: 'Commander',
  countryCode: 'EG',
  coins: 1000,
  gems: 25,
  tickets: 5,
  unlockedLevel: 0,
  completedLevels: [],
  unlockedCountryIdx: 0,
  completedLevelsByCountry: {},
  conqueredProvincesByCountry: {},
  airdropUnlockedCodes: [],
  ownedWeaponIds: [],
  equippedWeaponId: null,
  equippedStrikeId: null,
  nukeCount: 0,
  selectedClan: '',
  activeClanId: '',
  dailyClaimedDate: '',
  dailyStreakCount: 0,
  dailyStreakLastClaimDate: '',
  muted: false,
  shakeEnabled: true,
  avatarId: 'crest_1',
  customAvatarDataUrl: null,
  frameId: 'wood',
  unlockedFrames: ['wood'],
  ownedTroopSkins: ['default_capsule'],
  equippedTroopSkin: 'default_capsule',
  ownedBallSkins: [],
  equippedBallSkin: null,
  ownedCaptureFxs: ['default_burst'],
  equippedCaptureFx: 'default_burst',
  ownedPalettes: ['classic_sky'],
  equippedPalette: 'classic_sky',
  claimedTierIds: [],
  claimedClanPerkIds: [],
  activeTitleEn: 'Commander',
  activeTitleAr: 'قائد ميداني',
  profileXp: 0,
  totalWins: 0,
  totalTerritoriesCaptured: 0,
  dailyMissionDate: '',
  dailyWins: 0,
  dailyNeutralCaptures: 0,
  dailyEnemyCaptures: 0,
  claimedMissionIds: [],
  rareAreaThresholdM: 10,
  weaponCharges: {
    thunderbolt: 0,
    triple_missile: 0,
    troop_surge: 0,
    speed_boost: 0,
    blizzard: 0,
    mega_nuke: 0,
  },
  friends: [],
  incomingFriendRequests: [],
  outgoingFriendRequests: [],
  dmThreads: {},
  completedMatchesCount: 0,
  adProgress: {},
  adFreeUntil: 0,
  pendingTroopBoostPct: 0,
  unlockedAvatarIds: [...STARTER_BLUE_AVATARS],
  badgeCounts: { crystal: 0, blue: 0, gold: 0, green: 0, purple: 0, red: 0 },
  tutorialCompleted: false,
  playerScore: 0,
  activeContinentWarSession: null,
  upgrades: {
    startingTroops: 0,
    marchSpeed: 0,
    regenSpeed: 0,
    troopArmor: 0,
  },
};

const SAVE_KEY = 'legendary_states_save_v3';
const LANG_KEY = 'legendary_states_lang_v1';
const SETUP_DONE_KEY = 'hasCompletedSetup';
const SELECTED_LANG_KEY = 'selectedLang';
const TUTORIAL_DONE_KEY = 'leg_states_tutorial_done';

function hasCompletedOnboarding(): boolean {
  try {
    return localStorage.getItem(SETUP_DONE_KEY) === 'true' && Boolean(localStorage.getItem(SELECTED_LANG_KEY));
  } catch {
    return false;
  }
}

function loadSavedLang(): LangCode | null {
  try {
    const raw = localStorage.getItem(SELECTED_LANG_KEY) || localStorage.getItem(LANG_KEY);
    if (!raw) return null;
    if (LANGUAGES.some((l) => l.code === raw)) return raw as LangCode;
    return null;
  } catch {
    return null;
  }
}

function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    const tutDoneFlag = localStorage.getItem(TUTORIAL_DONE_KEY) === 'true';
    if (!raw) {
      return { ...DEFAULT_SAVE, playerCode: generatePlayerCode(), tutorialCompleted: tutDoneFlag };
    }
    const parsed = JSON.parse(raw);
    const today = new Date().toISOString().slice(0, 10);
    const sameDaily = parsed.dailyMissionDate === today;
    const rawAvatar = typeof parsed.avatarId === 'string' ? parsed.avatarId : 'crest_1';
    const migratedAvatar = rawAvatar === 'aegis_shield' || rawAvatar === 'hex_bastion' ? 'crest_1' : rawAvatar;
    const playerCode =
      typeof parsed.playerCode === 'string' && /^LS-[A-Z0-9]{4,10}$/.test(parsed.playerCode)
        ? parsed.playerCode
        : generatePlayerCode();
    const rawClanId = typeof parsed.activeClanId === 'string' ? parsed.activeClanId : '';
    const isLegacyFakeClan =
      rawClanId === 'clan_blue_eagles' ||
      rawClanId === 'clan_iron_bastion' ||
      rawClanId === 'clan_crimson_storm';
    const rawBadges = parsed.badgeCounts && typeof parsed.badgeCounts === 'object' ? parsed.badgeCounts : {};
    let normalizedCoins = Number(parsed.coins ?? 1000);
    try {
      if (!localStorage.getItem('ls_v420_coins_migrated')) {
        localStorage.setItem('ls_v420_coins_migrated', '1');
        if (
          normalizedCoins >= 14000 &&
          (!Array.isArray(parsed.ownedWeaponIds) || parsed.ownedWeaponIds.length === 0) &&
          (!Array.isArray(parsed.unlockedAvatarIds) || parsed.unlockedAvatarIds.length <= 1) &&
          Number(parsed.totalWins || 0) <= 5
        ) {
          normalizedCoins = Math.max(1000, normalizedCoins - 14000);
          parsed.coins = normalizedCoins;
          localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
        }
      }
    } catch {
      // Ignore storage restrictions
    }
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      coins: normalizedCoins,
      playerCode,
      selectedClan: isLegacyFakeClan ? '' : typeof parsed.selectedClan === 'string' ? parsed.selectedClan : '',
      activeClanId: isLegacyFakeClan ? '' : rawClanId,
      countryCode: typeof parsed.countryCode === 'string' && parsed.countryCode ? parsed.countryCode : 'EG',
      avatarId: migratedAvatar,
      customAvatarDataUrl: null,
      ownedWeaponIds: Array.isArray(parsed.ownedWeaponIds) ? parsed.ownedWeaponIds : [],
      unlockedFrames: Array.isArray(parsed.unlockedFrames) && parsed.unlockedFrames.length > 0
        ? parsed.unlockedFrames
        : ['wood'],
      ownedTroopSkins: Array.isArray(parsed.ownedTroopSkins) && parsed.ownedTroopSkins.length > 0
        ? parsed.ownedTroopSkins
        : ['default_capsule'],
      ownedBallSkins: Array.isArray(parsed.ownedBallSkins) ? parsed.ownedBallSkins : [],
      equippedBallSkin:
        typeof parsed.equippedBallSkin === 'string' && getBallSkinDef(parsed.equippedBallSkin)
          ? (parsed.equippedBallSkin as BallSkinId)
          : null,
      ownedCaptureFxs: Array.isArray(parsed.ownedCaptureFxs) && parsed.ownedCaptureFxs.length > 0
        ? parsed.ownedCaptureFxs
        : ['default_burst'],
      ownedPalettes: Array.isArray(parsed.ownedPalettes) && parsed.ownedPalettes.length > 0
        ? parsed.ownedPalettes
        : ['classic_sky'],
      claimedTierIds: Array.isArray(parsed.claimedTierIds) ? parsed.claimedTierIds : [],
      claimedClanPerkIds: Array.isArray(parsed.claimedClanPerkIds) ? parsed.claimedClanPerkIds : [],
      claimedMissionIds: Array.isArray(parsed.claimedMissionIds) ? parsed.claimedMissionIds : [],
      friends: Array.isArray(parsed.friends) ? parsed.friends : [],
      incomingFriendRequests: Array.isArray(parsed.incomingFriendRequests) ? parsed.incomingFriendRequests : [],
      outgoingFriendRequests: Array.isArray(parsed.outgoingFriendRequests) ? parsed.outgoingFriendRequests : [],
      dmThreads: parsed.dmThreads && typeof parsed.dmThreads === 'object' ? parsed.dmThreads : {},
      completedMatchesCount: Number(parsed.completedMatchesCount || 0),
      adProgress: parsed.adProgress && typeof parsed.adProgress === 'object' ? parsed.adProgress : {},
      adFreeUntil: Number(parsed.adFreeUntil || 0),
      pendingTroopBoostPct: Number(parsed.pendingTroopBoostPct || 0),
      dailyStreakCount: Math.max(0, Number(parsed.dailyStreakCount || 0)),
      dailyStreakLastClaimDate:
        typeof parsed.dailyStreakLastClaimDate === 'string' ? parsed.dailyStreakLastClaimDate : '',
      unlockedAvatarIds: Array.from(
        new Set([
          ...STARTER_BLUE_AVATARS,
          ...(Array.isArray(parsed.unlockedAvatarIds) ? parsed.unlockedAvatarIds : []),
        ])
      ),
      badgeCounts: {
        crystal: Number(rawBadges.crystal || 0),
        blue: Number(rawBadges.blue || 0),
        gold: Number(rawBadges.gold || 0),
        green: Number(rawBadges.green || 0),
        purple: Number(rawBadges.purple || 0),
        red: Number(rawBadges.red || 0),
      },
      tutorialCompleted: Boolean(parsed.tutorialCompleted || tutDoneFlag),
      playerScore: Number(parsed.playerScore || 0),
      activeContinentWarSession:
        parsed.activeContinentWarSession &&
        typeof parsed.activeContinentWarSession === 'object' &&
        CONTINENT_WAR_DEFS.some((d) => d.id === parsed.activeContinentWarSession.playerContinent) &&
        CONTINENT_WAR_DEFS.some((d) => d.id === parsed.activeContinentWarSession.enemyContinent) &&
        parsed.activeContinentWarSession.status !== 'victory'
          ? {
              active: true,
              phase:
                parsed.activeContinentWarSession.phase === 'invading_rival_continent'
                  ? 'invading_rival_continent'
                  : 'clearing_home_territory',
              playerContinent: parsed.activeContinentWarSession.playerContinent as ContinentWarId,
              enemyContinent: parsed.activeContinentWarSession.enemyContinent as ContinentWarId,
              opponentMode:
                parsed.activeContinentWarSession.opponentMode === 'real_players' ? 'real_players' : 'bots',
              voiceChatEnabled: parsed.activeContinentWarSession.opponentMode === 'real_players',
              homeTotalTerritories: Math.max(
                1,
                Number(
                  parsed.activeContinentWarSession.homeTotalTerritories ||
                    getContinentWarDef(parsed.activeContinentWarSession.playerContinent as ContinentWarId)
                      .territoriesCount
                )
              ),
              homeTerritoriesCleared: Math.max(
                0,
                Number(parsed.activeContinentWarSession.homeTerritoriesCleared || 0)
              ),
              enemyTotalTerritories: Math.max(
                1,
                Number(
                  parsed.activeContinentWarSession.enemyTotalTerritories ||
                    getContinentWarDef(parsed.activeContinentWarSession.enemyContinent as ContinentWarId)
                      .territoriesCount
                )
              ),
              enemyTerritoriesCleared: Math.max(
                0,
                Number(parsed.activeContinentWarSession.enemyTerritoriesCleared || 0)
              ),
              status: 'in_progress',
              rewardCoins: 200,
              bonusAwarded: Boolean(parsed.activeContinentWarSession.bonusAwarded),
              phase1JustCompleted: false,
            }
          : null,
      dailyMissionDate: today,
      dailyWins: sameDaily ? parsed.dailyWins ?? 0 : 0,
      dailyNeutralCaptures: sameDaily ? parsed.dailyNeutralCaptures ?? 0 : 0,
      dailyEnemyCaptures: sameDaily ? parsed.dailyEnemyCaptures ?? 0 : 0,
      conqueredProvincesByCountry: {
        ...DEFAULT_SAVE.conqueredProvincesByCountry,
        ...(parsed.conqueredProvincesByCountry || {}),
      },
      weaponCharges: {
        ...DEFAULT_SAVE.weaponCharges,
        ...(parsed.weaponCharges || {}),
      },
      upgrades: {
        ...DEFAULT_SAVE.upgrades,
        ...(parsed.upgrades || {}),
      },
    };
  } catch {
    return { ...DEFAULT_SAVE, playerCode: generatePlayerCode() };
  }
}

// ============================================================================
// TACTICAL PROCEDURAL WEB AUDIO ENGINE (NO SPEECH / NO VOICE LINES)
// ============================================================================

const FACTION_AUDIO_PROFILES: Record<
  Exclude<Faction, 'neutral' | 'player'>,
  { launchFreq: number; launchEnd: number; wave: OscillatorType; captureStart: number; captureEnd: number }
> = {
  enemy1: { launchFreq: 210, launchEnd: 118, wave: 'sawtooth', captureStart: 220, captureEnd: 98 },
  enemy2: { launchFreq: 510, launchEnd: 335, wave: 'triangle', captureStart: 440, captureEnd: 245 },
  enemy3: { launchFreq: 345, launchEnd: 615, wave: 'sine', captureStart: 315, captureEnd: 175 },
  enemy4: { launchFreq: 660, launchEnd: 270, wave: 'square', captureStart: 540, captureEnd: 210 },
  enemy5: { launchFreq: 420, launchEnd: 740, wave: 'triangle', captureStart: 390, captureEnd: 520 },
};

class TacticalSoundEngine {
  private ctx: AudioContext | null = null;
  private comp: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private lastPewAt = 0;
  private lastBoomAt = 0;
  private lastBubbleDragAt = 0;
  private lastFriendlyAt = 0;
  private lastCorkAt = 0;
  private lastFactionLaunchAt: Record<string, number> = {};

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.78, this.ctx.currentTime, 0.02);
    }
  }

  public unlock() {
    this.ensureContext();
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.comp = this.ctx.createDynamicsCompressor();
      this.comp.threshold.value = -16;
      this.comp.knee.value = 18;
      this.comp.ratio.value = 4;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.78;
      this.comp.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 1.4);
      this.noiseBuffer = this.ctx.createBuffer(1, len, sr);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  // Soft UI Tactile Click / Boing
  public playBoing() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(640, t + 0.06);
    osc.frequency.exponentialRampToValueAtTime(480, t + 0.13);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(gain);
    gain.connect(this.comp);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  // Dragging Arrows: Crisp Underwater Water-Bubble Pop ("blorp-blorp-blorp")
  public playWaterBubblePop(stepIndex = 0) {
    if (this.muted) return;
    const now = performance.now();
    if (now - this.lastBubbleDragAt < 72) return;
    this.lastBubbleDragAt = now;

    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    const basePitch = 235 + (stepIndex % 6) * 44 + Math.random() * 24;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(basePitch * 0.72, t);
    osc.frequency.exponentialRampToValueAtTime(basePitch * 2.25, t + 0.052);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(basePitch * 1.4, t);
    filter.frequency.exponentialRampToValueAtTime(basePitch * 2.6, t + 0.052);
    filter.Q.value = 5.2;

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.24, t + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.068);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.comp);
    osc.start(t);
    osc.stop(t + 0.075);
  }

  // Chain Select: layered underwater bubble pop + marimba tick
  public playChainSelect(chainIndex: number) {
    this.playWaterBubblePop(chainIndex);
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;

    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const freq = notes[Math.min(chainIndex, notes.length - 1)];
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(gain);
    gain.connect(this.comp);
    osc.start(t);
    osc.stop(t + 0.13);
  }

  // Player Troop Launch: brisk droplet pew
  public playTroopPew() {
    if (this.muted) return;
    const now = performance.now();
    if (now - this.lastPewAt < 85) return;
    this.lastPewAt = now;

    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const startFreq = 700 + Math.random() * 140;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 0.45, t + 0.055);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.075, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);

    osc.connect(gain);
    gain.connect(this.comp);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  // Distinct AI Faction Launch Signatures (Enemy 1, 2, 3, 4)
  public playFactionLaunch(faction: Faction) {
    if (this.muted || faction === 'player' || faction === 'neutral') return;
    const now = performance.now();
    if (now - (this.lastFactionLaunchAt[faction] || 0) < 190) return;
    this.lastFactionLaunchAt[faction] = now;

    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;
    const prof = FACTION_AUDIO_PROFILES[faction];

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = prof.wave;
    osc.frequency.setValueAtTime(prof.launchFreq, t);
    if (faction === 'enemy3') {
      osc.frequency.linearRampToValueAtTime(prof.launchEnd, t + 0.045);
      osc.frequency.exponentialRampToValueAtTime(250, t + 0.095);
    } else {
      osc.frequency.exponentialRampToValueAtTime(prof.launchEnd, t + 0.085);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.06, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.comp);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  // Friendly Reinforce: soft water-drop chime
  public playFriendlyBubble() {
    if (this.muted) return;
    const now = performance.now();
    if (now - this.lastFriendlyAt < 68) return;
    this.lastFriendlyAt = now;

    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const f = 520 + Math.random() * 120;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(f * 1.65, t + 0.05);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.07, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);

    osc.connect(gain);
    gain.connect(this.comp);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  // Hit / Impact: Punchy Explosion BOOM / Thud when troops hit a target node
  public playExplosionBoom(heavy = false) {
    if (this.muted) return;
    const now = performance.now();
    if (!heavy && now - this.lastBoomAt < 72) return;
    this.lastBoomAt = now;

    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    // Sub-bass punch
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(heavy ? 180 : 145 + Math.random() * 25, t);
    sub.frequency.exponentialRampToValueAtTime(heavy ? 28 : 34, t + (heavy ? 0.24 : 0.14));

    subGain.gain.setValueAtTime(0.001, t);
    subGain.gain.linearRampToValueAtTime(heavy ? 0.28 : 0.16, t + 0.008);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + (heavy ? 0.26 : 0.15));

    sub.connect(subGain);
    subGain.connect(this.comp);
    sub.start(t);
    sub.stop(t + (heavy ? 0.28 : 0.16));

    // Filtered noise burst for tactile boom texture
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      const nGain = ctx.createGain();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(heavy ? 1400 : 880, t);
      filter.frequency.exponentialRampToValueAtTime(140, t + (heavy ? 0.24 : 0.12));
      nGain.gain.setValueAtTime(heavy ? 0.19 : 0.09, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + (heavy ? 0.25 : 0.13));
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.comp);
      src.start(t);
      src.stop(t + (heavy ? 0.26 : 0.14));
    }
  }

  // Mid-Air Clash: crisp pop + micro impact
  public playCorkPop() {
    if (this.muted) return;
    const now = performance.now();
    if (now - this.lastCorkAt < 65) return;
    this.lastCorkAt = now;

    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420 + Math.random() * 80, t);
    osc.frequency.exponentialRampToValueAtTime(1120, t + 0.025);
    osc.frequency.exponentialRampToValueAtTime(260, t + 0.055);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.085, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.062);

    osc.connect(gain);
    gain.connect(this.comp);
    osc.start(t);
    osc.stop(t + 0.068);
  }

  // Neutral Territory Conquered: Crisp Satisfying Applause SFX
  public playApplause() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.comp || !this.noiseBuffer) return;
    const t = ctx.currentTime;

    const clapCount = 15;
    for (let i = 0; i < clapCount; i++) {
      const offset = i * 0.048 + (Math.random() - 0.5) * 0.018;
      const start = Math.max(t, t + offset);
      const envShape = i < 3 ? 0.65 + i * 0.12 : Math.max(0.25, 1 - (i - 3) / 14);

      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1150 + Math.random() * 1250, start);
      filter.Q.value = 1.9;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.12 * envShape, start + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.058);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.comp);
      src.start(start);
      src.stop(start + 0.065);
    }
  }

  // Enemy/Player Territory Conquered: Deep, Balanced, Low-Decibel "Boom"
  public playBalancedBoom() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(92, t);
    sub.frequency.exponentialRampToValueAtTime(30, t + 0.42);

    subGain.gain.setValueAtTime(0.001, t);
    subGain.gain.linearRampToValueAtTime(0.18, t + 0.018);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.46);

    sub.connect(subGain);
    subGain.connect(this.comp);
    sub.start(t);
    sub.stop(t + 0.48);

    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      const nGain = ctx.createGain();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, t);
      filter.frequency.exponentialRampToValueAtTime(85, t + 0.36);

      nGain.gain.setValueAtTime(0.001, t);
      nGain.gain.linearRampToValueAtTime(0.1, t + 0.015);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);

      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.comp);
      src.start(t);
      src.stop(t + 0.4);
    }
  }

  // State Captured (Player): Celebratory chord layer (paired with applause or balanced boom)
  public playCaptureCartoon(skipHeavyBoom = false) {
    if (!skipHeavyBoom) this.playExplosionBoom(true);
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      const start = t + 0.06 + idx * 0.022;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1900, start);
      filter.frequency.exponentialRampToValueAtTime(950, start + 0.32);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.06, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.comp!);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  // Distinct AI Faction Territory Capture Signature (Enemy 1, 2, 3, 4)
  public playFactionCapture(faction: Faction, skipHeavyBoom = false) {
    if (this.muted || faction === 'player' || faction === 'neutral') return;
    if (!skipHeavyBoom) this.playExplosionBoom(true);

    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;
    const prof = FACTION_AUDIO_PROFILES[faction];

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = prof.wave;
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(prof.captureStart, t + 0.04);
    osc.frequency.exponentialRampToValueAtTime(prof.captureEnd, t + 0.28);
    osc2.frequency.setValueAtTime(prof.captureStart * 1.5, t + 0.04);
    osc2.frequency.exponentialRampToValueAtTime(prof.captureEnd * 1.25, t + 0.28);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, t + 0.04);
    filter.frequency.exponentialRampToValueAtTime(340, t + 0.32);

    gain.gain.setValueAtTime(0.001, t + 0.04);
    gain.gain.linearRampToValueAtTime(0.085, t + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.comp);
    osc.start(t + 0.04);
    osc2.start(t + 0.04);
    osc.stop(t + 0.36);
    osc2.stop(t + 0.36);
  }

  // Tactical AoE Strike Sound
  public playTacticalStrikeBoom() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    const whistle = ctx.createOscillator();
    const wGain = ctx.createGain();
    whistle.type = 'sine';
    whistle.frequency.setValueAtTime(1300, t);
    whistle.frequency.exponentialRampToValueAtTime(220, t + 0.18);
    wGain.gain.setValueAtTime(0.001, t);
    wGain.gain.linearRampToValueAtTime(0.09, t + 0.02);
    wGain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
    whistle.connect(wGain);
    wGain.connect(this.comp);
    whistle.start(t);
    whistle.stop(t + 0.2);

    window.setTimeout(() => this.playExplosionBoom(true), 140);
  }

  // Ultimate WMD Nuclear Bomb Detonation Sound (Siren + Colossal Sub-Bass Blast + Shockwave Roar)
  public playNuclearDetonation() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    // Brief tactical warning chirp
    const klaxon = ctx.createOscillator();
    const kGain = ctx.createGain();
    klaxon.type = 'sawtooth';
    klaxon.frequency.setValueAtTime(520, t);
    klaxon.frequency.linearRampToValueAtTime(760, t + 0.18);
    kGain.gain.setValueAtTime(0.001, t);
    kGain.gain.linearRampToValueAtTime(0.08, t + 0.02);
    kGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    klaxon.connect(kGain);
    kGain.connect(this.comp);
    klaxon.start(t);
    klaxon.stop(t + 0.23);

    // Colossal nuclear sub-bass drop
    const blastTime = t + 0.16;
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110, blastTime);
    sub.frequency.exponentialRampToValueAtTime(24, blastTime + 1.75);
    subGain.gain.setValueAtTime(0.001, blastTime);
    subGain.gain.linearRampToValueAtTime(0.45, blastTime + 0.03);
    subGain.gain.exponentialRampToValueAtTime(0.001, blastTime + 1.9);
    sub.connect(subGain);
    subGain.connect(this.comp);
    sub.start(blastTime);
    sub.stop(blastTime + 1.95);

    // Shockwave roar
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      const nGain = ctx.createGain();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2800, blastTime);
      filter.frequency.exponentialRampToValueAtTime(120, blastTime + 1.35);
      nGain.gain.setValueAtTime(0.001, blastTime);
      nGain.gain.linearRampToValueAtTime(0.32, blastTime + 0.025);
      nGain.gain.exponentialRampToValueAtTime(0.001, blastTime + 1.38);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.comp);
      src.start(blastTime);
      src.stop(blastTime + 1.4);
    }
  }

  // Defeat Sound: Descending brass slide
  public playSadTrombone() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    const wahs = [
      { f1: 293.66, f2: 277.18, start: 0.0, dur: 0.22 },
      { f1: 277.18, f2: 261.63, start: 0.24, dur: 0.22 },
      { f1: 261.63, f2: 246.94, start: 0.48, dur: 0.22 },
      { f1: 246.94, f2: 196.0, start: 0.72, dur: 0.58 },
    ];

    wahs.forEach((w, idx) => {
      const s = t + w.start;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(w.f1, s);
      osc.frequency.linearRampToValueAtTime(w.f2, s + w.dur * (idx === 3 ? 0.85 : 0.6));

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(920, s);
      filter.frequency.exponentialRampToValueAtTime(420, s + w.dur);

      gain.gain.setValueAtTime(0.001, s);
      gain.gain.linearRampToValueAtTime(0.11, s + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, s + w.dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.comp!);
      osc.start(s);
      osc.stop(s + w.dur + 0.03);
    });
  }

  // Victory Fanfare: Upbeat triumphant trumpet/synth fanfare
  public playVictoryFanfare() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    const notes = [
      { f: 523.25, delay: 0.0, dur: 0.14 },
      { f: 523.25, delay: 0.13, dur: 0.12 },
      { f: 659.25, delay: 0.24, dur: 0.14 },
      { f: 783.99, delay: 0.37, dur: 0.18 },
      { f: 1046.5, delay: 0.54, dur: 0.65 },
    ];

    notes.forEach((n) => {
      const s = t + n.delay;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(n.f, s);
      osc2.frequency.setValueAtTime(n.f * 1.003, s);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2800, s);
      filter.frequency.exponentialRampToValueAtTime(1500, s + n.dur);

      gain.gain.setValueAtTime(0.001, s);
      gain.gain.linearRampToValueAtTime(0.12, s + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, s + n.dur + 0.1);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.comp!);
      osc1.start(s);
      osc2.start(s);
      osc1.stop(s + n.dur + 0.12);
      osc2.stop(s + n.dur + 0.12);
    });
  }

  // Coin-ching arpeggios when reward coins fly to wallet
  public playCoinChing(step = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    const base = 1174.66 + (step % 5) * 140;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(base, t);
    osc2.frequency.setValueAtTime(base * 1.5, t + 0.04);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.comp);
    osc.start(t);
    osc2.start(t + 0.04);
    osc.stop(t + 0.24);
    osc2.stop(t + 0.24);
  }

  // Thunderbolt: sharp electric crackle + deep rolling thunder rumble
  public playThunderbolt() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    const zap = ctx.createOscillator();
    const zGain = ctx.createGain();
    zap.type = 'sawtooth';
    zap.frequency.setValueAtTime(1650, t);
    zap.frequency.exponentialRampToValueAtTime(140, t + 0.16);
    zGain.gain.setValueAtTime(0.001, t);
    zGain.gain.linearRampToValueAtTime(0.22, t + 0.008);
    zGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    zap.connect(zGain);
    zGain.connect(this.comp);
    zap.start(t);
    zap.stop(t + 0.2);

    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(980, t + 0.04);
      filter.frequency.exponentialRampToValueAtTime(75, t + 0.92);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, t + 0.04);
      nGain.gain.linearRampToValueAtTime(0.28, t + 0.08);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.96);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.comp);
      src.start(t + 0.04);
      src.stop(t + 0.98);
    }
  }

  // Whistling Rocket Launch Swoosh
  public playMissileLaunch() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(1480, t + 0.22);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.42);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
    osc.connect(gain);
    gain.connect(this.comp);
    osc.start(t);
    osc.stop(t + 0.46);

    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, t);
      filter.frequency.exponentialRampToValueAtTime(2800, t + 0.35);
      filter.Q.value = 1.8;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, t);
      nGain.gain.linearRampToValueAtTime(0.11, t + 0.03);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.comp);
      src.start(t);
      src.stop(t + 0.4);
    }
  }

  // Blizzard Ice-Shattering Chimes & Frost Wind
  public playBlizzardShatter() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    const chimes = [1760, 2093, 2489, 3136, 2637];
    chimes.forEach((f, idx) => {
      const st = t + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, st);
      osc.frequency.exponentialRampToValueAtTime(f * 0.88, st + 0.28);
      gain.gain.setValueAtTime(0.001, st);
      gain.gain.linearRampToValueAtTime(0.09, st + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.3);
      osc.connect(gain);
      gain.connect(this.comp!);
      osc.start(st);
      osc.stop(st + 0.32);
    });

    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(2600, t);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, t);
      nGain.gain.linearRampToValueAtTime(0.14, t + 0.06);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.comp);
      src.start(t);
      src.stop(t + 0.75);
    }
  }

  // Troop Surge / Speed Boost Heroic Whoosh & Power Chime
  public playSurgeBuff() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.comp) return;
    const t = ctx.currentTime;

    [440, 659.25, 880, 1318.5].forEach((f, idx) => {
      const st = t + idx * 0.04;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * 0.85, st);
      osc.frequency.exponentialRampToValueAtTime(f * 1.15, st + 0.2);
      gain.gain.setValueAtTime(0.001, st);
      gain.gain.linearRampToValueAtTime(0.1, st + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.24);
      osc.connect(gain);
      gain.connect(this.comp!);
      osc.start(st);
      osc.stop(st + 0.26);
    });
  }
}

const sound = new TacticalSoundEngine();

// ============================================================================
// GEOMETRIC & REALISTIC US STATE MAP DEFINITIONS (6 PROGRESSIVE LEVELS)
// ============================================================================

function shiftPoly(poly: Point[], dx: number, dy: number): Point[] {
  return poly.map((p) => ({ x: p.x + dx, y: p.y + dy }));
}

// Level 1: Exact US West Coast layout (Washington Red vs Arizona Blue + 10-troop neutral states)
const LEVEL_1_STATES: StateBlueprint[] = [
  {
    name: 'Washington',
    owner: 'enemy1',
    troops: 15,
    polygon: shiftPoly(
      [
        { x: 165, y: 65 },
        { x: 315, y: 65 },
        { x: 315, y: 155 },
        { x: 185, y: 155 },
        { x: 145, y: 130 },
        { x: 150, y: 90 },
      ],
      115,
      18
    ),
  },
  {
    name: 'Oregon',
    owner: 'neutral',
    troops: 10,
    polygon: shiftPoly(
      [
        { x: 145, y: 130 },
        { x: 185, y: 155 },
        { x: 315, y: 155 },
        { x: 315, y: 280 },
        { x: 120, y: 280 },
        { x: 110, y: 205 },
      ],
      115,
      18
    ),
  },
  {
    name: 'Idaho',
    owner: 'neutral',
    troops: 10,
    nodePos: { x: 472, y: 235 },
    polygon: shiftPoly(
      [
        { x: 315, y: 65 },
        { x: 362, y: 65 },
        { x: 365, y: 148 },
        { x: 418, y: 185 },
        { x: 418, y: 280 },
        { x: 315, y: 280 },
      ],
      115,
      18
    ),
  },
  {
    name: 'Montana',
    owner: 'neutral',
    troops: 10,
    polygon: shiftPoly(
      [
        { x: 362, y: 65 },
        { x: 595, y: 65 },
        { x: 595, y: 185 },
        { x: 418, y: 185 },
        { x: 365, y: 148 },
      ],
      115,
      18
    ),
  },
  {
    name: 'Wyoming',
    owner: 'neutral',
    troops: 10,
    polygon: shiftPoly(
      [
        { x: 418, y: 185 },
        { x: 595, y: 185 },
        { x: 595, y: 310 },
        { x: 418, y: 310 },
      ],
      115,
      18
    ),
  },
  {
    name: 'California',
    owner: 'neutral',
    troops: 10,
    nodePos: { x: 315, y: 425 },
    polygon: shiftPoly(
      [
        { x: 120, y: 280 },
        { x: 215, y: 280 },
        { x: 215, y: 362 },
        { x: 292, y: 468 },
        { x: 286, y: 532 },
        { x: 222, y: 538 },
        { x: 150, y: 440 },
        { x: 112, y: 350 },
      ],
      115,
      18
    ),
  },
  {
    name: 'Nevada',
    owner: 'neutral',
    troops: 10,
    polygon: shiftPoly(
      [
        { x: 215, y: 280 },
        { x: 332, y: 280 },
        { x: 332, y: 445 },
        { x: 292, y: 468 },
        { x: 215, y: 362 },
      ],
      115,
      18
    ),
  },
  {
    name: 'Utah',
    owner: 'neutral',
    troops: 10,
    polygon: shiftPoly(
      [
        { x: 332, y: 280 },
        { x: 418, y: 280 },
        { x: 418, y: 310 },
        { x: 448, y: 310 },
        { x: 448, y: 445 },
        { x: 332, y: 445 },
      ],
      115,
      18
    ),
  },
  {
    name: 'Colorado',
    owner: 'neutral',
    troops: 10,
    polygon: shiftPoly(
      [
        { x: 448, y: 310 },
        { x: 615, y: 310 },
        { x: 615, y: 445 },
        { x: 448, y: 445 },
      ],
      115,
      18
    ),
  },
  {
    name: 'Arizona',
    owner: 'player',
    troops: 15,
    polygon: shiftPoly(
      [
        { x: 332, y: 445 },
        { x: 448, y: 445 },
        { x: 448, y: 598 },
        { x: 365, y: 598 },
        { x: 286, y: 532 },
        { x: 292, y: 468 },
      ],
      115,
      18
    ),
  },
  {
    name: 'New Mexico',
    owner: 'neutral',
    troops: 10,
    polygon: shiftPoly(
      [
        { x: 448, y: 445 },
        { x: 598, y: 445 },
        { x: 598, y: 598 },
        { x: 448, y: 598 },
      ],
      115,
      18
    ),
  },
];

// Level 2: Heartland Frontier (12 US Central states - Blue vs Red vs Yellow)
const LEVEL_2_STATES: StateBlueprint[] = [
  {
    name: 'North Dakota',
    owner: 'enemy1',
    troops: 16,
    polygon: [
      { x: 230, y: 75 },
      { x: 400, y: 75 },
      { x: 400, y: 158 },
      { x: 230, y: 158 },
    ],
  },
  {
    name: 'South Dakota',
    owner: 'neutral',
    troops: 8,
    polygon: [
      { x: 230, y: 158 },
      { x: 405, y: 158 },
      { x: 405, y: 245 },
      { x: 230, y: 245 },
    ],
  },
  {
    name: 'Nebraska',
    owner: 'neutral',
    troops: 10,
    polygon: [
      { x: 225, y: 245 },
      { x: 425, y: 245 },
      { x: 438, y: 330 },
      { x: 255, y: 330 },
      { x: 225, y: 300 },
    ],
  },
  {
    name: 'Kansas',
    owner: 'neutral',
    troops: 10,
    polygon: [
      { x: 255, y: 330 },
      { x: 438, y: 330 },
      { x: 448, y: 420 },
      { x: 255, y: 420 },
    ],
  },
  {
    name: 'Oklahoma',
    owner: 'neutral',
    troops: 9,
    polygon: [
      { x: 255, y: 420 },
      { x: 455, y: 420 },
      { x: 455, y: 505 },
      { x: 315, y: 500 },
      { x: 315, y: 460 },
      { x: 255, y: 460 },
    ],
  },
  {
    name: 'Texas',
    owner: 'player',
    troops: 18,
    nodePos: { x: 350, y: 558 },
    polygon: [
      { x: 255, y: 460 },
      { x: 315, y: 460 },
      { x: 315, y: 500 },
      { x: 455, y: 505 },
      { x: 465, y: 595 },
      { x: 345, y: 635 },
      { x: 235, y: 565 },
      { x: 195, y: 515 },
    ],
  },
  {
    name: 'Minnesota',
    owner: 'neutral',
    troops: 9,
    polygon: [
      { x: 400, y: 75 },
      { x: 560, y: 75 },
      { x: 535, y: 155 },
      { x: 555, y: 225 },
      { x: 405, y: 225 },
      { x: 400, y: 158 },
    ],
  },
  {
    name: 'Wisconsin',
    owner: 'enemy2',
    troops: 16,
    polygon: [
      { x: 560, y: 95 },
      { x: 685, y: 115 },
      { x: 685, y: 245 },
      { x: 555, y: 245 },
      { x: 555, y: 225 },
      { x: 535, y: 155 },
    ],
  },
  {
    name: 'Iowa',
    owner: 'neutral',
    troops: 10,
    polygon: [
      { x: 405, y: 225 },
      { x: 555, y: 225 },
      { x: 575, y: 315 },
      { x: 438, y: 315 },
      { x: 425, y: 245 },
      { x: 405, y: 245 },
    ],
  },
  {
    name: 'Missouri',
    owner: 'neutral',
    troops: 12,
    polygon: [
      { x: 438, y: 315 },
      { x: 575, y: 315 },
      { x: 605, y: 425 },
      { x: 448, y: 425 },
      { x: 438, y: 330 },
    ],
  },
  {
    name: 'Arkansas',
    owner: 'neutral',
    troops: 9,
    polygon: [
      { x: 448, y: 425 },
      { x: 605, y: 425 },
      { x: 585, y: 525 },
      { x: 455, y: 525 },
      { x: 455, y: 420 },
    ],
  },
  {
    name: 'Louisiana',
    owner: 'neutral',
    troops: 8,
    polygon: [
      { x: 455, y: 525 },
      { x: 585, y: 525 },
      { x: 625, y: 615 },
      { x: 465, y: 615 },
      { x: 465, y: 595 },
    ],
  },
];

// Level 3: Atlantic Seaboard (13 Eastern US States - Blue vs Red vs Yellow)
const LEVEL_3_STATES: StateBlueprint[] = [
  {
    name: 'New England',
    owner: 'enemy1',
    troops: 18,
    polygon: [
      { x: 695, y: 75 },
      { x: 785, y: 95 },
      { x: 760, y: 205 },
      { x: 685, y: 205 },
    ],
  },
  {
    name: 'New York',
    owner: 'neutral',
    troops: 10,
    polygon: [
      { x: 565, y: 95 },
      { x: 695, y: 95 },
      { x: 685, y: 205 },
      { x: 550, y: 205 },
    ],
  },
  {
    name: 'Pennsylvania',
    owner: 'neutral',
    troops: 10,
    polygon: [
      { x: 515, y: 205 },
      { x: 685, y: 205 },
      { x: 675, y: 285 },
      { x: 515, y: 285 },
    ],
  },
  {
    name: 'Ohio',
    owner: 'enemy2',
    troops: 18,
    polygon: [
      { x: 375, y: 205 },
      { x: 515, y: 205 },
      { x: 515, y: 315 },
      { x: 375, y: 315 },
    ],
  },
  {
    name: 'Maryland',
    owner: 'neutral',
    troops: 8,
    polygon: [
      { x: 555, y: 285 },
      { x: 675, y: 285 },
      { x: 685, y: 345 },
      { x: 555, y: 345 },
    ],
  },
  {
    name: 'Kentucky',
    owner: 'neutral',
    troops: 10,
    polygon: [
      { x: 345, y: 315 },
      { x: 515, y: 315 },
      { x: 535, y: 385 },
      { x: 335, y: 385 },
    ],
  },
  {
    name: 'Virginia',
    owner: 'neutral',
    troops: 12,
    polygon: [
      { x: 515, y: 315 },
      { x: 555, y: 315 },
      { x: 555, y: 345 },
      { x: 685, y: 345 },
      { x: 685, y: 405 },
      { x: 535, y: 405 },
    ],
  },
  {
    name: 'Tennessee',
    owner: 'neutral',
    troops: 10,
    polygon: [
      { x: 315, y: 385 },
      { x: 535, y: 385 },
      { x: 515, y: 455 },
      { x: 295, y: 455 },
    ],
  },
  {
    name: 'North Carolina',
    owner: 'neutral',
    troops: 11,
    polygon: [
      { x: 535, y: 405 },
      { x: 695, y: 405 },
      { x: 665, y: 475 },
      { x: 515, y: 455 },
    ],
  },
  {
    name: 'South Carolina',
    owner: 'neutral',
    troops: 8,
    polygon: [
      { x: 515, y: 455 },
      { x: 665, y: 475 },
      { x: 615, y: 535 },
      { x: 505, y: 515 },
    ],
  },
  {
    name: 'Alabama',
    owner: 'neutral',
    troops: 9,
    polygon: [
      { x: 325, y: 455 },
      { x: 445, y: 455 },
      { x: 445, y: 565 },
      { x: 345, y: 565 },
    ],
  },
  {
    name: 'Georgia',
    owner: 'neutral',
    troops: 10,
    polygon: [
      { x: 445, y: 455 },
      { x: 515, y: 455 },
      { x: 505, y: 515 },
      { x: 615, y: 535 },
      { x: 585, y: 585 },
      { x: 445, y: 565 },
    ],
  },
  {
    name: 'Florida',
    owner: 'player',
    troops: 20,
    nodePos: { x: 575, y: 615 },
    polygon: [
      { x: 445, y: 565 },
      { x: 585, y: 585 },
      { x: 635, y: 645 },
      { x: 565, y: 655 },
      { x: 515, y: 605 },
      { x: 445, y: 595 },
    ],
  },
];

// Voronoi Builder for Levels 4, 5, 6 (Multi-region USA & Empire maps)
function clipHalfPlane(poly: Point[], mx: number, my: number, nx: number, ny: number): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const da = (a.x - mx) * nx + (a.y - my) * ny;
    const db = (b.x - mx) * nx + (b.y - my) * ny;
    if (da >= 0 && db >= 0) out.push(b);
    else if (da >= 0 && db < 0) {
      const t = da / (da - db);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    } else if (da < 0 && db >= 0) {
      const t = da / (da - db);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      out.push(b);
    }
  }
  return out;
}

function buildVoronoiStates(
  hulls: Point[][],
  seeds: { name: string; x: number; y: number; owner: Faction; troops: number; hullIdx: number }[]
): StateBlueprint[] {
  return seeds.map((seed, idx) => {
    let poly = hulls[seed.hullIdx].map((p) => ({ ...p }));
    for (let j = 0; j < seeds.length; j++) {
      if (j === idx || seeds[j].hullIdx !== seed.hullIdx) continue;
      const o = seeds[j];
      poly = clipHalfPlane(poly, (seed.x + o.x) * 0.5, (seed.y + o.y) * 0.5, seed.x - o.x, seed.y - o.y);
    }
    return {
      name: seed.name,
      polygon: poly,
      owner: seed.owner,
      troops: seed.troops,
    };
  });
}

const LEVEL_4_STATES = buildVoronoiStates(
  [
    [
      { x: 110, y: 120 },
      { x: 500, y: 78 },
      { x: 890, y: 120 },
      { x: 925, y: 350 },
      { x: 890, y: 580 },
      { x: 500, y: 622 },
      { x: 110, y: 580 },
      { x: 75, y: 350 },
    ],
  ],
  [
    { name: 'Sonora', x: 175, y: 500, owner: 'player', troops: 20, hullIdx: 0 },
    { name: 'Sierra', x: 170, y: 350, owner: 'neutral', troops: 8, hullIdx: 0 },
    { name: 'Cascadia', x: 175, y: 200, owner: 'enemy1', troops: 19, hullIdx: 0 },
    { name: 'Timberline', x: 335, y: 165, owner: 'neutral', troops: 8, hullIdx: 0 },
    { name: 'Red Rock', x: 335, y: 295, owner: 'neutral', troops: 11, hullIdx: 0 },
    { name: 'Mesa', x: 335, y: 440, owner: 'neutral', troops: 9, hullIdx: 0 },
    { name: 'Rio', x: 335, y: 550, owner: 'neutral', troops: 8, hullIdx: 0 },
    { name: 'Badlands', x: 500, y: 205, owner: 'neutral', troops: 12, hullIdx: 0 },
    { name: 'Heartland', x: 500, y: 355, owner: 'neutral', troops: 18, hullIdx: 0 },
    { name: 'Bayou', x: 500, y: 505, owner: 'neutral', troops: 12, hullIdx: 0 },
    { name: 'Lakes', x: 665, y: 165, owner: 'neutral', troops: 8, hullIdx: 0 },
    { name: 'Appalachia', x: 665, y: 295, owner: 'neutral', troops: 9, hullIdx: 0 },
    { name: 'Piedmont', x: 665, y: 440, owner: 'neutral', troops: 11, hullIdx: 0 },
    { name: 'Hudson', x: 825, y: 200, owner: 'enemy3', troops: 19, hullIdx: 0 },
    { name: 'Chesapeake', x: 830, y: 350, owner: 'neutral', troops: 8, hullIdx: 0 },
    { name: 'Suncoast', x: 825, y: 500, owner: 'enemy2', troops: 20, hullIdx: 0 },
  ]
);

const LEVEL_5_STATES = buildVoronoiStates(
  [
    [
      { x: 175, y: 88 },
      { x: 825, y: 88 },
      { x: 875, y: 218 },
      { x: 765, y: 295 },
      { x: 235, y: 295 },
      { x: 125, y: 218 },
    ],
    [
      { x: 90, y: 340 },
      { x: 445, y: 335 },
      { x: 475, y: 490 },
      { x: 415, y: 615 },
      { x: 125, y: 605 },
      { x: 75, y: 470 },
    ],
    [
      { x: 555, y: 335 },
      { x: 910, y: 340 },
      { x: 925, y: 470 },
      { x: 875, y: 605 },
      { x: 585, y: 615 },
      { x: 525, y: 490 },
    ],
  ],
  [
    { name: 'Yukon', x: 205, y: 182, owner: 'enemy1', troops: 20, hullIdx: 0 },
    { name: 'Glacier', x: 350, y: 150, owner: 'neutral', troops: 9, hullIdx: 0 },
    { name: 'Superior', x: 500, y: 150, owner: 'neutral', troops: 12, hullIdx: 0 },
    { name: 'Prairie', x: 500, y: 245, owner: 'neutral', troops: 15, hullIdx: 0 },
    { name: 'Ontario', x: 650, y: 150, owner: 'neutral', troops: 9, hullIdx: 0 },
    { name: 'Maine', x: 795, y: 182, owner: 'enemy3', troops: 20, hullIdx: 0 },
    { name: 'Baja', x: 165, y: 525, owner: 'player', troops: 22, hullIdx: 1 },
    { name: 'Pacifica', x: 165, y: 398, owner: 'neutral', troops: 7, hullIdx: 1 },
    { name: 'Canyon', x: 300, y: 415, owner: 'neutral', troops: 11, hullIdx: 1 },
    { name: 'Alamo', x: 305, y: 545, owner: 'neutral', troops: 8, hullIdx: 1 },
    { name: 'Lone Star', x: 405, y: 470, owner: 'neutral', troops: 12, hullIdx: 1 },
    { name: 'Delta', x: 595, y: 470, owner: 'neutral', troops: 12, hullIdx: 2 },
    { name: 'Gulf', x: 695, y: 545, owner: 'neutral', troops: 8, hullIdx: 2 },
    { name: 'Dixie', x: 700, y: 415, owner: 'neutral', troops: 11, hullIdx: 2 },
    { name: 'Carolina', x: 835, y: 398, owner: 'neutral', troops: 7, hullIdx: 2 },
    { name: 'Keys', x: 835, y: 525, owner: 'enemy2', troops: 22, hullIdx: 2 },
  ]
);

const LEVEL_6_STATES = buildVoronoiStates(
  [
    [
      { x: 105, y: 118 },
      { x: 500, y: 74 },
      { x: 895, y: 118 },
      { x: 930, y: 350 },
      { x: 895, y: 582 },
      { x: 500, y: 626 },
      { x: 105, y: 582 },
      { x: 70, y: 350 },
    ],
  ],
  [
    { name: 'Capitol', x: 500, y: 350, owner: 'neutral', troops: 32, hullIdx: 0 },
    { name: 'Westgate', x: 155, y: 515, owner: 'player', troops: 22, hullIdx: 0 },
    { name: 'Bayview', x: 165, y: 385, owner: 'player', troops: 12, hullIdx: 0 },
    { name: 'Cactus', x: 300, y: 525, owner: 'neutral', troops: 10, hullIdx: 0 },
    { name: 'Summit', x: 335, y: 395, owner: 'neutral', troops: 14, hullIdx: 0 },
    { name: 'Northstar', x: 160, y: 195, owner: 'enemy1', troops: 24, hullIdx: 0 },
    { name: 'Timber', x: 320, y: 165, owner: 'enemy1', troops: 15, hullIdx: 0 },
    { name: 'Highland', x: 345, y: 275, owner: 'neutral', troops: 12, hullIdx: 0 },
    { name: 'Crown', x: 500, y: 160, owner: 'neutral', troops: 16, hullIdx: 0 },
    { name: 'Harbor', x: 500, y: 540, owner: 'neutral', troops: 14, hullIdx: 0 },
    { name: 'Foundry', x: 680, y: 165, owner: 'enemy3', troops: 16, hullIdx: 0 },
    { name: 'Liberty', x: 840, y: 195, owner: 'enemy3', troops: 24, hullIdx: 0 },
    { name: 'Valley', x: 655, y: 275, owner: 'neutral', troops: 12, hullIdx: 0 },
    { name: 'Ridge', x: 665, y: 395, owner: 'neutral', troops: 14, hullIdx: 0 },
    { name: 'Savannah', x: 835, y: 385, owner: 'enemy2', troops: 14, hullIdx: 0 },
    { name: 'Sunshine', x: 845, y: 515, owner: 'enemy2', troops: 24, hullIdx: 0 },
  ]
);

const LEVELS: LevelDef[] = [
  {
    id: 1,
    name: 'West Coast Clash',
    regionLabel: 'Western States',
    reward: 200,
    aiIntervalMin: 3.1,
    aiIntervalMax: 4.0,
    aiMultiChance: 0.15,
    states: LEVEL_1_STATES,
  },
  {
    id: 2,
    name: 'Heartland Frontier',
    regionLabel: 'Great Plains',
    reward: 200,
    aiIntervalMin: 2.7,
    aiIntervalMax: 3.6,
    aiMultiChance: 0.25,
    states: LEVEL_2_STATES,
  },
  {
    id: 3,
    name: 'Atlantic Seaboard',
    regionLabel: 'East Coast',
    reward: 200,
    aiIntervalMin: 2.5,
    aiIntervalMax: 3.4,
    aiMultiChance: 0.35,
    states: LEVEL_3_STATES,
  },
  {
    id: 4,
    name: 'Continental Divide',
    regionLabel: '4-Faction Clash',
    reward: 200,
    aiIntervalMin: 2.4,
    aiIntervalMax: 3.2,
    aiMultiChance: 0.45,
    states: LEVEL_4_STATES,
  },
  {
    id: 5,
    name: 'United Front',
    regionLabel: 'Tri-Island USA',
    reward: 200,
    aiIntervalMin: 2.3,
    aiIntervalMax: 3.0,
    aiMultiChance: 0.52,
    states: LEVEL_5_STATES,
  },
  {
    id: 6,
    name: 'Capitol Finale',
    regionLabel: 'Grand Empire',
    reward: 200,
    aiIntervalMin: 2.1,
    aiIntervalMax: 2.8,
    aiMultiChance: 0.6,
    states: LEVEL_6_STATES,
  },
];

// ============================================================================
// GEOMETRY & SIMULATION BUILDERS
// ============================================================================

function polygonCentroid(poly: Point[]): Point {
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

function pointInPolygon(px: number, py: number, poly: Point[]): boolean {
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

function segmentsCollinearOverlap(a1: Point, a2: Point, b1: Point, b2: Point): boolean {
  const distSq = (p: Point, q: Point) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
  if (distSq(a1, b1) < 16 && distSq(a2, b2) < 16) return true;
  if (distSq(a1, b2) < 16 && distSq(a2, b1) < 16) return true;
  // Also check if midpoint of one segment lies on the other segment
  const mid = { x: (a1.x + a2.x) * 0.5, y: (a1.y + a2.y) * 0.5 };
  const bx = b2.x - b1.x;
  const by = b2.y - b1.y;
  const len2 = bx * bx + by * by;
  if (len2 < 1) return false;
  const t = ((mid.x - b1.x) * bx + (mid.y - b1.y) * by) / len2;
  if (t > 0.05 && t < 0.95) {
    const px = b1.x + t * bx;
    const py = b1.y + t * by;
    if (distSq(mid, { x: px, y: py }) < 9) return true;
  }
  return false;
}

function polygonsShareEdge(p1: Point[], p2: Point[]): boolean {
  for (let i = 0; i < p1.length; i++) {
    const a1 = p1[i];
    const a2 = p1[(i + 1) % p1.length];
    for (let j = 0; j < p2.length; j++) {
      const b1 = p2[j];
      const b2 = p2[(j + 1) % p2.length];
      if (segmentsCollinearOverlap(a1, a2, b1, b2)) return true;
    }
  }
  return false;
}

function buildTerritoryStates(level: LevelDef, startingBonus: number): TerritoryState[] {
  const states: TerritoryState[] = level.states.map((bp, idx) => {
    const rawCenter = bp.nodePos ?? polygonCentroid(bp.polygon);
    const center = pointInPolygon(rawCenter.x, rawCenter.y, bp.polygon)
      ? rawCenter
      : polygonCentroid(bp.polygon);
    let maxR = 45;
    for (const pt of bp.polygon) {
      const d = Math.hypot(pt.x - center.x, pt.y - center.y);
      if (d > maxR) maxR = d;
    }
    return {
      id: idx,
      name: bp.name,
      x: center.x,
      y: center.y,
      screenX: center.x,
      screenY: center.y,
      screenMaxRadius: maxR + 14,
      owner: bp.owner,
      troops: bp.owner === 'player' ? bp.troops + startingBonus : bp.troops,
      polygon: bp.polygon.map((p) => ({ ...p })),
      screenPoly: [],
      maxPolyRadius: maxR + 14,
      neighbors: [],
      regenTimer: Math.random() * 0.4,
      springVal: 0,
      springVel: 0,
      blinkTimer: 1.5 + Math.random() * 3.5,
      isBlinking: false,
      sweatTimer: 0,
      underAttack: false,
      attackingTimer: 0,
      lookDx: 0,
      lookDy: 0,
      siegePeakTroops: bp.troops,
      lastUnderAttackAt: -99,
      captureWave: null,
      outgoing: null,
    };
  });

  for (let i = 0; i < states.length; i++) {
    for (let j = i + 1; j < states.length; j++) {
      const a = states[i];
      const b = states[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (polygonsShareEdge(a.polygon, b.polygon) || dist < 210) {
        a.neighbors.push(j);
        b.neighbors.push(i);
      }
    }
  }
  return states;
}

function getLevelDefForCountry(country: CountryDef, levelIdx: number): LevelDef {
  const totalLevels = getCountryTotalLevels(country.areaKm2);
  if (country.code === 'US' && levelIdx < LEVELS.length) {
    return LEVELS[levelIdx];
  }
  return generateCountryLevelConfig(country, levelIdx, totalLevels);
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  const [save, setSave] = useState<SaveData>(() => {
    const s = loadSave();
    sound.setMuted(s.muted);
    return s;
  });

  const [lang, setLang] = useState<LangCode>(() => loadSavedLang() ?? 'en');
  const [showLangModal, setShowLangModal] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [editingName, setEditingName] = useState<boolean>(false);
  const [nameDraft, setNameDraft] = useState<string>(() => loadSave().playerName);

  // Strict Once-Only Flow: bypass splash & language picker once hasCompletedSetup is saved
  const [screen, setScreen] = useState<ScreenView>(() =>
    hasCompletedOnboarding() ? 'lobby' : 'splash'
  );
  const [splashImgError, setSplashImgError] = useState(false);
  const [activeLobbyTab, setActiveLobbyTab] = useState<LobbyTab>('battle');
  const [selectedGameMode, setSelectedGameMode] = useState<GameModeId>('campaign');
  const [selectedCountryIdx, setSelectedCountryIdx] = useState<number>(() =>
    Math.min(save.unlockedCountryIdx, WORLD_COUNTRIES.length - 1)
  );
  const [selectedLevelIdx, setSelectedLevelIdx] = useState<number>(0);
  const [continentFilter, setContinentFilter] = useState<'All' | Continent>('All');
  const [countrySearch, setCountrySearch] = useState<string>('');
  const [codexStatusFilter, setCodexStatusFilter] = useState<'all' | 'unlocked' | 'conquered' | 'locked'>('all');
  const [phase, setPhase] = useState<GamePhase>('playing');
  const [victoryRecap, setVictoryRecap] = useState<VictoryRecap | null>(null);
  const [controlsStats, setControlsStats] = useState<ControlStats>({
    player: 18,
    enemy1: 18,
    enemy2: 0,
    enemy3: 0,
    enemy4: 0,
    enemy5: 0,
    neutral: 64,
    activeFactions: ['player', 'enemy1'],
  });

  // Match HUD: Mode timers, Events, 4 Power-ups & Team Color Banner
  const [blitzSecondsLeft, setBlitzSecondsLeft] = useState<number>(60);
  const [survivalWaveNum, setSurvivalWaveNum] = useState<number>(1);
  const [activeEventBanner, setActiveEventBanner] = useState<string | null>(null);
  const [powerupCooldowns, setPowerupCooldowns] = useState<Record<PowerupKind, number>>({
    freeze: 0,
    rush: 0,
    shield: 0,
    sabotage: 0,
  });
  const [activeBuffs, setActiveBuffs] = useState<{ freeze: number; rush: number; shield: number; doubleCoins: number }>({
    freeze: 0,
    rush: 0,
    shield: 0,
    doubleCoins: 0,
  });
  const [teamBanner, setTeamBanner] = useState<{
    myColorName: string;
    myHex: string;
    allies: Array<{ name: string; hex: string }>;
    enemies: Array<{ name: string; hex: string }>;
    isTeamMode: boolean;
  }>({
    myColorName: 'Classic Sky Blue',
    myHex: '#38A3FF',
    allies: [{ name: 'Classic Sky Blue', hex: '#38A3FF' }],
    enemies: [{ name: 'Red', hex: '#FF5252' }],
    isTeamMode: false,
  });

  // Country Wars, Best-of-3 Series & Pro VS Intro, Social Presence, Weapon Pagination & AdMob State
  const [cwCountryCode, setCwCountryCode] = useState<string>(() => loadSave().countryCode || 'EG');
  const [cwOpponentType, setCwOpponentType] = useState<'bots' | 'real'>('bots');
  const [cwFormat, setCwFormat] = useState<'1v1' | '3p' | '2v2' | '4p' | '5p' | '6p'>('1v1');
  const [cwSearching, setCwSearching] = useState<boolean>(false);
  const [cwQueueCount, setCwQueueCount] = useState<number>(0);
  const [cwSeries, setCwSeries] = useState<{
    active: boolean;
    playerCountry: string;
    opponentCountry: string;
    currentRound: number;
    playerWins: number;
    opponentWins: number;
    seriesStatus: 'playing' | 'won' | 'lost';
    bonusAwarded: boolean;
  } | null>(null);
  const cwSeriesRef = useRef<{
    active: boolean;
    playerCountry: string;
    opponentCountry: string;
    currentRound: number;
    playerWins: number;
    opponentWins: number;
    seriesStatus: 'playing' | 'won' | 'lost';
    bonusAwarded: boolean;
  } | null>(null);
  const [cwVsIntro, setCwVsIntro] = useState<{
    playerCountry: string;
    opponentCountry: string;
    round: number;
    playerWins: number;
    opponentWins: number;
  } | null>(null);
  const cwVsIntroRef = useRef<boolean>(false);
  const cwVsTimerRef = useRef<number | null>(null);
  const [preMatchCountdown, setPreMatchCountdown] = useState<number | null>(null);
  const preMatchCountdownRef = useRef<number>(0);

  // Continent Wars Engine (2-Phase Conquest + Opponent Mode + Voice Gate)
  const [contWarPlayerContinent, setContWarPlayerContinent] = useState<ContinentWarId>('Africa');
  const [contWarEnemyContinent, setContWarEnemyContinent] = useState<'random' | ContinentWarId>('random');
  const [contWarOpponentType, setContWarOpponentType] = useState<'bots' | 'real_players'>('bots');
  const [contWarSearching, setContWarSearching] = useState<boolean>(false);
  const [contWarQueueCount, setContWarQueueCount] = useState<number>(0);
  const [contWarSession, setContWarSession] = useState<ContinentWarSessionState | null>(null);
  const contWarSessionRef = useRef<ContinentWarSessionState | null>(null);

  const [onlineCount, setOnlineCount] = useState<number>(1);
  const [onlinePlayers, setOnlinePlayers] = useState<OnlinePlayerProfile[]>([]);
  const [roomInviteBanner, setRoomInviteBanner] = useState<RoomInvitePayload | null>(null);

  const [rewardAdLoading, setRewardAdLoading] = useState<{
    visible: boolean;
    rewardLabel?: string;
  }>({ visible: false });
  const rewardAdBusyRef = useRef<boolean>(false);
  const [bannerHeightDp, setBannerHeightDp] = useState<number>(0);
  const [rewardedReviveUsed, setRewardedReviveUsed] = useState<boolean>(false);
  const [victoryAdClaimed, setVictoryAdClaimed] = useState<boolean>(false);
  const [adTickNow, setAdTickNow] = useState<number>(() => Date.now());

  // Internet Connectivity & Multiplayer / LAN / Clan Wars State
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [myClientId, setMyClientId] = useState<string | null>(null);
  const [mpRoom, setMpRoom] = useState<RoomSnapshot | null>(null);
  const [mpPlayersCount, setMpPlayersCount] = useState<number>(4);
  const [mpMapAreaKm2, setMpMapAreaKm2] = useState<number>(getDefaultAreaForPlayers(4));
  const [mpRoomMode, setMpRoomMode] = useState<RoomModeId>('standard');
  const [mpRoomSpeed, setMpRoomSpeed] = useState<RoomGameSpeed>('normal');
  const [mpRoomMapId, setMpRoomMapId] = useState<string>('arena');
  const [lanRooms, setLanRooms] = useState<LanRoomSummary[]>([]);
  const [lanWifiSsid, setLanWifiSsid] = useState<string>('');
  const [lanJoinSsidInput, setLanJoinSsidInput] = useState<string>('');
  const [joinRoomCodeInput, setJoinRoomCodeInput] = useState<string>('');
  const [matchLang, setMatchLang] = useState<LangCode>(() => loadSavedLang() ?? 'en');
  const [matchGender, setMatchGender] = useState<GenderOption>('male');
  const [matchSearching, setMatchSearching] = useState<boolean>(false);
  const [matchedQueueCount, setMatchedQueueCount] = useState<number>(0);
  const [voiceSpeaker, setVoiceSpeaker] = useState<{ id: string | null; name: string | null }>({
    id: null,
    name: null,
  });

  // Clans, Bi-Weekly Competition & 10-Day Global Leaderboard State
  const [weeklyContinent, setWeeklyContinent] = useState<string>('Europe');
  const [biWeeklyEndsAt, setBiWeeklyEndsAt] = useState<number>(() => Date.now() + 14 * 86400000);
  const [clanList, setClanList] = useState<ClanSummary[]>([]);
  const [clanSearchQuery, setClanSearchQuery] = useState<string>('');
  const [activeClanDetails, setActiveClanDetails] = useState<ActiveClanDetails | null>(null);
  const [newClanName, setNewClanName] = useState<string>('');
  const [newClanTag, setNewClanTag] = useState<string>('');
  const [newClanMotto, setNewClanMotto] = useState<string>('');
  const [newClanAvatarId, setNewClanAvatarId] = useState<string>('crest_1');
  const [clanChatInput, setClanChatInput] = useState<string>('');
  const [leaderboardData, setLeaderboardData] = useState<GlobalLeaderboardPayload>({
    cycleId: Math.floor(Date.now() / (10 * 86400000)),
    endsAt: Math.floor(Date.now() / (10 * 86400000) + 1) * (10 * 86400000),
    entries: [],
  });
  const [leagueModalTab, setLeagueModalTab] = useState<'players' | 'clans'>('players');
  const [profileAvatarFilter, setProfileAvatarFilter] = useState<'all' | 'heraldic_crest' | 'diamond_shield' | 'unlocked'>('all');
  const [tutorialStep, setTutorialStep] = useState<TutorialStepId>('idle');

  // Healthy Playtime Wellness Reminder (1 hour -> 3 hours max/session)
  const [wellnessModal, setWellnessModal] = useState<'1h' | '3h' | null>(null);
  const activePlaySecondsRef = useRef<number>(0);
  const wellnessStageRef = useRef<0 | 1 | 2>(0);

  // Shop, Arsenal & 6 Tactical Weapons State
  const [shopSubTab, setShopSubTab] = useState<'tactical' | 'arsenal' | 'skins' | 'avatars' | 'ads'>('tactical');
  const [weaponRarityFilter, setWeaponRarityFilter] = useState<'all' | WeaponRarity>('all');
  const [weaponSearch, setWeaponSearch] = useState<string>('');
  const [weaponShopPage, setWeaponShopPage] = useState<number>(0);
  const [armedWeapon, setArmedWeapon] = useState<TacticalWeaponId | null>(null);
  const [tripleTargets, setTripleTargets] = useState<number[]>([]);
  const [showWeaponsDrawer, setShowWeaponsDrawer] = useState<boolean>(true);
  const [showMegaNukeMenu, setShowMegaNukeMenu] = useState<boolean>(false);
  const [speedBoostLeft, setSpeedBoostLeft] = useState<number>(0);

  // Lobby & Modals
  const [showSettings, setShowSettings] = useState(false);
  const [showDailyOps, setShowDailyOps] = useState(false);
  const [showLeague, setShowLeague] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [flyingCoins, setFlyingCoins] = useState<FlyingCoin[]>([]);
  const [isCollectingReward, setIsCollectingReward] = useState(false);

  // Match Move-Sequence Replay System
  const [savedReplays, setSavedReplays] = useState<MatchReplayFile[]>(() => loadSavedReplays());
  const [showReplayModal, setShowReplayModal] = useState(false);
  const [replayInitialId, setReplayInitialId] = useState<string | null>(null);
  const [autoExportReplayVideo, setAutoExportReplayVideo] = useState(false);
  const [lastVictoryReplayId, setLastVictoryReplayId] = useState<string | null>(null);
  const replayRecorderRef = useRef<{
    id: string;
    mapLabel: string;
    countryCode: string;
    gameMode: GameModeId;
    paletteId: FactionPaletteId;
    troopSkinId?: TroopSkinId;
    ballSkinId?: BallSkinId;
    factionCountries: Partial<Record<string, string>>;
    teamMap: Record<string, number> | null;
    speedMult: number;
    regenInterval: number;
    defenseArmorPct: number;
    portals: Array<[number, number, number, number]>;
    initialStates: ReplayTerritoryInit[];
    events: ReplayEvent[];
    checkpoints: ReplayCheckpoint[];
    lastCheckpointAt: number;
    saved: boolean;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgCacheCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgCacheKeyRef = useRef<string>('');
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const panStateRef = useRef<{ pointerId: number; lastX: number; lastY: number } | null>(null);
  const pinchStateRef = useRef<{
    lastDist: number;
    lastMidX: number;
    lastMidY: number;
  } | null>(null);
  const lastHudRef = useRef<{
    statsKey: string;
    blitz: number;
    cdKey: string;
    buffKey: string;
    speedBoost: number;
  }>({ statsKey: '', blitz: -1, cdKey: '', buffKey: '', speedBoost: 0 });
  const coinBadgeRef = useRef<HTMLDivElement | null>(null);
  const rewardCardRef = useRef<HTMLDivElement | null>(null);

  const langMeta = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
  const isAr = lang === 'ar' || lang === 'fa';
  const localizeContinent = (cont: Continent): string => {
    if (!isAr) return cont;
    const map: Record<Continent, string> = {
      Africa: 'أفريقيا',
      Asia: 'آسيا',
      Europe: 'أوروبا',
      'North America': 'أمريكا الشمالية',
      'South America': 'أمريكا الجنوبية',
      Oceania: 'أوقيانوسيا',
    };
    return map[cont] ?? cont;
  };
  const localizeWeeklyContinent = (cont: string): string => {
    if (!isAr) return cont;
    const map: Record<string, string> = {
      Europe: 'أوروبا',
      Asia: 'آسيا',
      Africa: 'أفريقيا',
      Americas: 'الأمريكتان',
      Australia: 'أستراليا',
      Oceania: 'أوقيانوسيا',
      'North America': 'أمريكا الشمالية',
      'South America': 'أمريكا الجنوبية',
    };
    return map[cont] ?? cont;
  };
  const t = TRANSLATIONS[lang];
  const wt = WORLD_UI_LABELS[lang];
  const subUnitLabels = SUBDIVISION_UNIT_LABELS[lang];
  const wellnessStrings = getWellnessStrings(lang);

  const selectLanguage = useCallback(
    (code: LangCode) => {
      sound.unlock();
      sound.playBoing();
      setLang(code);
      setMatchLang(code);
      try {
        localStorage.setItem(LANG_KEY, code);
        localStorage.setItem(SELECTED_LANG_KEY, code);
        localStorage.setItem(SETUP_DONE_KEY, 'true');
      } catch {
        // Ignore storage failure
      }
      setShowLangModal(false);
      setScreen((cur) => (cur === 'splash' ? 'lobby' : cur));
      if (!save.tutorialCompleted) {
        setActiveLobbyTab('battle');
        setTutorialStep((cur) => (cur === 'idle' ? 'profile_open' : cur));
      }
      const meta = LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
      if (simRef.current) {
        simRef.current.lang = code;
        const activeCountry = WORLD_COUNTRIES.find((c) => c.code === simRef.current?.countryCode);
        if (activeCountry) {
          simRef.current.countryNameWatermark = getLocalizedCountryName(
            activeCountry.code,
            activeCountry.name,
            code,
            meta.bcp47
          );
        }
      }
    },
    [save.tutorialCompleted]
  );

  // Sync cwVsIntroRef with React state for 60 FPS loop pause check
  useEffect(() => {
    cwVsIntroRef.current = cwVsIntro !== null;
  }, [cwVsIntro]);

  const viewRef = useRef({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
    dpr: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1,
    baseScale: 1,
    userZoom: 1,
    manualCamera: false,
    scale: 1,
    camX: LOGICAL_W * 0.5,
    camY: LOGICAL_H * 0.5,
    minX: 0,
    maxX: LOGICAL_W,
    minY: 0,
    maxY: LOGICAL_H,
    boundsW: LOGICAL_W,
    boundsH: LOGICAL_H,
    bgOriginX: 0,
    bgOriginY: 0,
    bgBakeScale: 1,
    bgCacheW: LOGICAL_W,
    bgCacheH: LOGICAL_H,
    bgCacheDpr: 1,
  });

  const simRef = useRef<{
    level: LevelDef;
    countryCode: string;
    countryNameWatermark: string;
    lang: LangCode;
    gameMode: GameModeId;
    factionCountries: Partial<Record<Faction, string>>;
    isMultiplayer: boolean;
    isMpHost: boolean;
    mySlot: number;
    teamMap: Record<string, number> | null;
    activeAiFactions: Faction[];
    bossFaction: Faction | null;
    bossStrikeTimer: number;
    bossStrikes: BossMissileStrike[];
    nextStrikeId: number;
    troopSkin: TroopSkinId;
    ballSkinId: BallSkinId | null;
    captureFx: CaptureFxId;
    paletteId: FactionPaletteId;
    blitzRemaining: number;
    survivalWave: number;
    survivalTimer: number;
    mapEvents: ActiveMapEvent[];
    mapEventTimer: number;
    powerupCooldowns: Record<PowerupKind, number>;
    powerups: { freezeTimer: number; rushTimer: number; shieldTimer: number; doubleCoinsTimer: number; enemyFreezeTimer: number };
    defenseArmorPct: number;
    speedBoostTimer: number;
    equippedWeaponId: string | null;
    armedWeapon: TacticalWeaponId | null;
    tripleTargets: number[];
    lightningStrikes: LightningStrikeVfx[];
    activeMissiles: ActiveMissileVfx[];
    surgeAuras: SurgeAuraVfx[];
    megaNukeClouds: MegaNukeCloudVfx[];
    portals: TeleportPortalPair[];
    customCaptureFxs: CustomCaptureFx[];
    snapshotTimer: number;
    states: TerritoryState[];
    units: MarchingUnit[];
    dustPuffs: DustPuff[];
    launchedBanners: LaunchedBanner[];
    clapEffects: ClapPopEffect[];
    miniMushrooms: MiniMushroomBlast[];
    strikeBlasts: StrikeBlast[];
    particles: Particle[];
    nextUnitId: number;
    phase: GamePhase;
    elapsed: number;
    endDelayTimer: number;
    pendingEnd: GamePhase | null;
    shakeTrauma: number;
    hintDismissed: boolean;
    speedMult: number;
    regenInterval: number;
    shakeEnabled: boolean;
    matchStats: {
      territoriesCaptured: number;
      neutralCaptures: number;
      enemyCaptures: number;
      troopsDefeated: number;
    };
    aiTimers: Record<Faction, number>;
    drag: {
      active: boolean;
      selectedIds: number[];
      pointerX: number;
      pointerY: number;
      lastBubbleX: number;
      lastBubbleY: number;
      bubbleStep: number;
      hoverTargetId: number | null;
    };
    view: typeof viewRef.current;
  } | null>(null);

  // Persist save state
  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch {
      // Ignore storage quota issues
    }
  }, [save]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 2400);
  }, []);

  // Healthy Playtime Wellness Tracker (1 hour = 3600s, 3 hours total = 10800s)
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (screen === 'break' || wellnessModal) return;
      if (wellnessStageRef.current >= 2) return;
      activePlaySecondsRef.current += 1;
      if (activePlaySecondsRef.current >= 3600 && wellnessStageRef.current === 0) {
        wellnessStageRef.current = 1;
        setWellnessModal('1h');
      } else if (activePlaySecondsRef.current >= 10800 && wellnessStageRef.current === 1) {
        wellnessStageRef.current = 2;
        setWellnessModal('3h');
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, wellnessModal]);

  // Ad-Free Pass live countdown ticker
  useEffect(() => {
    if (save.adFreeUntil <= Date.now()) return;
    setAdTickNow(Date.now());
    const id = window.setInterval(() => setAdTickNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [save.adFreeUntil]);

  // Native Google Mobile Ads SDK initialization, banner height sync, and safe-area visibility
  useEffect(() => {
    const unsubscribe = subscribeBannerHeight((h) => setBannerHeightDp(h));
    if (isNativeAdMobSupported()) {
      void initializeAdMobSdk().then((ready) => {
        if (ready) void preloadInterstitialAd();
      });
    }
    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isNativeAdMobSupported()) return;
    const isAdFree = save.adFreeUntil > adTickNow;
    if (isAdFree) {
      void removeNativeBannerAd();
      return;
    }
    const showLobbyBanner = screen === 'lobby';
    void syncNativeBannerAd(showLobbyBanner);
  }, [screen, save.adFreeUntil, adTickNow]);

  const areAllies = useCallback((fA: Faction, fB: Faction, teamMap: Record<string, number> | null): boolean => {
    if (fA === fB) return true;
    if (fA === 'neutral' || fB === 'neutral') return false;
    if (!teamMap) return false;
    const tA = teamMap[fA];
    const tB = teamMap[fB];
    return tA !== undefined && tB !== undefined && tA === tB;
  }, []);

  const computeStats = useCallback((states: TerritoryState[], level: LevelDef): ControlStats => {
    const counts: Record<Faction, number> = {
      neutral: 0,
      player: 0,
      enemy1: 0,
      enemy2: 0,
      enemy3: 0,
      enemy4: 0,
      enemy5: 0,
    };
    for (const s of states) counts[s.owner]++;
    const total = Math.max(1, states.length);

    const present = new Set<Faction>(['player']);
    for (const bp of level.states) {
      if (bp.owner !== 'neutral') present.add(bp.owner);
    }
    for (const s of states) {
      if (s.owner !== 'neutral') present.add(s.owner);
    }

    const order: Faction[] = ['player', 'enemy1', 'enemy2', 'enemy3', 'enemy4', 'enemy5'];
    const activeFactions = order.filter((f) => present.has(f));

    return {
      player: Math.round((counts.player / total) * 100),
      enemy1: Math.round((counts.enemy1 / total) * 100),
      enemy2: Math.round((counts.enemy2 / total) * 100),
      enemy3: Math.round((counts.enemy3 / total) * 100),
      enemy4: Math.round((counts.enemy4 / total) * 100),
      enemy5: Math.round((counts.enemy5 / total) * 100),
      neutral: Math.round((counts.neutral / total) * 100),
      activeFactions,
    };
  }, []);

  const spawnDynamicEventInSim = useCallback(
    (kind: MapEventKind, seedRoll = Math.random(), duration = kind === 'volcano' ? 2.4 : 15) => {
      const sim = simRef.current;
      if (!sim || sim.states.length === 0) return;
      const idx = Math.floor(seedRoll * sim.states.length) % sim.states.length;
      const targetState = sim.states[idx];
      if (!targetState) return;

      if (kind === 'volcano') {
        targetState.troops = Math.max(1, Math.floor(targetState.troops * 0.5));
        targetState.springVel += 12;
        sim.shakeTrauma = Math.max(sim.shakeTrauma, 0.7);
        sound.playBalancedBoom();
        for (let k = 0; k < 24; k++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 60 + Math.random() * 170;
          sim.particles.push({
            x: targetState.x,
            y: targetState.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            radius: 3 + Math.random() * 4,
            color: k % 2 === 0 ? '#F97316' : '#EF4444',
            life: 0.75,
            maxLife: 0.75,
          });
        }
      }

      const ev: ActiveMapEvent = {
        id: `ev_${Date.now()}_${idx}`,
        kind,
        stateId: targetState.id,
        x: targetState.x,
        y: targetState.y,
        radius: kind === 'sandstorm' ? 135 : 54,
        remaining: duration,
        duration,
        claimed: false,
      };
      sim.mapEvents.push(ev);

      const isArSim = sim.lang === 'ar' || sim.lang === 'fa';
      const labelMap: Record<MapEventKind, string> = {
        vault: isArSim ? 'الخزينة الذهبية (+20 جندي / عملات مضاعفة)!' : 'Golden Vault (+20 Troops / 2x Coins)!',
        sandstorm: isArSim ? 'عاصفة رملية (-50% سرعة القوات)!' : 'Sandstorm (-50% Troop Speed)!',
        volcano: isArSim ? `ثوران بركاني في ${targetState.name}!` : `Volcano Eruption at ${targetState.name}!`,
        fortress: isArSim ? `درع المدينة الحصينة في ${targetState.name}!` : `Fortress City Shield at ${targetState.name}!`,
      };
      setActiveEventBanner(labelMap[kind]);
    },
    []
  );

  const flushMatchStatsToSave = useCallback(() => {
    const sim = simRef.current;
    if (!sim) return;
    const { territoriesCaptured, neutralCaptures, enemyCaptures } = sim.matchStats;
    if (territoriesCaptured === 0 && neutralCaptures === 0 && enemyCaptures === 0) return;
    sim.matchStats.territoriesCaptured = 0;
    sim.matchStats.neutralCaptures = 0;
    sim.matchStats.enemyCaptures = 0;
    const todayKey = new Date().toISOString().slice(0, 10);
    setSave((prev) => {
      const sameDay = prev.dailyMissionDate === todayKey;
      return {
        ...prev,
        totalTerritoriesCaptured: prev.totalTerritoriesCaptured + territoriesCaptured,
        dailyMissionDate: todayKey,
        dailyWins: sameDay ? prev.dailyWins : 0,
        dailyNeutralCaptures: (sameDay ? prev.dailyNeutralCaptures : 0) + neutralCaptures,
        dailyEnemyCaptures: (sameDay ? prev.dailyEnemyCaptures : 0) + enemyCaptures,
      };
    });
  }, []);

  const computeStatesBounds = useCallback((states: TerritoryState[]) => {
    if (states.length === 0) {
      return {
        minX: 0,
        maxX: LOGICAL_W,
        minY: 0,
        maxY: LOGICAL_H,
        boundsW: LOGICAL_W,
        boundsH: LOGICAL_H,
      };
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const s of states) {
      if (s.x < minX) minX = s.x;
      if (s.x > maxX) maxX = s.x;
      if (s.y < minY) minY = s.y;
      if (s.y > maxY) maxY = s.y;
      for (const pt of s.polygon) {
        if (pt.x < minX) minX = pt.x;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.y > maxY) maxY = pt.y;
      }
    }
    const padX = 28;
    const padY = 40;
    minX -= padX;
    maxX += padX;
    minY -= padY;
    maxY += padY;
    return {
      minX,
      maxX,
      minY,
      maxY,
      boundsW: Math.max(120, maxX - minX),
      boundsH: Math.max(120, maxY - minY),
    };
  }, []);

  const clampCameraToViewport = useCallback(
    (
      tx: number,
      ty: number,
      v: {
        width: number;
        height: number;
        scale: number;
        minX: number;
        maxX: number;
        minY: number;
        maxY: number;
        boundsW: number;
        boundsH: number;
        manualCamera?: boolean;
      }
    ): Point => {
      const topSafe = 86;
      const bottomSafe = 112;
      const safeH = Math.max(160, v.height - topSafe - bottomSafe);
      const centerX = (v.minX + v.maxX) * 0.5;
      const centerY = (v.minY + v.maxY) * 0.5;

      if (v.manualCamera) {
        const padX = Math.max(80, v.boundsW * 0.25);
        const padY = Math.max(80, v.boundsH * 0.25);
        return {
          x: Math.max(v.minX - padX, Math.min(v.maxX + padX, tx)),
          y: Math.max(v.minY - padY, Math.min(v.maxY + padY, ty)),
        };
      }

      let cx = centerX;
      if (v.boundsW * v.scale > v.width - 16) {
        const halfWorldW = Math.max(10, (v.width * 0.5 - 16) / v.scale);
        const loX = v.minX + halfWorldW;
        const hiX = v.maxX - halfWorldW;
        cx = loX <= hiX ? Math.max(loX, Math.min(hiX, tx)) : centerX;
      }

      let cy = centerY + ((bottomSafe - topSafe) * 0.5) / v.scale;
      if (v.boundsH * v.scale > safeH) {
        const topHalfWorld = Math.max(10, (v.height * 0.5 - topSafe) / v.scale);
        const botHalfWorld = Math.max(10, (v.height * 0.5 - bottomSafe) / v.scale);
        const loY = v.minY + topHalfWorld;
        const hiY = v.maxY - botHalfWorld;
        cy = loY <= hiY ? Math.max(loY, Math.min(hiY, ty)) : centerY;
      }

      return { x: cx, y: cy };
    },
    []
  );

  const computePlayerCameraTarget = useCallback(
    (
      states: TerritoryState[],
      units: MarchingUnit[],
      drag: { active: boolean; pointerX: number; pointerY: number; selectedIds: number[] } | null,
      phase: GamePhase,
      bounds: { minX: number; maxX: number; minY: number; maxY: number }
    ): Point => {
      const centerX = (bounds.minX + bounds.maxX) * 0.5;
      const centerY = (bounds.minY + bounds.maxY) * 0.5;
      if (phase !== 'playing') {
        return { x: centerX, y: centerY };
      }

      let sumX = 0;
      let sumY = 0;
      let totalW = 0;
      for (const s of states) {
        if (s.owner === 'player') {
          const w = 14 + Math.min(60, s.troops);
          sumX += s.x * w;
          sumY += s.y * w;
          totalW += w;
        }
      }
      if (totalW <= 0) {
        return { x: centerX, y: centerY };
      }

      let tx = sumX / totalW;
      let ty = sumY / totalW;

      let uSumX = 0;
      let uSumY = 0;
      let uCount = 0;
      for (const u of units) {
        if (u.alive && u.faction === 'player') {
          uSumX += u.x;
          uSumY += u.y;
          uCount += 1;
        }
      }
      if (uCount > 0) {
        tx = tx * 0.78 + (uSumX / uCount) * 0.22;
        ty = ty * 0.78 + (uSumY / uCount) * 0.22;
      }

      if (drag && drag.active) {
        tx = tx * 0.65 + drag.pointerX * 0.35;
        ty = ty * 0.65 + drag.pointerY * 0.35;
      }

      return { x: tx, y: ty };
    },
    []
  );

  const buildFullscreenView = useCallback(
    (
      states: TerritoryState[],
      w: number,
      h: number,
      prevCam: { camX: number; camY: number; userZoom?: number; manualCamera?: boolean } | null
    ) => {
      const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
      const bounds = computeStatesBounds(states);
      const topSafe = 86;
      const bottomSafe = 112;
      const safeW = Math.max(260, w);
      const safeH = Math.max(200, h - topSafe - bottomSafe);
      const fitScale = Math.min(safeW / bounds.boundsW, safeH / bounds.boundsH);
      const coverScale = Math.max(w / bounds.boundsW, h / bounds.boundsH);
      const baseScale = Math.max(
        0.55,
        Math.min(2.35, Math.max(fitScale * 1.16, Math.min(coverScale * 0.88, Math.max(fitScale * 1.68, 1.38))))
      );
      const userZoom = Math.max(0.55, Math.min(2.8, prevCam?.userZoom ?? 1));
      const manualCamera = prevCam?.manualCamera ?? false;
      const scale = baseScale * userZoom;

      const cachePad = 48;
      const bgBakeScale = baseScale;
      const bgCacheW = Math.max(1, Math.ceil(bounds.boundsW * bgBakeScale + cachePad * 2));
      const bgCacheH = Math.max(1, Math.ceil(bounds.boundsH * bgBakeScale + cachePad * 2));
      const maxCanvasDim = 2800;
      const bgCacheDpr = Math.min(
        dpr,
        maxCanvasDim / Math.max(1, bgCacheW),
        maxCanvasDim / Math.max(1, bgCacheH)
      );
      const bgOriginX = bounds.minX - cachePad / bgBakeScale;
      const bgOriginY = bounds.minY - cachePad / bgBakeScale;

      const baseTarget = prevCam
        ? { x: prevCam.camX, y: prevCam.camY }
        : computePlayerCameraTarget(states, [], null, 'playing', bounds);
      const clamped = clampCameraToViewport(baseTarget.x, baseTarget.y, {
        width: w,
        height: h,
        scale,
        manualCamera,
        ...bounds,
      });

      return {
        width: w,
        height: h,
        dpr,
        baseScale,
        userZoom,
        manualCamera,
        scale,
        camX: clamped.x,
        camY: clamped.y,
        minX: bounds.minX,
        maxX: bounds.maxX,
        minY: bounds.minY,
        maxY: bounds.maxY,
        boundsW: bounds.boundsW,
        boundsH: bounds.boundsH,
        bgOriginX,
        bgOriginY,
        bgBakeScale,
        bgCacheW,
        bgCacheH,
        bgCacheDpr: Math.max(0.5, bgCacheDpr),
      };
    },
    [clampCameraToViewport, computePlayerCameraTarget, computeStatesBounds]
  );

  const zoomByFactor = useCallback(
    (factor: number, clientX?: number, clientY?: number) => {
      const v = viewRef.current;
      const nextZoom = Math.max(0.55, Math.min(2.8, v.userZoom * factor));
      const oldScale = v.scale;
      const newScale = v.baseScale * nextZoom;
      if (Math.abs(newScale - oldScale) < 0.0001) return;

      if (clientX !== undefined && clientY !== undefined && canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const sx = clientX - rect.left;
        const sy = clientY - rect.top;
        const worldX = v.camX + (sx - v.width * 0.5) / oldScale;
        const worldY = v.camY + (sy - v.height * 0.5) / oldScale;
        v.camX = worldX - (sx - v.width * 0.5) / newScale;
        v.camY = worldY - (sy - v.height * 0.5) / newScale;
      }

      v.userZoom = nextZoom;
      v.scale = newScale;
      v.manualCamera = true;
      const clamped = clampCameraToViewport(v.camX, v.camY, v);
      v.camX = clamped.x;
      v.camY = clamped.y;
    },
    [clampCameraToViewport]
  );

  const recenterCamera = useCallback(() => {
    const v = viewRef.current;
    const sim = simRef.current;
    v.userZoom = 1;
    v.scale = v.baseScale;
    v.manualCamera = false;
    if (sim) {
      const target = computePlayerCameraTarget(sim.states, sim.units, null, sim.phase, v);
      const clamped = clampCameraToViewport(target.x, target.y, v);
      v.camX = clamped.x;
      v.camY = clamped.y;
    }
  }, [clampCameraToViewport, computePlayerCameraTarget]);

  const completedMatchesCountRef = useRef<number>(save.completedMatchesCount);
  completedMatchesCountRef.current = save.completedMatchesCount;

  const recordMatchCompletionAndMaybeShowInterstitial = useCallback(
    (afterFn: () => void) => {
      const nextCount = completedMatchesCountRef.current + 1;
      completedMatchesCountRef.current = nextCount;
      setSave((prev) => ({
        ...prev,
        completedMatchesCount: Math.max(prev.completedMatchesCount + 1, nextCount),
      }));
      const shouldShow =
        nextCount % 5 === 0 &&
        save.adFreeUntil <= Date.now() &&
        isNativeAdMobSupported();

      if (!shouldShow) {
        afterFn();
        return;
      }

      void showInterstitialAdIfReady().finally(() => {
        afterFn();
      });
    },
    [save.adFreeUntil]
  );

  const requestNativeRewardedAd = useCallback(
    async (rewardLabel: string, onRewardEarned: () => void) => {
      if (rewardAdBusyRef.current) return;

      if (!isNativeAdMobSupported()) {
        showToast(
          isAr
            ? 'إعلانات المكافأة الحقيقية تعمل فقط داخل تطبيق Android APK المثبت.'
            : 'Real rewarded ads are only available inside the Android APK build.'
        );
        return;
      }

      rewardAdBusyRef.current = true;
      let grantedOnce = false;
      setRewardAdLoading({ visible: true, rewardLabel });

      try {
        const result = await loadAndShowRewardedAd(
          () => setRewardAdLoading({ visible: true, rewardLabel }),
          () => setRewardAdLoading({ visible: false })
        );

        setRewardAdLoading({ visible: false });

        if (result.status === 'rewarded' && result.rewardEarned && !grantedOnce) {
          grantedOnce = true;
          onRewardEarned();
          return;
        }

        if (result.status === 'dismissed_no_reward') {
          showToast(
            isAr
              ? 'أكمل مشاهدة الإعلان بالكامل للحصول على المكافأة.'
              : 'Watch the full ad to earn the reward.'
          );
          return;
        }

        if (result.status === 'load_failed' || result.status === 'show_failed') {
          console.error('[AdMob] Rewarded ad failed:', result.errorCode, result.errorMessage);
          showToast(
            isAr
              ? 'تعذر تحميل الإعلان حالياً، يرجى المحاولة لاحقاً.'
              : 'Ad failed to load right now. Please try again later.'
          );
          return;
        }

        if (result.status === 'unavailable') {
          showToast(
            isAr
              ? 'الإعلانات غير متاحة في متصفح الويب.'
              : 'Rewarded ads require the Android APK.'
          );
        }
      } finally {
        setRewardAdLoading({ visible: false });
        rewardAdBusyRef.current = false;
      }
    },
    [isAr, showToast]
  );

  const grantAdStoreItem = useCallback(
    (item: AdStoreItemDef) => {
      sound.playVictoryFanfare();
      setSave((prev) => {
        const nextOwnedWeapons =
          item.weaponIdGrant && !prev.ownedWeaponIds.includes(item.weaponIdGrant)
            ? [...prev.ownedWeaponIds, item.weaponIdGrant]
            : prev.ownedWeaponIds;
        const nextCharges = { ...prev.weaponCharges };
        if (item.tacticalGrant) {
          nextCharges[item.tacticalGrant.id] =
            (nextCharges[item.tacticalGrant.id] ?? 0) + item.tacticalGrant.count;
        }
        const nextBoostPct = item.troopBoostPctGrant
          ? Math.max(prev.pendingTroopBoostPct, item.troopBoostPctGrant)
          : prev.pendingTroopBoostPct;
        const nextAdFreeUntil = item.adFreeHoursGrant
          ? Math.max(prev.adFreeUntil, Date.now()) + item.adFreeHoursGrant * 3600 * 1000
          : prev.adFreeUntil;
        return {
          ...prev,
          coins: prev.coins + (item.coinsGrant ?? 0),
          ownedWeaponIds: nextOwnedWeapons,
          equippedWeaponId: item.weaponIdGrant ?? prev.equippedWeaponId,
          weaponCharges: nextCharges,
          pendingTroopBoostPct: nextBoostPct,
          adFreeUntil: nextAdFreeUntil,
          adProgress: {
            ...prev.adProgress,
            [item.id]: 0,
          },
        };
      });
      showToast(isAr ? `تم استلام: ${item.titleAr}!` : `Claimed: ${item.titleEn}!`);
    },
    [isAr, showToast]
  );

  const startMatchFromLevel = useCallback(
    (params: {
      level: LevelDef;
      countryCode: string;
      watermark: string;
      mode: GameModeId;
      isMultiplayer: boolean;
      isMpHost: boolean;
      mySlot: number;
      teamMap: Record<string, number> | null;
      activeAiFactions: Faction[];
      bossFaction?: Faction | null;
      factionCountries?: Partial<Record<Faction, string>>;
      countryIdxForState?: number;
      levelIdxForState?: number;
      roomSpeedMult?: number;
    }) => {
      const {
        level,
        countryCode,
        watermark,
        mode,
        isMultiplayer,
        isMpHost,
        mySlot,
        teamMap,
        activeAiFactions,
        bossFaction = null,
        factionCountries = {},
        countryIdxForState,
        levelIdxForState,
        roomSpeedMult = 1,
      } = params;

      preloadAllBallSkinImages();

      const eqWeapon = save.equippedWeaponId
        ? WEAPON_CATALOG.find((w) => w.id === save.equippedWeaponId) ?? null
        : null;
      const blitzMult = mode === 'blitz' ? 1.45 : 1.0;
      const upgTroopsBonus =
        save.upgrades.startingTroops > 0
          ? Math.min(250, Math.round(4 * Math.pow(1.5, save.upgrades.startingTroops - 1)))
          : 0;
      const upgSpeedBonus =
        save.upgrades.marchSpeed > 0
          ? Math.min(4.2, 0.15 * Math.pow(1.5, save.upgrades.marchSpeed - 1))
          : 0;
      const upgRegenBonus =
        save.upgrades.regenSpeed > 0
          ? Math.min(4.2, 0.15 * Math.pow(1.5, save.upgrades.regenSpeed - 1))
          : 0;
      const upgArmorBonus =
        save.upgrades.troopArmor > 0
          ? Math.min(82, Math.round(8 * Math.pow(1.5, save.upgrades.troopArmor - 1)))
          : 0;

      const startingBonus =
        (isMultiplayer ? 0 : upgTroopsBonus) + (eqWeapon?.bonusStartingTroops ?? 0);
      const speedMult =
        (1 + (isMultiplayer ? 0 : upgSpeedBonus) + (eqWeapon?.bonusSpeedPct ?? 0) / 100) *
        blitzMult *
        roomSpeedMult;
      const regenInterval =
        BASE_REGEN_INTERVAL /
        ((1 + (isMultiplayer ? 0 : upgRegenBonus) + (eqWeapon?.bonusRegenPct ?? 0) / 100) *
          blitzMult *
          roomSpeedMult);
      const defenseArmorPct = Math.min(
        85,
        (isMultiplayer ? 0 : upgArmorBonus) + (eqWeapon?.defenseArmorPct ?? 0)
      );

      const states = buildTerritoryStates(level, startingBonus);

      // Apply pending Ad Store Starting Troop Boost (+25% / +50%) if queued
      if (save.pendingTroopBoostPct > 0) {
        const boostFactor = 1 + save.pendingTroopBoostPct / 100;
        for (const st of states) {
          if (st.owner === 'player') {
            st.troops = Math.min(TROOP_SOFT_CAP, Math.round(st.troops * boostFactor));
          }
        }
        setSave((prev) => ({ ...prev, pendingTroopBoostPct: 0 }));
      }

      // Siege Mode: Fortify top 1-2 enemy strongholds as Siege Bastions
      if (mode === 'siege') {
        const enemyNodes = states
          .filter((s) => s.owner !== 'neutral' && !areAllies(s.owner, 'player', teamMap))
          .sort((a, b) => b.troops - a.troops);
        const bastionCount = Math.min(enemyNodes.length, enemyNodes.length >= 3 ? 2 : 1);
        for (let i = 0; i < bastionCount; i++) {
          enemyNodes[i].isSiegeBastion = true;
          enemyNodes[i].troops = Math.min(TROOP_SOFT_CAP, enemyNodes[i].troops * 2 + 10);
        }
      }

      // Boss Battles: Overlord controls east half with fortified 50-troop Overlord Citadel
      const resolvedBossFaction: Faction | null = mode === 'boss' ? bossFaction ?? 'enemy1' : null;
      if (mode === 'boss' && resolvedBossFaction) {
        const sortedByX = [...states].sort((a, b) => a.x - b.x);
        const midIdx = Math.max(1, Math.floor(sortedByX.length * 0.52));
        for (let i = 0; i < sortedByX.length; i++) {
          const st = sortedByX[i];
          if (i >= midIdx) {
            st.owner = resolvedBossFaction;
            st.troops = i === sortedByX.length - 1 ? 50 : Math.max(14, st.troops + 6);
            if (i === sortedByX.length - 1) {
              st.isBossCitadel = true;
            }
          } else if (!isMultiplayer) {
            if (i === 0) {
              st.owner = 'player';
              st.troops = Math.max(20, st.troops + 8);
            } else {
              st.owner = 'neutral';
              st.troops = Math.min(12, Math.max(4, st.troops));
            }
          }
        }
      }

      // Paired Teleport Portals snapped strictly INSIDE territory polygons
      const portals: TeleportPortalPair[] = [];
      if (states.length >= 6) {
        const sortedByX = [...states].sort((a, b) => a.x - b.x);
        const leftMid = sortedByX[Math.max(1, Math.floor(sortedByX.length * 0.25))];
        const rightMid = sortedByX[Math.min(sortedByX.length - 2, Math.floor(sortedByX.length * 0.75))];
        if (leftMid && rightMid && Math.hypot(leftMid.x - rightMid.x, leftMid.y - rightMid.y) > 120) {
          const snapInside = (st: TerritoryState, dx: number, dy: number): Point => {
            const candX = st.x + dx;
            const candY = st.y + dy;
            if (pointInPolygon(candX, candY, st.polygon)) return { x: candX, y: candY };
            return { x: st.x, y: st.y };
          };
          const pA = snapInside(leftMid, 0, leftMid.y > 350 ? -22 : 22);
          const pB = snapInside(rightMid, 0, rightMid.y > 350 ? -22 : 22);
          portals.push({ ax: pA.x, ay: pA.y, bx: pB.x, by: pB.y });
        }
      }

      // Immediately compute fullscreen viewport scale & center camera on player
      const winW = typeof window !== 'undefined' ? Math.max(300, window.innerWidth) : 1200;
      const winH = typeof window !== 'undefined' ? Math.max(300, window.innerHeight) : 800;
      const vNow = buildFullscreenView(states, winW, winH, null);
      viewRef.current = vNow;
      for (const s of states) {
        const sc = toScreen(s.x, s.y, vNow);
        s.screenX = sc.x;
        s.screenY = sc.y;
        s.screenMaxRadius = s.maxPolyRadius * vNow.scale;
        s.screenPoly = s.polygon.map((pt) => toScreen(pt.x, pt.y, vNow));
      }

      bgCacheKeyRef.current = '';
      lastHudRef.current = { statsKey: '', blitz: -1, cdKey: '', buffKey: '', speedBoost: 0 };

      simRef.current = {
        level,
        countryCode,
        countryNameWatermark: watermark,
        lang,
        gameMode: mode,
        factionCountries,
        isMultiplayer,
        isMpHost,
        mySlot,
        teamMap,
        activeAiFactions,
        bossFaction: resolvedBossFaction,
        bossStrikeTimer: 7.5,
        bossStrikes: [],
        nextStrikeId: 1,
        troopSkin: save.equippedTroopSkin,
        ballSkinId: save.equippedBallSkin,
        captureFx: save.equippedCaptureFx,
        paletteId: save.equippedPalette,
        blitzRemaining: 60,
        survivalWave: 1,
        survivalTimer: 15,
        mapEvents: [],
        mapEventTimer: 10,
        powerupCooldowns: { freeze: 0, rush: 0, shield: 0, sabotage: 0 },
        powerups: { freezeTimer: 0, rushTimer: 0, shieldTimer: 0, doubleCoinsTimer: 0, enemyFreezeTimer: 0 },
        defenseArmorPct,
        speedBoostTimer: 0,
        equippedWeaponId: save.equippedWeaponId,
        armedWeapon: null,
        tripleTargets: [],
        lightningStrikes: [],
        activeMissiles: [],
        surgeAuras: [],
        megaNukeClouds: [],
        portals,
        customCaptureFxs: [],
        snapshotTimer: 0,
        states,
        units: [],
        dustPuffs: [],
        launchedBanners: [],
        clapEffects: [],
        miniMushrooms: [],
        strikeBlasts: [],
        particles: [],
        nextUnitId: 1,
        phase: 'playing',
        elapsed: 0,
        endDelayTimer: 0,
        pendingEnd: null,
        shakeTrauma: 0,
        hintDismissed: isMultiplayer || (countryIdxForState ?? 0) > 0 || (levelIdxForState ?? 0) > 0,
        speedMult,
        regenInterval,
        shakeEnabled: save.shakeEnabled,
        matchStats: {
          territoriesCaptured: 0,
          neutralCaptures: 0,
          enemyCaptures: 0,
          troopsDefeated: 0,
        },
        aiTimers: {
          neutral: 999,
          player: 999,
          enemy1: mode === 'boss' ? 1.25 : 1.4 + Math.random() * 0.7,
          enemy2: 1.8 + Math.random() * 0.7,
          enemy3: 2.1 + Math.random() * 0.7,
          enemy4: 2.3 + Math.random() * 0.7,
          enemy5: 2.5 + Math.random() * 0.7,
        },
        drag: {
          active: false,
          selectedIds: [],
          pointerX: 0,
          pointerY: 0,
          lastBubbleX: 0,
          lastBubbleY: 0,
          bubbleStep: 0,
          hoverTargetId: null,
        },
        view: viewRef.current,
      };

      const initStats = computeStats(states, level);
      const alliesList: Array<{ name: string; hex: string }> = [];
      const enemiesList: Array<{ name: string; hex: string }> = [];
      for (const f of initStats.activeFactions) {
        const fCountry = mode === 'country_wars' ? factionCountries[f] : undefined;
        const fSt = getResolvedFactionStyle(f, save.equippedPalette, fCountry);
        const fLabel = fCountry
          ? `${countryCodeToFlag(fCountry)} ${isAr ? getNationFlagTheme(fCountry).nameAr : getNationFlagTheme(fCountry).nameEn}`
          : getFactionColorLabel(f, save.equippedPalette, lang);
        const item = { name: fLabel, hex: fSt.fill };
        if (areAllies(f, 'player', teamMap)) alliesList.push(item);
        else enemiesList.push(item);
      }
      const pCountry = mode === 'country_wars' ? factionCountries.player ?? countryCode : undefined;
      const pSt = getResolvedFactionStyle('player', save.equippedPalette, pCountry);
      const myBannerLabel = pCountry
        ? `${countryCodeToFlag(pCountry)} ${isAr ? getNationFlagTheme(pCountry).nameAr : getNationFlagTheme(pCountry).nameEn}`
        : getFactionColorLabel('player', save.equippedPalette, lang);
      setTeamBanner({
        myColorName: myBannerLabel,
        myHex: pSt.fill,
        allies: alliesList,
        enemies: enemiesList,
        isTeamMode: Boolean(teamMap) || isMultiplayer,
      });

      replayRecorderRef.current = {
        id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        mapLabel: watermark || level.name,
        countryCode,
        gameMode: mode,
        paletteId: save.equippedPalette,
        troopSkinId: save.equippedTroopSkin,
        ballSkinId: save.equippedBallSkin ?? undefined,
        factionCountries: { ...factionCountries },
        teamMap: teamMap ? { ...teamMap } : null,
        speedMult,
        regenInterval,
        defenseArmorPct,
        portals: portals.map((pt) => [
          Math.round(pt.ax),
          Math.round(pt.ay),
          Math.round(pt.bx),
          Math.round(pt.by),
        ]),
        initialStates: states.map((st) => ({
          id: st.id,
          name: st.name,
          x: Math.round(st.x),
          y: Math.round(st.y),
          o: factionToReplayCode(st.owner),
          t: Math.round(st.troops),
          p: st.polygon.flatMap((pt) => [Math.round(pt.x), Math.round(pt.y)]),
          ...(st.isSiegeBastion ? { b: 1 as const } : {}),
          ...(st.isBossCitadel ? { c: 1 as const } : {}),
        })),
        events: [],
        checkpoints: [
          {
            t: 0,
            s: states.map((st) => [factionToReplayCode(st.owner), Math.round(st.troops)]),
          },
        ],
        lastCheckpointAt: 0,
        saved: false,
      };
      setLastVictoryReplayId(null);

      if (countryIdxForState !== undefined) setSelectedCountryIdx(countryIdxForState);
      if (levelIdxForState !== undefined) setSelectedLevelIdx(levelIdxForState);
      setVictoryRecap(null);
      setRewardedReviveUsed(false);
      setVictoryAdClaimed(false);
      setBlitzSecondsLeft(60);
      setSurvivalWaveNum(1);
      setActiveEventBanner(
        mode === 'siege'
          ? isAr
            ? 'وضع الحصار: اقتحم القلاع المحصنة!'
            : 'Siege Mode: Break the fortified enemy Bastions!'
          : mode === 'boss'
          ? isAr
            ? 'معركة الزعيم العملاق: حطّم قلعة الزعيم وتجنب صواريخه!'
            : 'Boss Battle: Conquer the Overlord Citadel & dodge missile strikes!'
          : mode === 'country_wars'
          ? isAr
            ? 'حرب الدول: اهزم جميع الدول المعادية للفوز!'
            : 'Country Wars: Defeat all enemy nations to win!'
          : null
      );
      setPowerupCooldowns({ freeze: 0, rush: 0, shield: 0, sabotage: 0 });
      setActiveBuffs({ freeze: 0, rush: 0, shield: 0, doubleCoins: 0 });
      setArmedWeapon(null);
      setTripleTargets([]);
      setShowMegaNukeMenu(false);
      setSpeedBoostLeft(0);
      preMatchCountdownRef.current = 5;
      setPreMatchCountdown(5);
      setPhase('playing');
      setIsCollectingReward(false);
      setControlsStats(initStats);
      setScreen('playing');
    },
    [
      areAllies,
      buildFullscreenView,
      computeStats,
      isAr,
      lang,
      save.equippedBallSkin,
      save.equippedCaptureFx,
      save.equippedPalette,
      save.equippedTroopSkin,
      save.equippedWeaponId,
      save.pendingTroopBoostPct,
      save.shakeEnabled,
      save.upgrades,
    ]
  );

  const triggerCwVsIntro = useCallback(
    (playerCountry: string, opponentCountry: string, round: number, playerWins: number, opponentWins: number) => {
      if (cwVsTimerRef.current) {
        window.clearTimeout(cwVsTimerRef.current);
        cwVsTimerRef.current = null;
      }
      cwVsIntroRef.current = true;
      setCwVsIntro({ playerCountry, opponentCountry, round, playerWins, opponentWins });
      cwVsTimerRef.current = window.setTimeout(() => {
        cwVsIntroRef.current = false;
        setCwVsIntro(null);
        cwVsTimerRef.current = null;
      }, 2200);
    },
    []
  );

  const startLevel = useCallback(
    (
      levelIdx: number,
      countryIdxOverride?: number,
      modeOverride?: GameModeId,
      cwOpponentCountryOverride?: string
    ) => {
      sound.unlock();
      sound.playBoing();
      setTutorialStep((cur) => (cur === 'start_match' ? 'in_match_drag' : cur));
      const mode = modeOverride ?? selectedGameMode;
      if (mode !== 'country_wars') {
        cwSeriesRef.current = null;
        setCwSeries(null);
        setCwVsIntro(null);
      }
      if (mode !== 'continent_wars') {
        contWarSessionRef.current = null;
        setContWarSession(null);
      }
      const cIdx = countryIdxOverride !== undefined ? countryIdxOverride : selectedCountryIdx;
      const country = WORLD_COUNTRIES[cIdx] ?? WORLD_COUNTRIES[0];
      const totalLevels = getCountryTotalLevels(country.areaKm2);
      const clampedLevelIdx = Math.max(0, Math.min(totalLevels - 1, levelIdx));
      const baseLevel = getLevelDefForCountry(country, clampedLevelIdx);
      const countryWatermark = getLocalizedCountryName(country.code, country.name, lang, langMeta.bcp47);

      if (mode === 'team2v2' || mode === 'team3v3') {
        const playerCount = mode === 'team2v2' ? 4 : 6;
        const arenaStates = generateDeterministicArenaStates(Date.now() % 99999, playerCount, playerCount === 4 ? 1_000_000 : 3_000_000);
        const level: LevelDef = {
          id: clampedLevelIdx + 1,
          name: `${countryWatermark} (${mode === 'team2v2' ? '2v2' : '3v3'})`,
          regionLabel: mode === 'team2v2' ? (isAr ? 'معركة فرق 2 ضد 2' : '2v2 Team Battle') : isAr ? 'معركة فرق 3 ضد 3' : '3v3 Team Battle',
          reward: 200,
          aiIntervalMin: 1.5,
          aiIntervalMax: 2.6,
          aiMultiChance: 0.4,
          states: arenaStates.map((a) => ({
            name: getLocalizedSectorName(a.name, isAr),
            polygon: a.polygon,
            nodePos: a.nodePos,
            owner: slotToFaction(a.slotOwner, 0),
            troops: a.troops,
          })),
        };
        const teamMap: Record<string, number> =
          mode === 'team2v2'
            ? { player: 0, enemy2: 0, enemy1: 1, enemy3: 1 }
            : { player: 0, enemy2: 0, enemy4: 0, enemy1: 1, enemy3: 1, enemy5: 1 };
        const activeAiFactions: Faction[] =
          mode === 'team2v2' ? ['enemy1', 'enemy2', 'enemy3'] : ['enemy1', 'enemy2', 'enemy3', 'enemy4', 'enemy5'];

        startMatchFromLevel({
          level,
          countryCode: country.code,
          watermark: `${countryWatermark} · ${mode === 'team2v2' ? '2v2' : '3v3'}`,
          mode,
          isMultiplayer: false,
          isMpHost: true,
          mySlot: 0,
          teamMap,
          activeAiFactions,
          countryIdxForState: cIdx,
          levelIdxForState: clampedLevelIdx,
        });
        return;
      }

      if (mode === 'country_wars') {
        const fmtConfig: Record<
          typeof cwFormat,
          { playerCount: number; areaKm2: number; isTeam2v2: boolean; label: string }
        > = {
          '1v1': { playerCount: 2, areaKm2: 500_000, isTeam2v2: false, label: '1v1' },
          '3p': { playerCount: 3, areaKm2: 1_000_000, isTeam2v2: false, label: '3P FFA' },
          '2v2': { playerCount: 4, areaKm2: 2_000_000, isTeam2v2: true, label: '2v2' },
          '4p': { playerCount: 4, areaKm2: 2_000_000, isTeam2v2: false, label: '4P FFA' },
          '5p': { playerCount: 5, areaKm2: 3_000_000, isTeam2v2: false, label: '5P FFA' },
          '6p': { playerCount: 6, areaKm2: 4_000_000, isTeam2v2: false, label: '6P FFA' },
        };
        const cfg = fmtConfig[cwFormat];
        const arenaStates = generateDeterministicArenaStates(
          Date.now() % 99999,
          cfg.playerCount,
          cfg.areaKm2
        );
        const myFlagCode = cwCountryCode || save.countryCode || 'EG';
        const baseEnemyPool = COUNTRY_WARS_NATIONS.map((n) => n.code).filter((c) => c !== myFlagCode);
        const primaryOpp =
          cwOpponentCountryOverride && cwOpponentCountryOverride !== myFlagCode
            ? cwOpponentCountryOverride
            : cwSeriesRef.current?.active && cwSeriesRef.current.opponentCountry !== myFlagCode
            ? cwSeriesRef.current.opponentCountry
            : baseEnemyPool[Math.floor(Math.random() * baseEnemyPool.length)] ?? 'SA';
        const enemyPool = [primaryOpp, ...baseEnemyPool.filter((c) => c !== primaryOpp)];
        const factionCountries: Partial<Record<Faction, string>> = { player: myFlagCode };
        const enemyFactions: Faction[] = ['enemy1', 'enemy2', 'enemy3', 'enemy4', 'enemy5'];
        for (let i = 0; i < cfg.playerCount - 1; i++) {
          factionCountries[enemyFactions[i]] = enemyPool[i % enemyPool.length];
        }
        const myTheme = getNationFlagTheme(myFlagCode);
        const level: LevelDef = {
          id: 1,
          name: `${isAr ? myTheme.nameAr : myTheme.nameEn} (${cfg.label})`,
          regionLabel: `${cfg.label} · ${formatAreaKm2(cfg.areaKm2)}`,
          reward: 200,
          aiIntervalMin: 1.5,
          aiIntervalMax: 2.4,
          aiMultiChance: 0.42,
          states: arenaStates.map((a) => ({
            name: getLocalizedSectorName(a.name, isAr),
            polygon: a.polygon,
            nodePos: a.nodePos,
            owner: slotToFaction(a.slotOwner, 0),
            troops: a.slotOwner >= 0 ? 18 : a.troops,
          })),
        };
        const teamMap: Record<string, number> | null = cfg.isTeam2v2
          ? { player: 0, enemy2: 0, enemy1: 1, enemy3: 1 }
          : null;
        const activeAiFactions = enemyFactions.slice(0, cfg.playerCount - 1);

        startMatchFromLevel({
          level,
          countryCode: myFlagCode,
          watermark: `${isAr ? myTheme.nameAr : myTheme.nameEn} · ${formatAreaKm2(cfg.areaKm2)}`,
          mode: 'country_wars',
          isMultiplayer: false,
          isMpHost: true,
          mySlot: 0,
          teamMap,
          activeAiFactions,
          factionCountries,
          countryIdxForState: cIdx,
          levelIdxForState: clampedLevelIdx,
        });
        return;
      }

      if (mode === 'boss') {
        startMatchFromLevel({
          level: {
            ...baseLevel,
            reward: 200,
          },
          countryCode: country.code,
          watermark: `${countryWatermark}`,
          mode: 'boss',
          isMultiplayer: false,
          isMpHost: true,
          mySlot: 0,
          teamMap: { player: 0, enemy1: 1 },
          activeAiFactions: ['enemy1'],
          bossFaction: 'enemy1',
          countryIdxForState: cIdx,
          levelIdxForState: clampedLevelIdx,
        });
        return;
      }

      startMatchFromLevel({
        level: baseLevel,
        countryCode: country.code,
        watermark: countryWatermark,
        mode,
        isMultiplayer: false,
        isMpHost: true,
        mySlot: 0,
        teamMap: null,
        activeAiFactions: ['enemy1', 'enemy2', 'enemy3', 'enemy4', 'enemy5'],
        countryIdxForState: cIdx,
        levelIdxForState: clampedLevelIdx,
      });
    },
    [
      cwCountryCode,
      cwFormat,
      isAr,
      lang,
      langMeta.bcp47,
      save.countryCode,
      selectedCountryIdx,
      selectedGameMode,
      startMatchFromLevel,
    ]
  );

  const startCountryWarsSeriesRound = useCallback(
    (roundNum: number, opponentCountryOverride?: string) => {
      const myFlagCode = cwCountryCode || save.countryCode || 'EG';
      const pool = COUNTRY_WARS_NATIONS.map((n) => n.code).filter((c) => c !== myFlagCode);
      const existing = cwSeriesRef.current;
      const oppCountry =
        opponentCountryOverride && opponentCountryOverride !== myFlagCode
          ? opponentCountryOverride
          : roundNum > 1 && existing?.active && existing.opponentCountry !== myFlagCode
          ? existing.opponentCountry
          : pool[Math.floor(Math.random() * pool.length)] ?? 'SA';

      const nextSeries =
        roundNum === 1 || !existing?.active
          ? {
              active: true,
              playerCountry: myFlagCode,
              opponentCountry: oppCountry,
              currentRound: 1,
              playerWins: 0,
              opponentWins: 0,
              seriesStatus: 'playing' as const,
              bonusAwarded: false,
            }
          : {
              ...existing,
              active: true,
              playerCountry: myFlagCode,
              opponentCountry: oppCountry,
              currentRound: roundNum,
              seriesStatus: 'playing' as const,
            };

      cwSeriesRef.current = nextSeries;
      setCwSeries(nextSeries);
      triggerCwVsIntro(
        nextSeries.playerCountry,
        nextSeries.opponentCountry,
        nextSeries.currentRound,
        nextSeries.playerWins,
        nextSeries.opponentWins
      );
      startLevel(0, selectedCountryIdx, 'country_wars', oppCountry);
    },
    [cwCountryCode, save.countryCode, selectedCountryIdx, startLevel, triggerCwVsIntro]
  );

  const startContinentWarPhase = useCallback(
    (
      phaseKind: 'clearing_home_territory' | 'invading_rival_continent',
      opts?: {
        playerContinent?: ContinentWarId;
        enemyContinent?: ContinentWarId;
        opponentMode?: 'bots' | 'real_players';
        fresh?: boolean;
        resumeSession?: ContinentWarSessionState;
      }
    ) => {
      sound.unlock();
      sound.playBoing();
      cwSeriesRef.current = null;
      setCwSeries(null);
      setCwVsIntro(null);

      const baseSession = opts?.fresh ? null : opts?.resumeSession ?? contWarSessionRef.current;
      const pCont = opts?.playerContinent ?? baseSession?.playerContinent ?? contWarPlayerContinent;
      const otherConts = CONTINENT_WAR_DEFS.map((d) => d.id).filter((id) => id !== pCont);
      const resolvedEnemy: ContinentWarId =
        opts?.enemyContinent && opts.enemyContinent !== pCont
          ? opts.enemyContinent
          : baseSession?.enemyContinent && baseSession.enemyContinent !== pCont
          ? baseSession.enemyContinent
          : contWarEnemyContinent !== 'random' && contWarEnemyContinent !== pCont
          ? contWarEnemyContinent
          : otherConts[Math.floor(Math.random() * otherConts.length)] ?? 'Asia';

      const oppMode =
        opts?.opponentMode ??
        baseSession?.opponentMode ??
        (contWarOpponentType === 'real_players' && mpRoom && mpRoom.players.length > 1 ? 'real_players' : 'bots');
      const voiceEnabled = oppMode === 'real_players';
      const homeDef = getContinentWarDef(pCont);
      const enemyDef = getContinentWarDef(resolvedEnemy);
      const resolvedPhase = opts?.fresh ? 'clearing_home_territory' : phaseKind;

      const nextSession: ContinentWarSessionState = {
        active: true,
        phase: resolvedPhase,
        playerContinent: pCont,
        enemyContinent: resolvedEnemy,
        opponentMode: oppMode,
        voiceChatEnabled: voiceEnabled,
        homeTotalTerritories: homeDef.territoriesCount,
        homeTerritoriesCleared: opts?.fresh ? 0 : baseSession?.homeTerritoriesCleared ?? 0,
        enemyTotalTerritories: enemyDef.territoriesCount,
        enemyTerritoriesCleared: opts?.fresh ? 0 : baseSession?.enemyTerritoriesCleared ?? 0,
        status: 'in_progress',
        rewardCoins: 200,
        bonusAwarded: opts?.fresh ? false : baseSession?.bonusAwarded ?? false,
        phase1JustCompleted: false,
      };
      contWarSessionRef.current = nextSession;
      setContWarSession(nextSession);
      setSave((prev) => ({
        ...prev,
        activeContinentWarSession: nextSession,
      }));

      const targetCont = resolvedPhase === 'clearing_home_territory' ? pCont : resolvedEnemy;
      const contDef = getContinentWarDef(targetCont);
      const territoryNumber =
        resolvedPhase === 'clearing_home_territory'
          ? Math.min(nextSession.homeTotalTerritories, nextSession.homeTerritoriesCleared + 1)
          : Math.min(nextSession.enemyTotalTerritories, nextSession.enemyTerritoriesCleared + 1);
      const territoryTotal =
        resolvedPhase === 'clearing_home_territory'
          ? nextSession.homeTotalTerritories
          : nextSession.enemyTotalTerritories;
      const battleSeed = (territoryNumber * 7919 + (Date.now() % 997)) % 999999;

      const genLevel = generateContinentWarLevelConfig({
        continentId: targetCont,
        phase: resolvedPhase,
        isAr,
        seed: battleSeed,
        playerCount: 4,
      });

      const level: LevelDef = {
        id: territoryNumber,
        name: `${genLevel.name} (${territoryNumber}/${territoryTotal})`,
        regionLabel: genLevel.regionLabel,
        reward: 200,
        aiIntervalMin: genLevel.aiIntervalMin,
        aiIntervalMax: genLevel.aiIntervalMax,
        aiMultiChance: genLevel.aiMultiChance,
        states: genLevel.states.map((st) => ({
          name: st.name,
          polygon: st.polygon,
          nodePos: st.nodePos,
          owner: st.owner,
          troops: st.troops,
        })),
      };

      const targetContName = isAr ? contDef.nameAr : contDef.nameEn;
      startMatchFromLevel({
        level,
        countryCode: targetCont.toUpperCase(),
        watermark: `${contDef.emoji} ${targetContName} · ${territoryNumber}/${territoryTotal}`,
        mode: 'continent_wars',
        isMultiplayer: Boolean(voiceEnabled && mpRoom),
        isMpHost: !mpRoom || mpRoom.hostId === myClientId,
        mySlot: 0,
        teamMap: null,
        activeAiFactions: ['enemy1', 'enemy2', 'enemy3'],
      });
    },
    [
      contWarEnemyContinent,
      contWarOpponentType,
      contWarPlayerContinent,
      isAr,
      mpRoom,
      myClientId,
      startMatchFromLevel,
    ]
  );

  const launchMultiplayerRoomMatch = useCallback(
    (room: RoomSnapshot) => {
      cwSeriesRef.current = null;
      setCwSeries(null);
      setCwVsIntro(null);
      if (room.gameMode !== 'continent_wars') {
        contWarSessionRef.current = null;
        setContWarSession(null);
      }
      sound.unlock();
      sound.playBoing();
      const myInfo = room.players.find((p) => p.id === myClientId) ?? room.players[0];
      const mySlot = myInfo ? myInfo.slot : 0;
      const arena = generateDeterministicArenaStates(room.seed, room.maxPlayers, room.mapAreaKm2);
      const modeMap: Record<RoomModeId, GameModeId> = {
        standard: 'campaign',
        blitz: 'blitz',
        survival: 'survival',
        siege: 'siege',
        boss: 'boss',
        team2v2: 'team2v2',
        team3v3: 'team3v3',
        country_wars: 'country_wars',
        country_wars_2v2: 'country_wars',
        continent_wars: 'continent_wars',
      };
      const resolvedMode = modeMap[room.gameMode] ?? 'campaign';

      let teamMap: Record<string, number> | null = null;
      let bossFaction: Faction | null = null;
      const activeAiFactions: Faction[] = [];
      const humanSlots = new Set(room.players.map((p) => p.slot));

      const factionCountries: Partial<Record<Faction, string>> = {};
      const usedCountryCodes = new Set<string>();
      for (const pl of room.players) {
        const f = slotToFaction(pl.slot, mySlot);
        const code = (pl.countryCode || save.countryCode || 'EG').toUpperCase();
        factionCountries[f] = code;
        usedCountryCodes.add(code);
      }
      const fallbackPool = COUNTRY_WARS_NATIONS.map((n) => n.code);
      let poolIdx = 0;
      for (let slot = 0; slot < room.maxPlayers; slot++) {
        const f = slotToFaction(slot, mySlot);
        if (!factionCountries[f]) {
          while (poolIdx < fallbackPool.length && usedCountryCodes.has(fallbackPool[poolIdx])) {
            poolIdx++;
          }
          const pick = fallbackPool[poolIdx % fallbackPool.length];
          poolIdx++;
          factionCountries[f] = pick;
          usedCountryCodes.add(pick);
        }
      }

      if (room.gameMode === 'boss') {
        teamMap = {};
        const usedFactions = new Set<Faction>();
        for (const pl of room.players) {
          const f = slotToFaction(pl.slot, mySlot);
          teamMap[f] = 0;
          usedFactions.add(f);
        }
        const candidateEnemies: Faction[] = ['enemy5', 'enemy4', 'enemy3', 'enemy2', 'enemy1'];
        bossFaction = candidateEnemies.find((f) => !usedFactions.has(f)) ?? 'enemy5';
        teamMap[bossFaction] = 1;
        if (room.hostId === myClientId) {
          activeAiFactions.push(bossFaction);
        }
      } else {
        if (room.gameMode === 'team2v2' || room.gameMode === 'team3v3' || room.gameMode === 'country_wars_2v2') {
          teamMap = {};
          for (let slot = 0; slot < room.maxPlayers; slot++) {
            const f = slotToFaction(slot, mySlot);
            teamMap[f] =
              room.gameMode === 'team2v2' || room.gameMode === 'country_wars_2v2'
                ? slot % 2
                : slot < 3
                ? 0
                : 1;
          }
        }
        if (room.hostId === myClientId) {
          for (let slot = 0; slot < room.maxPlayers; slot++) {
            if (!humanSlots.has(slot)) {
              activeAiFactions.push(slotToFaction(slot, mySlot));
            }
          }
        }
      }

      const playersLabel = isAr ? `${room.maxPlayers} لاعبين` : `${room.maxPlayers}P`;
      const roomSpeedMult =
        room.gameSpeed === 'turbo' ? 1.75 : room.gameSpeed === 'fast' ? 1.35 : 1;
      const customCountry =
        room.mapId && room.mapId !== 'arena'
          ? WORLD_COUNTRIES.find((c) => c.code === room.mapId)
          : undefined;

      let level: LevelDef;
      let resolvedWatermark = `${playersLabel} · ${formatAreaKm2(room.mapAreaKm2)}`;
      let resolvedCountryCode = factionCountries.player ?? save.countryCode ?? 'ARENA';

      if (customCountry) {
        const baseCountryLevel = getLevelDefForCountry(customCountry, 0);
        const sortedIndices = baseCountryLevel.states
          .map((st, idx) => ({ idx, x: st.nodePos?.x ?? st.polygon[0]?.x ?? 0 }))
          .sort((a, b) => a.x - b.x)
          .map((e) => e.idx);
        const slotPickSet = new Map<number, number>();
        for (let slot = 0; slot < room.maxPlayers; slot++) {
          const pickPos = Math.min(
            sortedIndices.length - 1,
            Math.floor((slot * sortedIndices.length) / Math.max(1, room.maxPlayers))
          );
          slotPickSet.set(sortedIndices[pickPos], slot);
        }
        const countryDisplay = getLocalizedCountryName(
          customCountry.code,
          customCountry.name,
          lang,
          langMeta.bcp47
        );
        resolvedWatermark = `${countryDisplay} · ${playersLabel}`;
        if (resolvedMode !== 'country_wars') {
          resolvedCountryCode = customCountry.code;
        }
        level = {
          ...baseCountryLevel,
          name: `${countryDisplay} (${room.code})`,
          regionLabel: `${playersLabel} · ${formatAreaKm2(customCountry.areaKm2)}`,
          reward: 200,
          states: baseCountryLevel.states.map((st, idx) => {
            const slotOwner = slotPickSet.get(idx);
            const owner: Faction =
              slotOwner !== undefined
                ? room.gameMode === 'boss'
                  ? humanSlots.has(slotOwner)
                    ? slotToFaction(slotOwner, mySlot)
                    : 'neutral'
                  : slotToFaction(slotOwner, mySlot)
                : 'neutral';
            return {
              ...st,
              owner,
              troops: slotOwner !== undefined && resolvedMode === 'country_wars' ? 18 : slotOwner !== undefined ? 15 : Math.min(12, Math.max(5, st.troops)),
            };
          }),
        };
      } else if (room.gameMode === 'continent_wars') {
        const pCont = (['Africa', 'Asia', 'Europe', 'Americas', 'Australia'].includes(room.playerContinent || '')
          ? room.playerContinent
          : contWarPlayerContinent) as ContinentWarId;
        const otherConts = CONTINENT_WAR_DEFS.map((d) => d.id).filter((id) => id !== pCont);
        const eCont = (['Africa', 'Asia', 'Europe', 'Americas', 'Australia'].includes(room.enemyContinent || '') &&
        room.enemyContinent !== pCont
          ? room.enemyContinent
          : otherConts[0]) as ContinentWarId;
        const voiceEnabled = room.players.length > 1;
        const homeDef = getContinentWarDef(pCont);
        const enemyDef = getContinentWarDef(eCont);
        const nextSession: ContinentWarSessionState = {
          active: true,
          phase: 'clearing_home_territory',
          playerContinent: pCont,
          enemyContinent: eCont,
          opponentMode: voiceEnabled ? 'real_players' : 'bots',
          voiceChatEnabled: voiceEnabled,
          homeTotalTerritories: homeDef.territoriesCount,
          homeTerritoriesCleared: 0,
          enemyTotalTerritories: enemyDef.territoriesCount,
          enemyTerritoriesCleared: 0,
          status: 'in_progress',
          rewardCoins: 200,
          bonusAwarded: false,
          phase1JustCompleted: false,
        };
        contWarSessionRef.current = nextSession;
        setContWarSession(nextSession);
        setSave((prev) => ({
          ...prev,
          activeContinentWarSession: nextSession,
        }));

        const contDef = getContinentWarDef(pCont);
        const genLevel = generateContinentWarLevelConfig({
          continentId: pCont,
          phase: 'clearing_home_territory',
          isAr,
          seed: room.seed,
          playerCount: Math.max(2, Math.min(4, room.maxPlayers)),
        });
        const sortedIndices = genLevel.states
          .map((st, idx) => ({ idx, x: st.nodePos?.x ?? st.polygon[0]?.x ?? 0 }))
          .sort((a, b) => a.x - b.x)
          .map((e) => e.idx);
        const slotPickSet = new Map<number, number>();
        for (let slot = 0; slot < Math.max(2, Math.min(4, room.maxPlayers)); slot++) {
          const pickPos = Math.min(
            sortedIndices.length - 1,
            Math.floor((slot * sortedIndices.length) / Math.max(1, room.maxPlayers))
          );
          slotPickSet.set(sortedIndices[pickPos], slot);
        }
        const contLabel = isAr ? contDef.nameAr : contDef.nameEn;
        resolvedWatermark = `${contDef.emoji} ${contLabel} (${room.code})`;
        resolvedCountryCode = pCont.toUpperCase();
        level = {
          id: 1,
          name: `${contLabel} (${room.code})`,
          regionLabel: genLevel.regionLabel,
          reward: genLevel.reward,
          aiIntervalMin: genLevel.aiIntervalMin,
          aiIntervalMax: genLevel.aiIntervalMax,
          aiMultiChance: genLevel.aiMultiChance,
          states: genLevel.states.map((st, idx) => {
            const slotOwner = slotPickSet.get(idx);
            return {
              name: st.name,
              polygon: st.polygon,
              nodePos: st.nodePos,
              owner: slotOwner !== undefined ? slotToFaction(slotOwner, mySlot) : 'neutral',
              troops: slotOwner !== undefined ? 20 : st.troops,
            };
          }),
        };
      } else {
        level = {
          id: 1,
          name: `${isAr ? 'ساحة' : 'Arena'} ${room.code}`,
          regionLabel: `${playersLabel} · ${formatAreaKm2(room.mapAreaKm2)}`,
          reward: 200,
          aiIntervalMin: 1.5,
          aiIntervalMax: 2.5,
          aiMultiChance: 0.4,
          states: arena.map((a) => ({
            name: getLocalizedSectorName(a.name, isAr),
            polygon: a.polygon,
            nodePos: a.nodePos,
            owner:
              room.gameMode === 'boss'
                ? a.slotOwner >= 0 && humanSlots.has(a.slotOwner)
                  ? slotToFaction(a.slotOwner, mySlot)
                  : 'neutral'
                : slotToFaction(a.slotOwner, mySlot),
            troops: a.slotOwner >= 0 && resolvedMode === 'country_wars' ? 18 : a.troops,
          })),
        };
      }

      startMatchFromLevel({
        level,
        countryCode: resolvedCountryCode,
        watermark: resolvedWatermark,
        mode: resolvedMode,
        isMultiplayer: true,
        isMpHost: room.hostId === myClientId,
        mySlot,
        teamMap,
        activeAiFactions,
        bossFaction,
        factionCountries,
        roomSpeedMult,
      });
    },
    [isAr, lang, langMeta.bcp47, myClientId, save.countryCode, startMatchFromLevel]
  );

  const applyPowerupEffect = useCallback((kind: PowerupKind, isPlayerCaster: boolean, broadcast: boolean) => {
    const sim = simRef.current;
    if (!sim || sim.phase !== 'playing') return;
    if (isPlayerCaster) {
      if (sim.powerupCooldowns[kind] > 0) return;
      const cdMap: Record<PowerupKind, number> = { freeze: 18, rush: 16, shield: 20, sabotage: 24 };
      sim.powerupCooldowns[kind] = cdMap[kind];
      setPowerupCooldowns({ ...sim.powerupCooldowns });
      sound.playCaptureCartoon(true);
      if (broadcast && sim.isMultiplayer) {
        mpClient.sendPowerup(kind);
      }
    }
    if (replayRecorderRef.current && !replayRecorderRef.current.saved) {
      replayRecorderRef.current.events.push({
        t: Number(sim.elapsed.toFixed(1)),
        k: 'p',
        p: kind,
        me: isPlayerCaster ? 1 : 0,
      });
    }

    const isArSim = sim.lang === 'ar' || sim.lang === 'fa';
    if (kind === 'freeze') {
      if (isPlayerCaster) sim.powerups.freezeTimer = 5;
      else sim.powerups.enemyFreezeTimer = 5;
      showToast(
        isArSim
          ? isPlayerCaster
            ? 'تجميد نشط (5ث)!'
            : 'العدو فعّل التجميد!'
          : isPlayerCaster
          ? 'Freeze Active (5s)!'
          : 'Enemy triggered Freeze!'
      );
    } else if (kind === 'rush') {
      if (isPlayerCaster) sim.powerups.rushTimer = 8;
      showToast(
        isArSim
          ? isPlayerCaster
            ? 'اندفاع القوات +85% (8ث)!'
            : 'العدو فعّل الاندفاع!'
          : isPlayerCaster
          ? 'Troop Rush +85% (8s)!'
          : 'Enemy activated Rush!'
      );
    } else if (kind === 'shield') {
      if (isPlayerCaster) sim.powerups.shieldTimer = 10;
      showToast(
        isArSim
          ? isPlayerCaster
            ? 'الدرع الحديدي +55% دفاع (10ث)!'
            : 'العدو فعّل الدرع الحديدي!'
          : isPlayerCaster
          ? 'Iron Shield +55% Def (10s)!'
          : 'Enemy activated Iron Shield!'
      );
    } else if (kind === 'sabotage') {
      sound.playBalancedBoom();
      for (const st of sim.states) {
        if (st.owner === 'neutral') continue;
        const hitTarget = isPlayerCaster ? !areAllies(st.owner, 'player', sim.teamMap) : areAllies(st.owner, 'player', sim.teamMap);
        if (hitTarget) {
          st.troops = Math.max(1, Math.floor(st.troops * 0.7));
          st.springVel += 9;
          sim.strikeBlasts.push({
            x: st.x,
            y: st.y,
            radius: 45,
            color: '#EF4444',
            elapsed: 0,
            duration: 0.5,
          });
        }
      }
      showToast(
        isArSim
          ? isPlayerCaster
            ? 'تخريب: -30% من قوات العدو!'
            : 'تخريب قادم!'
          : isPlayerCaster
          ? 'Sabotage: -30% Enemy Troops!'
          : 'Incoming Sabotage!'
      );
    }
  }, [areAllies, showToast]);

  // Monitor Internet / Mobile Data connectivity + preload Ball Skins
  useEffect(() => {
    preloadAllBallSkinImages();
    const syncOnlineStatus = () => {
      const onlineNow = typeof navigator !== 'undefined' ? navigator.onLine : true;
      setIsOnline(onlineNow);
      if (onlineNow) {
        mpClient.connect();
        mpClient.listLanRooms();
      }
    };
    window.addEventListener('online', syncOnlineStatus);
    window.addEventListener('offline', syncOnlineStatus);
    return () => {
      window.removeEventListener('online', syncOnlineStatus);
      window.removeEventListener('offline', syncOnlineStatus);
    };
  }, []);

  // Connect WebSocket Multiplayer, Matchmaking, Turn-Based Voice Chat & Clan Wars
  useEffect(() => {
    mpClient.connect();
    mpClient.listLanRooms();
    mpClient.send({
      type: 'clan:list',
      playerName: save.playerName,
      avatarId: save.avatarId,
      frameId: save.frameId,
    });
  }, []);

  // Register live social presence whenever identity or friend list changes
  useEffect(() => {
    if (!myClientId) return;
    mpClient.registerPlayer({
      playerCode: save.playerCode,
      playerName:
        save.playerName === 'Commander' && isAr
          ? 'قائد ميداني'
          : save.playerName || (isAr ? 'قائد ميداني' : 'Commander'),
      countryCode: save.countryCode || 'EG',
      language: lang,
      avatarId: save.avatarId,
      frameId: save.frameId,
      friendCodes: save.friends.map((f) => f.playerCode),
    });
  }, [
    isAr,
    lang,
    myClientId,
    save.avatarId,
    save.countryCode,
    save.frameId,
    save.friends,
    save.playerCode,
    save.playerName,
  ]);

  useEffect(() => {
    mpClient.setCallbacks({
      onHello: ({
        clientId,
        weeklyContinent: cont,
        biWeeklyEndsAt: bwEnd,
        clans,
        onlineCount: cnt,
        onlinePlayers: list,
        leaderboard,
      }) => {
        setMyClientId(clientId);
        setWeeklyContinent(cont);
        if (bwEnd) setBiWeeklyEndsAt(bwEnd);
        setClanList(clans);
        setOnlineCount(cnt);
        setOnlinePlayers(list);
        if (leaderboard) setLeaderboardData(leaderboard);
        if (save.activeClanId) {
          const exists = clans.some((c) => c.id === save.activeClanId);
          if (exists) {
            mpClient.joinClan(save.activeClanId, save.playerName);
          } else {
            setActiveClanDetails(null);
            setSave((p) => ({ ...p, activeClanId: '', selectedClan: '' }));
          }
        }
      },
      onPresenceDirectory: ({ onlineCount: cnt, onlinePlayers: list }) => {
        setOnlineCount(cnt);
        setOnlinePlayers(list);
      },
      onFriendPendingSync: (requests) => {
        if (!requests || requests.length === 0) return;
        setSave((prev) => {
          const friendSet = new Set(prev.friends.map((f) => f.playerCode));
          const existingReq = new Set(prev.incomingFriendRequests.map((r) => r.playerCode));
          const additions = requests.filter(
            (r) => !friendSet.has(r.playerCode) && !existingReq.has(r.playerCode)
          );
          if (additions.length === 0) return prev;
          return {
            ...prev,
            incomingFriendRequests: [...prev.incomingFriendRequests, ...additions],
          };
        });
      },
      onFriendRequestReceived: (from) => {
        if (!from?.playerCode) return;
        setSave((prev) => {
          if (
            prev.friends.some((f) => f.playerCode === from.playerCode) ||
            prev.incomingFriendRequests.some((r) => r.playerCode === from.playerCode)
          ) {
            return prev;
          }
          return {
            ...prev,
            incomingFriendRequests: [...prev.incomingFriendRequests, from],
          };
        });
        showToast(isAr ? `طلب صداقة جديد من ${from.name}` : `Friend request from ${from.name}`);
      },
      onFriendAccepted: (friend) => {
        if (!friend?.playerCode) return;
        setSave((prev) => {
          const already = prev.friends.some((f) => f.playerCode === friend.playerCode);
          return {
            ...prev,
            friends: already
              ? prev.friends.map((f) => (f.playerCode === friend.playerCode ? friend : f))
              : [...prev.friends, friend],
            incomingFriendRequests: prev.incomingFriendRequests.filter(
              (r) => r.playerCode !== friend.playerCode
            ),
            outgoingFriendRequests: prev.outgoingFriendRequests.filter((c) => c !== friend.playerCode),
          };
        });
        showToast(isAr ? `أصبح ${friend.name} صديقك الآن!` : `${friend.name} is now your friend!`);
      },
      onFriendError: (err) => {
        showToast(err);
      },
      onDirectMessage: (message) => {
        if (!message?.id) return;
        const otherCode =
          message.fromPlayerCode === save.playerCode
            ? message.toPlayerCode
            : message.fromPlayerCode;
        setSave((prev) => {
          const existing = prev.dmThreads[otherCode] ?? [];
          if (existing.some((m) => m.id === message.id)) return prev;
          return {
            ...prev,
            dmThreads: {
              ...prev.dmThreads,
              [otherCode]: [...existing.slice(-79), message],
            },
          };
        });
      },
      onDmError: (err) => {
        showToast(err);
      },
      onRoomInviteReceived: (invite) => {
        setRoomInviteBanner(invite);
      },
      onRoomInviteSent: ({ targetPlayerCode, roomCode }) => {
        showToast(
          isAr
            ? `تم إرسال دعوة الغرفة ${roomCode} إلى ${targetPlayerCode}`
            : `Invited ${targetPlayerCode} to room ${roomCode}`
        );
      },
      onCountryWarsQueueStatus: ({ queuedCount }) => {
        setCwQueueCount(queuedCount);
      },
      onCountryWarsMatched: (room) => {
        setCwSearching(false);
        setCwQueueCount(0);
        setMpRoom(room);
        showToast(
          isAr
            ? `تمت مطابقة حرب الدول (${room.code})!`
            : `Country Wars Match Ready (${room.code})!`
        );
        if (room.hostId === mpClient.getClientId()) {
          mpClient.startRoom();
        }
      },
      onContinentWarsQueueStatus: ({ queuedCount }) => {
        setContWarQueueCount(queuedCount);
      },
      onContinentWarsMatched: (room) => {
        setContWarSearching(false);
        setContWarQueueCount(0);
        setMpRoom(room);
        showToast(
          isAr
            ? `تمت مطابقة حرب القارات (${room.code})! المحادثة الصوتية مفعّلة`
            : `Continent Wars Match Ready (${room.code})! Voice Chat Active`
        );
        if (room.hostId === mpClient.getClientId()) {
          mpClient.startRoom();
        }
      },
      onRoomState: (room) => {
        setMpRoom(room);
        if (room) {
          setVoiceSpeaker({ id: room.activeSpeakerId, name: room.activeSpeakerName });
        } else {
          setVoiceSpeaker({ id: null, name: null });
        }
      },
      onRoomStarted: (room) => {
        setMpRoom(room);
        setMatchSearching(false);
        setCwSearching(false);
        launchMultiplayerRoomMatch(room);
      },
      onLanRoomsDirectory: (rooms) => {
        setLanRooms(rooms);
      },
      onRoomError: (err) => {
        if (lang === 'ar' || lang === 'fa') {
          const arErrMap: Record<string, string> = {
            'Room code not found.': 'رمز الغرفة غير موجود.',
            'Match already in progress.': 'المباراة قيد التشغيل بالفعل.',
            'Room is full.': 'الغرفة ممتلئة.',
            'This LAN room requires the same Wi-Fi network.': 'تتطلب غرفة الشبكة المحلية الاتصال بنفس شبكة الواي فاي.',
            'Room requires the matching Wi-Fi network name.': 'يرجى إدخال اسم شبكة الواي فاي المطابق للغرفة.',
          };
          showToast(arErrMap[err] ?? err);
        } else {
          showToast(err);
        }
      },
      onMatchmakingStatus: (status) => {
        setMatchedQueueCount(status.matchedCount);
      },
      onMatchmakingMatched: ({ room }) => {
        setMatchSearching(false);
        setMpRoom(room);
        showToast(
          lang === 'ar' || lang === 'fa'
            ? `تمت المطابقة: ${room.players.length} لاعبين (${room.code})!`
            : `Matched ${room.players.length} Players (${room.code})!`
        );
      },
      onVoiceState: ({ activeSpeakerId, activeSpeakerName }) => {
        setVoiceSpeaker({ id: activeSpeakerId, name: activeSpeakerName });
      },
      onVoiceBusy: ({ activeSpeakerName }) => {
        showToast(
          lang === 'ar' || lang === 'fa'
            ? `القناة مشغولة (${activeSpeakerName})`
            : `Voice Busy · In Use (${activeSpeakerName})`
        );
      },
      onVoiceError: (err) => {
        showToast(
          lang === 'ar' || lang === 'fa'
            ? err.includes('Microphone')
              ? 'تعذر الوصول إلى الميكروفون.'
              : err.includes('bot') || err.includes('solo')
              ? 'المحادثة الصوتية معطّلة ضد البوتات وتعمل مع اللاعبين الحقيقيين فقط.'
              : err
            : err
        );
      },
      onRemoteDispatch: ({ slot, sourceIds, targetId }) => {
        const sim = simRef.current;
        if (!sim || sim.phase !== 'playing') return;
        const senderFaction = slotToFaction(slot, sim.mySlot);
        const dispatched: number[] = [];
        for (const sid of sourceIds) {
          const st = sim.states[sid];
          if (st && st.owner === senderFaction && st.troops > 0) {
            dispatchFromState(st, targetId);
            dispatched.push(sid);
          }
        }
        if (dispatched.length > 0 && replayRecorderRef.current && !replayRecorderRef.current.saved) {
          replayRecorderRef.current.events.push({
            t: Number(sim.elapsed.toFixed(1)),
            k: 'm',
            f: factionToReplayCode(senderFaction),
            s: dispatched,
            d: targetId,
          });
        }
      },
      onRemotePowerup: ({ powerup }) => {
        applyPowerupEffect(powerup, false, false);
      },
      onMapEventSpawn: ({ kind, seedRoll, duration }) => {
        spawnDynamicEventInSim(kind, seedRoll, duration);
      },
      onStateSnapshot: (remoteStates) => {
        const sim = simRef.current;
        if (!sim || sim.isMpHost || sim.phase !== 'playing') return;
        for (const rs of remoteStates) {
          const st = sim.states[rs.id];
          if (!st) continue;
          st.owner = slotToFaction(rs.slotOwner, sim.mySlot);
          st.troops = rs.troops;
        }
      },
      onClanDirectory: ({ weeklyContinent: cont, biWeeklyEndsAt: bwEnd, clans }) => {
        setWeeklyContinent(cont);
        if (bwEnd) setBiWeeklyEndsAt(bwEnd);
        setClanList(clans);
      },
      onClanJoined: ({ clan, clans }) => {
        setActiveClanDetails(clan);
        setClanList(clans);
        setSave((p) => ({ ...p, selectedClan: clan.name, activeClanId: clan.id }));
      },
      onClanLeft: ({ clans }) => {
        setActiveClanDetails(null);
        setClanList(clans);
        setSave((p) => ({ ...p, selectedClan: '', activeClanId: '' }));
        showToast(isAr ? 'تمت مغادرة العشيرة' : 'Left clan');
      },
      onClanKicked: ({ clanName, clans }) => {
        setActiveClanDetails(null);
        setClanList(clans);
        setSave((p) => ({ ...p, selectedClan: '', activeClanId: '' }));
        sound.playExplosionBoom(false);
        showToast(
          isAr
            ? `تمت إزالتك من عشيرة ${clanName}`
            : `You were removed from ${clanName}`
        );
      },
      onClanError: (err) => {
        showToast(err);
      },
      onClanCycleReward: (reward) => {
        setSave((p) => ({ ...p, coins: p.coins + reward.memberShare }));
        sound.playVictoryFanfare();
        showToast(
          isAr
            ? `مكافأة بطولة العشائر (#${reward.rank}): +${reward.memberShare.toLocaleString()} عملة!`
            : `Clan War Reward (#${reward.rank}): +${reward.memberShare.toLocaleString()} Coins (Equal Split)!`
        );
      },
      onClanMessage: ({ clanId, message }) => {
        setActiveClanDetails((cur) => {
          if (!cur || cur.id !== clanId) return cur;
          if (cur.messages.some((m) => m.id === message.id)) return cur;
          return { ...cur, messages: [...cur.messages.slice(-39), message] };
        });
      },
      onLeaderboardDirectory: (data) => {
        setLeaderboardData(data);
      },
      onLeaderboardCycleReward: (reward) => {
        setSave((p) => ({
          ...p,
          coins: p.coins + reward.coins,
          badgeCounts: {
            ...p.badgeCounts,
            [reward.badgeTier]: (p.badgeCounts[reward.badgeTier] ?? 0) + 1,
          },
        }));
        sound.playVictoryFanfare();
        showToast(
          isAr
            ? `مكافأة الترتيب العالمي (#${reward.rank}): +${reward.coins.toLocaleString()} عملة + وسام!`
            : `Global Rank #${reward.rank} Reward: +${reward.coins.toLocaleString()} Coins + Rank Badge!`
        );
      },
    });
  }, [
    applyPowerupEffect,
    isAr,
    lang,
    launchMultiplayerRoomMatch,
    save.activeClanId,
    save.avatarId,
    save.frameId,
    save.playerCode,
    save.playerName,
    showToast,
    spawnDynamicEventInSim,
  ]);

  // Coordinate projection (fullscreen camera centered on player)
  const toScreen = (lx: number, ly: number, v: typeof viewRef.current): Point => ({
    x: v.width * 0.5 + (lx - v.camX) * v.scale,
    y: v.height * 0.5 + (ly - v.camY) * v.scale,
  });

  const toLogical = (sx: number, sy: number, v: typeof viewRef.current): Point => ({
    x: v.camX + (sx - v.width * 0.5) / v.scale,
    y: v.camY + (sy - v.height * 0.5) / v.scale,
  });

  const spawnBurst = (
    particles: Particle[],
    x: number,
    y: number,
    color: string,
    count: number,
    speedMin: number,
    speedMax: number,
    rMin = 2.2,
    rMax = 5,
    life = 0.5
  ) => {
    const avail = MAX_PARTICLES - particles.length;
    const n = Math.min(count, Math.max(0, avail));
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        radius: rMin + Math.random() * (rMax - rMin),
        color,
        life,
        maxLife: life,
      });
    }
  };

  const dispatchFromState = (src: TerritoryState, targetId: number) => {
    if (src.id === targetId || src.troops <= 0) return;
    src.outgoing = {
      targetId,
      faction: src.owner,
      remaining: src.troops,
      cooldown: 0,
    };
    src.attackingTimer = 0.65;
    src.springVel += 5.5;
  };

  // Instant capture helper for Tactical Weapons & WMD Strikes
  const captureStateInstantly = useCallback(
    (
      sim: NonNullable<typeof simRef.current>,
      target: TerritoryState,
      attackerFaction: Faction = 'player',
      nextTroops?: number
    ) => {
      const oldOwner = target.owner;
      const oldCountry = sim.gameMode === 'country_wars' ? sim.factionCountries[oldOwner] : undefined;
      const atkCountry = sim.gameMode === 'country_wars' ? sim.factionCountries[attackerFaction] : undefined;
      const oldStyle = getResolvedFactionStyle(oldOwner, sim.paletteId, oldCountry);
      const uStyle = getResolvedFactionStyle(attackerFaction, sim.paletteId, atkCountry);
      target.owner = attackerFaction;
      target.troops = nextTroops ?? Math.max(12, Math.min(40, Math.ceil(target.troops * 0.6) + 8));
      target.regenTimer = 0;
      target.outgoing = null;
      target.isSiegeBastion = false;
      target.isBossCitadel = false;
      target.springVal = 0.36;
      target.springVel = 5;
      target.captureWave = {
        progress: 0,
        prevFill: oldStyle.fill,
        newFill: uStyle.fill,
      };
      sim.launchedBanners.push({
        x: target.x,
        y: target.y - 10,
        vx: (Math.random() > 0.5 ? 1 : -1) * (110 + Math.random() * 110),
        vy: -420 - Math.random() * 70,
        rot: 0,
        rotSpeed: (Math.random() > 0.5 ? 1 : -1) * 12,
        color: oldStyle.fill,
        life: 1.1,
        maxLife: 1.1,
      });
      if (attackerFaction === 'player' && oldOwner !== 'player') {
        sim.matchStats.territoriesCaptured += 1;
        if (oldOwner === 'neutral') sim.matchStats.neutralCaptures += 1;
        else sim.matchStats.enemyCaptures += 1;
      }
    },
    []
  );

  // Consume stored weapon charge first, otherwise deduct exact Coins price (usable in all modes)
  const consumeTacticalWeaponCost = useCallback(
    (weaponId: TacticalWeaponId): boolean => {
      const def = TACTICAL_WEAPONS.find((w) => w.id === weaponId);
      if (!def) return false;
      const charges = save.weaponCharges[weaponId] ?? 0;
      if (charges > 0) {
        setSave((prev) => ({
          ...prev,
          weaponCharges: {
            ...prev.weaponCharges,
            [weaponId]: Math.max(0, (prev.weaponCharges[weaponId] ?? 0) - 1),
          },
        }));
        return true;
      }
      if (save.coins >= def.costCoins) {
        setSave((prev) => ({
          ...prev,
          coins: prev.coins - def.costCoins,
        }));
        return true;
      }
      sound.playExplosionBoom(false);
      showToast(
        isAr ? `تحتاج ${def.costCoins} عملة لتشغيل ${def.nameAr}` : `Need ${def.costCoins} Coins for ${def.nameEn}`
      );
      return false;
    },
    [isAr, save.coins, save.weaponCharges, showToast]
  );

  const canAffordTacticalWeapon = useCallback(
    (weaponId: TacticalWeaponId): boolean => {
      const def = TACTICAL_WEAPONS.find((w) => w.id === weaponId);
      if (!def) return false;
      return (save.weaponCharges[weaponId] ?? 0) > 0 || save.coins >= def.costCoins;
    },
    [save.coins, save.weaponCharges]
  );

  const cancelArmedWeapon = useCallback(() => {
    const sim = simRef.current;
    if (sim) {
      sim.armedWeapon = null;
      sim.tripleTargets = [];
    }
    setArmedWeapon(null);
    setTripleTargets([]);
  }, []);

  const executeThunderboltOnState = useCallback(
    (target: TerritoryState) => {
      const sim = simRef.current;
      if (!sim || sim.phase !== 'playing') return;
      if (areAllies(target.owner, 'player', sim.teamMap)) {
        showToast(isAr ? 'اختر إقليماً معادياً أو محايداً!' : 'Select an enemy or neutral territory!');
        return;
      }
      if (!consumeTacticalWeaponCost('thunderbolt')) {
        cancelArmedWeapon();
        return;
      }
      sound.playThunderbolt();
      if (sim.shakeEnabled) sim.shakeTrauma = Math.max(sim.shakeTrauma, 0.85);

      const segs: Point[] = [];
      const topX = target.x + (Math.random() - 0.5) * 40;
      const topY = Math.max(10, target.y - 165);
      const steps = 6;
      for (let i = 0; i <= steps; i++) {
        const p = i / steps;
        const jx = i === 0 || i === steps ? 0 : (Math.random() - 0.5) * 28;
        segs.push({ x: topX + (target.x - topX) * p + jx, y: topY + (target.y - topY) * p });
      }
      sim.lightningStrikes.push({
        x: target.x,
        y: target.y,
        elapsed: 0,
        duration: 0.72,
        color: '#38BDF8',
        segments: segs,
      });
      sim.strikeBlasts.push({
        x: target.x,
        y: target.y,
        radius: 64,
        color: '#38BDF8',
        elapsed: 0,
        duration: 0.6,
      });
      spawnBurst(sim.particles, target.x, target.y, '#38BDF8', 16, 75, 220, 2.5, 5.2, 0.55);
      captureStateInstantly(sim, target, 'player', Math.max(14, Math.min(36, Math.ceil(target.troops * 0.6) + 10)));
      if (replayRecorderRef.current && !replayRecorderRef.current.saved) {
        replayRecorderRef.current.events.push({
          t: Number(sim.elapsed.toFixed(1)),
          k: 'w',
          w: 'thunderbolt',
          tgts: [target.id],
        });
      }
      cancelArmedWeapon();
      showToast(isAr ? `صاعقة البرق سيطرت على ${target.name}!` : `Thunderbolt captured ${target.name}!`);
    },
    [areAllies, cancelArmedWeapon, captureStateInstantly, consumeTacticalWeaponCost, isAr, showToast]
  );

  const launchTripleMissiles = useCallback(
    (targetIds: number[]) => {
      const sim = simRef.current;
      if (!sim || sim.phase !== 'playing' || targetIds.length === 0) return;
      if (!consumeTacticalWeaponCost('triple_missile')) {
        cancelArmedWeapon();
        return;
      }
      sound.playMissileLaunch();
      const playerStates = sim.states
        .filter((s) => s.owner === 'player')
        .sort((a, b) => b.troops - a.troops);
      const origin = playerStates[0] ?? sim.states[0];
      for (const tid of targetIds) {
        const tgt = sim.states[tid];
        if (!tgt) continue;
        const sx = origin.x;
        const sy = origin.y;
        const cx = (sx + tgt.x) * 0.5 + (Math.random() - 0.5) * 60;
        const cy = Math.max(24, Math.min(sy, tgt.y) - 95);
        sim.activeMissiles.push({
          sx,
          sy,
          tx: tgt.x,
          ty: tgt.y,
          cx,
          cy,
          elapsed: 0,
          duration: 0.78,
          targetId: tgt.id,
          isNuke: false,
          color: '#F97316',
        });
      }
      if (replayRecorderRef.current && !replayRecorderRef.current.saved) {
        replayRecorderRef.current.events.push({
          t: Number(sim.elapsed.toFixed(1)),
          k: 'w',
          w: 'triple_missile',
          tgts: [...targetIds],
        });
      }
      cancelArmedWeapon();
      showToast(isAr ? `تم إطلاق ${targetIds.length} صواريخ تكتيكية!` : `Launched ${targetIds.length} Triple Missiles!`);
    },
    [cancelArmedWeapon, consumeTacticalWeaponCost, isAr, showToast]
  );

  const executeTroopSurgeOnState = useCallback(
    (target: TerritoryState) => {
      const sim = simRef.current;
      if (!sim || sim.phase !== 'playing') return;
      if (!areAllies(target.owner, 'player', sim.teamMap)) {
        showToast(isAr ? 'اختر إقليماً تابعاً لك لتعزيز جنوده!' : 'Select one of your own territories!');
        return;
      }
      if (!consumeTacticalWeaponCost('troop_surge')) {
        cancelArmedWeapon();
        return;
      }
      sound.playSurgeBuff();
      target.troops = Math.min(999, Math.max(3, target.troops * 3));
      target.springVal = 0.45;
      target.springVel = 7;
      sim.surgeAuras.push({
        x: target.x,
        y: target.y,
        elapsed: 0,
        duration: 1.0,
        color: '#22C55E',
      });
      spawnBurst(sim.particles, target.x, target.y, '#4ADE80', 14, 60, 180, 2.5, 4.8, 0.55);
      if (replayRecorderRef.current && !replayRecorderRef.current.saved) {
        replayRecorderRef.current.events.push({
          t: Number(sim.elapsed.toFixed(1)),
          k: 'w',
          w: 'troop_surge',
          tgts: [target.id],
        });
      }
      cancelArmedWeapon();
      showToast(isAr ? `تضاعفت قوات ${target.name} ×3!` : `${target.name} Troops Tripled (×3)!`);
    },
    [areAllies, cancelArmedWeapon, consumeTacticalWeaponCost, isAr, showToast]
  );

  const launchMegaNukeAtColor = useCallback(
    (targetFaction: Faction) => {
      const sim = simRef.current;
      if (!sim || sim.phase !== 'playing') return;
      const victims = sim.states.filter((s) => s.owner === targetFaction);
      if (victims.length === 0) {
        setShowMegaNukeMenu(false);
        return;
      }
      if (!consumeTacticalWeaponCost('mega_nuke')) {
        setShowMegaNukeMenu(false);
        return;
      }
      sound.playMissileLaunch();
      window.setTimeout(() => sound.playNuclearDetonation(), 260);
      if (sim.shakeEnabled) sim.shakeTrauma = 1.0;

      // Eliminate enemy units of that color mid-transit
      for (const u of sim.units) {
        if (u.faction === targetFaction) u.alive = false;
      }

      const playerStates = sim.states
        .filter((s) => s.owner === 'player')
        .sort((a, b) => b.troops - a.troops);
      const origin = playerStates[0] ?? sim.states[0];
      for (const tgt of victims) {
        const sx = origin.x;
        const sy = origin.y;
        const cx = (sx + tgt.x) * 0.5;
        const cy = Math.max(20, Math.min(sy, tgt.y) - 110);
        sim.activeMissiles.push({
          sx,
          sy,
          tx: tgt.x,
          ty: tgt.y,
          cx,
          cy,
          elapsed: 0,
          duration: 0.92,
          targetId: tgt.id,
          isNuke: true,
          color: '#EF4444',
        });
      }
      if (replayRecorderRef.current && !replayRecorderRef.current.saved) {
        replayRecorderRef.current.events.push({
          t: Number(sim.elapsed.toFixed(1)),
          k: 'w',
          w: 'mega_nuke',
          tgts: victims.map((v) => v.id),
          f: factionToReplayCode(targetFaction),
        });
      }
      setShowMegaNukeMenu(false);
      const colorName = getFactionColorLabel(targetFaction, sim.paletteId, lang);
      showToast(
        isAr
          ? `قنبلة عملاقة تتجه لمسح أقاليم اللون ${colorName}!`
          : `Mega Nuke launched against all ${colorName} territories!`
      );
    },
    [consumeTacticalWeaponCost, isAr, lang, showToast]
  );

  const launchWmdNuclearBomb = useCallback(() => {
    const sim = simRef.current;
    if (!sim || sim.phase !== 'playing' || save.nukeCount <= 0) return;
    setSave((p) => ({ ...p, nukeCount: Math.max(0, p.nukeCount - 1) }));
    sound.playNuclearDetonation();
    if (sim.shakeEnabled) sim.shakeTrauma = 1.0;

    for (const u of sim.units) {
      if (!areAllies(u.faction, 'player', sim.teamMap)) u.alive = false;
    }
    const enemies = sim.states.filter((s) => s.owner !== 'neutral' && !areAllies(s.owner, 'player', sim.teamMap));
    for (const st of enemies) {
      captureStateInstantly(sim, st, 'player', 15);
      sim.megaNukeClouds.push({
        x: st.x,
        y: st.y,
        elapsed: 0,
        duration: 1.85,
        color: '#F97316',
      });
    }
    if (replayRecorderRef.current && !replayRecorderRef.current.saved) {
      replayRecorderRef.current.events.push({
        t: Number(sim.elapsed.toFixed(1)),
        k: 'w',
        w: 'wmd_nuke',
        tgts: enemies.map((st) => st.id),
      });
    }
    showToast(isAr ? 'تم إطلاق القنبلة النووية الكبرى (WMD)!' : 'Tier-100 Nuclear Bomb (WMD) Detonated!');
  }, [areAllies, captureStateInstantly, isAr, save.nukeCount, showToast]);

  const triggerTacticalWeapon = useCallback(
    (weaponId: TacticalWeaponId) => {
      sound.unlock();
      const sim = simRef.current;
      if (!sim || sim.phase !== 'playing') return;

      if (sim.armedWeapon === weaponId) {
        cancelArmedWeapon();
        return;
      }

      if (!canAffordTacticalWeapon(weaponId)) {
        const def = TACTICAL_WEAPONS.find((w) => w.id === weaponId);
        sound.playExplosionBoom(false);
        if (def) {
          showToast(
            isAr ? `تحتاج ${def.costCoins} عملة` : `Need ${def.costCoins} Coins`
          );
        }
        return;
      }

      if (weaponId === 'speed_boost') {
        if (!consumeTacticalWeaponCost('speed_boost')) return;
        sim.speedBoostTimer = 10;
        setSpeedBoostLeft(10);
        sound.playSurgeBuff();
        for (const st of sim.states) {
          if (st.owner === 'player') {
            sim.surgeAuras.push({ x: st.x, y: st.y, elapsed: 0, duration: 0.9, color: '#F59E0B' });
          }
        }
        if (replayRecorderRef.current && !replayRecorderRef.current.saved) {
          replayRecorderRef.current.events.push({
            t: Number(sim.elapsed.toFixed(1)),
            k: 'w',
            w: 'speed_boost',
            tgts: [],
          });
        }
        cancelArmedWeapon();
        showToast(isAr ? 'سرعة الجنود ×4 نشطة (10ث)!' : '4x Troop Speed Boost Active (10s)!');
        return;
      }

      if (weaponId === 'blizzard') {
        if (!consumeTacticalWeaponCost('blizzard')) return;
        sim.powerups.freezeTimer = Math.max(sim.powerups.freezeTimer, 7.0);
        sound.playBlizzardShatter();
        for (const st of sim.states) {
          if (st.owner !== 'neutral' && !areAllies(st.owner, 'player', sim.teamMap)) {
            sim.strikeBlasts.push({
              x: st.x,
              y: st.y,
              radius: 48,
              color: '#38BDF8',
              elapsed: 0,
              duration: 0.7,
            });
            spawnBurst(sim.particles, st.x, st.y, '#BAE6FD', 6, 40, 120, 2, 4.2, 0.55);
          }
        }
        if (replayRecorderRef.current && !replayRecorderRef.current.saved) {
          replayRecorderRef.current.events.push({
            t: Number(sim.elapsed.toFixed(1)),
            k: 'w',
            w: 'blizzard',
            tgts: [],
          });
        }
        cancelArmedWeapon();
        showToast(isAr ? 'عاصفة جليديه: تجمد جميع الأعداء (7ث)!' : 'Blizzard: All Enemies Frozen for 7s!');
        return;
      }

      if (weaponId === 'mega_nuke') {
        cancelArmedWeapon();
        setShowMegaNukeMenu(true);
        sound.playChainSelect(1);
        return;
      }

      // Target-selection weapons ('thunderbolt' | 'triple_missile' | 'troop_surge')
      sim.armedWeapon = weaponId;
      sim.tripleTargets = [];
      setArmedWeapon(weaponId);
      setTripleTargets([]);
      sound.playChainSelect(0);
    },
    [areAllies, canAffordTacticalWeapon, cancelArmedWeapon, consumeTacticalWeaponCost, isAr, showToast]
  );

  // ==========================================================================
  // 60 FPS GAME SIMULATION & CARTOON RENDER LOOP
  // ==========================================================================

  useEffect(() => {
    if (screen !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(300, window.innerWidth || rect.width);
      const h = Math.max(300, window.innerHeight || rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      const activeStates = simRef.current?.states ?? [];
      const prevCam = simRef.current
        ? {
            camX: viewRef.current.camX,
            camY: viewRef.current.camY,
            userZoom: viewRef.current.userZoom,
            manualCamera: viewRef.current.manualCamera,
          }
        : null;
      const nextView = buildFullscreenView(activeStates, w, h, prevCam);
      viewRef.current = nextView;
      bgCacheKeyRef.current = '';
      if (simRef.current) {
        simRef.current.view = nextView;
        for (const s of simRef.current.states) {
          const centerScr = toScreen(s.x, s.y, nextView);
          s.screenX = centerScr.x;
          s.screenY = centerScr.y;
          s.screenMaxRadius = s.maxPolyRadius * nextView.scale;
          s.screenPoly = s.polygon.map((pt) => toScreen(pt.x, pt.y, nextView));
        }
      }
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    window.addEventListener('orientationchange', updateCanvasSize);

    let rafId = 0;
    let lastTime = performance.now();
    let statsTimer = 0;

    // Smart & Entertaining AI
    const runAI = (faction: Faction, sim: NonNullable<typeof simRef.current>) => {
      const myStates = sim.states.filter((s) => s.owner === faction && s.troops >= 4);
      if (myStates.length === 0) return;

      const incomingFriendly: Record<number, number> = {};
      const incomingEnemy: Record<number, number> = {};
      for (const u of sim.units) {
        if (!u.alive) continue;
        if (areAllies(u.faction, faction, sim.teamMap)) {
          incomingFriendly[u.targetId] = (incomingFriendly[u.targetId] || 0) + 1;
        } else {
          incomingEnemy[u.targetId] = (incomingEnemy[u.targetId] || 0) + 1;
        }
      }

      // Panic reinforce threatened borders (or allies in team modes)
      const threatened = sim.states
        .filter((s) => areAllies(s.owner, faction, sim.teamMap) && (incomingEnemy[s.id] || 0) > s.troops * 0.55)
        .sort((a, b) => (incomingEnemy[b.id] || 0) - (incomingEnemy[a.id] || 0));

      if (threatened.length > 0 && Math.random() < 0.65) {
        const target = threatened[0];
        const donors = myStates.filter(
          (s) =>
            s.id !== target.id &&
            s.troops >= 7 &&
            (incomingEnemy[s.id] || 0) === 0 &&
            (s.neighbors.includes(target.id) || Math.hypot(s.x - target.x, s.y - target.y) < 320)
        );
        if (donors.length > 0) {
          donors.sort((a, b) => b.troops - a.troops);
          dispatchFromState(donors[0], target.id);
          if (replayRecorderRef.current && !replayRecorderRef.current.saved) {
            replayRecorderRef.current.events.push({
              t: Number(sim.elapsed.toFixed(1)),
              k: 'm',
              f: factionToReplayCode(faction),
              s: [donors[0].id],
              d: target.id,
            });
          }
          return;
        }
      }

      // Evaluate neutral & rival targets (never attack teammates!)
      let bestTarget: TerritoryState | null = null;
      let bestSources: TerritoryState[] = [];
      let bestScore = -Infinity;

      const playerOwnedCount = sim.states.filter((s) => s.owner === 'player').length;

      for (const target of sim.states) {
        if (areAllies(target.owner, faction, sim.teamMap)) continue;
        const effectiveDef =
          target.troops + (target.owner === 'neutral' ? 0 : 2) - (incomingFriendly[target.id] || 0);

        const nearbySources = myStates
          .filter((s) => s.neighbors.includes(target.id) || Math.hypot(s.x - target.x, s.y - target.y) < 330)
          .sort((a, b) => {
            const scoreA = Math.hypot(a.x - target.x, a.y - target.y) - a.troops * 7;
            const scoreB = Math.hypot(b.x - target.x, b.y - target.y) - b.troops * 7;
            return scoreA - scoreB;
          });

        if (nearbySources.length === 0) continue;

        const useMulti = nearbySources.length >= 2 && Math.random() < sim.level.aiMultiChance;
        const maxChain = useMulti ? Math.min(3, nearbySources.length) : 1;
        const chosen: TerritoryState[] = [];
        let power = 0;

        for (let k = 0; k < maxChain; k++) {
          const cand = nearbySources[k];
          if ((incomingEnemy[cand.id] || 0) > cand.troops * 0.45) continue;
          chosen.push(cand);
          power += cand.troops;
          if (!useMulti && power > effectiveDef * 1.2 + 3) break;
        }

        if (chosen.length === 0) continue;
        const req = target.owner === 'neutral' ? effectiveDef + 2 : effectiveDef * 1.15 + 3;
        if (power <= req) continue;

        const avgDist = chosen.reduce((sum, s) => sum + Math.hypot(s.x - target.x, s.y - target.y), 0) / chosen.length;
        const neutralBonus = target.owner === 'neutral' ? 14 : 7;
        const gangUpBonus = target.owner === 'player' && playerOwnedCount >= 4 ? 10 : 0;
        const score = (power - effectiveDef) * 2.1 + neutralBonus + gangUpBonus - avgDist * 0.04;

        if (score > bestScore) {
          bestScore = score;
          bestTarget = target;
          bestSources = chosen;
        }
      }

      if (bestTarget && bestSources.length > 0) {
        for (const src of bestSources) dispatchFromState(src, bestTarget.id);
        if (replayRecorderRef.current && !replayRecorderRef.current.saved) {
          replayRecorderRef.current.events.push({
            t: Number(sim.elapsed.toFixed(1)),
            k: 'm',
            f: factionToReplayCode(faction),
            s: bestSources.map((s) => s.id),
            d: bestTarget.id,
          });
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const sim = simRef.current;
      if (sim) {
        const {
          states,
          units,
          dustPuffs,
          launchedBanners,
          clapEffects,
          miniMushrooms,
          strikeBlasts,
          customCaptureFxs,
          mapEvents,
          particles,
          view,
        } = sim;

        // Pre-match tactical preparation countdown buffer (5s; paused during Country Wars VS intro)
        if (sim.phase === 'playing' && !cwVsIntroRef.current && preMatchCountdownRef.current > 0) {
          const prevWhole = Math.ceil(preMatchCountdownRef.current);
          preMatchCountdownRef.current = Math.max(0, preMatchCountdownRef.current - dt);
          const nextWhole = Math.ceil(preMatchCountdownRef.current);
          if (nextWhole !== prevWhole) {
            if (nextWhole > 0) {
              setPreMatchCountdown(nextWhole);
              sound.playChainSelect(5 - nextWhole);
            } else {
              setPreMatchCountdown(null);
              sound.playBoing();
            }
          }
        }

        const isPreMatchFrozen =
          sim.phase === 'playing' && (cwVsIntroRef.current || preMatchCountdownRef.current > 0);

        if (!isPreMatchFrozen) {
          sim.elapsed += dt;

          if (sim.shakeTrauma > 0) {
            sim.shakeTrauma = Math.max(0, sim.shakeTrauma - dt * 2.6);
          }

        // Update Power-up Cooldowns & Active Buff Timers
        for (const pKey of ['freeze', 'rush', 'shield', 'sabotage'] as PowerupKind[]) {
          if (sim.powerupCooldowns[pKey] > 0) {
            sim.powerupCooldowns[pKey] = Math.max(0, sim.powerupCooldowns[pKey] - dt);
          }
        }
        if (sim.powerups.freezeTimer > 0) sim.powerups.freezeTimer = Math.max(0, sim.powerups.freezeTimer - dt);
        if (sim.powerups.enemyFreezeTimer > 0) sim.powerups.enemyFreezeTimer = Math.max(0, sim.powerups.enemyFreezeTimer - dt);
        if (sim.powerups.rushTimer > 0) sim.powerups.rushTimer = Math.max(0, sim.powerups.rushTimer - dt);
        if (sim.powerups.shieldTimer > 0) sim.powerups.shieldTimer = Math.max(0, sim.powerups.shieldTimer - dt);
        if (sim.powerups.doubleCoinsTimer > 0) sim.powerups.doubleCoinsTimer = Math.max(0, sim.powerups.doubleCoinsTimer - dt);
        if (sim.speedBoostTimer > 0) sim.speedBoostTimer = Math.max(0, sim.speedBoostTimer - dt);

        // Update Tactical Weapon Active Missiles (Triple Missile & Mega Nuke splitting warheads)
        for (let i = sim.activeMissiles.length - 1; i >= 0; i--) {
          const m = sim.activeMissiles[i];
          m.elapsed += dt;
          const p = Math.min(1, m.elapsed / Math.max(0.1, m.duration));
          const inv = 1 - p;
          const mx = inv * inv * m.sx + 2 * inv * p * m.cx + p * p * m.tx;
          const my = inv * inv * m.sy + 2 * inv * p * m.cy + p * p * m.ty;
          if (Math.random() < 0.65) {
            spawnBurst(particles, mx, my, m.isNuke ? '#FACC15' : '#FB923C', 1, 15, 45, 2, 4, 0.35);
          }
          if (m.elapsed >= m.duration) {
            const tgt = states[m.targetId];
            if (tgt) {
              captureStateInstantly(sim, tgt, 'player', m.isNuke ? 16 : 14);
              strikeBlasts.push({
                x: tgt.x,
                y: tgt.y,
                radius: m.isNuke ? 92 : 66,
                color: m.isNuke ? '#EF4444' : '#F97316',
                elapsed: 0,
                duration: m.isNuke ? 0.85 : 0.62,
              });
              if (m.isNuke) {
                sim.megaNukeClouds.push({
                  x: tgt.x,
                  y: tgt.y,
                  elapsed: 0,
                  duration: 1.75,
                  color: '#F97316',
                });
              } else {
                miniMushrooms.push({
                  x: tgt.x,
                  y: tgt.y,
                  elapsed: 0,
                  duration: 1.15,
                  color: '#F97316',
                });
              }
              spawnBurst(particles, tgt.x, tgt.y, m.isNuke ? '#FACC15' : '#F97316', 12, 70, 200, 2.5, 5, 0.55);
            }
            if (!m.isNuke) sound.playExplosionBoom(true);
            if (sim.shakeEnabled) sim.shakeTrauma = Math.max(sim.shakeTrauma, m.isNuke ? 1.0 : 0.78);
            fastRemoveAt(sim.activeMissiles, i);
          }
        }

        // Boss Overlord Periodic Missile Strikes
        if (sim.phase === 'playing' && sim.gameMode === 'boss' && sim.bossFaction) {
          const bossAlive = states.some((st) => st.owner === sim.bossFaction);
          if (bossAlive && sim.powerups.freezeTimer <= 0) {
            sim.bossStrikeTimer -= dt;
            if (sim.bossStrikeTimer <= 0) {
              sim.bossStrikeTimer = 9.5;
              const playerTargets = states.filter((st) => areAllies(st.owner, 'player', sim.teamMap));
              const bossOrigin =
                states.find((st) => st.isBossCitadel && st.owner === sim.bossFaction) ??
                states.find((st) => st.owner === sim.bossFaction);
              if (playerTargets.length > 0 && bossOrigin) {
                const chosenTarget = playerTargets[Math.floor(Math.random() * playerTargets.length)];
                sim.bossStrikes.push({
                  id: sim.nextStrikeId++,
                  targetId: chosenTarget.id,
                  sx: bossOrigin.x,
                  sy: bossOrigin.y,
                  x: chosenTarget.x,
                  y: chosenTarget.y,
                  elapsed: 0,
                  warnDuration: 2.2,
                  blastRadius: 52,
                });
                sound.playFactionLaunch(sim.bossFaction);
              }
            }
          }
        }
        for (let i = sim.bossStrikes.length - 1; i >= 0; i--) {
          const ms = sim.bossStrikes[i];
          ms.elapsed += dt;
          if (ms.elapsed >= ms.warnDuration) {
            const tSt = states[ms.targetId];
            if (tSt && tSt.owner !== 'neutral') {
              const dmgRatio = sim.powerups.shieldTimer > 0 ? 0.12 : 0.35;
              const lost = Math.max(1, Math.floor(tSt.troops * dmgRatio));
              tSt.troops = Math.max(1, tSt.troops - lost);
              tSt.springVel += 12;
            }
            if (sim.shakeEnabled) sim.shakeTrauma = Math.max(sim.shakeTrauma, 0.72);
            sound.playBalancedBoom();
            strikeBlasts.push({
              x: ms.x,
              y: ms.y,
              radius: ms.blastRadius,
              color: '#EF4444',
              elapsed: 0,
              duration: 0.55,
            });
            spawnBurst(particles, ms.x, ms.y, '#EF4444', 12, 60, 180, 2.5, 4.8, 0.5);
            fastRemoveAt(sim.bossStrikes, i);
          }
        }

        // Compute incoming enemy threats per state
        const incomingThreatMap: Record<number, { count: number; nearestX: number; nearestY: number; nearestDist: number }> = {};
        for (const u of units) {
          if (!u.alive) continue;
          const tState = states[u.targetId];
          if (tState && !areAllies(u.faction, tState.owner, sim.teamMap)) {
            const d = Math.hypot(u.x - tState.x, u.y - tState.y);
            const cur = incomingThreatMap[u.targetId];
            if (!cur) {
              incomingThreatMap[u.targetId] = { count: 1, nearestX: u.x, nearestY: u.y, nearestDist: d };
            } else {
              cur.count++;
              if (d < cur.nearestDist) {
                cur.nearestDist = d;
                cur.nearestX = u.x;
                cur.nearestY = u.y;
              }
            }
          }
        }

        if (sim.phase === 'playing') {
          // Mode Timers: Blitz (60s countdown) & Survival (Wave escalation every 15s)
          if (sim.gameMode === 'blitz' && !sim.pendingEnd) {
            sim.blitzRemaining = Math.max(0, sim.blitzRemaining - dt);
            if (sim.blitzRemaining <= 0) {
              const curStats = computeStats(states, sim.level);
              const rivalMax = Math.max(
                curStats.enemy1,
                curStats.enemy2,
                curStats.enemy3,
                curStats.enemy4,
                curStats.enemy5
              );
              sim.pendingEnd = curStats.player >= rivalMax ? 'won' : 'lost';
              sim.endDelayTimer = 0.2;
            }
          }

          if (sim.gameMode === 'survival' && !sim.pendingEnd) {
            sim.survivalTimer -= dt;
            if (sim.survivalTimer <= 0) {
              sim.survivalWave += 1;
              sim.survivalTimer = 15;
              setSurvivalWaveNum(sim.survivalWave);
              const bonusTroops = 4 + sim.survivalWave * 2;
              let boosted = 0;
              for (const st of states) {
                if (st.owner !== 'neutral' && !areAllies(st.owner, 'player', sim.teamMap)) {
                  st.troops = Math.min(TROOP_SOFT_CAP, st.troops + bonusTroops);
                  st.springVel += 8;
                  boosted++;
                }
              }
              if (boosted === 0) {
                const neutralCand = states.find((st) => st.owner === 'neutral');
                if (neutralCand) {
                  neutralCand.owner = 'enemy1';
                  neutralCand.troops = 10 + sim.survivalWave * 3;
                }
              }
              const isArSim = sim.lang === 'ar' || sim.lang === 'fa';
              setActiveEventBanner(
                isArSim
                  ? `موجة البقاء ${sim.survivalWave} (+${bonusTroops} جندي للعدو)!`
                  : `Survival Wave ${sim.survivalWave} (+${bonusTroops} Enemy Troops)!`
              );
              sound.playFactionLaunch('enemy1');
            }
          }

          // Dynamic Map Events: local spawn in singleplayer (multiplayer spawns via server)
          if (!sim.isMultiplayer) {
            sim.mapEventTimer -= dt;
            if (sim.mapEventTimer <= 0) {
              sim.mapEventTimer = 11.5 + Math.random() * 4;
              const kinds: MapEventKind[] = ['vault', 'sandstorm', 'volcano', 'fortress'];
              const chosen = kinds[Math.floor(Math.random() * kinds.length)];
              spawnDynamicEventInSim(chosen, Math.random(), chosen === 'volcano' ? 2.4 : 15);
            }
          }

          for (let i = mapEvents.length - 1; i >= 0; i--) {
            const ev = mapEvents[i];
            ev.remaining -= dt;
            if (ev.kind === 'vault' && !ev.claimed) {
              const holder = states[ev.stateId];
              if (holder && holder.owner !== 'neutral') {
                ev.claimed = true;
                holder.troops = Math.min(TROOP_SOFT_CAP, holder.troops + 20);
                holder.springVel += 12;
                if (areAllies(holder.owner, 'player', sim.teamMap)) {
                  sim.powerups.doubleCoinsTimer = 15;
                  sound.playCoinChing(2);
                  showToast(
                    sim.lang === 'ar' || sim.lang === 'fa'
                      ? 'تم الاستيلاء على الخزينة: +20 جندي و 2x عملات (15ث)!'
                      : 'Golden Vault Claimed: +20 Troops & 2x Coins (15s)!'
                  );
                }
                fastRemoveAt(mapEvents, i);
                continue;
              }
            }
            if (ev.remaining <= 0) {
              fastRemoveAt(mapEvents, i);
            }
          }

          // 1. State updates: regen, spring physics, curved wave spawning
          for (const s of states) {
            const isEnemyFaction = s.owner !== 'neutral' && !areAllies(s.owner, 'player', sim.teamMap);
            const isPlayerFaction = areAllies(s.owner, 'player', sim.teamMap);
            const frozen =
              (isEnemyFaction && sim.powerups.freezeTimer > 0) ||
              (isPlayerFaction && sim.powerups.enemyFreezeTimer > 0);

            if (s.owner !== 'neutral' && s.troops < TROOP_SOFT_CAP && !frozen) {
              s.regenTimer += dt;
              while (s.regenTimer >= sim.regenInterval) {
                s.regenTimer -= sim.regenInterval;
                if (s.troops < TROOP_SOFT_CAP) s.troops += 1;
              }
            } else if (s.owner === 'neutral') {
              s.regenTimer = 0;
            }

            if (sim.elapsed - s.lastUnderAttackAt > 4.0) {
              s.siegePeakTroops = s.troops;
            }

            // Spring squash-and-stretch physics
            const kSpring = 240;
            const damping = 13;
            const accel = -kSpring * s.springVal - damping * s.springVel;
            s.springVel += accel * dt;
            s.springVal += s.springVel * dt;

            if (s.attackingTimer > 0) s.attackingTimer = Math.max(0, s.attackingTimer - dt);

            const threat = incomingThreatMap[s.id];
            s.underAttack = Boolean(threat && threat.count > 0 && (s.troops <= 12 || threat.count >= 3));
            if (s.underAttack) s.sweatTimer += dt;
            else s.sweatTimer = 0;

            if (s.captureWave) {
              s.captureWave.progress += dt * 2.5;
              if (s.captureWave.progress >= 1) s.captureWave = null;
            }

            // Spawn curved-arc marching waves
            if (s.outgoing && !frozen) {
              const out = s.outgoing;
              if (s.owner !== out.faction || s.troops <= 0 || out.remaining <= 0) {
                s.outgoing = null;
              } else {
                out.cooldown -= dt;
                if (out.cooldown <= 0) {
                  out.cooldown = WAVE_INTERVAL;
                  const target = states[out.targetId];
                  if (target) {
                    const waveWidth = out.remaining >= 6 ? 3 : out.remaining >= 2 ? 2 : 1;
                    const spawnCount = Math.min(waveWidth, out.remaining, s.troops);
                    if (spawnCount > 0) {
                      s.troops -= spawnCount;
                      out.remaining -= spawnCount;
                      s.attackingTimer = 0.25;

                      const dx = target.x - s.x;
                      const dy = target.y - s.y;
                      const dist = Math.hypot(dx, dy) || 1;
                      const ux = dx / dist;
                      const uy = dy / dist;
                      const px = -uy;
                      const py = ux;

                      const arcSpreads =
                        spawnCount === 3 ? [-24, 0, 24] : spawnCount === 2 ? [-14, 14] : [0];
                      const startOffsets =
                        spawnCount === 3 ? [-8, 0, 8] : spawnCount === 2 ? [-5, 5] : [0];

                      const unitSpeed = BASE_UNIT_SPEED * sim.speedMult;
                      const tSpeed = unitSpeed / Math.max(40, dist);

                      for (let k = 0; k < spawnCount; k++) {
                        const sx = s.x + ux * 15 + px * startOffsets[k];
                        const sy = s.y + uy * 15 + py * startOffsets[k];
                        const tx = target.x - ux * 14 + px * (startOffsets[k] * 0.6);
                        const ty = target.y - uy * 14 + py * (startOffsets[k] * 0.6);
                        const curveBias = Math.min(42, dist * 0.14) + arcSpreads[k];
                        const cx = (sx + tx) * 0.5 + px * curveBias;
                        const cy = (sy + ty) * 0.5 + py * curveBias;

                        units.push({
                          id: sim.nextUnitId++,
                          faction: s.owner,
                          sx,
                          sy,
                          cx,
                          cy,
                          tx,
                          ty,
                          x: sx,
                          y: sy,
                          angle: Math.atan2(uy, ux),
                          t: 0,
                          tSpeed,
                          hopPhase: Math.random() * Math.PI * 2,
                          targetId: target.id,
                          alive: true,
                        });
                      }
                      if (s.owner === 'player') {
                        sound.playTroopPew();
                      } else {
                        sound.playFactionLaunch(s.owner);
                      }
                    }
                  }
                  if (out.remaining <= 0 || s.troops <= 0) s.outgoing = null;
                }
              }
            }
          }

          // 2. Move Soldiers along Curved Bezier Arcs (applying Rush, 4x Speed Boost, Freeze, Portals & Sandstorm)
          for (const u of units) {
            if (!u.alive) continue;
            const unitIsEnemy = !areAllies(u.faction, 'player', sim.teamMap);
            if ((unitIsEnemy && sim.powerups.freezeTimer > 0) || (!unitIsEnemy && sim.powerups.enemyFreezeTimer > 0)) {
              continue;
            }
            let moveMult = u.faction === 'player' && sim.powerups.rushTimer > 0 ? 1.85 : 1.0;
            if (u.faction === 'player' && sim.speedBoostTimer > 0) {
              moveMult *= 4.0;
            }
            for (const ev of mapEvents) {
              if (ev.kind === 'sandstorm' && Math.hypot(u.x - ev.x, u.y - ev.y) <= ev.radius) {
                moveMult *= 0.5;
                break;
              }
            }
            u.t += u.tSpeed * moveMult * dt;
            u.hopPhase += dt * 19;

            // Teleport Portal Warp Check
            if (!u.teleported && u.t < 0.88 && sim.portals.length > 0) {
              for (const portal of sim.portals) {
                const hitA = Math.hypot(u.x - portal.ax, u.y - portal.ay) < 22;
                const hitB = Math.hypot(u.x - portal.bx, u.y - portal.by) < 22;
                if (hitA || hitB) {
                  const exitX = hitA ? portal.bx : portal.ax;
                  const exitY = hitA ? portal.by : portal.ay;
                  u.teleported = true;
                  u.sx = exitX;
                  u.sy = exitY;
                  u.cx = (exitX + u.tx) * 0.5;
                  u.cy = (exitY + u.ty) * 0.5;
                  u.x = exitX;
                  u.y = exitY;
                  u.t = 0.06;
                  const remDist = Math.max(40, Math.hypot(u.tx - exitX, u.ty - exitY));
                  u.tSpeed = (BASE_UNIT_SPEED * sim.speedMult) / remDist;
                  spawnBurst(particles, hitA ? portal.ax : portal.bx, hitA ? portal.ay : portal.by, '#22D3EE', 4, 35, 95, 2, 3.8, 0.35);
                  spawnBurst(particles, exitX, exitY, '#A855F7', 4, 35, 95, 2, 3.8, 0.35);
                  break;
                }
              }
            }

            if (u.t >= 1) {
              u.alive = false;
              const target = states[u.targetId];
              if (!target) continue;

              target.springVel += 11.5;
              const uCountry = sim.gameMode === 'country_wars' ? sim.factionCountries[u.faction] : undefined;
              const uStyle = getResolvedFactionStyle(u.faction, sim.paletteId, uCountry);

              if (areAllies(u.faction, target.owner, sim.teamMap)) {
                target.troops += 1;
                if (u.faction === 'player') sound.playFriendlyBubble();
                spawnBurst(particles, target.x, target.y, uStyle.fillLight, 2, 30, 75, 2, 3.5, 0.25);
              } else {
                const hasFortressEvent = mapEvents.some((ev) => ev.kind === 'fortress' && ev.stateId === target.id);
                const siegeArmor = target.isSiegeBastion || target.isBossCitadel ? 30 : 0;
                const effectiveArmor =
                  (target.owner === 'player' ? sim.defenseArmorPct : 0) +
                  (target.owner === 'player' && sim.powerups.shieldTimer > 0 ? 55 : 0) +
                  (hasFortressEvent ? 45 : 0) +
                  siegeArmor;
                const blockedByArmor = effectiveArmor > 0 && Math.random() * 100 < Math.min(85, effectiveArmor);

                const unitDmg = u.power ?? 1;
                target.siegePeakTroops = Math.max(target.siegePeakTroops, target.troops);
                target.lastUnderAttackAt = sim.elapsed;
                if (!blockedByArmor) {
                  target.troops -= unitDmg;
                  if (areAllies(u.faction, 'player', sim.teamMap)) {
                    sim.matchStats.troopsDefeated += unitDmg;
                  }
                }

                if (u.faction === 'player' || target.owner === 'player') {
                  sound.playExplosionBoom(false);
                }
                spawnBurst(
                  particles,
                  target.x,
                  target.y,
                  blockedByArmor ? '#E0F2FE' : uStyle.fill,
                  2,
                  40,
                  105,
                  2,
                  4.0,
                  0.28
                );

                if (target.troops < 0) {
                  const oldOwner = target.owner;
                  const oldCountry = sim.gameMode === 'country_wars' ? sim.factionCountries[oldOwner] : undefined;
                  const oldStyle = getResolvedFactionStyle(oldOwner, sim.paletteId, oldCountry);
                  target.owner = u.faction;
                  target.troops = Math.abs(target.troops);
                  target.regenTimer = 0;
                  target.outgoing = null;
                  target.isSiegeBastion = false;
                  target.isBossCitadel = false;
                  target.springVal = 0.32;
                  target.springVel = 4;

                  target.captureWave = {
                    progress: 0,
                    prevFill: oldStyle.fill,
                    newFill: uStyle.fill,
                  };

                  launchedBanners.push({
                    x: target.x,
                    y: target.y - 10,
                    vx: (Math.random() > 0.5 ? 1 : -1) * (110 + Math.random() * 120),
                    vy: -430 - Math.random() * 80,
                    rot: 0,
                    rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 6),
                    color: oldStyle.fill,
                    life: 1.15,
                    maxLife: 1.15,
                  });

                  if (u.faction === 'player') {
                    sim.matchStats.territoriesCaptured += 1;
                    if (oldOwner === 'neutral') sim.matchStats.neutralCaptures += 1;
                    else sim.matchStats.enemyCaptures += 1;

                    // Custom Equipped Capture FX Skin!
                    if (sim.captureFx !== 'default_burst') {
                      customCaptureFxs.push({
                        kind: sim.captureFx,
                        x: target.x,
                        y: target.y,
                        elapsed: 0,
                        duration: 1.05,
                        color: uStyle.fill,
                      });
                    }
                  }

                  if (oldOwner === 'neutral') {
                    clapEffects.push({
                      x: target.x,
                      y: target.y - NODE_RADIUS - 14,
                      elapsed: 0,
                      duration: 1.15,
                    });
                    sound.playApplause();
                    if (u.faction === 'player') {
                      sound.playCaptureCartoon(true);
                    }
                  } else {
                    miniMushrooms.push({
                      x: target.x,
                      y: target.y,
                      elapsed: 0,
                      duration: 1.25,
                      color: uStyle.fill,
                    });
                    sound.playBalancedBoom();
                    if (u.faction !== 'player') {
                      sound.playFactionCapture(u.faction, true);
                    }
                  }

                  if (sim.shakeEnabled && target.siegePeakTroops > 22) {
                    sim.shakeTrauma = 1.0;
                  }
                  target.siegePeakTroops = target.troops;

                  const confetti = [uStyle.fill, '#FFFFFF', '#FFCA28', '#22C55E'];
                  for (let c = 0; c < 14; c++) {
                    spawnBurst(particles, target.x, target.y, confetti[c % confetti.length], 1, 75, 220, 2.8, 5.5, 0.6);
                  }
                }
              }
            } else {
              const inv = 1 - u.t;
              const nx = inv * inv * u.sx + 2 * inv * u.t * u.cx + u.t * u.t * u.tx;
              const ny = inv * inv * u.sy + 2 * inv * u.t * u.cy + u.t * u.t * u.ty;
              const dx = 2 * inv * (u.cx - u.sx) + 2 * u.t * (u.tx - u.cx);
              const dy = 2 * inv * (u.cy - u.sy) + 2 * u.t * (u.ty - u.cy);
              u.x = nx;
              u.y = ny;
              u.angle = Math.atan2(dy, dx);
            }
          }

          // 3. Mid-Air Dust-Cloud Collisions (AABB pre-check + allies never clash!)
          const colR2 = COLLISION_RADIUS * COLLISION_RADIUS;
          for (let i = 0; i < units.length; i++) {
            const a = units[i];
            if (!a.alive) continue;
            for (let j = i + 1; j < units.length; j++) {
              const b = units[j];
              if (!b.alive) continue;
              const dx = a.x - b.x;
              if (dx > COLLISION_RADIUS || dx < -COLLISION_RADIUS) continue;
              const dy = a.y - b.y;
              if (dy > COLLISION_RADIUS || dy < -COLLISION_RADIUS) continue;
              if (areAllies(a.faction, b.faction, sim.teamMap)) continue;
              if (dx * dx + dy * dy <= colR2) {
                a.alive = false;
                b.alive = false;
                if (areAllies(a.faction, 'player', sim.teamMap) || areAllies(b.faction, 'player', sim.teamMap)) {
                  sim.matchStats.troopsDefeated += 1;
                }
                const mx = (a.x + b.x) * 0.5;
                const my = (a.y + b.y) * 0.5;

                dustPuffs.push({
                  x: mx,
                  y: my,
                  life: 0.36,
                  maxLife: 0.36,
                  stars: [
                    { angle: Math.random() * 1.5, dist: 16, size: 4.5, color: '#FFCA28' },
                    { angle: 2.1 + Math.random(), dist: 18, size: 4, color: '#FFFFFF' },
                    { angle: 4.2 + Math.random(), dist: 15, size: 4, color: '#38A3FF' },
                  ],
                });
                sound.playCorkPop();
                break;
              }
            }
          }

          for (let i = units.length - 1; i >= 0; i--) {
            if (!units[i].alive) fastRemoveAt(units, i);
          }

          // 4. AI Opponents (up to 5 AI factions, respecting Freeze power-up & multiplayer human slots)
          if (sim.powerups.freezeTimer <= 0) {
            for (const f of sim.activeAiFactions) {
              sim.aiTimers[f] -= dt;
              if (sim.aiTimers[f] <= 0) {
                const span = sim.level.aiIntervalMax - sim.level.aiIntervalMin;
                sim.aiTimers[f] = sim.level.aiIntervalMin + Math.random() * span;
                runAI(f, sim);
              }
            }
          }

          // Host Multiplayer Snapshot Sync every 0.75s
          if (sim.isMultiplayer && sim.isMpHost) {
            sim.snapshotTimer += dt;
            if (sim.snapshotTimer >= 0.75) {
              sim.snapshotTimer = 0;
              mpClient.sendSnapshot(
                states.map((s) => ({
                  id: s.id,
                  slotOwner: factionToSlot(s.owner, sim.mySlot),
                  troops: s.troops,
                }))
              );
            }
          }

          // 5. Throttled & Diffed HUD stats (every 200ms) + Win/Loss evaluation
          statsTimer += dt;
          if (statsTimer >= 0.2) {
            statsTimer = 0;
            const nextStats = computeStats(states, sim.level);
            const statsKey = `${nextStats.player}_${nextStats.enemy1}_${nextStats.enemy2}_${nextStats.enemy3}_${nextStats.enemy4}_${nextStats.enemy5}_${nextStats.neutral}`;
            if (lastHudRef.current.statsKey !== statsKey) {
              lastHudRef.current.statsKey = statsKey;
              setControlsStats(nextStats);
            }
            const nextBlitz = Math.ceil(sim.blitzRemaining);
            if (lastHudRef.current.blitz !== nextBlitz) {
              lastHudRef.current.blitz = nextBlitz;
              setBlitzSecondsLeft(nextBlitz);
            }
            const cFreeze = Math.ceil(sim.powerupCooldowns.freeze);
            const cRush = Math.ceil(sim.powerupCooldowns.rush);
            const cShield = Math.ceil(sim.powerupCooldowns.shield);
            const cSabo = Math.ceil(sim.powerupCooldowns.sabotage);
            const cdKey = `${cFreeze}_${cRush}_${cShield}_${cSabo}`;
            if (lastHudRef.current.cdKey !== cdKey) {
              lastHudRef.current.cdKey = cdKey;
              setPowerupCooldowns({ freeze: cFreeze, rush: cRush, shield: cShield, sabotage: cSabo });
            }
            const bFreeze = Math.ceil(sim.powerups.freezeTimer);
            const bRush = Math.ceil(sim.powerups.rushTimer);
            const bShield = Math.ceil(sim.powerups.shieldTimer);
            const bCoins = Math.ceil(sim.powerups.doubleCoinsTimer);
            const buffKey = `${bFreeze}_${bRush}_${bShield}_${bCoins}`;
            if (lastHudRef.current.buffKey !== buffKey) {
              lastHudRef.current.buffKey = buffKey;
              setActiveBuffs({ freeze: bFreeze, rush: bRush, shield: bShield, doubleCoins: bCoins });
            }
            const nextSpeedBoost = Math.ceil(sim.speedBoostTimer);
            if (lastHudRef.current.speedBoost !== nextSpeedBoost) {
              lastHudRef.current.speedBoost = nextSpeedBoost;
              setSpeedBoostLeft(nextSpeedBoost);
            }
          }

          const pStates = states.filter((s) => areAllies(s.owner, 'player', sim.teamMap)).length;
          const pUnits = units.filter((u) => areAllies(u.faction, 'player', sim.teamMap)).length;
          const eStates = states.filter((s) => s.owner !== 'neutral' && !areAllies(s.owner, 'player', sim.teamMap)).length;
          const eUnits = units.filter((u) => !areAllies(u.faction, 'player', sim.teamMap)).length;
          const remainingBastions =
            sim.gameMode === 'siege'
              ? states.filter((s) => s.isSiegeBastion && !areAllies(s.owner, 'player', sim.teamMap)).length
              : 1;
          const remainingBossCitadels =
            sim.gameMode === 'boss'
              ? states.filter((s) => s.isBossCitadel && !areAllies(s.owner, 'player', sim.teamMap)).length
              : 1;

          // Record lightweight state checkpoint every 2.5s for instant replay scrubbing
          const rec = replayRecorderRef.current;
          if (rec && !rec.saved && sim.elapsed - rec.lastCheckpointAt >= 2.5) {
            rec.lastCheckpointAt = sim.elapsed;
            rec.checkpoints.push({
              t: Number(sim.elapsed.toFixed(1)),
              s: states.map((st) => [factionToReplayCode(st.owner), Math.round(st.troops)]),
            });
          }

          if (!sim.pendingEnd) {
            // Defeating all enemy factions/bases immediately ends the match without forcing neutral capture
            const enemiesDefeated = eStates === 0 && eUnits === 0 && pStates > 0;
            const siegeWon = sim.gameMode === 'siege' && remainingBastions === 0 && pStates > 0;
            const bossWon = sim.gameMode === 'boss' && remainingBossCitadels === 0 && pStates > 0;
            if (enemiesDefeated || siegeWon || bossWon) {
              sim.pendingEnd = 'won';
              sim.endDelayTimer = 0.55;
            } else if (pStates === 0 && pUnits === 0) {
              sim.pendingEnd = 'lost';
              sim.endDelayTimer = 0.45;
            }
          } else {
            sim.endDelayTimer -= dt;
            if (sim.endDelayTimer <= 0) {
              sim.phase = sim.pendingEnd;
              setControlsStats(computeStats(states, sim.level));
              const recapCaptured = Math.max(
                1,
                sim.matchStats.territoriesCaptured ||
                  states.filter((st) => areAllies(st.owner, 'player', sim.teamMap)).length
              );
              const recapDefeated = sim.matchStats.troopsDefeated;
              flushMatchStatsToSave();
              setPhase(sim.pendingEnd);
              if (sim.pendingEnd === 'won') {
                const durSec = Math.max(1, Math.round(sim.elapsed));
                const rank: 'S' | 'A' | 'B' = durSec <= 45 ? 'S' : durSec <= 90 ? 'A' : 'B';
                setVictoryRecap({
                  territoriesCaptured: recapCaptured,
                  troopsDefeated: recapDefeated,
                  durationSec: durSec,
                  rank,
                  modeLabel: sim.gameMode,
                  mapLabel: sim.countryNameWatermark || sim.level.name,
                });
                const rec = replayRecorderRef.current;
                if (rec && !rec.saved) {
                  rec.saved = true;
                  rec.checkpoints.push({
                    t: Number(sim.elapsed.toFixed(1)),
                    s: states.map((st) => [factionToReplayCode(st.owner), Math.round(st.troops)]),
                  });
                  const exactDurSec = Math.max(1, Number(sim.elapsed.toFixed(1)));
                  const replayObj: MatchReplayFile = {
                    v: 1,
                    id: rec.id,
                    createdAt: Date.now(),
                    mapLabel: rec.mapLabel,
                    countryCode: rec.countryCode,
                    gameMode: rec.gameMode,
                    paletteId: rec.paletteId,
                    troopSkinId: rec.troopSkinId,
                    ballSkinId: rec.ballSkinId,
                    factionCountries: rec.factionCountries,
                    teamMap: rec.teamMap,
                    durationSec: exactDurSec,
                    rank,
                    territoriesCaptured: recapCaptured,
                    troopsDefeated: recapDefeated,
                    speedMult: rec.speedMult,
                    regenInterval: rec.regenInterval,
                    defenseArmorPct: rec.defenseArmorPct,
                    portals: rec.portals,
                    initialStates: rec.initialStates,
                    events: rec.events,
                    checkpoints: rec.checkpoints,
                  };
                  setSavedReplays(saveMatchReplay(replayObj));
                  setLastVictoryReplayId(replayObj.id);
                }
                if (sim.gameMode === 'country_wars' && !sim.isMultiplayer && cwSeriesRef.current?.active) {
                  const curSeries = cwSeriesRef.current;
                  const nextPlayerWins = curSeries.playerWins + 1;
                  const seriesWonNow = nextPlayerWins >= 2;
                  const awardBonus = seriesWonNow && !curSeries.bonusAwarded;
                  const updatedSeries = {
                    ...curSeries,
                    playerWins: nextPlayerWins,
                    seriesStatus: (seriesWonNow ? 'won' : 'playing') as 'playing' | 'won' | 'lost',
                    bonusAwarded: curSeries.bonusAwarded || awardBonus,
                  };
                  cwSeriesRef.current = updatedSeries;
                  setCwSeries(updatedSeries);
                  if (awardBonus) {
                    setSave((prev) => ({
                      ...prev,
                      coins: prev.coins + 2000,
                      playerScore: prev.playerScore + 250,
                    }));
                    showToast(
                      isAr
                        ? `🏆 بطل سلسلة حرب الدول (${nextPlayerWins}-${curSeries.opponentWins})! +2,000 عملة مكافأة!`
                        : `🏆 Series Champion (${nextPlayerWins}-${curSeries.opponentWins})! +2,000 Coins Bonus!`
                    );
                  }
                }
                if (sim.gameMode === 'continent_wars' && contWarSessionRef.current?.active) {
                  const curCw = contWarSessionRef.current;
                  const homeDef = getContinentWarDef(curCw.playerContinent);
                  const rivalDef = getContinentWarDef(curCw.enemyContinent);
                  let updatedCw: ContinentWarSessionState;

                  if (curCw.phase === 'clearing_home_territory') {
                    const nextHome = Math.min(curCw.homeTotalTerritories, curCw.homeTerritoriesCleared + 1);
                    const phase1Done = nextHome >= curCw.homeTotalTerritories;
                    updatedCw = {
                      ...curCw,
                      homeTerritoriesCleared: nextHome,
                      phase: phase1Done ? 'invading_rival_continent' : 'clearing_home_territory',
                      phase1JustCompleted: phase1Done,
                      status: 'in_progress',
                      rewardCoins: 200,
                    };
                    if (phase1Done) {
                      showToast(
                        isAr
                          ? `لقد سيطرت على قاره بأكملها (${homeDef.nameAr})، انتقل لسيطرة على القاره الأخرى (${rivalDef.nameAr})!`
                          : `You conquered an entire continent (${homeDef.nameEn})! Advance to conquer ${rivalDef.nameEn}!`
                      );
                    }
                  } else {
                    const nextEnemy = Math.min(curCw.enemyTotalTerritories, curCw.enemyTerritoriesCleared + 1);
                    const warComplete = nextEnemy >= curCw.enemyTotalTerritories;
                    updatedCw = {
                      ...curCw,
                      enemyTerritoriesCleared: nextEnemy,
                      phase1JustCompleted: false,
                      status: warComplete ? 'victory' : 'in_progress',
                      bonusAwarded: warComplete,
                      rewardCoins: 200,
                    };
                    if (warComplete) {
                      showToast(
                        isAr
                          ? 'انتصار أسطوري! لقد أتممت غزو القارتين بنجاح! يمكنك بدء حرب قارية جديدة متى شئت.'
                          : 'Legendary Victory! You conquered both continents! Start a new Continent War anytime.'
                      );
                    }
                  }

                  contWarSessionRef.current = updatedCw;
                  setContWarSession(updatedCw);
                  setSave((prev) => ({
                    ...prev,
                    activeContinentWarSession: updatedCw.status === 'victory' ? null : updatedCw,
                  }));
                }
                sound.playVictoryFanfare();
                if (save.activeClanId) {
                  mpClient.reportClanVictoryPoints(sim.isMultiplayer ? 50 : 25);
                }
                const confettiColors = ['#38A3FF', '#FFCA28', '#22C55E', '#FF5252', '#AB47BC', '#FB8C00', '#FFFFFF'];
                const spanW = (view.width * 0.72) / Math.max(0.5, view.scale);
                const spanH = (view.height * 0.58) / Math.max(0.5, view.scale);
                for (let c = 0; c < 48; c++) {
                  spawnBurst(
                    particles,
                    view.camX + (Math.random() - 0.5) * spanW,
                    view.camY + (Math.random() - 0.5) * spanH,
                    confettiColors[c % confettiColors.length],
                    1,
                    80,
                    290,
                    3,
                    6.2,
                    1.4
                  );
                }
              } else {
                if (sim.gameMode === 'country_wars' && !sim.isMultiplayer && cwSeriesRef.current?.active) {
                  const curSeries = cwSeriesRef.current;
                  const nextOppWins = curSeries.opponentWins + 1;
                  const seriesLostNow = nextOppWins >= 2;
                  const updatedSeries = {
                    ...curSeries,
                    opponentWins: nextOppWins,
                    seriesStatus: (seriesLostNow ? 'lost' : 'playing') as 'playing' | 'won' | 'lost',
                  };
                  cwSeriesRef.current = updatedSeries;
                  setCwSeries(updatedSeries);
                }
                if (sim.gameMode === 'continent_wars' && contWarSessionRef.current?.active) {
                  const updatedCw: ContinentWarSessionState = {
                    ...contWarSessionRef.current,
                    status: 'lost',
                    phase1JustCompleted: false,
                  };
                  contWarSessionRef.current = updatedCw;
                  setContWarSession(updatedCw);
                }
                sound.playSadTrombone();
              }
            }
          }
        }

        // Update VFX entities with O(1) swap-and-pop removal
        for (let i = dustPuffs.length - 1; i >= 0; i--) {
          dustPuffs[i].life -= dt;
          if (dustPuffs[i].life <= 0) fastRemoveAt(dustPuffs, i);
        }
        for (let i = launchedBanners.length - 1; i >= 0; i--) {
          const lb = launchedBanners[i];
          lb.x += lb.vx * dt;
          lb.y += lb.vy * dt;
          lb.vy += 680 * dt;
          lb.rot += lb.rotSpeed * dt;
          lb.life -= dt;
          if (lb.life <= 0) fastRemoveAt(launchedBanners, i);
        }
        for (let i = clapEffects.length - 1; i >= 0; i--) {
          clapEffects[i].elapsed += dt;
          if (clapEffects[i].elapsed >= clapEffects[i].duration) fastRemoveAt(clapEffects, i);
        }
        for (let i = miniMushrooms.length - 1; i >= 0; i--) {
          miniMushrooms[i].elapsed += dt;
          if (miniMushrooms[i].elapsed >= miniMushrooms[i].duration) fastRemoveAt(miniMushrooms, i);
        }
        for (let i = strikeBlasts.length - 1; i >= 0; i--) {
          strikeBlasts[i].elapsed += dt;
          if (strikeBlasts[i].elapsed >= strikeBlasts[i].duration) fastRemoveAt(strikeBlasts, i);
        }
        for (let i = customCaptureFxs.length - 1; i >= 0; i--) {
          customCaptureFxs[i].elapsed += dt;
          if (customCaptureFxs[i].elapsed >= customCaptureFxs[i].duration) fastRemoveAt(customCaptureFxs, i);
        }
        for (let i = sim.lightningStrikes.length - 1; i >= 0; i--) {
          sim.lightningStrikes[i].elapsed += dt;
          if (sim.lightningStrikes[i].elapsed >= sim.lightningStrikes[i].duration) fastRemoveAt(sim.lightningStrikes, i);
        }
        for (let i = sim.surgeAuras.length - 1; i >= 0; i--) {
          sim.surgeAuras[i].elapsed += dt;
          if (sim.surgeAuras[i].elapsed >= sim.surgeAuras[i].duration) fastRemoveAt(sim.surgeAuras, i);
        }
        for (let i = sim.megaNukeClouds.length - 1; i >= 0; i--) {
          sim.megaNukeClouds[i].elapsed += dt;
          if (sim.megaNukeClouds[i].elapsed >= sim.megaNukeClouds[i].duration) fastRemoveAt(sim.megaNukeClouds, i);
        }
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx *= Math.pow(0.08, dt);
            p.vy *= Math.pow(0.08, dt);
            p.life -= dt;
            if (p.life <= 0) fastRemoveAt(particles, i);
          }
        }

        // Smoothly center & follow player territories unless user manually zoomed/panned
        if (!view.manualCamera) {
          const camTarget = computePlayerCameraTarget(states, units, sim.drag, sim.phase, view);
          const clampedCam = clampCameraToViewport(camTarget.x, camTarget.y, view);
          const followAlpha = 1 - Math.exp(-5.5 * dt);
          view.camX += (clampedCam.x - view.camX) * followAlpha;
          view.camY += (clampedCam.y - view.camY) * followAlpha;
        }

        // Update screen positions in-place with zero per-frame allocations
        const halfW = view.width * 0.5;
        const halfH = view.height * 0.5;
        for (const s of states) {
          s.screenX = halfW + (s.x - view.camX) * view.scale;
          s.screenY = halfH + (s.y - view.camY) * view.scale;
          s.screenMaxRadius = s.maxPolyRadius * view.scale;
          if (s.screenPoly.length !== s.polygon.length) {
            s.screenPoly = s.polygon.map((p) => ({
              x: halfW + (p.x - view.camX) * view.scale,
              y: halfH + (p.y - view.camY) * view.scale,
            }));
          } else {
            for (let i = 0; i < s.polygon.length; i++) {
              s.screenPoly[i].x = halfW + (s.polygon[i].x - view.camX) * view.scale;
              s.screenPoly[i].y = halfH + (s.polygon[i].y - view.camY) * view.scale;
            }
          }
        }

        // ==================================================================
        // RENDER 60 FPS CARTOON CANVAS (World-Cached Terrain Shadows & Grid)
        // ==================================================================
        const traceScreenPoly = (poly: Point[], dx = 0, dy = 0) => {
          if (poly.length === 0) return;
          ctx.beginPath();
          for (let i = 0; i < poly.length; i++) {
            const sp = poly[i];
            if (i === 0) ctx.moveTo(sp.x + dx, sp.y + dy);
            else ctx.lineTo(sp.x + dx, sp.y + dy);
          }
          ctx.closePath();
        };

        const cacheKey = `${view.bgBakeScale.toFixed(4)}@${view.bgCacheDpr.toFixed(3)}:${sim.countryNameWatermark}:${sim.level.id}:${states.length}`;
        if (!bgCacheCanvasRef.current) {
          bgCacheCanvasRef.current = document.createElement('canvas');
        }
        const bgCache = bgCacheCanvasRef.current;
        if (bgCacheKeyRef.current !== cacheKey && view.bgCacheW > 0 && view.bgCacheH > 0) {
          bgCache.width = Math.max(1, Math.round(view.bgCacheW * view.bgCacheDpr));
          bgCache.height = Math.max(1, Math.round(view.bgCacheH * view.bgCacheDpr));
          const bctx = bgCache.getContext('2d');
          if (bctx) {
            bctx.save();
            bctx.clearRect(0, 0, bgCache.width, bgCache.height);
            bctx.scale(view.bgCacheDpr, view.bgCacheDpr);

            for (const s of states) {
              if (s.polygon.length === 0) continue;
              bctx.beginPath();
              for (let i = 0; i < s.polygon.length; i++) {
                const px = (s.polygon[i].x - view.bgOriginX) * view.bgBakeScale;
                const py = (s.polygon[i].y - view.bgOriginY) * view.bgBakeScale + 5.5 * view.bgBakeScale;
                if (i === 0) bctx.moveTo(px, py);
                else bctx.lineTo(px, py);
              }
              bctx.closePath();
              bctx.fillStyle = '#C4CDD6';
              bctx.fill();
            }

            if (sim.countryNameWatermark) {
              const wmX = ((view.minX + view.maxX) * 0.5 - view.bgOriginX) * view.bgBakeScale;
              const wmY = ((view.minY + view.maxY) * 0.5 - view.bgOriginY) * view.bgBakeScale;
              const maxWmWidth = view.boundsW * 0.72 * view.bgBakeScale;
              let wmFontSize = Math.round(74 * view.bgBakeScale);
              bctx.textAlign = 'center';
              bctx.textBaseline = 'middle';
              bctx.font = `900 ${wmFontSize}px "Fredoka", "Outfit", sans-serif`;
              const measuredW = bctx.measureText(sim.countryNameWatermark).width;
              if (measuredW > maxWmWidth && measuredW > 0) {
                wmFontSize = Math.max(22, Math.floor(wmFontSize * (maxWmWidth / measuredW)));
                bctx.font = `900 ${wmFontSize}px "Fredoka", "Outfit", sans-serif`;
              }
              bctx.lineJoin = 'round';
              bctx.lineWidth = Math.max(2.5, 5 * view.bgBakeScale);
              bctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
              bctx.strokeText(sim.countryNameWatermark, wmX, wmY);
              bctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
              bctx.fillText(sim.countryNameWatermark, wmX, wmY);
            }
            bctx.restore();
            bgCacheKeyRef.current = cacheKey;
          }
        }

        ctx.fillStyle = '#E8ECEF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.scale(view.dpr, view.dpr);

        const shakeAmp = sim.shakeTrauma * sim.shakeTrauma * 3.5;
        ctx.translate(
          shakeAmp > 0.05 ? (Math.random() * 2 - 1) * shakeAmp : 0,
          shakeAmp > 0.05 ? (Math.random() * 2 - 1) * shakeAmp : 0
        );

        // World-space cartographic grid spanning full 100vw x 100vh viewport (no black borders)
        const gridStepWorld = 64;
        const leftWorld = view.camX - halfW / view.scale;
        const rightWorld = view.camX + halfW / view.scale;
        const topWorld = view.camY - halfH / view.scale;
        const bottomWorld = view.camY + halfH / view.scale;
        const startGx = Math.floor(leftWorld / gridStepWorld) * gridStepWorld;
        const startGy = Math.floor(topWorld / gridStepWorld) * gridStepWorld;
        ctx.beginPath();
        for (let gx = startGx; gx <= rightWorld; gx += gridStepWorld) {
          const sx = halfW + (gx - view.camX) * view.scale;
          ctx.moveTo(sx, 0);
          ctx.lineTo(sx, view.height);
        }
        for (let gy = startGy; gy <= bottomWorld; gy += gridStepWorld) {
          const sy = halfH + (gy - view.camY) * view.scale;
          ctx.moveTo(0, sy);
          ctx.lineTo(view.width, sy);
        }
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
        ctx.lineWidth = 1;
        ctx.stroke();

        if (bgCache.width > 0 && bgCache.height > 0) {
          const bgPos = toScreen(view.bgOriginX, view.bgOriginY, view);
          const bgZoomRatio = view.scale / Math.max(0.0001, view.bgBakeScale);
          ctx.drawImage(bgCache, bgPos.x, bgPos.y, view.bgCacheW * bgZoomRatio, view.bgCacheH * bgZoomRatio);
        }

        // Draw geographic territories with crisp Team-Color border for Player & Allies (zero shadowBlur)
        for (const s of states) {
          const sCountry = sim.gameMode === 'country_wars' ? sim.factionCountries[s.owner] : undefined;
          const fStyle = getResolvedFactionStyle(s.owner, sim.paletteId, sCountry);
          const isSelected = sim.drag.selectedIds.includes(s.id);
          const isTargetHover = sim.drag.active && sim.drag.hoverTargetId === s.id;
          const isPlayerOrAlly = areAllies(s.owner, 'player', sim.teamMap);

          traceScreenPoly(s.screenPoly);
          ctx.fillStyle = fStyle.fill;
          ctx.fill();

          if (sim.gameMode === 'country_wars' && s.owner !== 'neutral') {
            ctx.save();
            traceScreenPoly(s.screenPoly);
            ctx.clip();
            drawCountryFlagInsideCurrentClip(
              ctx,
              sim.factionCountries[s.owner] ?? sim.countryCode,
              s.screenPoly
            );
            ctx.restore();
          }

          if (s.captureWave) {
            ctx.save();
            traceScreenPoly(s.screenPoly);
            ctx.clip();
            ctx.fillStyle = s.captureWave.prevFill;
            ctx.fill();

            const p = s.captureWave.progress;
            const eased = 1 - Math.pow(1 - p, 3);
            const r = Math.max(1, eased * s.screenMaxRadius);
            ctx.beginPath();
            ctx.arc(s.screenX, s.screenY, r, 0, Math.PI * 2);
            ctx.fillStyle = s.captureWave.newFill;
            ctx.fill();

            ctx.lineWidth = 7 * view.scale;
            ctx.strokeStyle = `rgba(255, 255, 255, ${Math.max(0, 0.55 * (1 - p))})`;
            ctx.stroke();
            ctx.restore();
          }

          if (isSelected || isTargetHover) {
            traceScreenPoly(s.screenPoly);
            ctx.fillStyle = isTargetHover ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)';
            ctx.fill();
          }

          if (isPlayerOrAlly) {
            traceScreenPoly(s.screenPoly);
            ctx.lineJoin = 'round';
            ctx.lineWidth = Math.max(3.2, 4.0 * view.scale);
            ctx.strokeStyle = fStyle.fillLight;
            ctx.stroke();
          }

          traceScreenPoly(s.screenPoly);
          ctx.lineJoin = 'round';
          ctx.lineWidth = Math.max(1.8, 2.2 * view.scale);
          ctx.strokeStyle = isPlayerOrAlly ? '#FFFFFF' : 'rgba(255, 255, 255, 0.9)';
          ctx.stroke();
        }

        // Helper to trace union of all territory polygons so map VFX stay inside colored map boundaries
        const clipToTerritoryUnion = () => {
          ctx.beginPath();
          for (const st of states) {
            const poly = st.screenPoly;
            if (poly.length === 0) continue;
            ctx.moveTo(poly[0].x, poly[0].y);
            for (let i = 1; i < poly.length; i++) {
              ctx.lineTo(poly[i].x, poly[i].y);
            }
            ctx.closePath();
          }
          ctx.clip();
        };

        // Frost tint inside enemy territories when Blizzard / Freeze is active
        if (sim.powerups.freezeTimer > 0) {
          ctx.save();
          clipToTerritoryUnion();
          ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
          ctx.fillRect(0, 0, view.width, view.height);
          ctx.restore();
        }

        // Draw Paired Teleport Portals (clipped inside territory union)
        if (sim.portals.length > 0) {
          ctx.save();
          clipToTerritoryUnion();
          for (const portal of sim.portals) {
            const sa = toScreen(portal.ax, portal.ay, view);
            const sb = toScreen(portal.bx, portal.by, view);
            ctx.setLineDash([5 * view.scale, 7 * view.scale]);
            ctx.lineDashOffset = -sim.elapsed * 30;
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
            ctx.lineWidth = 2 * view.scale;
            ctx.beginPath();
            ctx.moveTo(sa.x, sa.y);
            ctx.lineTo(sb.x, sb.y);
            ctx.stroke();
            ctx.setLineDash([]);

            for (const [px, py, c1, c2] of [
              [sa.x, sa.y, '#06B6D4', '#A855F7'],
              [sb.x, sb.y, '#A855F7', '#06B6D4'],
            ] as const) {
              ctx.save();
              ctx.translate(px, py);
              ctx.rotate(sim.elapsed * 2.4);
              ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
              ctx.beginPath();
              ctx.arc(0, 0, 12 * view.scale, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = c1;
              ctx.lineWidth = 2.6 * view.scale;
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(0, 0, 7 * view.scale, 0, Math.PI * 1.4);
              ctx.strokeStyle = c2;
              ctx.lineWidth = 2 * view.scale;
              ctx.stroke();
              ctx.restore();
            }
          }
          ctx.restore();
        }

        // Draw Dynamic Map Events (Sandstorm zones, Golden Vaults, Fortress Shields, Volcano Rings)
        for (const ev of mapEvents) {
          const sp = toScreen(ev.x, ev.y, view);
          const pulse = 1 + 0.08 * Math.sin(sim.elapsed * 6);
          ctx.save();
          if (ev.kind === 'sandstorm') {
            const rad = ev.radius * view.scale;
            ctx.fillStyle = 'rgba(217, 119, 6, 0.22)';
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.setLineDash([8 * view.scale, 6 * view.scale]);
            ctx.lineDashOffset = -sim.elapsed * 45;
            ctx.lineWidth = 3 * view.scale;
            ctx.strokeStyle = 'rgba(245, 158, 11, 0.8)';
            ctx.stroke();
            ctx.setLineDash([]);
          } else if (ev.kind === 'fortress') {
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, 28 * view.scale * pulse, 0, Math.PI * 2);
            ctx.lineWidth = 3.5 * view.scale;
            ctx.strokeStyle = '#38BDF8';
            ctx.stroke();
          } else if (ev.kind === 'vault') {
            ctx.translate(sp.x, sp.y - 26 * view.scale);
            ctx.scale(pulse, pulse);
            ctx.fillStyle = '#FACC15';
            ctx.strokeStyle = '#92400E';
            ctx.lineWidth = 2 * view.scale;
            ctx.beginPath();
            ctx.roundRect(-11 * view.scale, -8 * view.scale, 22 * view.scale, 15 * view.scale, 4 * view.scale);
            ctx.fill();
            ctx.stroke();
          } else if (ev.kind === 'volcano') {
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, 34 * view.scale * pulse, 0, Math.PI * 2);
            ctx.lineWidth = 4 * view.scale;
            ctx.strokeStyle = '#EA580C';
            ctx.stroke();
          }
          ctx.restore();
        }

        // Level 1 onboarding drag hint
        if (!sim.isMultiplayer && sim.level.id === 1 && !sim.hintDismissed && !sim.drag.active && sim.phase === 'playing') {
          const src = states.find((st) => st.owner === 'player');
          const dst = src
            ? states
                .filter((st) => st.id !== src.id && st.owner !== 'player')
                .sort((a, b) => Math.hypot(a.x - src.x, a.y - src.y) - Math.hypot(b.x - src.x, b.y - src.y))[0]
            : undefined;
          if (src && dst && src.owner === 'player') {
            const p0 = toScreen(src.x, src.y, view);
            const p1 = toScreen(dst.x, dst.y, view);
            const tCycle = (sim.elapsed * 0.85) % 1;
            const hx = p0.x + (p1.x - p0.x) * tCycle;
            const hy = p0.y + (p1.y - p0.y) * tCycle;

            ctx.save();
            ctx.setLineDash([7 * view.scale, 6 * view.scale]);
            ctx.lineDashOffset = -sim.elapsed * 34;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
            ctx.lineWidth = 3.2 * view.scale;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.beginPath();
            ctx.arc(hx, hy, 10 * view.scale, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFFFF';
            ctx.fill();
            ctx.lineWidth = 2.5 * view.scale;
            ctx.strokeStyle = '#1B4F72';
            ctx.stroke();
            ctx.restore();
          }
        }

        // Glowing directional drag arrows from all chained selected states
        if (sim.drag.active && sim.drag.selectedIds.length > 0) {
          const targetState = sim.drag.hoverTargetId !== null ? states[sim.drag.hoverTargetId] : null;
          const endLog = targetState ? { x: targetState.x, y: targetState.y } : { x: sim.drag.pointerX, y: sim.drag.pointerY };
          const endScr = toScreen(endLog.x, endLog.y, view);
          const pStyle = getResolvedFactionStyle(
            'player',
            sim.paletteId,
            sim.gameMode === 'country_wars' ? sim.factionCountries.player : undefined
          );

          for (const srcId of sim.drag.selectedIds) {
            if (targetState && srcId === targetState.id) continue;
            const src = states[srcId];
            if (!src) continue;
            const startScr = toScreen(src.x, src.y, view);
            const dx = endScr.x - startScr.x;
            const dy = endScr.y - startScr.y;
            const len = Math.hypot(dx, dy);
            if (len < 12) continue;

            const ux = dx / len;
            const uy = dy / len;
            const startPad = NODE_RADIUS * view.scale * 0.9;
            const endPad = targetState ? NODE_RADIUS * view.scale * 1.25 : 4;
            if (len <= startPad + endPad) continue;

            const sx = startScr.x + ux * startPad;
            const sy = startScr.y + uy * startPad;
            const ex = endScr.x - ux * endPad;
            const ey = endScr.y - uy * endPad;

            ctx.save();
            ctx.lineCap = 'round';
            ctx.strokeStyle = 'rgba(56, 163, 255, 0.35)';
            ctx.lineWidth = 14 * view.scale;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(ex, ey);
            ctx.stroke();

            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 8 * view.scale;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(ex, ey);
            ctx.stroke();

            ctx.strokeStyle = pStyle.arrow;
            ctx.lineWidth = 5 * view.scale;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(ex, ey);
            ctx.stroke();

            const pulse = 1 + 0.16 * Math.sin(sim.elapsed * 14);
            const tip = 13 * view.scale * pulse;
            ctx.translate(ex, ey);
            ctx.rotate(Math.atan2(dy, dx));
            ctx.beginPath();
            ctx.moveTo(tip * 0.6, 0);
            ctx.lineTo(-tip * 0.65, -tip * 0.68);
            ctx.lineTo(-tip * 0.3, 0);
            ctx.lineTo(-tip * 0.65, tip * 0.68);
            ctx.closePath();
            ctx.fillStyle = '#FFFFFF';
            ctx.fill();
            ctx.lineWidth = 2.2 * view.scale;
            ctx.strokeStyle = pStyle.node;
            ctx.stroke();
            ctx.restore();
          }
        }

        // Draw Bouncy Marching Units with No-Face Cosmetic Troop Skins!
        for (const u of units) {
          if (!u.alive) continue;
          const sp = toScreen(u.x, u.y, view);
          const fStyle = getResolvedFactionStyle(
            u.faction,
            sim.paletteId,
            sim.gameMode === 'country_wars' ? sim.factionCountries[u.faction] : undefined
          );
          const rot = u.angle;
          const hop = Math.sin(u.hopPhase);
          const hopLift = Math.abs(hop) * 2.8 * view.scale;
          const stretchX = 1 + hop * 0.22;
          const stretchY = 1 - hop * 0.18;
          const activeSkin: TroopSkinId = u.faction === 'player' ? sim.troopSkin : 'default_capsule';

          ctx.save();
          ctx.translate(sp.x, sp.y - hopLift);
          ctx.rotate(rot);
          ctx.scale(stretchX, stretchY);

          const rx = 5.8 * view.scale;
          const ry = 4.0 * view.scale;

          // Glowing Speed Boost Aura or Team Halo around allied units
          if (u.faction === 'player' && sim.speedBoostTimer > 0) {
            ctx.fillStyle = 'rgba(251, 191, 36, 0.45)';
            ctx.beginPath();
            ctx.ellipse(-rx * 0.5, 0, rx * 1.9, ry * 1.65, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (areAllies(u.faction, 'player', sim.teamMap)) {
            ctx.fillStyle = `${fStyle.fill}44`;
            ctx.beginPath();
            ctx.ellipse(0, 0, rx * 1.45, ry * 1.55, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
          ctx.beginPath();
          ctx.ellipse(0, hopLift + 2 * view.scale, rx * 0.85, ry * 0.7, 0, 0, Math.PI * 2);
          ctx.fill();

          if (
            u.faction === 'player' &&
            sim.ballSkinId &&
            drawBallProjectileOnCanvas(ctx, rx * 1.48, sim.elapsed, sim.ballSkinId, fStyle.unit, fStyle.unitTip)
          ) {
            // Rendered equipped Ball / Projectile Skin
          } else if (activeSkin === 'flaming_meteors') {
            ctx.fillStyle = '#FB923C';
            ctx.beginPath();
            ctx.moveTo(-rx * 1.4, 0);
            ctx.lineTo(-rx * 0.2, -ry * 0.9);
            ctx.lineTo(-rx * 0.2, ry * 0.9);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#F97316';
            ctx.beginPath();
            ctx.arc(0, 0, rx * 0.78, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FEF08A';
            ctx.beginPath();
            ctx.arc(rx * 0.15, 0, rx * 0.42, 0, Math.PI * 2);
            ctx.fill();
          } else if (activeSkin === 'laser_bolts') {
            ctx.fillStyle = '#22D3EE';
            ctx.beginPath();
            ctx.roundRect(-rx * 1.25, -ry * 0.48, rx * 2.5, ry * 0.96, ry * 0.45);
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.roundRect(-rx * 0.8, -ry * 0.2, rx * 1.6, ry * 0.4, ry * 0.2);
            ctx.fill();
          } else if (activeSkin === 'crystal_cubes') {
            ctx.rotate(Math.PI * 0.25);
            ctx.fillStyle = '#A855F7';
            ctx.strokeStyle = '#E9D5FF';
            ctx.lineWidth = Math.max(1.2, 1.4 * view.scale);
            ctx.beginPath();
            ctx.rect(-rx * 0.75, -rx * 0.75, rx * 1.5, rx * 1.5);
            ctx.fill();
            ctx.stroke();
          } else if (activeSkin === 'mini_spaceships') {
            ctx.fillStyle = fStyle.unit;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = Math.max(1.1, 1.3 * view.scale);
            ctx.beginPath();
            ctx.moveTo(rx * 1.25, 0);
            ctx.lineTo(-rx * 0.85, -ry * 1.15);
            ctx.lineTo(-rx * 0.35, 0);
            ctx.lineTo(-rx * 0.85, ry * 1.15);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillStyle = fStyle.unit;
            ctx.beginPath();
            ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = Math.max(1.2, 1.4 * view.scale);
            ctx.strokeStyle = fStyle.unitTip;
            ctx.stroke();

            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.beginPath();
            ctx.moveTo(rx * 0.55, 0);
            ctx.lineTo(-rx * 0.1, -ry * 0.42);
            ctx.lineTo(rx * 0.12, 0);
            ctx.lineTo(-rx * 0.1, ry * 0.42);
            ctx.closePath();
            ctx.fill();
          }

          ctx.restore();
        }

        // Draw Cartoon Dust-Cloud Puffs on mid-air collisions!
        for (const dp of dustPuffs) {
          const sp = toScreen(dp.x, dp.y, view);
          const prog = 1 - dp.life / dp.maxLife;
          const alpha = Math.max(0, 1 - prog);
          const puffR = (7 + prog * 14) * view.scale;

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#FFFFFF';
          for (let k = 0; k < 5; k++) {
            const a = (k / 5) * Math.PI * 2 + prog * 2;
            ctx.beginPath();
            ctx.arc(
              sp.x + Math.cos(a) * puffR * 0.45,
              sp.y + Math.sin(a) * puffR * 0.45,
              puffR * 0.52,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
          for (const st of dp.stars) {
            const sx = sp.x + Math.cos(st.angle) * st.dist * (0.4 + prog) * view.scale;
            const sy = sp.y + Math.sin(st.angle) * st.dist * (0.4 + prog) * view.scale;
            ctx.fillStyle = st.color;
            ctx.beginPath();
            ctx.arc(sx, sy, st.size * (1 - prog * 0.5) * view.scale, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Draw Clean Abstract Circular City Nodes (Zero Faces, Zero Cross Icons)
        for (const s of states) {
          const fStyle = getResolvedFactionStyle(
            s.owner,
            sim.paletteId,
            sim.gameMode === 'country_wars' ? sim.factionCountries[s.owner] : undefined
          );
          const center = toScreen(s.x, s.y, view);
          const isSelected = sim.drag.selectedIds.includes(s.id);
          const isTargetHover = sim.drag.active && sim.drag.hoverTargetId === s.id;

          const idleBob = s.owner !== 'neutral' ? Math.sin(sim.elapsed * 3.2 + s.id) * 1.1 * view.scale : 0;
          const shiverX = s.underAttack ? Math.sin(sim.elapsed * 55 + s.id) * 1.8 * view.scale : 0;

          const nx = center.x + shiverX;
          const ny = center.y + idleBob;

          const sxScale = Math.max(0.72, Math.min(1.42, 1 + s.springVal));
          const syScale = Math.max(0.72, Math.min(1.42, 1 - s.springVal * 0.45));
          const r = NODE_RADIUS * view.scale * (isSelected ? 1.08 : 1);

          if (isSelected || isTargetHover) {
            const pulse = 1 + 0.09 * Math.sin(sim.elapsed * 12);
            ctx.beginPath();
            ctx.arc(nx, ny, r * 1.42 * pulse, 0, Math.PI * 2);
            ctx.strokeStyle = isTargetHover ? '#FFFFFF' : '#E0F2FE';
            ctx.lineWidth = 3 * view.scale;
            ctx.stroke();
          }

          if (s.owner === 'player' && sim.powerups.shieldTimer > 0) {
            ctx.beginPath();
            ctx.arc(nx, ny, r * 1.32, 0, Math.PI * 2);
            ctx.strokeStyle = '#38BDF8';
            ctx.lineWidth = 2.6 * view.scale;
            ctx.stroke();
          }

          if (areAllies(s.owner, 'player', sim.teamMap)) {
            ctx.beginPath();
            ctx.arc(nx, ny, r * 1.2, 0, Math.PI * 2);
            ctx.strokeStyle = fStyle.fillLight;
            ctx.lineWidth = 2.2 * view.scale;
            ctx.stroke();
          }

          // Glowing golden ring for active 4x Speed Boost or Triple Missile targeting crosshairs
          if (s.owner === 'player' && sim.speedBoostTimer > 0) {
            ctx.beginPath();
            ctx.arc(nx, ny, r * 1.38, 0, Math.PI * 2);
            ctx.strokeStyle = '#F59E0B';
            ctx.lineWidth = 2.4 * view.scale;
            ctx.stroke();
          }

          if (sim.armedWeapon === 'triple_missile') {
            const tIdx = sim.tripleTargets.indexOf(s.id);
            if (tIdx >= 0) {
              ctx.beginPath();
              ctx.arc(nx, ny, r * 1.55, 0, Math.PI * 2);
              ctx.strokeStyle = '#F97316';
              ctx.lineWidth = 3 * view.scale;
              ctx.stroke();
            }
          }

          if (s.isSiegeBastion) {
            ctx.save();
            ctx.beginPath();
            for (let k = 0; k < 8; k++) {
              const ang = (k / 8) * Math.PI * 2;
              const br = r * 1.44;
              const px = nx + Math.cos(ang) * br;
              const py = ny + Math.sin(ang) * br;
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.strokeStyle = '#F59E0B';
            ctx.lineWidth = 2.8 * view.scale;
            ctx.stroke();
            ctx.restore();
          }

          if (s.isBossCitadel) {
            const bossPulse = 1 + 0.08 * Math.sin(sim.elapsed * 5);
            ctx.save();
            ctx.beginPath();
            for (let k = 0; k < 8; k++) {
              const ang = (k / 8) * Math.PI * 2 + sim.elapsed * 0.4;
              const br = r * 1.58 * bossPulse;
              const px = nx + Math.cos(ang) * br;
              const py = ny + Math.sin(ang) * br;
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.strokeStyle = '#DC2626';
            ctx.lineWidth = 3.2 * view.scale;
            ctx.stroke();
            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 1.6 * view.scale;
            ctx.stroke();

            // Crown spikes & BOSS badge above citadel
            const crownY = ny - r * 1.55;
            ctx.fillStyle = '#FACC15';
            ctx.strokeStyle = '#991B1B';
            ctx.lineWidth = 1.6 * view.scale;
            ctx.beginPath();
            ctx.moveTo(nx - 10 * view.scale, crownY);
            ctx.lineTo(nx - 11 * view.scale, crownY - 8 * view.scale);
            ctx.lineTo(nx - 4 * view.scale, crownY - 3 * view.scale);
            ctx.lineTo(nx, crownY - 11 * view.scale);
            ctx.lineTo(nx + 4 * view.scale, crownY - 3 * view.scale);
            ctx.lineTo(nx + 11 * view.scale, crownY - 8 * view.scale);
            ctx.lineTo(nx + 10 * view.scale, crownY);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            const bossLabel = sim.lang === 'ar' || sim.lang === 'fa' ? 'الزعيم' : 'BOSS';
            const bFont = Math.max(8, Math.round(9.5 * view.scale));
            ctx.font = `900 ${bFont}px "Fredoka", "Outfit", sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.lineWidth = 3 * view.scale;
            ctx.strokeStyle = '#7F1D1D';
            ctx.strokeText(bossLabel, nx, crownY - 12 * view.scale);
            ctx.fillStyle = '#FEF08A';
            ctx.fillText(bossLabel, nx, crownY - 12 * view.scale);
            ctx.restore();
          }

          ctx.save();
          ctx.translate(nx, ny);
          ctx.scale(sxScale, syScale);

          ctx.beginPath();
          ctx.arc(0, 2.8 * view.scale, r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fillStyle = fStyle.node;
          ctx.fill();

          ctx.lineWidth = Math.max(1.6, 2 * view.scale);
          ctx.strokeStyle = fStyle.nodeBorder;
          ctx.stroke();

          if (s.owner !== 'neutral' && s.troops < TROOP_SOFT_CAP) {
            const prog = s.regenTimer / sim.regenInterval;
            ctx.beginPath();
            ctx.arc(0, 0, r - 2.4 * view.scale, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
            ctx.lineWidth = 1.7 * view.scale;
            ctx.stroke();
          }

          // Clean Abstract Geometric Faction Symbol (Strictly NO eyes, NO faces, NO cross icons!)
          const symR = r * 0.44;
          ctx.fillStyle = s.owner === 'neutral' ? 'rgba(100, 116, 139, 0.45)' : 'rgba(255, 255, 255, 0.9)';
          ctx.strokeStyle = s.owner === 'neutral' ? '#94A3B8' : 'rgba(255, 255, 255, 0.9)';
          ctx.lineWidth = 1.4 * view.scale;
          if (s.owner === 'neutral') {
            ctx.beginPath();
            ctx.arc(0, 0, symR * 0.72, 0, Math.PI * 2);
            ctx.stroke();
          } else if (s.owner === 'player') {
            ctx.beginPath();
            ctx.moveTo(0, -symR);
            ctx.lineTo(symR * 0.36, -symR * 0.36);
            ctx.lineTo(symR, 0);
            ctx.lineTo(symR * 0.36, symR * 0.36);
            ctx.lineTo(0, symR);
            ctx.lineTo(-symR * 0.36, symR * 0.36);
            ctx.lineTo(-symR, 0);
            ctx.lineTo(-symR * 0.36, -symR * 0.36);
            ctx.closePath();
            ctx.fill();
          } else if (s.owner === 'enemy1') {
            ctx.beginPath();
            ctx.moveTo(0, -symR * 0.95);
            ctx.lineTo(symR * 0.85, symR * 0.65);
            ctx.lineTo(-symR * 0.85, symR * 0.65);
            ctx.closePath();
            ctx.fill();
          } else if (s.owner === 'enemy2') {
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 - Math.PI / 6;
              const px = Math.cos(ang) * symR * 0.85;
              const py = Math.sin(ang) * symR * 0.85;
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
          } else if (s.owner === 'enemy3') {
            ctx.beginPath();
            ctx.moveTo(0, -symR * 0.95);
            ctx.lineTo(symR * 0.85, 0);
            ctx.lineTo(0, symR * 0.95);
            ctx.lineTo(-symR * 0.85, 0);
            ctx.closePath();
            ctx.fill();
          } else if (s.owner === 'enemy4') {
            // 5-Point Starburst Crest (strictly cross-free)
            ctx.beginPath();
            for (let k = 0; k < 10; k++) {
              const ang = (k / 10) * Math.PI * 2 - Math.PI / 2;
              const rr = k % 2 === 0 ? symR * 0.95 : symR * 0.42;
              const px = Math.cos(ang) * rr;
              const py = Math.sin(ang) * rr;
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
          } else {
            // Enemy 5: Crescent Moon Crest
            ctx.beginPath();
            ctx.arc(-symR * 0.12, 0, symR * 0.85, 0.45, Math.PI * 2 - 0.45, false);
            ctx.arc(symR * 0.25, 0, symR * 0.68, Math.PI * 2 - 0.55, 0.55, true);
            ctx.closePath();
            ctx.fill();
          }

          ctx.restore();

          // BOLD TROOP NUMBER POSITIONED CLEANLY DIRECTLY UNDERNEATH THE CIRCLE!
          const countY = center.y + (NODE_RADIUS + 11.5) * view.scale;
          const fontSize = Math.round(14.5 * view.scale);
          ctx.font = `800 ${fontSize}px "Fredoka", "Outfit", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineJoin = 'round';
          ctx.lineWidth = 3.6 * view.scale;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
          ctx.strokeText(String(s.troops), center.x, countY);
          ctx.fillStyle = '#0F172A';
          ctx.fillText(String(s.troops), center.x, countY);

          if (s.name) {
            const nameY = countY + Math.max(10, 11.5 * view.scale);
            const nameFontSize = Math.max(8, Math.round(9.2 * view.scale));
            ctx.font = `700 ${nameFontSize}px "Plus Jakarta Sans", sans-serif`;
            ctx.lineWidth = 2.8 * view.scale;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
            ctx.strokeText(s.name, center.x, nameY);
            ctx.fillStyle = '#1E293B';
            ctx.fillText(s.name, center.x, nameY);
          }

          if (s.owner !== 'neutral') {
            const isAllyState = areAllies(s.owner, 'player', sim.teamMap);
            const battleLabels = getLocalizedBattleLabels(sim.lang);
            const alignmentWord = isAllyState ? battleLabels.friend : battleLabels.enemy;
            let minX = center.x - 40 * view.scale;
            let maxX = center.x + 40 * view.scale;
            let minY = center.y - 40 * view.scale;
            let maxY = center.y + 40 * view.scale;
            if (s.screenPoly.length > 0) {
              minX = Infinity;
              maxX = -Infinity;
              minY = Infinity;
              maxY = -Infinity;
              for (let i = 0; i < s.screenPoly.length; i++) {
                const pt = s.screenPoly[i];
                if (pt.x < minX) minX = pt.x;
                if (pt.x > maxX) maxX = pt.x;
                if (pt.y < minY) minY = pt.y;
                if (pt.y > maxY) maxY = pt.y;
              }
            }
            const polyW = Math.max(48, maxX - minX);
            const polyH = Math.max(42, maxY - minY);
            const polyMidX = (minX + maxX) * 0.5;
            const baseSize = Math.round(
              Math.max(16, Math.min(36 * view.scale, polyW * 0.26, polyH * 0.28))
            );
            ctx.save();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineJoin = 'round';
            ctx.font = `900 ${baseSize}px "Fredoka", "Outfit", "Plus Jakarta Sans", sans-serif`;
            const measuredW = ctx.measureText(alignmentWord).width;
            const maxAllowedW = polyW * 0.86;
            const finalSize =
              measuredW > maxAllowedW && measuredW > 0
                ? Math.max(14, Math.floor(baseSize * (maxAllowedW / measuredW)))
                : baseSize;
            if (finalSize !== baseSize) {
              ctx.font = `900 ${finalSize}px "Fredoka", "Outfit", "Plus Jakarta Sans", sans-serif`;
            }

            const nodeTop = center.y - (NODE_RADIUS + (s.isBossCitadel ? 30 : 6)) * view.scale;
            const bottomClearY = center.y + (NODE_RADIUS + (s.name ? 30 : 18)) * view.scale;
            const topSpace = nodeTop - minY;
            const botSpace = maxY - bottomClearY;
            const labelX = Math.abs(polyMidX - center.x) < polyW * 0.25 ? polyMidX : center.x;
            const labelY =
              topSpace >= finalSize * 0.95
                ? minY + topSpace * 0.5
                : botSpace >= finalSize * 0.95
                ? bottomClearY + botSpace * 0.5
                : nodeTop - finalSize * 0.55;

            ctx.lineWidth = Math.max(4.5, finalSize * 0.26);
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.95)';
            ctx.strokeText(alignmentWord, labelX, labelY);

            ctx.lineWidth = Math.max(2.2, finalSize * 0.13);
            ctx.strokeStyle = isAllyState ? '#059669' : '#DC2626';
            ctx.strokeText(alignmentWord, labelX, labelY);

            ctx.fillStyle = isAllyState ? '#ECFDF5' : '#FEF2F2';
            ctx.fillText(alignmentWord, labelX, labelY);
            ctx.restore();
          }
        }

        // Draw Spinning Defeated Faction Shields/Banners (Non-facial)
        for (const lb of launchedBanners) {
          const sp = toScreen(lb.x, lb.y, view);
          const sc = Math.max(0.15, lb.life / lb.maxLife);
          ctx.save();
          ctx.translate(sp.x, sp.y);
          ctx.rotate(lb.rot);
          ctx.scale(sc * view.scale, sc * view.scale);

          ctx.fillStyle = lb.color;
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(9, -4);
          ctx.lineTo(6, 9);
          ctx.lineTo(0, 12);
          ctx.lineTo(-6, 9);
          ctx.lineTo(-9, -4);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.restore();
        }

        // Draw 3D Animated Clapping-Hands Pop-Up above Captured Neutral Territories!
        for (const ce of clapEffects) {
          const sp = toScreen(ce.x, ce.y, view);
          const p = Math.min(1, ce.elapsed / ce.duration);
          const popScale =
            p < 0.22
              ? (p / 0.22) * 1.2
              : p < 0.35
              ? 1.2 - ((p - 0.22) / 0.13) * 0.2
              : 1.0;
          const fade = p > 0.78 ? Math.max(0, (1 - p) / 0.22) : 1;
          const riseY = -12 * p * view.scale;
          const clapOsc = Math.abs(Math.sin(p * Math.PI * 3));
          const handSpread = (2.5 + clapOsc * 8.5) * view.scale;
          const tilt = 0.28 + clapOsc * 0.22;

          ctx.save();
          ctx.globalAlpha = fade;
          ctx.translate(sp.x, sp.y + riseY);
          ctx.scale(popScale, popScale);

          ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
          ctx.beginPath();
          ctx.ellipse(0, 16 * view.scale, 15 * view.scale, 5 * view.scale, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.beginPath();
          ctx.arc(0, 0, 17 * view.scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 2.4 * view.scale;
          ctx.strokeStyle = '#F59E0B';
          ctx.stroke();

          const drawHand = (side: -1 | 1) => {
            ctx.save();
            ctx.translate(side * handSpread, 1.5 * view.scale);
            ctx.rotate(side * tilt);
            ctx.fillStyle = '#D97706';
            ctx.beginPath();
            ctx.roundRect(-4.5 * view.scale, -10 * view.scale, 9 * view.scale, 16 * view.scale, 4 * view.scale);
            ctx.fill();
            ctx.fillStyle = '#FDE047';
            ctx.beginPath();
            ctx.roundRect(-4.5 * view.scale, -11.5 * view.scale, 8.5 * view.scale, 15 * view.scale, 4 * view.scale);
            ctx.fill();
            ctx.lineWidth = 1.4 * view.scale;
            ctx.strokeStyle = '#92400E';
            ctx.stroke();
            ctx.restore();
          };
          drawHand(-1);
          drawHand(1);

          if (clapOsc < 0.35) {
            ctx.strokeStyle = '#F59E0B';
            ctx.lineWidth = 2 * view.scale;
            ctx.lineCap = 'round';
            for (let r = 0; r < 6; r++) {
              const ang = (r / 6) * Math.PI * 2;
              ctx.beginPath();
              ctx.moveTo(Math.cos(ang) * 12 * view.scale, Math.sin(ang) * 12 * view.scale);
              ctx.lineTo(Math.cos(ang) * 19 * view.scale, Math.sin(ang) * 19 * view.scale);
              ctx.stroke();
            }
          }

          ctx.restore();
        }

        // Ground VFX clipped strictly inside colored map boundaries!
        ctx.save();
        clipToTerritoryUnion();

        // Draw Custom Capture FX Skins (Lightning, Black Hole, Golden Rain, Nuclear, Clapping Hands)
        for (const cfx of customCaptureFxs) {
          const sp = toScreen(cfx.x, cfx.y, view);
          const p = Math.min(1, cfx.elapsed / cfx.duration);
          const s = view.scale;
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - p * 0.9);
          if (cfx.kind === 'lightning_strike') {
            ctx.strokeStyle = '#38BDF8';
            ctx.lineWidth = 4.5 * s;
            ctx.beginPath();
            ctx.moveTo(sp.x - 14 * s, sp.y - 120 * s);
            ctx.lineTo(sp.x + 8 * s, sp.y - 55 * s);
            ctx.lineTo(sp.x - 10 * s, sp.y - 45 * s);
            ctx.lineTo(sp.x, sp.y);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, (16 + p * 52) * s, 0, Math.PI * 2);
            ctx.stroke();
          } else if (cfx.kind === 'black_hole') {
            ctx.translate(sp.x, sp.y);
            ctx.rotate(p * 8);
            const r = 36 * (1 - Math.abs(p - 0.5) * 1.4) * s;
            ctx.fillStyle = '#1E1B4B';
            ctx.beginPath();
            ctx.arc(0, 0, Math.max(4, r), 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#A855F7';
            ctx.lineWidth = 3 * s;
            ctx.stroke();
          } else if (cfx.kind === 'golden_rain') {
            ctx.fillStyle = '#FACC15';
            for (let g = 0; g < 10; g++) {
              const gx = sp.x + Math.sin(g * 2.1) * 32 * s;
              const gy = sp.y - 45 * s + p * 70 * s + (g % 3) * 8 * s;
              ctx.beginPath();
              ctx.arc(gx, gy, 3.8 * s, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (cfx.kind === 'clapping_hands') {
            clapEffects.push({ x: cfx.x, y: cfx.y - 18, elapsed: 0, duration: 0.9 });
            cfx.elapsed = cfx.duration;
          } else if (cfx.kind === 'nuclear_explosion') {
            miniMushrooms.push({ x: cfx.x, y: cfx.y, elapsed: 0, duration: 1.0, color: '#F97316' });
            cfx.elapsed = cfx.duration;
          }
          ctx.restore();
        }

        // Draw Tactical Surge Auras (Troop Surge & Speed Boost)
        for (const sa of sim.surgeAuras) {
          const sp = toScreen(sa.x, sa.y, view);
          const p = Math.min(1, sa.elapsed / sa.duration);
          const r = (18 + p * 58) * view.scale;
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - p);
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
          ctx.fillStyle = `${sa.color}28`;
          ctx.fill();
          ctx.lineWidth = Math.max(2, 5 * (1 - p) * view.scale);
          ctx.strokeStyle = sa.color;
          ctx.stroke();
          ctx.restore();
        }

        // Draw Tactical AoE Strike Blast Rings
        for (const sb of strikeBlasts) {
          const sp = toScreen(sb.x, sb.y, view);
          const p = Math.min(1, sb.elapsed / sb.duration);
          const r = sb.radius * (0.2 + 0.85 * Math.pow(p, 0.55)) * view.scale;
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - p);
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
          ctx.fillStyle = `${sb.color}33`;
          ctx.fill();
          ctx.lineWidth = Math.max(2, 6 * (1 - p) * view.scale);
          ctx.strokeStyle = sb.color;
          ctx.stroke();
          ctx.restore();
        }

        // Draw Blizzard Swirling Frost Crystals (capped at 28 for silky 60 FPS)
        if (sim.powerups.freezeTimer > 0) {
          ctx.save();
          ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
          const crystalCount = Math.min(28, states.length * 2 + 8);
          for (let k = 0; k < crystalCount; k++) {
            const st = states[k % states.length];
            const ang = sim.elapsed * 2.2 + k * 1.37;
            const rad = (10 + (k % 5) * 11) * view.scale;
            const sc = toScreen(st.x, st.y, view);
            ctx.beginPath();
            ctx.arc(sc.x + Math.cos(ang) * rad, sc.y + Math.sin(ang) * rad, 2.8 * view.scale, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Draw crisp confetti & impact particles inside map union
        if (particles.length > 0) {
          ctx.save();
          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const sp = toScreen(p.x, p.y, view);
            const alpha = Math.max(0, p.life / p.maxLife);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, p.radius * view.scale * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        ctx.restore(); // End map-boundary clip

        // Draw Tactical Nuclear Mushroom-Cloud Explosions (capture + Mega Nuke scaling clouds)
        for (const mm of miniMushrooms) {
          const sp = toScreen(mm.x, mm.y, view);
          const p = Math.min(1, mm.elapsed / mm.duration);
          const s = view.scale;
          const rise = Math.min(1, p / 0.5);
          const fadeOut = p > 0.7 ? Math.max(0, (1 - p) / 0.3) : 1;
          const stemH = (14 + rise * 48) * s;
          const capY = sp.y - stemH;

          ctx.save();
          ctx.globalAlpha = fadeOut;
          if (p < 0.65) {
            const rp = p / 0.65;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, (12 + rp * 68) * s, 0, Math.PI * 2);
            ctx.lineWidth = Math.max(1.5, 5 * (1 - rp) * s);
            ctx.strokeStyle = '#FDE047';
            ctx.stroke();
          }
          ctx.fillStyle = 'rgba(234, 88, 12, 0.52)';
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y + 3 * s, (18 + rise * 26) * s, (7 + rise * 7) * s, 0, 0, Math.PI * 2);
          ctx.fill();
          const stemW = (7 + rise * 5) * s;
          ctx.fillStyle = '#EA580C';
          ctx.beginPath();
          ctx.moveTo(sp.x - stemW * 0.9, sp.y + 2 * s);
          ctx.quadraticCurveTo(sp.x - stemW * 0.45, sp.y - stemH * 0.5, sp.x - stemW * 0.65, capY + 6 * s);
          ctx.lineTo(sp.x + stemW * 0.65, capY + 6 * s);
          ctx.quadraticCurveTo(sp.x + stemW * 0.45, sp.y - stemH * 0.5, sp.x + stemW * 0.9, sp.y + 2 * s);
          ctx.closePath();
          ctx.fill();
          const capR = (14 + rise * 28) * s;
          const miniLobes = [
            { dx: -0.55, dy: 0.14, r: 0.54, col: '#B91C1C' },
            { dx: 0.55, dy: 0.14, r: 0.54, col: '#B91C1C' },
            { dx: -0.28, dy: -0.16, r: 0.66, col: '#EA580C' },
            { dx: 0.28, dy: -0.16, r: 0.66, col: '#EA580C' },
            { dx: 0, dy: -0.28, r: 0.74, col: '#F97316' },
            { dx: 0, dy: 0.05, r: 0.58, col: '#FACC15' },
          ];
          for (const lb of miniLobes) {
            ctx.beginPath();
            ctx.arc(sp.x + lb.dx * capR, capY + lb.dy * capR, capR * lb.r, 0, Math.PI * 2);
            ctx.fillStyle = lb.col;
            ctx.fill();
          }
          ctx.restore();
        }

        // Draw Colossal Mega Nuke Scaling Mushroom Clouds
        for (const mn of sim.megaNukeClouds) {
          const sp = toScreen(mn.x, mn.y, view);
          const p = Math.min(1, mn.elapsed / mn.duration);
          const s = view.scale * 1.45;
          const rise = Math.min(1, p / 0.45);
          const fadeOut = p > 0.7 ? Math.max(0, (1 - p) / 0.3) : 1;
          const stemH = (18 + rise * 56) * s;
          const capY = sp.y - stemH;

          ctx.save();
          ctx.globalAlpha = fadeOut;
          if (p < 0.72) {
            const rp = p / 0.72;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, (14 + rp * 82) * s, 0, Math.PI * 2);
            ctx.lineWidth = Math.max(2, 6 * (1 - rp) * s);
            ctx.strokeStyle = '#FEF08A';
            ctx.stroke();
          }
          ctx.fillStyle = '#B91C1C';
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y + 3 * s, (22 + rise * 28) * s, (8 + rise * 7) * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#EA580C';
          ctx.fillRect(sp.x - 6 * s, capY, 12 * s, stemH);
          const capR = (16 + rise * 32) * s;
          ctx.fillStyle = '#F97316';
          ctx.beginPath();
          ctx.arc(sp.x, capY, capR * 0.78, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(sp.x, capY + 2 * s, capR * 0.48, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Draw Thunderbolt Electric Blue Jagged Lightning Strikes
        for (const ls of sim.lightningStrikes) {
          const p = Math.min(1, ls.elapsed / ls.duration);
          const alpha = Math.max(0, 1 - p);
          const s = view.scale;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ls.segments.forEach((pt, idx) => {
            const scr = toScreen(pt.x, pt.y, view);
            if (idx === 0) ctx.moveTo(scr.x, scr.y);
            else ctx.lineTo(scr.x, scr.y);
          });
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 9 * s;
          ctx.stroke();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 4 * s;
          ctx.stroke();
          ctx.restore();
        }

        // Draw In-Flight Tactical Missiles & Splitting Mega Nuke Warheads
        for (const m of sim.activeMissiles) {
          const spStart = toScreen(m.sx, m.sy, view);
          const spTarget = toScreen(m.tx, m.ty, view);
          const spCtrl = toScreen(m.cx, m.cy, view);
          const p = Math.min(1, m.elapsed / Math.max(0.1, m.duration));
          const inv = 1 - p;
          const mx = inv * inv * spStart.x + 2 * inv * p * spCtrl.x + p * p * spTarget.x;
          const my = inv * inv * spStart.y + 2 * inv * p * spCtrl.y + p * p * spTarget.y;
          const dx = 2 * inv * (spCtrl.x - spStart.x) + 2 * p * (spTarget.x - spCtrl.x);
          const dy = 2 * inv * (spCtrl.y - spStart.y) + 2 * p * (spTarget.y - spCtrl.y);
          const ang = Math.atan2(dy, dx);
          const s = view.scale;

          ctx.save();
          ctx.setLineDash([5 * s, 5 * s]);
          ctx.strokeStyle = m.isNuke ? 'rgba(239, 68, 68, 0.55)' : 'rgba(249, 115, 22, 0.55)';
          ctx.lineWidth = 2 * s;
          ctx.beginPath();
          ctx.moveTo(spStart.x, spStart.y);
          ctx.quadraticCurveTo(spCtrl.x, spCtrl.y, spTarget.x, spTarget.y);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.translate(mx, my);
          ctx.rotate(ang);
          const sc = m.isNuke ? 1.45 * s : 1.15 * s;
          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          ctx.moveTo(-12 * sc, 0);
          ctx.lineTo(-5 * sc, -4 * sc);
          ctx.lineTo(-5 * sc, 4 * sc);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = m.isNuke ? '#DC2626' : '#EA580C';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.6 * s;
          ctx.beginPath();
          ctx.roundRect(-6 * sc, -3.5 * sc, 13 * sc, 7 * sc, 3 * sc);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Draw Boss Overlord Missile Strikes (Warning Reticle + Trajectory Arc + Descending Warhead clamped inside view)
        for (const ms of sim.bossStrikes) {
          const spStart = toScreen(ms.sx, ms.sy, view);
          const spTarget = toScreen(ms.x, ms.y, view);
          const p = Math.min(1, ms.elapsed / Math.max(0.1, ms.warnDuration));
          const s = view.scale;

          ctx.save();
          ctx.setLineDash([6 * s, 6 * s]);
          ctx.lineDashOffset = -sim.elapsed * 40;
          ctx.strokeStyle = 'rgba(220, 38, 38, 0.65)';
          ctx.lineWidth = 2.4 * s;
          ctx.beginPath();
          const ctrlX = (spStart.x + spTarget.x) * 0.5;
          const ctrlY = Math.max(20, Math.min(spStart.y, spTarget.y) - 65 * s);
          ctx.moveTo(spStart.x, spStart.y);
          ctx.quadraticCurveTo(ctrlX, ctrlY, spTarget.x, spTarget.y);
          ctx.stroke();
          ctx.setLineDash([]);

          const outerR = (38 - p * 18) * s;
          ctx.fillStyle = `rgba(220, 38, 38, ${0.15 + p * 0.2})`;
          ctx.beginPath();
          ctx.arc(spTarget.x, spTarget.y, outerR, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 2.6 * s;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(spTarget.x, spTarget.y, outerR + 4 * s, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
          ctx.strokeStyle = '#FACC15';
          ctx.lineWidth = 2.8 * s;
          ctx.stroke();

          const invP = 1 - p;
          const mx = invP * invP * spStart.x + 2 * invP * p * ctrlX + p * p * spTarget.x;
          const my = invP * invP * spStart.y + 2 * invP * p * ctrlY + p * p * spTarget.y;
          ctx.fillStyle = '#DC2626';
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 2 * s;
          ctx.beginPath();
          ctx.arc(mx, my, 6.5 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Frost crystal vignette around arena edges when Blizzard / Freeze is active
        if (sim.powerups.freezeTimer > 0) {
          ctx.save();
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.lineWidth = 10 * view.scale;
          ctx.strokeRect(0, 0, view.width, view.height);
          ctx.restore();
        }

        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateCanvasSize);
      window.removeEventListener('orientationchange', updateCanvasSize);
    };
  }, [screen, areAllies, buildFullscreenView, captureStateInstantly, clampCameraToViewport, computePlayerCameraTarget, computeStats, flushMatchStatsToSave, save.activeClanId, showToast, spawnDynamicEventInSim]);

  // ==========================================================================
  // POINTER INPUT HANDLERS
  // ==========================================================================

  const findStateAtLogical = (lx: number, ly: number, states: TerritoryState[]): TerritoryState | null => {
    let closest: TerritoryState | null = null;
    let bestDist = simRef.current
      ? Math.max(24, Math.min(36, 30 / Math.max(0.5, simRef.current.view.scale)))
      : 28;
    for (const s of states) {
      const d = Math.hypot(s.x - lx, s.y - ly);
      if (d < bestDist) {
        bestDist = d;
        closest = s;
      }
    }
    if (closest) return closest;
    for (const s of states) {
      if (pointInPolygon(lx, ly, s.polygon)) return s;
    }
    return null;
  };

  const getLogicalPos = (clientX: number, clientY: number): Point | null => {
    const canvas = canvasRef.current;
    const sim = simRef.current;
    if (!canvas || !sim) return null;
    const rect = canvas.getBoundingClientRect();
    return toLogical(clientX - rect.left, clientY - rect.top, sim.view);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (!sim || sim.phase !== 'playing') return;
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    zoomByFactor(factor, e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    sound.unlock();
    const sim = simRef.current;
    if (!sim || sim.phase !== 'playing') return;

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Multi-touch pinch-to-zoom & 2-finger pan
    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      pinchStateRef.current = {
        lastDist: dist,
        lastMidX: (pts[0].x + pts[1].x) * 0.5,
        lastMidY: (pts[0].y + pts[1].y) * 0.5,
      };
      panStateRef.current = null;
      sim.drag.active = false;
      sim.drag.selectedIds = [];
      sim.drag.hoverTargetId = null;
      return;
    }

    const pt = getLogicalPos(e.clientX, e.clientY);
    if (!pt) return;

    // Allow camera panning during pre-match countdown / VS intro, but block troop dispatches & weapon shots
    if (cwVsIntroRef.current || preMatchCountdownRef.current > 0) {
      e.currentTarget.setPointerCapture(e.pointerId);
      panStateRef.current = { pointerId: e.pointerId, lastX: e.clientX, lastY: e.clientY };
      return;
    }

    const hit = findStateAtLogical(pt.x, pt.y, sim.states);

    // Handle active Tactical Weapon target tap before normal drag
    if (sim.armedWeapon && hit) {
      if (sim.armedWeapon === 'thunderbolt') {
        executeThunderboltOnState(hit);
        return;
      }
      if (sim.armedWeapon === 'troop_surge') {
        executeTroopSurgeOnState(hit);
        return;
      }
      if (sim.armedWeapon === 'triple_missile') {
        if (areAllies(hit.owner, 'player', sim.teamMap)) {
          showToast(isAr ? 'اختر أقاليم معادية أو محايدة!' : 'Select enemy or neutral territories!');
          return;
        }
        const already = sim.tripleTargets.includes(hit.id);
        const nextTargets = already
          ? sim.tripleTargets.filter((id) => id !== hit.id)
          : [...sim.tripleTargets, hit.id];
        sim.tripleTargets = nextTargets;
        setTripleTargets(nextTargets);
        sound.playChainSelect(nextTargets.length);

        const totalAvailableEnemies = sim.states.filter(
          (st) => !areAllies(st.owner, 'player', sim.teamMap)
        ).length;
        const needed = Math.min(3, Math.max(1, totalAvailableEnemies));
        if (nextTargets.length >= needed) {
          launchTripleMissiles(nextTargets);
        }
        return;
      }
    }

    if (hit && hit.owner === 'player') {
      e.currentTarget.setPointerCapture(e.pointerId);
      sim.drag.active = true;
      sim.drag.selectedIds = [hit.id];
      sim.drag.pointerX = pt.x;
      sim.drag.pointerY = pt.y;
      sim.drag.lastBubbleX = pt.x;
      sim.drag.lastBubbleY = pt.y;
      sim.drag.bubbleStep = 0;
      sim.drag.hoverTargetId = null;
      hit.springVel += 8;
      sound.playChainSelect(0);
    } else if (!sim.armedWeapon) {
      // Single-finger / mouse pan on empty space, neutral, or enemy territories
      e.currentTarget.setPointerCapture(e.pointerId);
      panStateRef.current = { pointerId: e.pointerId, lastX: e.clientX, lastY: e.clientY };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (!sim || sim.phase !== 'playing') return;

    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (pointersRef.current.size >= 2 && pinchStateRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const midX = (pts[0].x + pts[1].x) * 0.5;
      const midY = (pts[0].y + pts[1].y) * 0.5;

      const v = viewRef.current;
      const dx = midX - pinchStateRef.current.lastMidX;
      const dy = midY - pinchStateRef.current.lastMidY;
      v.manualCamera = true;
      v.camX -= dx / v.scale;
      v.camY -= dy / v.scale;

      const ratio = dist / pinchStateRef.current.lastDist;
      if (Math.abs(ratio - 1) > 0.005) {
        zoomByFactor(ratio, midX, midY);
      } else {
        const clamped = clampCameraToViewport(v.camX, v.camY, v);
        v.camX = clamped.x;
        v.camY = clamped.y;
      }

      pinchStateRef.current = { lastDist: dist, lastMidX: midX, lastMidY: midY };
      return;
    }

    if (panStateRef.current && panStateRef.current.pointerId === e.pointerId) {
      const v = viewRef.current;
      const dx = e.clientX - panStateRef.current.lastX;
      const dy = e.clientY - panStateRef.current.lastY;
      panStateRef.current.lastX = e.clientX;
      panStateRef.current.lastY = e.clientY;
      v.manualCamera = true;
      const clamped = clampCameraToViewport(v.camX - dx / v.scale, v.camY - dy / v.scale, v);
      v.camX = clamped.x;
      v.camY = clamped.y;
      return;
    }

    if (!sim.drag.active) return;
    const pt = getLogicalPos(e.clientX, e.clientY);
    if (!pt) return;

    sim.drag.pointerX = pt.x;
    sim.drag.pointerY = pt.y;

    const dragDist = Math.hypot(pt.x - sim.drag.lastBubbleX, pt.y - sim.drag.lastBubbleY);
    if (dragDist >= 30) {
      sim.drag.lastBubbleX = pt.x;
      sim.drag.lastBubbleY = pt.y;
      sim.drag.bubbleStep += 1;
      sound.playWaterBubblePop(sim.drag.bubbleStep);
    }

    const hit = findStateAtLogical(pt.x, pt.y, sim.states);
    if (hit) {
      if (hit.owner === 'player' && !sim.drag.selectedIds.includes(hit.id)) {
        sim.drag.selectedIds.push(hit.id);
        hit.springVel += 9;
        sound.playChainSelect(sim.drag.selectedIds.length - 1);
      }
      if (sim.drag.selectedIds.length > 1 || hit.id !== sim.drag.selectedIds[0]) {
        if (sim.drag.hoverTargetId !== hit.id) {
          sound.playWaterBubblePop(sim.drag.selectedIds.length + 2);
        }
        sim.drag.hoverTargetId = hit.id;
      } else {
        sim.drag.hoverTargetId = null;
      }
    } else {
      sim.drag.hoverTargetId = null;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStateRef.current = null;
    }
    if (panStateRef.current?.pointerId === e.pointerId) {
      panStateRef.current = null;
    }

    const sim = simRef.current;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!sim || !sim.drag.active) return;

    const pt = getLogicalPos(e.clientX, e.clientY);
    if (pt && sim.phase === 'playing') {
      const finalHit = findStateAtLogical(pt.x, pt.y, sim.states);
      const targetId = finalHit ? finalHit.id : sim.drag.hoverTargetId;

      if (targetId !== null) {
        const dispatchedSources: number[] = [];
        for (const srcId of sim.drag.selectedIds) {
          if (srcId === targetId) continue;
          const src = sim.states[srcId];
          if (src && src.owner === 'player' && src.troops > 0) {
            dispatchFromState(src, targetId);
            dispatchedSources.push(srcId);
          }
        }
        if (dispatchedSources.length > 0) {
          sim.hintDismissed = true;
          if (replayRecorderRef.current && !replayRecorderRef.current.saved) {
            replayRecorderRef.current.events.push({
              t: Number(sim.elapsed.toFixed(1)),
              k: 'm',
              f: factionToReplayCode('player'),
              s: dispatchedSources,
              d: targetId,
            });
          }
          if (tutorialStep === 'in_match_drag') {
            setTutorialStep('upgrades_open');
          }
          if (sim.isMultiplayer) {
            mpClient.sendDispatch(dispatchedSources, targetId);
          }
        }
      }
    }

    sim.drag.active = false;
    sim.drag.selectedIds = [];
    sim.drag.hoverTargetId = null;
  };

  // ==========================================================================
  // REWARD COIN FLY & PROGRESSION HANDLERS
  // ==========================================================================

  const triggerFlyingCoins = (amount: number, onComplete: () => void) => {
    const srcRect = rewardCardRef.current?.getBoundingClientRect();
    const dstRect = coinBadgeRef.current?.getBoundingClientRect();
    const startX = srcRect ? srcRect.left + srcRect.width * 0.5 : window.innerWidth * 0.5;
    const startY = srcRect ? srcRect.top + srcRect.height * 0.5 : window.innerHeight * 0.55;
    const endX = dstRect ? dstRect.left + dstRect.width * 0.5 : window.innerWidth - 70;
    const endY = dstRect ? dstRect.top + dstRect.height * 0.5 : 28;

    const batch: FlyingCoin[] = Array.from({ length: 10 }).map((_, i) => ({
      id: Date.now() + i,
      startX: startX + (Math.random() - 0.5) * 44,
      startY: startY + (Math.random() - 0.5) * 24,
      endX,
      endY,
      delay: i * 55,
    }));

    setFlyingCoins(batch);
    batch.forEach((_, idx) => {
      window.setTimeout(() => sound.playCoinChing(idx), idx * 65 + 140);
    });

    window.setTimeout(() => {
      setSave((prev) => ({ ...prev, coins: prev.coins + amount }));
      setFlyingCoins([]);
      onComplete();
    }, 880);
  };

  const currentCountry = WORLD_COUNTRIES[selectedCountryIdx] ?? WORLD_COUNTRIES[0];
  const currentCountryDisplayName = getLocalizedCountryName(
    currentCountry.code,
    currentCountry.name,
    lang,
    langMeta.bcp47
  );
  const currentCountryFlag = countryCodeToFlag(currentCountry.code);
  const currentSubdivision = getSubdivisionSummary(currentCountry.code, currentCountry.areaKm2);
  const totalCountryLevels = getCountryTotalLevels(currentCountry.areaKm2);
  const clampedSelectedLevelIdx = Math.max(0, Math.min(totalCountryLevels - 1, selectedLevelIdx));
  const currentLevel = getLevelDefForCountry(currentCountry, clampedSelectedLevelIdx);
  const currentCountryCompleted = save.completedLevelsByCountry[currentCountry.code] ?? [];
  const maxUnlockedInCountry = Math.min(
    totalCountryLevels - 1,
    currentCountryCompleted.length === 0 ? 0 : Math.max(...currentCountryCompleted) + 1
  );
  const isCurrentCountryUnlocked =
    selectedCountryIdx <= save.unlockedCountryIdx || save.airdropUnlockedCodes.includes(currentCountry.code);

  const totalLevelsCompleted = Object.values(save.completedLevelsByCountry).reduce(
    (sum, arr) => sum + arr.length,
    0
  );
  const conqueredCountriesCount = WORLD_COUNTRIES.filter(
    (c) => (save.completedLevelsByCountry[c.code]?.length ?? 0) >= getCountryTotalLevels(c.areaKm2)
  ).length;

  const getCountryConqueredProvincesCount = useCallback(
    (country: CountryDef) => {
      const sub = getSubdivisionSummary(country.code, country.areaKm2);
      const lvlDone = save.completedLevelsByCountry[country.code]?.length ?? 0;
      const lvlTotal = getCountryTotalLevels(country.areaKm2);
      if (lvlDone >= lvlTotal) return sub.count;
      const savedProvs = save.conqueredProvincesByCountry[country.code]?.length ?? 0;
      if (lvlDone === 0) return savedProvs;
      const scaledMin = Math.floor((lvlDone / Math.max(1, lvlTotal)) * sub.count);
      return Math.min(sub.count, Math.max(savedProvs, scaledMin));
    },
    [save.completedLevelsByCountry, save.conqueredProvincesByCountry]
  );

  const handleSelectCountry = (idx: number) => {
    sound.unlock();
    sound.playBoing();
    const c = WORLD_COUNTRIES[idx];
    const total = getCountryTotalLevels(c.areaKm2);
    const completed = save.completedLevelsByCountry[c.code] ?? [];
    const nextLvl = Math.min(total - 1, completed.length === 0 ? 0 : Math.max(...completed) + 1);
    setSelectedCountryIdx(idx);
    setSelectedLevelIdx(nextLvl);
    setSelectedGameMode((m) => (m === 'boss' || m === 'country_wars' ? 'campaign' : m));
    setTutorialStep((cur) => (cur === 'choose_country' ? 'start_match' : cur));
  };

  const handleUnlockCountryEarly = () => {
    sound.unlock();
    if (save.tickets < 5) {
      sound.playExplosionBoom(false);
      showToast(isAr ? 'تحتاج 5 تذاكر' : '-5 Tickets');
      return;
    }
    sound.playCaptureCartoon();
    setSave((prev) => ({
      ...prev,
      tickets: prev.tickets - 5,
      airdropUnlockedCodes: prev.airdropUnlockedCodes.includes(currentCountry.code)
        ? prev.airdropUnlockedCodes
        : [...prev.airdropUnlockedCodes, currentCountry.code],
    }));
    showToast(`${currentCountryFlag} ${currentCountryDisplayName}!`);
  };

  const handleVictoryContinue = () => {
    if (isCollectingReward) return;
    setIsCollectingReward(true);
    sound.unlock();
    const sim = simRef.current;
    const isMp = Boolean(sim?.isMultiplayer);
    const baseReward = sim?.level.reward ?? currentLevel.reward;
    const reward =
      ((sim?.powerups.doubleCoinsTimer ?? 0) > 0 ? baseReward * 2 : baseReward) *
      (victoryAdClaimed ? 3 : 1);

    if (isMp) {
      mpClient.reportClanVictoryPoints(60);
      setSave((prev) => {
        const todayKey = new Date().toISOString().slice(0, 10);
        const sameDay = prev.dailyMissionDate === todayKey;
        return {
          ...prev,
          profileXp: prev.profileXp + 75,
          totalWins: prev.totalWins + 1,
          playerScore: prev.playerScore + 120,
          dailyMissionDate: todayKey,
          dailyWins: (sameDay ? prev.dailyWins : 0) + 1,
        };
      });
      triggerFlyingCoins(reward, () => {
        recordMatchCompletionAndMaybeShowInterstitial(() => {
          mpClient.leaveRoom();
          setMpRoom(null);
          setScreen('lobby');
          setActiveLobbyTab('battle');
        });
      });
      return;
    }

    const isContWarVictory = sim?.gameMode === 'continent_wars';

    if (!isContWarVictory) {
      mpClient.reportClanVictoryPoints(35);
    } else {
      mpClient.reportClanVictoryPoints(45);
    }

    const prevList = save.completedLevelsByCountry[currentCountry.code] ?? [];
    const updatedList = prevList.includes(clampedSelectedLevelIdx)
      ? prevList
      : [...prevList, clampedSelectedLevelIdx];
    const conqueredNationNow = !isContWarVictory && updatedList.length >= totalCountryLevels;
    const newlyUnlockedNextCountry =
      !isContWarVictory &&
      selectedCountryIdx >= save.unlockedCountryIdx &&
      selectedCountryIdx + 1 < WORLD_COUNTRIES.length;

    const capturedStateNames = (sim?.states ?? currentLevel.states).map((s) => s.name);
    const geoSubs = COUNTRY_GEO_PROFILES[currentCountry.code]?.subdivisions.map((sub) => sub.name) ?? [];

    setSave((prev) => {
      const todayKey = new Date().toISOString().slice(0, 10);
      const sameDay = prev.dailyMissionDate === todayKey;
      const curList = prev.completedLevelsByCountry[currentCountry.code] ?? [];
      const nextList =
        isContWarVictory || curList.includes(clampedSelectedLevelIdx)
          ? curList
          : [...curList, clampedSelectedLevelIdx];
      // Unlock the next country immediately upon winning a campaign victory in the current frontier country
      const nextUnlockedCountry =
        !isContWarVictory && selectedCountryIdx >= prev.unlockedCountryIdx
          ? Math.min(WORLD_COUNTRIES.length - 1, selectedCountryIdx + 1)
          : prev.unlockedCountryIdx;

      const prevProvs = prev.conqueredProvincesByCountry[currentCountry.code] ?? [];
      const mergedSet = new Set(prevProvs);
      if (!isContWarVictory) {
        for (const n of capturedStateNames) mergedSet.add(n);
        if (nextList.length >= totalCountryLevels) {
          for (const n of geoSubs) mergedSet.add(n);
        }
      }

      const nextSavedCw =
        isContWarVictory && contWarSessionRef.current?.status === 'victory'
          ? null
          : isContWarVictory && contWarSessionRef.current?.active
          ? contWarSessionRef.current
          : prev.activeContinentWarSession;

      return {
        ...prev,
        unlockedCountryIdx: nextUnlockedCountry,
        profileXp: prev.profileXp + 50,
        totalWins: prev.totalWins + 1,
        playerScore: prev.playerScore + (conqueredNationNow ? 180 : 80),
        dailyMissionDate: todayKey,
        dailyWins: (sameDay ? prev.dailyWins : 0) + 1,
        dailyNeutralCaptures: sameDay ? prev.dailyNeutralCaptures : 0,
        dailyEnemyCaptures: sameDay ? prev.dailyEnemyCaptures : 0,
        activeContinentWarSession: nextSavedCw,
        completedLevelsByCountry: {
          ...prev.completedLevelsByCountry,
          [currentCountry.code]: nextList,
        },
        conqueredProvincesByCountry: {
          ...prev.conqueredProvincesByCountry,
          [currentCountry.code]: Array.from(mergedSet),
        },
        completedLevels:
          isContWarVictory || prev.completedLevels.includes(clampedSelectedLevelIdx)
            ? prev.completedLevels
            : [...prev.completedLevels, clampedSelectedLevelIdx],
      };
    });

    triggerFlyingCoins(reward, () => {
      recordMatchCompletionAndMaybeShowInterstitial(() => {
        if (!isContWarVictory) {
          if ((conqueredNationNow || newlyUnlockedNextCountry) && selectedCountryIdx + 1 < WORLD_COUNTRIES.length) {
            const nextCIdx = selectedCountryIdx + 1;
            const nextCountry = WORLD_COUNTRIES[nextCIdx];
            const nextLocalized = getLocalizedCountryName(nextCountry.code, nextCountry.name, lang, langMeta.bcp47);
            if (conqueredNationNow) {
              setSelectedCountryIdx(nextCIdx);
              setSelectedLevelIdx(0);
            } else {
              setSelectedLevelIdx(Math.min(totalCountryLevels - 1, clampedSelectedLevelIdx + 1));
            }
            showToast(
              isAr
                ? `تم فتح ${countryCodeToFlag(nextCountry.code)} ${nextLocalized}!`
                : `Unlocked ${countryCodeToFlag(nextCountry.code)} ${nextLocalized}!`
            );
          } else {
            setSelectedLevelIdx(Math.min(totalCountryLevels - 1, clampedSelectedLevelIdx + 1));
          }
        }
        cwSeriesRef.current = null;
        setCwSeries(null);
        contWarSessionRef.current = null;
        setContWarSession(null);
        setScreen('lobby');
        setActiveLobbyTab('battle');
      });
    });
  };

  const handleToggleMute = () => {
    sound.unlock();
    const next = !save.muted;
    sound.setMuted(next);
    setSave((prev) => ({ ...prev, muted: next }));
  };

  const todayStr = new Date().toISOString().slice(0, 10);
  const yesterdayStr = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const dailyAvailable = save.dailyClaimedDate !== todayStr;
  const streakClaimedToday = save.dailyStreakLastClaimDate === todayStr;
  const effectiveDailyStreak = streakClaimedToday
    ? save.dailyStreakCount
    : save.dailyStreakLastClaimDate === yesterdayStr
    ? save.dailyStreakCount
    : 0;
  const currentStreakCycleStep = streakClaimedToday
    ? (Math.max(1, effectiveDailyStreak) - 1) % DAILY_STREAK_REWARDS.length
    : effectiveDailyStreak % DAILY_STREAK_REWARDS.length;

  const handleClaimDailyOps = () => {
    sound.unlock();
    const today = new Date().toISOString().slice(0, 10);
    if (save.dailyClaimedDate === today) {
      showToast(t.claimedToday);
      return;
    }
    sound.playCoinChing(0);
    setTimeout(() => sound.playCoinChing(2), 90);
    setSave((prev) => ({
      ...prev,
      coins: prev.coins + 75,
      tickets: prev.tickets + 2,
      dailyClaimedDate: today,
    }));
    showToast(isAr ? '+75 عملة · +2 تذكرة' : '+75 Coins · +2 Tickets');
  };

  const handleClaimDailyStreak = () => {
    sound.unlock();
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    if (save.dailyStreakLastClaimDate === today) {
      showToast(isAr ? 'تم استلام مكافأة السلسلة اليوم بالفعل!' : 'Daily streak reward already claimed today!');
      return;
    }
    const baseStreak = save.dailyStreakLastClaimDate === yesterday ? save.dailyStreakCount : 0;
    const nextStreak = baseStreak + 1;
    const tier = DAILY_STREAK_REWARDS[(nextStreak - 1) % DAILY_STREAK_REWARDS.length];
    sound.playVictoryFanfare();
    setTimeout(() => sound.playCoinChing(1), 110);
    setSave((prev) => {
      const nextCharges = { ...prev.weaponCharges };
      if (tier.weaponId) {
        nextCharges[tier.weaponId] = (nextCharges[tier.weaponId] ?? 0) + 1;
      }
      return {
        ...prev,
        coins: prev.coins + tier.coins,
        gems: prev.gems + tier.gems,
        tickets: prev.tickets + tier.tickets,
        weaponCharges: nextCharges,
        dailyStreakCount: nextStreak,
        dailyStreakLastClaimDate: today,
      };
    });
    showToast(
      isAr
        ? `🔥 سلسلة اليوم ${nextStreak}! +${tier.labelAr}`
        : `🔥 Day ${nextStreak} Streak! +${tier.labelEn}`
    );
  };

  const handleBuyUpgrade = (key: keyof SaveData['upgrades']) => {
    sound.unlock();
    const curLvl = save.upgrades[key];
    const cost = getInfiniteUpgradeCost(key, curLvl);
    if (save.coins < cost) {
      sound.playExplosionBoom(false);
      showToast(isAr ? `تحتاج ${cost.toLocaleString()} عملة` : `Need ${cost.toLocaleString()} Coins`);
      return;
    }
    sound.playCaptureCartoon(true);
    setSave((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      playerScore: prev.playerScore + 40,
      tutorialCompleted: tutorialStep === 'upgrades_buy' ? true : prev.tutorialCompleted,
      upgrades: {
        ...prev.upgrades,
        [key]: prev.upgrades[key] + 1,
      },
    }));
    if (tutorialStep === 'upgrades_buy') {
      try {
        localStorage.setItem(TUTORIAL_DONE_KEY, 'true');
      } catch {
        // Ignore
      }
      setTutorialStep('done');
      showToast(isAr ? 'أحسنت! اكتمل التدريب التفاعلي بنجاح!' : 'Tutorial Completed! You are ready to conquer Earth!');
    }
  };
  const leagueTier =
    totalLevelsCompleted >= 40
      ? isAr ? 'الأسطورة العظمى' : 'Grand Legend'
      : totalLevelsCompleted >= 15
      ? isAr ? 'الجنرال الذهبي' : 'Gold General'
      : totalLevelsCompleted >= 5
      ? isAr ? 'النقيب الفضي' : 'Silver Captain'
      : isAr ? 'المجند البرونزي' : 'Bronze Recruit';

  const conqueredCountriesList = WORLD_COUNTRIES.filter(
    (c) => (save.completedLevelsByCountry[c.code]?.length ?? 0) >= getCountryTotalLevels(c.areaKm2)
  );
  const conqueredAreaKm2 = conqueredCountriesList.reduce((sum, c) => sum + c.areaKm2, 0);
  const conqueredAreaMillion = conqueredAreaKm2 / 1_000_000;
  const profileProgress = getProfileLevelFromXp(save.profileXp);

  const computedPlayerScore =
    save.playerScore + save.totalWins * 50 + conqueredCountriesCount * 200 + save.totalTerritoriesCaptured * 5;

  useEffect(() => {
    if (!myClientId) return;
    mpClient.submitLeaderboardScore({
      score: computedPlayerScore,
      wins: save.totalWins,
      countriesConquered: conqueredCountriesCount,
      clanName: save.selectedClan || '',
      badgeCounts: save.badgeCounts,
    });
  }, [
    myClientId,
    computedPlayerScore,
    save.totalWins,
    conqueredCountriesCount,
    save.selectedClan,
    save.badgeCounts,
  ]);

  const myGlobalRank = leaderboardData.entries.find((e) => e.playerCode === save.playerCode)?.rank ?? 1;
  const isClanLeader = Boolean(
    activeClanDetails?.members.some(
      (m) => m.role === 'leader' && (m.playerCode === save.playerCode || m.name === save.playerName)
    )
  );
  const activeTutorialPrompt = getTutorialStepPrompt(tutorialStep, lang);
  const filteredClans = clanList.filter((c) => {
    const q = clanSearchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.tag.toLowerCase().includes(q)
    );
  });

  // Check unlocked frames dynamically from Profile Level or Career Quests
  const isFrameUnlocked = (fId: AvatarFrameId): boolean => {
    if (save.unlockedFrames.includes(fId)) return true;
    const def = AVATAR_FRAMES.find((f) => f.id === fId);
    if (!def) return false;
    if (profileProgress.level >= def.minProfileLevel) return true;
    if (def.unlockMissionId && save.claimedMissionIds.includes(def.unlockMissionId)) return true;
    return false;
  };

  const getMissionCurrentValue = (metric: (typeof MISSIONS_CATALOG)[number]['metric']): number => {
    switch (metric) {
      case 'dailyWins':
        return save.dailyWins;
      case 'dailyNeutral':
        return save.dailyNeutralCaptures;
      case 'dailyEnemy':
        return save.dailyEnemyCaptures;
      case 'totalWins':
        return save.totalWins;
      case 'totalTerritories':
        return save.totalTerritoriesCaptured;
      case 'cosmeticsOwned':
        return (
          Math.max(0, save.ownedTroopSkins.length - 1) +
          Math.max(0, save.ownedCaptureFxs.length - 1) +
          Math.max(0, save.ownedPalettes.length - 1) +
          Math.max(0, save.unlockedFrames.length - 1)
        );
      case 'countriesConquered':
        return conqueredCountriesCount;
      case 'conqueredAreaMillion':
        return Math.floor(conqueredAreaMillion * 10) / 10;
    }
  };

  const isMissionClaimed = (m: (typeof MISSIONS_CATALOG)[number]): boolean => {
    const key = m.kind === 'daily' ? `${m.id}_${todayStr}` : m.id;
    return save.claimedMissionIds.includes(key);
  };

  const handleClaimMission = (m: (typeof MISSIONS_CATALOG)[number]) => {
    sound.unlock();
    const key = m.kind === 'daily' ? `${m.id}_${todayStr}` : m.id;
    if (save.claimedMissionIds.includes(key)) return;
    if (getMissionCurrentValue(m.metric) < m.target) {
      sound.playExplosionBoom(false);
      return;
    }
    sound.playCoinChing(2);
    setTimeout(() => sound.playCaptureCartoon(true), 90);
    setSave((prev) => {
      const nextFrames =
        m.unlockFrame && !prev.unlockedFrames.includes(m.unlockFrame)
          ? [...prev.unlockedFrames, m.unlockFrame]
          : prev.unlockedFrames;
      return {
        ...prev,
        coins: prev.coins + m.rewardCoins,
        tickets: prev.tickets + (m.rewardTickets ?? 0),
        gems: prev.gems + (m.rewardGems ?? 0),
        profileXp: prev.profileXp + m.rewardXp,
        unlockedFrames: nextFrames,
        frameId: m.unlockFrame ?? prev.frameId,
        claimedMissionIds: [...prev.claimedMissionIds, key],
      };
    });
    showToast(isAr ? `+${m.rewardXp} خبرة · +${m.rewardCoins} عملة` : `+${m.rewardXp} XP · +${m.rewardCoins} Coins`);
  };

  const handleClaimProgressionTier = (tier: (typeof PROGRESSION_TIERS)[number]) => {
    sound.unlock();
    if (save.claimedTierIds.includes(tier.id)) return;
    if (conqueredCountriesCount < tier.reqCountries) {
      sound.playExplosionBoom(false);
      showToast(`${conqueredCountriesCount}/${tier.reqCountries}`);
      return;
    }
    sound.playVictoryFanfare();
    setSave((prev) => ({
      ...prev,
      coins: prev.coins + tier.rewardCoins,
      claimedTierIds: [...prev.claimedTierIds, tier.id],
      activeTitleEn: tier.titleEn,
      activeTitleAr: tier.titleAr,
      profileXp: prev.profileXp + 300,
    }));
    showToast(
      isAr
        ? `${tier.titleAr} · +${tier.rewardCoins.toLocaleString()} عملة!`
        : `${tier.titleEn} · +${tier.rewardCoins.toLocaleString()} Coins!`
    );
  };


  const filteredCountries = WORLD_COUNTRIES.map((country, idx) => ({
    country,
    idx,
    localizedName: getLocalizedCountryName(country.code, country.name, lang, langMeta.bcp47),
  })).filter(({ country, localizedName }) => {
    const matchContinent = continentFilter === 'All' || country.continent === continentFilter;
    const q = countrySearch.trim().toLowerCase();
    const matchQuery =
      !q ||
      country.name.toLowerCase().includes(q) ||
      localizedName.toLowerCase().includes(q) ||
      country.code.toLowerCase().includes(q);
    return matchContinent && matchQuery;
  });

  // 10-level stepper window so 5-level, 10-level, 20-level, or 100-level countries stay crisp
  const levelPageSize = 10;
  const currentLevelPage = Math.floor(clampedSelectedLevelIdx / levelPageSize);
  const totalLevelPages = Math.ceil(totalCountryLevels / levelPageSize);
  const pageStartIdx = currentLevelPage * levelPageSize;
  const pageEndIdx = Math.min(totalCountryLevels, pageStartIdx + levelPageSize);

  // ==========================================================================
  // RENDER: SPLASH / WORLD MAP LOBBY / GAMEPLAY / VICTORY & DEFEAT MODALS
  // ==========================================================================

  return (
    <div
      dir={langMeta.rtl ? 'rtl' : 'ltr'}
      className="relative flex flex-col w-full h-[100dvh] max-h-[100dvh] bg-[#E8ECEF] text-slate-900 overflow-hidden select-none"
    >
      {/* ==================================================================== */}
      {/* SCREEN 0: STARTUP SPLASH SCREEN                                      */}
      {/* ==================================================================== */}
      {screen === 'splash' && (
        <div
          dir="ltr"
          className="relative flex flex-col items-center justify-center w-full h-full bg-gradient-to-b from-[#0C1832] via-[#132952] to-[#081022] px-4 py-6 overflow-y-auto"
        >
          <div className="w-full max-w-md flex flex-col items-center justify-center gap-5 animate-modal-pop">
            {/* Minimalist Neon Red & Blue Splash Artwork */}
            <div className="relative w-full max-w-[360px] sm:max-w-[400px] aspect-square rounded-3xl overflow-hidden border-[3px] border-sky-400/60 shadow-[0_24px_70px_rgba(0,0,0,0.7),0_0_45px_rgba(56,163,255,0.3)] bg-[#0A1328]">
              {!splashImgError ? (
                <img
                  src="/assets/aistudio/169374187_1795515692667783_2_dadabf64.jpg"
                  alt="Legendary States"
                  referrerPolicy="no-referrer"
                  onError={() => setSplashImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#1B4F72] via-[#152E54] to-[#78281F]">
                  <Swords className="w-16 h-16 text-amber-300 mb-3" />
                  <h1 className="font-display text-4xl font-bold text-amber-300 tracking-wide">
                    LEGENDARY STATES
                  </h1>
                  <p className="text-sm font-semibold text-sky-100 mt-2">
                    195 Nations · Global Territory Conquest
                  </p>
                </div>
              )}
            </div>

            <div className="text-center">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-white drop-shadow">
                LEGENDARY STATES
              </h1>
              <p className="text-xs font-semibold text-sky-200/80 mt-1">
                Tactical Territory Conquest · 195 Nations
              </p>
            </div>

            {/* Internet / Mobile Data Status Verification */}
            {!isOnline && (
              <div className="w-full max-w-[360px] rounded-2xl bg-amber-500/15 border border-amber-400/50 px-3.5 py-2.5 text-center space-y-1.5">
                <div className="flex items-center justify-center gap-1.5 text-amber-300 font-display font-bold text-xs">
                  <WifiOff className="w-4 h-4 shrink-0" />
                  <span>Internet / Mobile Data Required for Global Servers</span>
                </div>
                <p className="text-[11px] text-sky-100/80 leading-snug">
                  Connect to Wi-Fi or Mobile Data for online matchmaking &amp; clans. Same-Wi-Fi LAN rooms remain supported locally.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const onlineNow = typeof navigator !== 'undefined' ? navigator.onLine : true;
                    setIsOnline(onlineNow);
                    if (onlineNow) {
                      mpClient.connect();
                      showToast('Connected!');
                    } else {
                      showToast('No internet connection detected');
                    }
                  }}
                  className="px-3 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-[11px] cursor-pointer"
                >
                  Check Connection
                </button>
              </div>
            )}

            {/* Strictly English Primary CTA Button with First-Launch Animated Guide Hand */}
            <div className="relative w-full max-w-[340px]">
              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.playBoing();
                  setShowLangModal(true);
                }}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-b from-[#2EE06B] to-[#1DB954] hover:from-[#26D060] hover:to-[#18A349] active:translate-y-1 text-white font-display text-xl font-bold tracking-wider border-2 border-white/80 shadow-[0_7px_0_#138038,0_16px_36px_rgba(34,197,94,0.5)] transition-all cursor-pointer animate-cta-bounce text-center"
              >
                START GAME NOW
              </button>
              {!hasCompletedOnboarding() && (
                <div
                  className="absolute -bottom-6 right-3 pointer-events-none animate-hand-poke z-30 drop-shadow-[0_4px_8px_rgba(0,0,0,0.55)]"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 36 36" className="w-10 h-10">
                    <path
                      d="M15 4 C13 4 12 6 12 8 V17 L9.5 14.5 C8 13 6 14 6 16 C6 18 11 25 14 28 C16 30 19 31 23 31 C28 31 30 27 30 21 V14 C30 12 28 11 26.5 12 C25.5 10.5 23.5 10.5 22.5 11.5 C21.5 10 19.5 10 18.5 11.5 V8 C18.5 5.5 17 4 15 4 Z"
                      fill="#FFFFFF"
                      stroke="#1E293B"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SCREEN 1: MAIN WORLD MAP LOBBY                                       */}
      {/* ==================================================================== */}
      {screen === 'lobby' && (
        <div className="relative flex flex-col w-full h-full min-h-0 bg-gradient-to-b from-[#EFF4F8] via-[#E8ECEF] to-[#DDE5EC]">
          {/* Top Currency & Enlarged Stacked Profile Bar (Mobile-Safe Wrapping) */}
          <header className="relative z-20 shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-6 py-2 bg-white/90 backdrop-blur-md border-b border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.playBoing();
                  setShowSettings(true);
                }}
                aria-label={t.settings}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-700 transition-all cursor-pointer shrink-0"
              >
                <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.playBoing();
                  setShowLangModal(true);
                }}
                aria-label={t.languageLabel}
                className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center gap-1.5 text-slate-700 font-display font-bold text-xs transition-all cursor-pointer shrink-0"
              >
                <Globe className="w-4 h-4 text-[#38A3FF]" />
                <span>{lang.toUpperCase()}</span>
              </button>
              {/* Real-Time Synchronized Online Players Counter */}
              <div
                className="h-9 sm:h-10 px-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-1.5 text-emerald-800 font-display font-bold text-xs tabular-nums whitespace-nowrap shrink-0"
                title={isAr ? 'اللاعبون المتصلون الآن' : 'Live Online Players'}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span>{onlineCount}</span>
                <span className="hidden sm:inline">{isAr ? 'متصل' : 'Online'}</span>
              </div>
            </div>

            {/* Vertically Stacked Large Geometric Avatar ABOVE Large Player Name */}
            <div className="order-last w-full sm:order-none sm:w-auto flex justify-center">
              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.playBoing();
                  setNameDraft(save.playerName === 'Commander' && isAr ? 'قائد ميداني' : (save.playerName || (isAr ? 'قائد ميداني' : 'Commander')));
                  setEditingName(false);
                  setShowProfileModal(true);
                  setTutorialStep((cur) => (cur === 'profile_open' ? 'profile_avatar' : cur));
                }}
                className={`relative flex flex-col items-center justify-center gap-1 px-4 py-1.5 rounded-2xl bg-slate-50 hover:bg-sky-50 border transition-colors cursor-pointer min-w-[140px] max-w-[230px] ${
                  tutorialStep === 'profile_open'
                    ? 'border-[#38A3FF] ring-2 ring-[#38A3FF]/45 shadow-md'
                    : 'border-slate-200'
                }`}
              >
                {tutorialStep === 'profile_open' && (
                  <div
                    className="absolute -bottom-6 right-1 pointer-events-none animate-hand-poke z-30 drop-shadow-[0_3px_4px_rgba(15,23,42,0.35)]"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 36 36" className="w-8 h-8">
                      <path
                        d="M15 4 C13 4 12 6 12 8 V17 L9.5 14.5 C8 13 6 14 6 16 C6 18 11 25 14 28 C16 30 19 31 23 31 C28 31 30 27 30 21 V14 C30 12 28 11 26.5 12 C25.5 10.5 23.5 10.5 22.5 11.5 C21.5 10 19.5 10 18.5 11.5 V8 C18.5 5.5 17 4 15 4 Z"
                        fill="#FFFFFF"
                        stroke="#1E293B"
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
                <AvatarEmblem
                  avatarId={save.avatarId}
                  customAvatarDataUrl={null}
                  frameId={save.frameId}
                  sizeClass="w-12 h-12 sm:w-14 sm:h-14"
                  alt={save.playerName === 'Commander' && isAr ? 'قائد ميداني' : (save.playerName || (isAr ? 'قائد ميداني' : 'Commander'))}
                />
                <div className="text-center min-w-0 w-full">
                  <div className="font-display font-bold text-sm sm:text-base text-slate-900 truncate leading-tight">
                    {save.playerName === 'Commander' && isAr ? 'قائد ميداني' : (save.playerName || (isAr ? 'قائد ميداني' : 'Commander'))}
                  </div>
                  <div className="text-[10px] font-bold text-sky-700 truncate leading-tight tabular-nums">
                    {isAr ? `مستوى ${profileProgress.level}` : `Lv.${profileProgress.level}`} · {isAr ? save.activeTitleAr : save.activeTitleEn}
                  </div>
                </div>
              </button>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 flex-wrap justify-end">
              {/* Tickets */}
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-2xl bg-sky-50 border border-sky-200/80 text-sky-900 font-display font-bold text-xs sm:text-sm tabular-nums shadow-xs whitespace-nowrap">
                <Ticket className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#38A3FF] shrink-0" />
                <span>{save.tickets}</span>
              </div>
              {/* Gems */}
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-2xl bg-pink-50 border border-pink-200/80 text-pink-900 font-display font-bold text-xs sm:text-sm tabular-nums shadow-xs whitespace-nowrap">
                <Gem className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-pink-500 shrink-0" />
                <span>{save.gems}</span>
              </div>
              {/* Coins */}
              <div
                ref={coinBadgeRef}
                className="flex items-center gap-1 px-2.5 py-1 rounded-2xl bg-amber-50 border border-amber-200/90 text-amber-900 font-display font-bold text-xs sm:text-sm tabular-nums shadow-xs whitespace-nowrap"
              >
                <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 shrink-0" />
                <span>{save.coins}</span>
              </div>
            </div>
          </header>

          {/* Internet & Mobile Data Verification Banner */}
          {!isOnline && (
            <div className="relative z-20 shrink-0 mx-3 sm:mx-6 mt-2 px-3.5 py-2 rounded-2xl bg-amber-50 border border-amber-300 flex flex-wrap items-center justify-between gap-2 shadow-xs">
              <div className="flex items-center gap-2 text-amber-900 text-xs font-display font-bold">
                <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  {isAr
                    ? 'لا يوجد اتصال بالإنترنت أو بيانات الهاتف — المطلوب للمباريات العالمية والعشائر (الشبكة المحلية Wi-Fi متاحة).'
                    : 'Internet / Mobile Data required for global matches & clans (Local Wi-Fi LAN rooms work on the same router).'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const onlineNow = typeof navigator !== 'undefined' ? navigator.onLine : true;
                  setIsOnline(onlineNow);
                  if (onlineNow) {
                    mpClient.connect();
                    mpClient.listLanRooms();
                    showToast(isAr ? 'تم استعادة الاتصال!' : 'Connection restored!');
                  } else {
                    showToast(isAr ? 'تحقق من الواي فاي أو بيانات الهاتف' : 'Still offline — check Wi-Fi or Mobile Data');
                  }
                }}
                className="px-2.5 py-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-[11px] cursor-pointer shrink-0"
              >
                {isAr ? 'فحص الاتصال' : 'Retry'}
              </button>
            </div>
          )}

          {/* Center Lobby Content Area */}
          <div
            style={{
              paddingBottom: `calc(5.25rem + ${bannerHeightDp}px + env(safe-area-inset-bottom))`,
            }}
            className="relative flex-1 min-h-0 flex flex-col items-center justify-start sm:justify-between px-3 sm:px-5 pt-2.5 sm:pt-3 overflow-y-auto overscroll-contain touch-pan-y"
          >
            {activeLobbyTab === 'battle' && (
              <div className="w-full max-w-4xl flex-1 flex flex-col items-center justify-between gap-2">
                {/* Active Country Title & Dynamic Area Scaling Info */}
                <div className="w-full flex flex-wrap items-center justify-between gap-2 px-1">
                  <div>
                    <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 leading-tight flex items-center gap-2">
                      <span aria-hidden="true">{currentCountryFlag}</span>
                      <span>{currentCountryDisplayName}</span>
                    </h1>
                    <p className="text-xs font-bold text-slate-500 tabular-nums">
                      {localizeContinent(currentCountry.continent)} · {formatAreaKm2(currentCountry.areaKm2)} {wt.areaWord} ·{' '}
                      <span className="text-[#1B4F72]">
                        {currentCountryCompleted.length}/{totalCountryLevels} {wt.levelsWord}
                      </span>
                      {' · '}
                      <span className="text-emerald-700">
                        {subUnitLabels.conqueredWord}: {getCountryConqueredProvincesCount(currentCountry)} /{' '}
                        {currentSubdivision.count} {subUnitLabels[currentSubdivision.unitKey]}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sound.unlock();
                        sound.playBoing();
                        setReplayInitialId(savedReplays[0]?.id ?? null);
                        setAutoExportReplayVideo(false);
                        setShowReplayModal(true);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-sky-50 border border-slate-200 text-xs font-display font-bold text-slate-700 shadow-xs cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <Film className="w-3.5 h-3.5 text-[#38A3FF]" />
                      <span className="tabular-nums">
                        {isAr ? `الإعادات (${savedReplays.length})` : `Replays (${savedReplays.length})`}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.unlock();
                        sound.playBoing();
                        setActiveLobbyTab('codex');
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-sky-50 border border-slate-200 text-xs font-display font-bold text-slate-700 shadow-xs cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#38A3FF]" />
                      <span className="tabular-nums">
                        {wt.codex}: {conqueredCountriesCount}/{WORLD_COUNTRIES.length}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Interactive Global Atlas Map SVG (195 Countries) */}
                <div className="relative w-full h-[185px] sm:h-[225px] bg-[#DCE5EC] rounded-3xl border-2 border-white shadow-[0_8px_24px_rgba(30,41,59,0.1)] overflow-hidden shrink-0">
                  <svg viewBox="0 0 1000 500" className="w-full h-full">
                    {/* Ocean grid lines */}
                    <g stroke="rgba(255,255,255,0.45)" strokeWidth="1">
                      <line x1="0" y1="250" x2="1000" y2="250" strokeDasharray="6 6" />
                      <line x1="500" y1="0" x2="500" y2="500" strokeDasharray="6 6" />
                    </g>

                    {/* Continent landmass silhouettes */}
                    {WORLD_CONTINENT_PATHS.map((cont) => (
                      <path
                        key={cont.name}
                        d={cont.d}
                        fill="#BAC7D4"
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                      />
                    ))}

                    {/* Interactive Nation Markers for all 195 Countries */}
                    {WORLD_COUNTRIES.map((c, idx) => {
                      const pos = projectLonLat(c.lon, c.lat);
                      const cTotal = getCountryTotalLevels(c.areaKm2);
                      const cDone = (save.completedLevelsByCountry[c.code]?.length ?? 0) >= cTotal;
                      const isSel = idx === selectedCountryIdx;
                      const isUnl = idx <= save.unlockedCountryIdx || save.airdropUnlockedCodes.includes(c.code);
                      const baseR = c.areaKm2 > 5_000_000 ? 7.5 : c.areaKm2 > 1_000_000 ? 6 : 4.5;
                      const fill = cDone
                        ? '#38A3FF'
                        : isSel
                        ? '#22C55E'
                        : isUnl
                        ? '#60A5FA'
                        : '#475569';

                      return (
                        <g
                          key={c.code}
                          onClick={() => handleSelectCountry(idx)}
                          className="cursor-pointer"
                        >
                          {isSel && (
                            <circle
                              cx={pos.x}
                              cy={pos.y}
                              r={baseR + 10}
                              fill="rgba(34, 197, 94, 0.32)"
                              className="animate-ping"
                            />
                          )}
                          <circle
                            cx={pos.x}
                            cy={pos.y}
                            r={isSel ? baseR + 3 : baseR}
                            fill={fill}
                            stroke="#FFFFFF"
                            strokeWidth={isSel ? 2.6 : 1.3}
                          />
                        </g>
                      );
                    })}
                  </svg>

                  {/* Active Country Label Overlay */}
                  <div className="absolute bottom-2 left-2.5 px-2.5 py-1 rounded-xl bg-white/92 backdrop-blur-xs text-xs font-display font-bold text-slate-900 shadow-sm pointer-events-none">
                    {currentCountryFlag} #{selectedCountryIdx + 1} · {currentCountryDisplayName} ({totalCountryLevels} {wt.levelsWord})
                  </div>
                </div>

                {/* Continent Filter + Search + Scrollable Country Selector */}
                <div className="w-full space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5 justify-between">
                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 max-w-full">
                      {(['All', 'Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'] as const).map(
                        (cont) => {
                          const active = continentFilter === cont;
                          return (
                            <button
                              key={cont}
                              type="button"
                              onClick={() => {
                                sound.unlock();
                                sound.playChainSelect(0);
                                setContinentFilter(cont);
                                setTutorialStep((cur) => (cur === 'choose_country' ? 'start_match' : cur));
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-display font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                                active
                                  ? 'bg-[#1B4F72] text-white shadow-xs'
                                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                              }`}
                            >
                              {cont === 'All' ? wt.all : localizeContinent(cont)}
                            </button>
                          );
                        }
                      )}
                    </div>
                    <div className="relative flex-1 min-w-[140px] max-w-[200px]">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={countrySearch}
                        onChange={(e) => setCountrySearch(e.target.value)}
                        placeholder={wt.searchCountry}
                        className="w-full pl-8 pr-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#38A3FF]"
                      />
                    </div>
                  </div>

                  {/* Country Cards Strip */}
                  <div className="flex items-center gap-2 overflow-x-auto py-1">
                    {filteredCountries.map(({ country, idx, localizedName }) => {
                      const cTotal = getCountryTotalLevels(country.areaKm2);
                      const cDoneCount = save.completedLevelsByCountry[country.code]?.length ?? 0;
                      const isSel = idx === selectedCountryIdx;
                      const isUnl = idx <= save.unlockedCountryIdx || save.airdropUnlockedCodes.includes(country.code);
                      const isFinished = cDoneCount >= cTotal;

                      return (
                        <button
                          key={country.code}
                          type="button"
                          onClick={() => handleSelectCountry(idx)}
                          className={`flex flex-col items-start px-3 py-1.5 rounded-xl border-2 text-start transition-all cursor-pointer shrink-0 min-w-[142px] ${
                            isSel
                              ? 'bg-emerald-50 border-[#22C55E] shadow-xs'
                              : isFinished
                              ? 'bg-sky-50 border-[#38A3FF]/60'
                              : isUnl
                              ? 'bg-white border-slate-200 hover:border-[#38A3FF]'
                              : 'bg-slate-100/90 border-slate-200 opacity-80'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full gap-1.5">
                            <span className="font-display font-bold text-xs text-slate-900 truncate max-w-[106px]">
                              {countryCodeToFlag(country.code)} {localizedName}
                            </span>
                            {isFinished ? (
                              <Check className="w-3.5 h-3.5 text-[#38A3FF] shrink-0" />
                            ) : !isUnl ? (
                              <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                            ) : null}
                          </div>
                          <div className="text-[10px] font-bold text-slate-500 tabular-nums mt-0.5 whitespace-nowrap">
                            {cDoneCount}/{cTotal} {wt.levelsWord}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Paginated Country Level Stepper (supports 5 to 171 procedural levels!) */}
                <div className="w-full max-w-xl px-1">
                  <div className="flex items-center gap-1.5">
                    {totalLevelPages > 1 && (
                      <button
                        type="button"
                        disabled={currentLevelPage <= 0}
                        onClick={() => setSelectedLevelIdx(Math.max(0, (currentLevelPage - 1) * levelPageSize))}
                        className="w-7 h-7 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-700 disabled:opacity-35 cursor-pointer shrink-0"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    )}

                    <div className="relative flex-1 flex items-center justify-between px-1">
                      <div className="absolute left-3 right-3 top-1/2 -translate-y-1/2 h-1.5 bg-slate-300 rounded-full" />
                      {Array.from({ length: pageEndIdx - pageStartIdx }).map((_, offset) => {
                        const lvlIdx = pageStartIdx + offset;
                        const isCompleted = currentCountryCompleted.includes(lvlIdx);
                        const isSelected = lvlIdx === clampedSelectedLevelIdx;
                        const isUnlocked = isCurrentCountryUnlocked && lvlIdx <= maxUnlockedInCountry;

                        return (
                          <div key={lvlIdx} className="relative z-10 flex flex-col items-center">
                            {isSelected && (
                              <div
                                className="absolute -top-3.5 w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent border-t-[#22C55E] animate-float-bob"
                                aria-hidden="true"
                              />
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (!isCurrentCountryUnlocked) {
                                  sound.playExplosionBoom(false);
                                  showToast(wt.conquerPrev);
                                  return;
                                }
                                if (!isUnlocked) {
                                  sound.playExplosionBoom(false);
                                  showToast(t.unlockHint);
                                  return;
                                }
                                sound.unlock();
                                sound.playChainSelect(offset);
                                setSelectedLevelIdx(lvlIdx);
                              }}
                              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full font-display font-bold text-xs flex items-center justify-center border-2 transition-all cursor-pointer tabular-nums ${
                                isSelected
                                  ? 'bg-[#22C55E] text-white border-white shadow-[0_4px_10px_rgba(34,197,94,0.45)] scale-110'
                                  : isCompleted
                                  ? 'bg-[#38A3FF] text-white border-white shadow-xs'
                                  : isUnlocked
                                  ? 'bg-white text-slate-800 border-slate-300'
                                  : 'bg-slate-400 text-slate-100 border-slate-200'
                              }`}
                            >
                              {isCompleted && !isSelected ? (
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              ) : !isUnlocked ? (
                                <Lock className="w-3 h-3" />
                              ) : (
                                lvlIdx + 1
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {totalLevelPages > 1 && (
                      <button
                        type="button"
                        disabled={currentLevelPage >= totalLevelPages - 1}
                        onClick={() =>
                          setSelectedLevelIdx(
                            Math.min(totalCountryLevels - 1, (currentLevelPage + 1) * levelPageSize)
                          )
                        }
                        className="w-7 h-7 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-700 disabled:opacity-35 cursor-pointer shrink-0"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Game Mode Selector */}
                <div className="w-full flex items-center gap-1.5 overflow-x-auto py-0.5">
                  {(
                    [
                      { id: 'campaign' as const, label: 'Campaign', labelAr: 'الحملة' },
                      { id: 'country_wars' as const, label: 'Country Wars', labelAr: 'حرب الدول' },
                      { id: 'continent_wars' as const, label: 'Continent Wars', labelAr: 'حرب القارات' },
                      { id: 'boss' as const, label: 'Giant Boss Battles', labelAr: 'معارك الزعماء العملاقه' },
                      { id: 'siege' as const, label: 'Siege Mode', labelAr: 'وضع الحصار' },
                      { id: 'survival' as const, label: 'Survival Waves', labelAr: 'موجات البقاء' },
                      { id: 'blitz' as const, label: 'Blitz 60s', labelAr: 'بليتز 60ث' },
                      { id: 'team2v2' as const, label: '2v2 Teams', labelAr: 'فرق 2 ضد 2' },
                      { id: 'team3v3' as const, label: '3v3 Teams', labelAr: 'فرق 3 ضد 3' },
                    ] as const
                  ).map((gm) => {
                    const active = selectedGameMode === gm.id;
                    const isBoss = gm.id === 'boss';
                    const isCountryWars = gm.id === 'country_wars';
                    const isContinentWars = gm.id === 'continent_wars';
                    return (
                      <button
                        key={gm.id}
                        type="button"
                        onClick={() => {
                          sound.unlock();
                          sound.playChainSelect(0);
                          setSelectedGameMode(gm.id);
                        }}
                        className={`px-3 py-1.5 rounded-xl font-display font-bold text-xs whitespace-nowrap transition-all cursor-pointer shrink-0 border flex items-center gap-1 ${
                          active
                            ? isBoss
                              ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white border-rose-300 shadow-xs'
                              : isCountryWars
                              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-300 shadow-xs'
                              : isContinentWars
                              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-indigo-300 shadow-xs'
                              : 'bg-[#38A3FF] text-white border-[#1B4F72] shadow-xs'
                            : isBoss
                            ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            : isCountryWars
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : isContinentWars
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-sky-50'
                        }`}
                      >
                        {isBoss && <Skull className="w-3.5 h-3.5 shrink-0" />}
                        {isCountryWars && <Flag className="w-3.5 h-3.5 shrink-0" />}
                        {isContinentWars && <Globe className="w-3.5 h-3.5 shrink-0" />}
                        <span>{isAr ? gm.labelAr : gm.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Country Wars Inline Configuration Panel */}
                {selectedGameMode === 'country_wars' && (
                  <div className="w-full bg-white/95 rounded-3xl p-3.5 border-2 border-emerald-200 shadow-sm space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Flag className="w-4 h-4 text-emerald-600" />
                        <span className="font-display font-bold text-sm text-slate-900">
                          {isAr ? 'إعداد حرب الدول (الأفضل من 3 بالأعلام)' : 'Country Wars (Best-of-3 Flag Battle)'}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold">
                        {isAr ? 'اهزم جميع الأعداء للفوز الفوري' : 'Defeat all enemies to win'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          {isAr ? 'الدولة التي تمثلها' : 'Representing Nation'}
                        </label>
                        <select
                          value={cwCountryCode}
                          onChange={(e) => {
                            const code = e.target.value;
                            setCwCountryCode(code);
                            setSave((p) => ({ ...p, countryCode: code }));
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                        >
                          {COUNTRY_WARS_NATIONS.map((n) => (
                            <option key={n.code} value={n.code}>
                              {countryCodeToFlag(n.code)} {isAr ? n.nameAr : n.nameEn}
                            </option>
                          ))}
                          {WORLD_COUNTRIES.filter((c) => !COUNTRY_WARS_NATIONS.some((n) => n.code === c.code)).map((c) => (
                            <option key={c.code} value={c.code}>
                              {countryCodeToFlag(c.code)} {getLocalizedCountryName(c.code, c.name, lang, langMeta.bcp47)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          {isAr ? 'نوع الخصوم' : 'Opponent Type'}
                        </label>
                        <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
                          <button
                            type="button"
                            onClick={() => {
                              setCwOpponentType('bots');
                              if (cwSearching) {
                                mpClient.cancelCountryWarsQueue();
                                setCwSearching(false);
                              }
                            }}
                            className={`py-1.5 rounded-lg font-display font-bold text-xs cursor-pointer transition-all ${
                              cwOpponentType === 'bots' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
                            }`}
                          >
                            {isAr ? 'ضد البوتات' : 'Play vs. Bots'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setCwOpponentType('real')}
                            className={`py-1.5 rounded-lg font-display font-bold text-xs cursor-pointer transition-all ${
                              cwOpponentType === 'real' ? 'bg-white text-[#38A3FF] shadow-xs' : 'text-slate-600'
                            }`}
                          >
                            {isAr ? 'ضد لاعبين حقيقيين' : 'Play vs. Real Players'}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] font-bold text-slate-500 mb-1">
                        {isAr ? 'النظام ومساحة الخريطة' : 'Format & Map Scale'}
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                        {(
                          [
                            { id: '1v1' as const, label: '1v1', area: '500,000 km²', areaAr: '500 ألف كم²' },
                            { id: '3p' as const, label: '3P FFA', area: '1,000,000 km²', areaAr: '1 مليون كم²' },
                            { id: '2v2' as const, label: '2v2', area: '2,000,000 km²', areaAr: '2 مليون كم²' },
                            { id: '4p' as const, label: '4P FFA', area: '2,000,000 km²', areaAr: '2 مليون كم²' },
                            { id: '5p' as const, label: '5P FFA', area: '3,000,000 km²', areaAr: '3 مليون كم²' },
                            { id: '6p' as const, label: '6P FFA', area: '4,000,000 km²', areaAr: '4 مليون كم²' },
                          ] as const
                        ).map((fmt) => (
                          <button
                            key={fmt.id}
                            type="button"
                            onClick={() => {
                              sound.playChainSelect(0);
                              setCwFormat(fmt.id);
                            }}
                            className={`py-1.5 px-2 rounded-xl border text-center cursor-pointer transition-all ${
                              cwFormat === fmt.id
                                ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50'
                            }`}
                          >
                            <div className="font-display font-bold text-xs leading-tight">{fmt.label}</div>
                            <div className={`text-[9px] font-semibold leading-tight mt-0.5 ${cwFormat === fmt.id ? 'text-emerald-100' : 'text-slate-500'}`}>
                              {isAr ? fmt.areaAr : fmt.area}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Continent Wars Inline Configuration Panel */}
                {selectedGameMode === 'continent_wars' && (
                  <div className="w-full bg-white/95 rounded-3xl p-3.5 border-2 border-indigo-200 shadow-sm space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4 text-indigo-600" />
                        <span className="font-display font-bold text-sm text-slate-900">
                          {isAr ? 'محرك حرب القارات (5 قارات · غزو من مرحلتين)' : 'Continent Wars Engine (5 Continents · 2-Phase)'}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 text-[10px] font-bold">
                        {contWarOpponentType === 'real_players'
                          ? isAr ? '🪙 +200 عملة/فوز · الصوت مفعّل' : '🪙 +200 Coins/Win · Voice Chat ON'
                          : isAr ? '🪙 +200 عملة/فوز · الصوت معطّل' : '🪙 +200 Coins/Win · Voice OFF'}
                      </span>
                    </div>

                    {save.activeContinentWarSession && save.activeContinentWarSession.status === 'in_progress' && (
                      <div className="p-2.5 rounded-2xl bg-indigo-50 border border-indigo-200 flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-display font-bold text-indigo-950">
                          <div>
                            {getContinentWarDef(save.activeContinentWarSession.playerContinent).emoji}{' '}
                            {isAr
                              ? getContinentWarDef(save.activeContinentWarSession.playerContinent).nameAr
                              : getContinentWarDef(save.activeContinentWarSession.playerContinent).nameEn}{' '}
                            ({save.activeContinentWarSession.homeTerritoriesCleared}/
                            {save.activeContinentWarSession.homeTotalTerritories}) →{' '}
                            {getContinentWarDef(save.activeContinentWarSession.enemyContinent).emoji}{' '}
                            {isAr
                              ? getContinentWarDef(save.activeContinentWarSession.enemyContinent).nameAr
                              : getContinentWarDef(save.activeContinentWarSession.enemyContinent).nameEn}{' '}
                            ({save.activeContinentWarSession.enemyTerritoriesCleared}/
                            {save.activeContinentWarSession.enemyTotalTerritories})
                          </div>
                          <div className="text-[10px] text-indigo-700">
                            {save.activeContinentWarSession.phase === 'clearing_home_territory'
                              ? isAr ? 'المرحلة 1: تحرير قارتك' : 'Phase 1: Securing Home Continent'
                              : isAr ? 'المرحلة 2: غزو القارة المنافسة' : 'Phase 2: Invading Rival Continent'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const savedCw = save.activeContinentWarSession;
                            if (!savedCw) return;
                            startContinentWarPhase(savedCw.phase, { resumeSession: savedCw });
                          }}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-display font-bold text-xs shadow-xs cursor-pointer"
                        >
                          {isAr ? 'استئناف الحرب ▶' : 'Resume War ▶'}
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                      {CONTINENT_WAR_DEFS.map((cDef) => {
                        const selected = contWarPlayerContinent === cDef.id;
                        return (
                          <button
                            key={cDef.id}
                            type="button"
                            onClick={() => {
                              sound.playChainSelect(0);
                              setContWarPlayerContinent(cDef.id);
                              if (contWarEnemyContinent === cDef.id) {
                                setContWarEnemyContinent('random');
                              }
                            }}
                            className={`p-2 rounded-xl border text-start cursor-pointer transition-all ${
                              selected
                                ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                                : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-indigo-50'
                            }`}
                          >
                            <div className="font-display font-bold text-xs flex items-center gap-1">
                              <span>{cDef.emoji}</span>
                              <span>{isAr ? cDef.nameAr : cDef.nameEn}</span>
                            </div>
                            <div className={`text-[10px] font-semibold mt-0.5 ${selected ? 'text-indigo-100' : 'text-slate-500'}`}>
                              {cDef.territoriesCount} {isAr ? 'إقليم' : 'Terr.'}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          {isAr ? 'القارة المنافسة (المرحلة 2)' : 'Rival Continent Target (Phase 2)'}
                        </label>
                        <select
                          value={contWarEnemyContinent}
                          onChange={(e) => setContWarEnemyContinent(e.target.value as 'random' | ContinentWarId)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                        >
                          <option value="random">
                            {isAr ? '🎲 قارة منافسة عشوائية' : '🎲 Random Rival Continent'}
                          </option>
                          {CONTINENT_WAR_DEFS.filter((d) => d.id !== contWarPlayerContinent).map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.emoji} {isAr ? d.nameAr : d.nameEn} ({d.territoriesCount}{' '}
                              {isAr ? 'إقليم' : 'Territories'})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          {isAr ? 'نمط الخصوم والمحادثة الصوتية' : 'Opponent Mode & Voice Chat'}
                        </label>
                        <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
                          <button
                            type="button"
                            onClick={() => {
                              setContWarOpponentType('bots');
                              if (contWarSearching) {
                                mpClient.cancelContinentWarsQueue();
                                setContWarSearching(false);
                                setContWarQueueCount(0);
                              }
                            }}
                            className={`py-1.5 px-2 rounded-lg font-display font-bold text-xs cursor-pointer transition-all flex items-center justify-center gap-1 ${
                              contWarOpponentType === 'bots' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
                            }`}
                          >
                            <MicOff className="w-3 h-3 shrink-0" />
                            <span>{isAr ? 'ضد البوتات' : 'vs. AI Bots'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setContWarOpponentType('real_players')}
                            className={`py-1.5 px-2 rounded-lg font-display font-bold text-xs cursor-pointer transition-all flex items-center justify-center gap-1 ${
                              contWarOpponentType === 'real_players' ? 'bg-white text-[#38A3FF] shadow-xs' : 'text-slate-600'
                            }`}
                          >
                            <Mic className="w-3 h-3 shrink-0" />
                            <span>{isAr ? 'لاعبون حقيقيون' : 'vs. Real Players'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Main CTA & Side Feature Badges */}
                <div className="w-full max-w-lg flex items-center justify-center gap-3 sm:gap-5 pt-1">
                  {/* Daily Ops & Streak Badge */}
                  <button
                    type="button"
                    onClick={() => {
                      sound.unlock();
                      sound.playBoing();
                      setShowDailyOps(true);
                    }}
                    className="relative flex flex-col items-center justify-center w-20 py-2 px-2 rounded-2xl bg-white hover:bg-sky-50 border-2 border-slate-200 shadow-[0_4px_0_#CBD5E1] active:translate-y-0.5 transition-all cursor-pointer shrink-0"
                  >
                    {(dailyAvailable || !streakClaimedToday) && (
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-500 border-2 border-white animate-bounce" />
                    )}
                    {effectiveDailyStreak > 0 && (
                      <span className="absolute -top-1.5 -left-1.5 px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[9px] font-display font-bold tabular-nums border border-white shadow-xs flex items-center gap-0.5">
                        <Flame className="w-2.5 h-2.5 fill-current" />
                        {effectiveDailyStreak}
                      </span>
                    )}
                    <CalendarCheck className="w-5 h-5 text-[#38A3FF]" />
                    <span className="font-display text-[11px] font-bold text-slate-700 mt-1 whitespace-nowrap">
                      {isAr ? 'المكافآت' : t.dailyOps}
                    </span>
                  </button>

                  {/* Main CTA: Giant Boss Red Button, Country Wars Launch, Campaign Play, or Early Unlock */}
                  {selectedGameMode === 'boss' ? (
                    <button
                      type="button"
                      onClick={() => startLevel(clampedSelectedLevelIdx, selectedCountryIdx, 'boss')}
                      className="flex-1 max-w-[260px] py-3 px-5 rounded-2xl bg-gradient-to-b from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 active:translate-y-1 text-white font-display shadow-[0_6px_0_#991B1B,0_14px_26px_rgba(220,38,38,0.4)] border-2 border-white/70 transition-all cursor-pointer animate-cta-bounce"
                    >
                      <div className="text-base sm:text-lg font-bold leading-tight flex items-center justify-center gap-1.5">
                        <Skull className="w-5 h-5 shrink-0" />
                        <span>{isAr ? 'معارك الزعماء العملاقه' : 'Giant Boss Battles'}</span>
                      </div>
                      <div className="text-[11px] font-bold tracking-wider text-rose-100 mt-1 whitespace-nowrap truncate">
                        {currentCountryFlag} {currentCountryDisplayName} · {clampedSelectedLevelIdx + 1}/{totalCountryLevels}
                      </div>
                    </button>
                  ) : selectedGameMode === 'country_wars' ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.unlock();
                        sound.playBoing();
                        if (cwOpponentType === 'bots') {
                          startCountryWarsSeriesRound(1);
                          return;
                        }
                        if (cwSearching) {
                          mpClient.cancelCountryWarsQueue();
                          setCwSearching(false);
                          setCwQueueCount(0);
                          return;
                        }
                        const fmtMap: Record<typeof cwFormat, { targetPlayers: number; isTeam2v2: boolean }> = {
                          '1v1': { targetPlayers: 2, isTeam2v2: false },
                          '3p': { targetPlayers: 3, isTeam2v2: false },
                          '2v2': { targetPlayers: 4, isTeam2v2: true },
                          '4p': { targetPlayers: 4, isTeam2v2: false },
                          '5p': { targetPlayers: 5, isTeam2v2: false },
                          '6p': { targetPlayers: 6, isTeam2v2: false },
                        };
                        const cfg = fmtMap[cwFormat];
                        setCwSearching(true);
                        mpClient.joinCountryWarsQueue({
                          playerCode: save.playerCode,
                          playerName:
                            save.playerName === 'Commander' && isAr
                              ? 'قائد ميداني'
                              : save.playerName || (isAr ? 'قائد ميداني' : 'Commander'),
                          avatarId: save.avatarId,
                          frameId: save.frameId,
                          countryCode: cwCountryCode,
                          targetPlayers: cfg.targetPlayers,
                          isTeam2v2: cfg.isTeam2v2,
                        });
                      }}
                      className={`flex-1 max-w-[260px] py-3 px-5 rounded-2xl active:translate-y-1 text-white font-display border-2 border-white/70 transition-all cursor-pointer ${
                        cwOpponentType === 'real' && cwSearching
                          ? 'bg-gradient-to-b from-rose-500 to-red-600 shadow-[0_6px_0_#991B1B]'
                          : 'bg-gradient-to-b from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 shadow-[0_6px_0_#0F766E,0_14px_26px_rgba(16,185,129,0.38)] animate-cta-bounce'
                      }`}
                    >
                      <div className="text-base sm:text-lg font-bold leading-tight flex items-center justify-center gap-1.5">
                        <Flag className="w-5 h-5 shrink-0" />
                        <span>
                          {cwOpponentType === 'bots'
                            ? isAr ? 'ابدأ حرب الدول' : 'Launch Country War'
                            : cwSearching
                            ? isAr ? `إلغاء البحث (${cwQueueCount})` : `Cancel Queue (${cwQueueCount})`
                            : isAr ? 'بحث عن خصوم حقيقيين' : 'Find Real Opponents'}
                        </span>
                      </div>
                      <div className="text-[11px] font-bold tracking-wider text-emerald-50 mt-1 whitespace-nowrap truncate">
                        {countryCodeToFlag(cwCountryCode)}{' '}
                        {isAr ? getNationFlagTheme(cwCountryCode).nameAr : getNationFlagTheme(cwCountryCode).nameEn} · {cwFormat.toUpperCase()}
                      </div>
                    </button>
                  ) : selectedGameMode === 'continent_wars' ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.unlock();
                        sound.playBoing();
                        if (contWarOpponentType === 'bots') {
                          startContinentWarPhase('clearing_home_territory', {
                            playerContinent: contWarPlayerContinent,
                            enemyContinent:
                              contWarEnemyContinent === 'random' ? undefined : contWarEnemyContinent,
                            opponentMode: 'bots',
                            fresh: true,
                          });
                          return;
                        }
                        if (contWarSearching) {
                          mpClient.cancelContinentWarsQueue();
                          setContWarSearching(false);
                          setContWarQueueCount(0);
                          return;
                        }
                        setContWarSearching(true);
                        mpClient.joinContinentWarsQueue({
                          playerCode: save.playerCode,
                          playerName:
                            save.playerName === 'Commander' && isAr
                              ? 'قائد ميداني'
                              : save.playerName || (isAr ? 'قائد ميداني' : 'Commander'),
                          avatarId: save.avatarId,
                          frameId: save.frameId,
                          countryCode: save.countryCode,
                          playerContinent: contWarPlayerContinent,
                          enemyContinent: contWarEnemyContinent,
                          targetPlayers: 4,
                        });
                      }}
                      className={`flex-1 max-w-[270px] py-3 px-5 rounded-2xl active:translate-y-1 text-white font-display border-2 border-white/70 transition-all cursor-pointer ${
                        contWarOpponentType === 'real_players' && contWarSearching
                          ? 'bg-gradient-to-b from-rose-500 to-red-600 shadow-[0_6px_0_#991B1B]'
                          : 'bg-gradient-to-b from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 shadow-[0_6px_0_#4338CA,0_14px_26px_rgba(99,102,241,0.38)] animate-cta-bounce'
                      }`}
                    >
                      <div className="text-base sm:text-lg font-bold leading-tight flex items-center justify-center gap-1.5">
                        <Globe className="w-5 h-5 shrink-0" />
                        <span>
                          {contWarOpponentType === 'bots'
                            ? isAr ? 'حرب قارات جديدة' : 'New Continent War'
                            : contWarSearching
                            ? isAr ? `إلغاء البحث (${contWarQueueCount})` : `Cancel Queue (${contWarQueueCount})`
                            : isAr ? 'مطابقة حرب القارات' : 'Find Continent Rivals'}
                        </span>
                      </div>
                      <div className="text-[11px] font-bold tracking-wider text-indigo-100 mt-1 whitespace-nowrap truncate">
                        {getContinentWarDef(contWarPlayerContinent).emoji}{' '}
                        {isAr ? getContinentWarDef(contWarPlayerContinent).nameAr : getContinentWarDef(contWarPlayerContinent).nameEn}{' '}
                        ·{' '}
                        {contWarOpponentType === 'real_players'
                          ? isAr ? 'صوت مفعّل (+200/فوز)' : 'Voice ON (+200/Win)'
                          : isAr ? 'بوتات (+200/فوز)' : 'AI Bots (+200/Win)'}
                      </div>
                    </button>
                  ) : isCurrentCountryUnlocked ? (
                    <button
                      type="button"
                      onClick={() => startLevel(clampedSelectedLevelIdx, selectedCountryIdx)}
                      className="relative flex-1 max-w-[250px] py-3 px-5 rounded-2xl bg-gradient-to-b from-[#2EE06B] to-[#1DB954] hover:from-[#26D060] hover:to-[#18A349] active:translate-y-1 text-white font-display shadow-[0_6px_0_#138038,0_14px_26px_rgba(29,185,84,0.38)] border-2 border-white/60 transition-all cursor-pointer animate-cta-bounce"
                    >
                      {tutorialStep === 'start_match' && (
                        <div
                          className="absolute -top-6 right-3 pointer-events-none animate-hand-poke z-20 drop-shadow-[0_3px_4px_rgba(15,23,42,0.35)]"
                          aria-hidden="true"
                        >
                          <svg viewBox="0 0 36 36" className="w-8 h-8">
                            <path
                              d="M15 4 C13 4 12 6 12 8 V17 L9.5 14.5 C8 13 6 14 6 16 C6 18 11 25 14 28 C16 30 19 31 23 31 C28 31 30 27 30 21 V14 C30 12 28 11 26.5 12 C25.5 10.5 23.5 10.5 22.5 11.5 C21.5 10 19.5 10 18.5 11.5 V8 C18.5 5.5 17 4 15 4 Z"
                              fill="#FFFFFF"
                              stroke="#1E293B"
                              strokeWidth="2.2"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                      )}
                      <div className="text-xl font-bold leading-none tracking-wide">{t.play}</div>
                      <div className="text-[11px] font-bold tracking-wider text-emerald-50 mt-1 whitespace-nowrap truncate">
                        {currentCountryFlag} {currentCountryDisplayName} · {clampedSelectedLevelIdx + 1}/{totalCountryLevels}
                      </div>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleUnlockCountryEarly}
                      className="flex-1 max-w-[250px] py-3 px-5 rounded-2xl bg-gradient-to-b from-[#38A3FF] to-[#1D8FE8] hover:from-[#2D94EB] hover:to-[#167ACC] active:translate-y-1 text-white font-display shadow-[0_6px_0_#1B4F72,0_12px_22px_rgba(56,163,255,0.35)] border-2 border-white/60 transition-all cursor-pointer"
                    >
                      <div className="text-sm sm:text-base font-bold leading-none flex items-center justify-center gap-1.5 whitespace-nowrap">
                        <Ticket className="w-4 h-4" /> 5 · {wt.unlockEarly}
                      </div>
                      <div className="text-[10px] font-bold text-sky-100 mt-1 truncate">
                        {wt.conquerPrev}
                      </div>
                    </button>
                  )}

                  {/* League / 10-Day Top 200 Leaderboard Badge */}
                  <button
                    type="button"
                    onClick={() => {
                      sound.unlock();
                      sound.playBoing();
                      mpClient.fetchLeaderboard();
                      setShowLeague(true);
                    }}
                    className="relative flex flex-col items-center justify-center w-24 py-2 px-2 rounded-2xl bg-white hover:bg-amber-50 border-2 border-slate-200 shadow-[0_4px_0_#CBD5E1] active:translate-y-0.5 transition-all cursor-pointer shrink-0"
                  >
                    <Trophy className="w-5 h-5 text-amber-500" />
                    <span className="font-display text-[11px] font-bold text-slate-700 mt-1 whitespace-nowrap">
                      {isAr ? 'أفضل 200' : 'Top 200'}
                    </span>
                  </button>
                </div>

                {/* Multiplayer Arena (2-6 Players Dynamic Map & Global Language+Gender Matchmaking) */}
                <div className="w-full bg-white/95 rounded-3xl p-3.5 border border-slate-200 shadow-sm space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#38A3FF]" />
                      <h3 className="font-display font-bold text-sm text-slate-900">
                        {isAr ? 'الساحة الجماعية (2–6 لاعبين)' : 'Multiplayer Arena (2–6 Players)'}
                      </h3>
                    </div>
                    <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                      {(() => {
                        const preset = AREA_SCALE_PRESETS.find((p) => p.areaKm2 === (mpRoom ? mpRoom.mapAreaKm2 : mpMapAreaKm2));
                        if (preset) return isAr ? preset.labelAr : preset.labelEn;
                        return formatAreaKm2(mpRoom ? mpRoom.mapAreaKm2 : mpMapAreaKm2);
                      })()}
                    </span>
                  </div>

                  {!mpRoom ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {/* Private Room Create & Join */}
                        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display font-bold text-xs text-slate-800">
                              {isAr ? 'غرفة خاصة (2-6 لاعبين)' : 'Private Room (2–6 Players)'}
                            </span>
                            <div className="flex items-center gap-1 flex-wrap">
                              {[2, 3, 4, 5, 6].map((cnt) => (
                                <button
                                  key={cnt}
                                  type="button"
                                  onClick={() => {
                                    sound.playChainSelect(0);
                                    setMpPlayersCount(cnt);
                                    setMpMapAreaKm2(getDefaultAreaForPlayers(cnt));
                                    if (cnt !== 4 && (mpRoomMode === 'team2v2' || mpRoomMode === 'country_wars_2v2')) {
                                      setMpRoomMode(mpRoomMode === 'country_wars_2v2' ? 'country_wars' : 'standard');
                                    } else if (cnt !== 6 && mpRoomMode === 'team3v3') {
                                      setMpRoomMode('standard');
                                    }
                                  }}
                                  className={`px-2 h-7 rounded-lg font-display font-bold text-[11px] cursor-pointer whitespace-nowrap ${
                                    mpPlayersCount === cnt
                                      ? 'bg-[#38A3FF] text-white'
                                      : 'bg-white text-slate-700 border border-slate-200'
                                  }`}
                                >
                                  {isAr ? `${cnt} لاعبين` : `${cnt}P`}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="text-[11px] font-bold text-sky-700 bg-sky-50 border border-sky-200 rounded-xl px-2.5 py-1 flex items-center justify-between">
                            <span>{isAr ? 'توزيع الفرق:' : 'Match Setup:'}</span>
                            <span className="tabular-nums">
                              {mpRoomMode === 'team2v2' || mpRoomMode === 'country_wars_2v2'
                                ? isAr ? '2 ضد 2 (4 لاعبين)' : '2v2 Teams (4 Players)'
                                : mpRoomMode === 'team3v3'
                                ? isAr ? '3 ضد 3 (6 لاعبين)' : '3v3 Teams (6 Players)'
                                : mpPlayersCount === 2
                                ? isAr ? '1 ضد 1 (لاعبان)' : '1v1 (2 Players)'
                                : isAr ? `حر للجميع (${mpPlayersCount} لاعبين)` : `${mpPlayersCount}P Free-For-All`}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <select
                              value={mpMapAreaKm2}
                              onChange={(e) => setMpMapAreaKm2(Number(e.target.value))}
                              aria-label={isAr ? 'حجم الخريطة' : 'Map Scale'}
                              className="w-full min-w-0 px-2.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800"
                            >
                              {AREA_SCALE_PRESETS.map((preset) => (
                                <option key={preset.areaKm2} value={preset.areaKm2}>
                                  {isAr ? preset.labelAr : preset.labelEn}
                                </option>
                              ))}
                            </select>
                            <select
                              value={mpRoomMode}
                              onChange={(e) => {
                                const nextMode = e.target.value as RoomModeId;
                                setMpRoomMode(nextMode);
                                if (nextMode === 'team2v2' || nextMode === 'country_wars_2v2') {
                                  setMpPlayersCount(4);
                                  setMpMapAreaKm2(getDefaultAreaForPlayers(4));
                                } else if (nextMode === 'team3v3') {
                                  setMpPlayersCount(6);
                                  setMpMapAreaKm2(getDefaultAreaForPlayers(6));
                                }
                              }}
                              aria-label={isAr ? 'وضع الغرفة' : 'Room Mode'}
                              className="w-full min-w-0 px-2.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800"
                            >
                              <option value="standard">{isAr ? 'حر للجميع' : 'Free-For-All'}</option>
                              <option value="country_wars">{isAr ? 'حرب الدول بالأعلام' : 'Country Wars (Flags)'}</option>
                              <option value="country_wars_2v2">{isAr ? 'حرب الدول 2 ضد 2 (4 لاعبين)' : 'Country Wars 2v2 (4P)'}</option>
                              <option value="continent_wars">{isAr ? 'حرب القارات' : 'Continent Wars'}</option>
                              <option value="boss">{isAr ? 'معارك الزعماء العمالقة' : 'Boss Battles (Co-op)'}</option>
                              <option value="siege">{isAr ? 'وضع الحصار' : 'Siege Mode'}</option>
                              <option value="blitz">{isAr ? 'بليتز 60ث' : 'Blitz 60s'}</option>
                              <option value="survival">{isAr ? 'موجات البقاء' : 'Survival Waves'}</option>
                              <option value="team2v2">{isAr ? 'فرق 2 ضد 2 (4 لاعبين)' : '2v2 Teams (4P)'}</option>
                              <option value="team3v3">{isAr ? 'فرق 3 ضد 3 (6 لاعبين)' : '3v3 Teams (6P)'}</option>
                            </select>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <select
                              value={mpRoomMapId}
                              onChange={(e) => setMpRoomMapId(e.target.value)}
                              aria-label={isAr ? 'الخريطة' : 'Map Choice'}
                              className="w-full min-w-0 px-2.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800"
                            >
                              <option value="arena">{isAr ? 'ساحة ديناميكية' : 'Dynamic Arena'}</option>
                              {WORLD_COUNTRIES.slice(0, 45).map((c) => (
                                <option key={c.code} value={c.code}>
                                  {countryCodeToFlag(c.code)}{' '}
                                  {getLocalizedCountryName(c.code, c.name, lang, langMeta.bcp47)}
                                </option>
                              ))}
                            </select>
                            <select
                              value={mpRoomSpeed}
                              onChange={(e) => setMpRoomSpeed(e.target.value as RoomGameSpeed)}
                              aria-label={isAr ? 'سرعة اللعب' : 'Game Speed'}
                              className="w-full min-w-0 px-2.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800"
                            >
                              <option value="normal">{isAr ? 'سرعة عادية (1x)' : 'Speed: Normal (1x)'}</option>
                              <option value="fast">{isAr ? 'سرعة سريعة (1.35x)' : 'Speed: Fast (1.35x)'}</option>
                              <option value="turbo">{isAr ? 'سرعة توربو (1.75x)' : 'Speed: Turbo (1.75x)'}</option>
                            </select>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                sound.unlock();
                                sound.playBoing();
                                mpClient.createRoom({
                                  playerName: save.playerName === 'Commander' && isAr ? 'قائد ميداني' : (save.playerName || (isAr ? 'قائد ميداني' : 'Commander')),
                                  avatarId: save.avatarId,
                                  frameId: save.frameId,
                                  maxPlayers: mpPlayersCount,
                                  mapAreaKm2: mpMapAreaKm2,
                                  gameMode: mpRoomMode,
                                  gameSpeed: mpRoomSpeed,
                                  mapId: mpRoomMapId,
                                });
                              }}
                              className="px-3.5 py-2 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display font-bold text-xs cursor-pointer shrink-0 whitespace-nowrap"
                            >
                              {isAr ? 'إنشاء غرفة' : 'Create Room'}
                            </button>
                            <input
                              type="text"
                              maxLength={10}
                              value={joinRoomCodeInput}
                              onChange={(e) => setJoinRoomCodeInput(e.target.value.toUpperCase())}
                              placeholder={isAr ? 'رمز الغرفة أو LAN' : 'Room / LAN Code'}
                              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-display font-bold uppercase text-slate-900"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                sound.unlock();
                                if (!joinRoomCodeInput.trim()) return;
                                mpClient.joinRoom({
                                  roomCode: joinRoomCodeInput.trim().toUpperCase(),
                                  playerName: save.playerName === 'Commander' && isAr ? 'قائد ميداني' : (save.playerName || (isAr ? 'قائد ميداني' : 'Commander')),
                                  avatarId: save.avatarId,
                                  frameId: save.frameId,
                                  wifiSsid: lanJoinSsidInput.trim() || lanWifiSsid.trim() || undefined,
                                });
                              }}
                              className="px-3 py-2 rounded-xl bg-[#1B4F72] hover:bg-[#153E5B] text-white font-display font-bold text-xs cursor-pointer shrink-0 whitespace-nowrap"
                            >
                              {isAr ? 'انضمام' : 'Join'}
                            </button>
                          </div>
                        </div>

                        {/* Global Matchmaking: Strictly Spoken Language + Gender (Zero Country Filter) */}
                        <div className="p-3 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-display font-bold text-xs text-slate-900">
                              {isAr ? 'البحث العالمي (اللغة + الجنس فقط)' : 'Global Matchmaking (Language + Gender Only)'}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[10px] font-bold tabular-nums whitespace-nowrap">
                                {isAr ? `متصل: ${onlineCount}` : `Online: ${onlineCount}`}
                              </span>
                              {matchSearching && (
                                <span className="px-2 py-0.5 rounded-lg bg-sky-600 text-white text-[10px] font-bold tabular-nums animate-pulse whitespace-nowrap">
                                  {matchedQueueCount}/6
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <select
                              value={matchLang}
                              onChange={(e) => setMatchLang(e.target.value as LangCode)}
                              aria-label={isAr ? 'لغة المطابقة' : 'Matchmaking Language'}
                              className="w-full min-w-0 px-2.5 py-2 rounded-xl bg-white border border-sky-200 text-xs font-bold text-slate-800"
                            >
                              {LANGUAGES.map((l) => (
                                <option key={l.code} value={l.code}>
                                  {l.nativeName}
                                </option>
                              ))}
                            </select>

                            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-sky-200">
                              {(['male', 'female'] as const).map((g) => (
                                <button
                                  key={g}
                                  type="button"
                                  onClick={() => setMatchGender(g)}
                                  className={`flex-1 py-1 rounded-lg font-display font-bold text-xs cursor-pointer ${
                                    matchGender === g ? 'bg-[#38A3FF] text-white' : 'text-slate-600'
                                  }`}
                                >
                                  {g === 'male'
                                    ? isAr ? 'ذكر' : 'Male'
                                    : isAr ? 'أنثى' : 'Female'}
                                </button>
                              ))}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              sound.unlock();
                              sound.playBoing();
                              if (!isOnline) {
                                showToast(
                                  isAr
                                    ? 'يتطلب البحث العالمي الاتصال بالإنترنت أو بيانات الهاتف.'
                                    : 'Internet or Mobile Data required for global matchmaking.'
                                );
                                return;
                              }
                              if (matchSearching) {
                                mpClient.cancelMatchmaking();
                                setMatchSearching(false);
                                setMatchedQueueCount(0);
                              } else {
                                setMatchSearching(true);
                                mpClient.joinMatchmaking({
                                  playerName: save.playerName === 'Commander' && isAr ? 'قائد ميداني' : (save.playerName || (isAr ? 'قائد ميداني' : 'Commander')),
                                  avatarId: save.avatarId,
                                  frameId: save.frameId,
                                  language: matchLang,
                                  gender: matchGender,
                                });
                              }
                            }}
                            className={`w-full py-2 rounded-xl font-display font-bold text-xs text-white cursor-pointer transition-colors ${
                              matchSearching ? 'bg-rose-500 hover:bg-rose-600' : 'bg-[#38A3FF] hover:bg-[#1D8FE8]'
                            }`}
                          >
                            {matchSearching
                              ? isAr ? `إلغاء البحث (${matchedQueueCount}/6)...` : `Cancel Search (${matchedQueueCount}/6)...`
                              : isAr ? 'بحث عن مباراة عالمية' : 'Find Global Match'}
                          </button>
                        </div>
                      </div>

                      {/* True Local Network (Same Wi-Fi / LAN) Host & Friends Discovery */}
                      <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Wifi className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span className="font-display font-bold text-xs text-slate-900">
                              {isAr
                                ? 'اللعب مع الأصدقاء على نفس شبكة الواي فاي (LAN)'
                                : 'Local Wi-Fi / LAN Friends Room (Same Network)'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              sound.unlock();
                              mpClient.listLanRooms();
                              showToast(isAr ? 'جاري البحث عن غرف الواي فاي...' : 'Scanning same-Wi-Fi rooms...');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 font-display font-bold text-[11px] cursor-pointer flex items-center gap-1"
                          >
                            <Radio className="w-3 h-3" />
                            <span>{isAr ? 'تحديث الشبكة' : 'Scan Wi-Fi'}</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            maxLength={28}
                            value={lanWifiSsid}
                            onChange={(e) => setLanWifiSsid(e.target.value)}
                            placeholder={
                              isAr
                                ? 'اسم شبكة الواي فاي (اختياري)'
                                : 'Wi-Fi SSID (optional, auto-subnet)'
                            }
                            className="sm:col-span-2 w-full min-w-0 px-2.5 py-2 rounded-xl bg-white border border-emerald-200 text-xs font-bold text-slate-900"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              sound.unlock();
                              sound.playBoing();
                              mpClient.createRoom({
                                playerName: save.playerName === 'Commander' && isAr ? 'قائد ميداني' : (save.playerName || (isAr ? 'قائد ميداني' : 'Commander')),
                                avatarId: save.avatarId,
                                frameId: save.frameId,
                                maxPlayers: mpPlayersCount,
                                mapAreaKm2: mpMapAreaKm2,
                                gameMode: mpRoomMode,
                                gameSpeed: mpRoomSpeed,
                                mapId: mpRoomMapId,
                                isLanRoom: true,
                                wifiSsid: lanWifiSsid.trim(),
                              });
                            }}
                            className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                          >
                            <Wifi className="w-3.5 h-3.5" />
                            <span>{isAr ? 'استضافة غرفة واي فاي' : 'Host Wi-Fi Room'}</span>
                          </button>
                        </div>

                        {lanRooms.length > 0 ? (
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-bold text-emerald-900">
                              {isAr ? 'غرف الواي فاي القريبة المتاحة:' : 'Nearby Same-Wi-Fi Rooms:'}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {lanRooms.map((lr) => (
                                <div
                                  key={lr.code}
                                  className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-white border border-emerald-200"
                                >
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 font-display font-bold text-[10px] tracking-wider">
                                        {lr.code}
                                      </span>
                                      <span className="font-display font-bold text-xs text-slate-900 truncate">
                                        {lr.hostName}
                                      </span>
                                    </div>
                                    <div className="text-[10px] font-semibold text-slate-500 truncate mt-0.5 tabular-nums">
                                      {lr.wifiSsid || (isAr ? 'نفس الشبكة' : 'Same Router')} · {lr.playerCount}/{lr.maxPlayers} · {lr.gameSpeed.toUpperCase()} · {lr.mapId}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      sound.unlock();
                                      sound.playBoing();
                                      if (lr.wifiSsid && !lanJoinSsidInput.trim() && !lanWifiSsid.trim()) {
                                        setLanJoinSsidInput(lr.wifiSsid);
                                      }
                                      mpClient.joinRoom({
                                        roomCode: lr.code,
                                        playerName: save.playerName === 'Commander' && isAr ? 'قائد ميداني' : (save.playerName || (isAr ? 'قائد ميداني' : 'Commander')),
                                        avatarId: save.avatarId,
                                        frameId: save.frameId,
                                        wifiSsid: lr.wifiSsid || lanWifiSsid.trim() || undefined,
                                      });
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-[11px] cursor-pointer shrink-0"
                                  >
                                    {isAr ? 'انضمام' : 'Join'}
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <p className="text-[11px] font-semibold text-emerald-800/80">
                            {isAr
                              ? 'أنشئ غرفة واي فاي أعلاه وسيرى أصدقاؤك على نفس الراوتر أو نقطة الاتصال الغرفة فوراً للانضمام.'
                              : 'Host a Wi-Fi room above and friends connected to the same Wi-Fi/hotspot will see it here for instant 1-tap join.'}
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Active Room Lobby */
                    <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-1 rounded-xl bg-slate-900 text-amber-300 font-display font-bold text-xs tracking-widest">
                            {mpRoom.code}
                          </span>
                          {mpRoom.isLanRoom && (
                            <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-display font-bold text-[10px] flex items-center gap-1">
                              <Wifi className="w-3 h-3" />
                              {mpRoom.wifiSsid ? `Wi-Fi: ${mpRoom.wifiSsid}` : 'LAN Wi-Fi'}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(mpRoom.code);
                              showToast(isAr ? `تم نسخ ${mpRoom.code}` : `Copied ${mpRoom.code}`);
                            }}
                            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                            aria-label={isAr ? 'نسخ رمز الغرفة' : 'Copy Room Code'}
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold text-slate-700 tabular-nums">
                            {mpRoom.players.length}/{mpRoom.maxPlayers} · {(() => {
                              const modeMapAr: Record<RoomModeId, string> = {
                                standard: 'حر للجميع',
                                boss: 'معارك الزعماء العمالقة',
                                siege: 'وضع الحصار',
                                blitz: 'بليتز 60ث',
                                survival: 'موجات البقاء',
                                team2v2: 'فرق 2 ضد 2',
                                team3v3: 'فرق 3 ضد 3',
                                country_wars: 'حرب الدول بالأعلام',
                                country_wars_2v2: 'حرب الدول 2 ضد 2',
                                continent_wars: 'حرب القارات',
                              };
                              const modeMapEn: Record<RoomModeId, string> = {
                                standard: 'Free-For-All',
                                boss: 'Boss Battles',
                                siege: 'Siege Mode',
                                blitz: 'Blitz 60s',
                                survival: 'Survival Waves',
                                team2v2: '2v2 Teams',
                                team3v3: '3v3 Teams',
                                country_wars: 'Country Wars',
                                country_wars_2v2: 'Country Wars 2v2',
                                continent_wars: 'Continent Wars',
                              };
                              return (isAr ? modeMapAr : modeMapEn)[mpRoom.gameMode] ?? mpRoom.gameMode;
                            })()}
                            {mpRoom.gameSpeed ? ` · ${mpRoom.gameSpeed.toUpperCase()}` : ''}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {mpRoom.hostId === myClientId && (
                            <button
                              type="button"
                              onClick={() => mpClient.startRoom()}
                              className="px-3.5 py-1.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display font-bold text-xs cursor-pointer"
                            >
                              {isAr ? 'بدء المعركة' : 'Start Arena'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => mpClient.leaveRoom()}
                            className="px-3 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 font-display font-bold text-xs cursor-pointer"
                          >
                            {isAr ? 'مغادرة' : 'Leave'}
                          </button>
                        </div>
                      </div>

                      {mpRoom.hostId === myClientId && (
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex items-center gap-1 flex-wrap">
                            {[2, 3, 4, 5, 6].map((cnt) => (
                              <button
                                key={cnt}
                                type="button"
                                onClick={() => mpClient.updateRoomConfig({ maxPlayers: cnt, autoScaleArea: true })}
                                className={`px-2 py-1 rounded-lg font-display font-bold text-[11px] cursor-pointer whitespace-nowrap ${
                                  mpRoom.maxPlayers === cnt ? 'bg-[#38A3FF] text-white' : 'bg-white text-slate-700 border border-slate-200'
                                }`}
                              >
                                {isAr ? `${cnt} لاعبين` : `${cnt}P`}
                              </button>
                            ))}
                          </div>
                          <select
                            value={mpRoom.gameMode}
                            onChange={(e) => mpClient.updateRoomConfig({ gameMode: e.target.value as RoomModeId })}
                            aria-label={isAr ? 'وضع الغرفة' : 'Room Mode'}
                            className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold"
                          >
                            <option value="standard">{isAr ? 'حر للجميع' : 'Free-For-All'}</option>
                            <option value="country_wars">{isAr ? 'حرب الدول بالأعلام' : 'Country Wars'}</option>
                            <option value="country_wars_2v2">{isAr ? 'حرب الدول 2 ضد 2' : 'Country Wars 2v2'}</option>
                            <option value="continent_wars">{isAr ? 'حرب القارات' : 'Continent Wars'}</option>
                            <option value="team2v2">{isAr ? 'فرق 2 ضد 2' : '2v2 Teams'}</option>
                            <option value="team3v3">{isAr ? 'فرق 3 ضد 3' : '3v3 Teams'}</option>
                            <option value="boss">{isAr ? 'معارك الزعماء' : 'Boss Battles'}</option>
                            <option value="siege">{isAr ? 'وضع الحصار' : 'Siege Mode'}</option>
                            <option value="blitz">{isAr ? 'بليتز 60ث' : 'Blitz 60s'}</option>
                            <option value="survival">{isAr ? 'موجات البقاء' : 'Survival Waves'}</option>
                          </select>
                          <select
                            value={mpRoom.mapId || 'arena'}
                            onChange={(e) => mpClient.updateRoomConfig({ mapId: e.target.value })}
                            aria-label={isAr ? 'الخريطة' : 'Room Map'}
                            className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold"
                          >
                            <option value="arena">{isAr ? 'ساحة ديناميكية' : 'Dynamic Arena'}</option>
                            {WORLD_COUNTRIES.slice(0, 45).map((c) => (
                              <option key={c.code} value={c.code}>
                                {countryCodeToFlag(c.code)}{' '}
                                {getLocalizedCountryName(c.code, c.name, lang, langMeta.bcp47)}
                              </option>
                            ))}
                          </select>
                          <select
                            value={mpRoom.gameSpeed || 'normal'}
                            onChange={(e) => mpClient.updateRoomConfig({ gameSpeed: e.target.value as RoomGameSpeed })}
                            aria-label={isAr ? 'سرعة الغرفة' : 'Room Speed'}
                            className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold"
                          >
                            <option value="normal">{isAr ? 'سرعة 1x' : '1x Normal'}</option>
                            <option value="fast">{isAr ? 'سرعة 1.35x' : '1.35x Fast'}</option>
                            <option value="turbo">{isAr ? 'سرعة 1.75x' : '1.75x Turbo'}</option>
                          </select>
                          <select
                            value={mpRoom.mapAreaKm2}
                            onChange={(e) => mpClient.updateRoomConfig({ mapAreaKm2: Number(e.target.value), autoScaleArea: false })}
                            className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold"
                          >
                            {AREA_SCALE_PRESETS.map((p) => (
                              <option key={p.areaKm2} value={p.areaKm2}>
                                {isAr ? p.labelAr : p.labelEn}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        {mpRoom.players.map((pl) => (
                          <div key={pl.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200">
                            <AvatarEmblem
                              avatarId={pl.avatarId}
                              customAvatarDataUrl={null}
                              frameId={pl.frameId as AvatarFrameId}
                              sizeClass="w-7 h-7"
                            />
                            <div className="text-xs font-display font-bold text-slate-900">
                              {pl.name} {pl.isHost ? '★' : ''}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SHOP TAB: 6 TACTICAL WEAPONS, 100-TIER ARSENAL & NO-FACE COSMETIC SKINS */}
            {activeLobbyTab === 'shop' && (
              <div className="w-full max-w-4xl flex-1 overflow-y-auto space-y-3 pb-4 pr-0.5">
                {/* Treasury Exchange & Sub-tab Header */}
                <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-5 h-5 text-[#38A3FF]" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-tight">
                          {isAr ? 'المتجر التكتيكي والترسانة' : 'Tactical Armory & Shop'}
                        </h2>
                        <p className="text-[11px] font-semibold text-slate-500">
                          {isAr
                            ? 'الأسلحة التكتيكية الستة · ترسانة الـ 100 سلاح · المظاهر التجميلية'
                            : '6 Tactical Weapons · 100-Tier Weapon Arsenal · No-Face Skins'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => {
                          sound.unlock();
                          if (save.gems < 5) {
                            sound.playExplosionBoom(false);
                            showToast(isAr ? 'تحتاج 5 جواهر' : '-5 Gems');
                            return;
                          }
                          sound.playCoinChing(1);
                          setSave((p) => ({ ...p, gems: p.gems - 5, coins: p.coins + 300 }));
                          showToast(isAr ? '+300 عملة' : '+300 Coins');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-display font-bold text-xs cursor-pointer flex items-center gap-1 tabular-nums"
                      >
                        <Gem className="w-3.5 h-3.5 text-pink-500" /> 5 → +300 <Coins className="w-3.5 h-3.5 text-amber-500" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sound.unlock();
                          if (save.coins < 150) {
                            sound.playExplosionBoom(false);
                            showToast(isAr ? 'تحتاج 150 عملة' : '-150 Coins');
                            return;
                          }
                          sound.playBoing();
                          setSave((p) => ({ ...p, coins: p.coins - 150, tickets: p.tickets + 5 }));
                          showToast(isAr ? '+5 تذاكر' : '+5 Tickets');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 font-display font-bold text-xs cursor-pointer flex items-center gap-1 tabular-nums"
                      >
                        <Coins className="w-3.5 h-3.5 text-amber-500" /> 150 → +5 <Ticket className="w-3.5 h-3.5 text-[#38A3FF]" />
                      </button>
                    </div>
                  </div>

                  {/* 5 Shop Sub-tabs */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      {
                        id: 'tactical' as const,
                        label: isAr ? 'الأسلحة التكتيكية (6)' : 'Tactical Weapons (6)',
                        icon: Rocket,
                      },
                      {
                        id: 'arsenal' as const,
                        label: isAr ? 'ترسانة الـ 100 سلاح' : '100-Tier Arsenal',
                        icon: Bomb,
                      },
                      {
                        id: 'avatars' as const,
                        label: isAr ? 'أفاتار أسطوري (9)' : 'Legendary Avatars',
                        icon: Crown,
                      },
                      {
                        id: 'skins' as const,
                        label: isAr ? 'المظاهر التجميلية' : 'Cosmetic Skins',
                        icon: Palette,
                      },
                      {
                        id: 'ads' as const,
                        label: isAr ? 'متجر الإعلانات' : 'Ad Rewards Store',
                        icon: Tv,
                      },
                    ].map((st) => {
                      const active = shopSubTab === st.id;
                      const Icon = st.icon;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            sound.unlock();
                            sound.playChainSelect(0);
                            setShopSubTab(st.id);
                          }}
                          className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-2xl font-display font-bold text-xs cursor-pointer transition-all ${
                            active
                              ? 'bg-[#1B4F72] text-white shadow-xs'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{st.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* SUB-TAB 1: 6 TACTICAL WEAPONS */}
                {shopSubTab === 'tactical' && (
                  <div className="space-y-3 pb-2">
                    <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base text-slate-900">
                            {isAr ? 'الأسلحة التكتيكية الستة (متاحة في جميع الأوضاع)' : '6 Tactical Weapons (Usable in All Modes)'}
                          </h3>
                          <p className="text-[11px] font-semibold text-slate-500">
                            {isAr
                              ? 'اشترِ شحنات مسبقاً أو فعّلها مباشرة بالعملات أثناء المعركة'
                              : 'Stock up charges here or trigger directly with Coins inside any match'}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {TACTICAL_WEAPONS.map((w) => {
                          const ownedCharges = save.weaponCharges[w.id] ?? 0;
                          const Icon =
                            w.id === 'thunderbolt'
                              ? Zap
                              : w.id === 'triple_missile'
                              ? Rocket
                              : w.id === 'troop_surge'
                              ? Users
                              : w.id === 'speed_boost'
                              ? Flame
                              : w.id === 'blizzard'
                              ? Snowflake
                              : Bomb;
                          return (
                            <div
                              key={w.id}
                              className="p-3.5 rounded-2xl border-2 border-slate-200 bg-slate-50/80 flex flex-col justify-between gap-3"
                            >
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span
                                      className={`w-9 h-9 rounded-xl bg-gradient-to-br ${w.accentBg} text-white flex items-center justify-center shrink-0 shadow-xs`}
                                    >
                                      <Icon className="w-4 h-4" />
                                    </span>
                                    <div className="min-w-0">
                                      <div className="font-display font-bold text-sm text-slate-900 truncate">
                                        {isAr ? w.nameAr : w.nameEn}
                                      </div>
                                      <div className="text-[10px] font-bold text-slate-500">
                                        {isAr ? `المخزون: ${ownedCharges}` : `Stock: ${ownedCharges}`}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <p className="text-[11px] font-semibold text-slate-600 leading-snug">
                                  {isAr ? w.descAr : w.descEn}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  sound.unlock();
                                  if (save.coins < w.costCoins) {
                                    sound.playExplosionBoom(false);
                                    showToast(isAr ? `تحتاج ${w.costCoins} عملة` : `Need ${w.costCoins} Coins`);
                                    return;
                                  }
                                  sound.playCoinChing(2);
                                  setSave((p) => ({
                                    ...p,
                                    coins: p.coins - w.costCoins,
                                    weaponCharges: {
                                      ...p.weaponCharges,
                                      [w.id]: (p.weaponCharges[w.id] ?? 0) + 1,
                                    },
                                  }));
                                  showToast(
                                    isAr ? `تم شراء ${w.nameAr} (+1)!` : `Purchased ${w.nameEn} (+1)!`
                                  );
                                }}
                                className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-xs shadow-[0_3px_0_#B45309] active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5 tabular-nums"
                              >
                                <Coins className="w-3.5 h-3.5" />
                                <span>{w.costCoins.toLocaleString()}</span>
                                <span>· {isAr ? 'شراء شحنة' : 'Buy Charge'}</span>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-TAB 2: 100-TIER WEAPON ARSENAL & TIER-100 NUCLEAR BOMB WMD */}
                {shopSubTab === 'arsenal' && (
                  <div className="space-y-3 pb-2">
                    {/* Featured Tier-100 Nuclear Bomb WMD */}
                    <div className="rounded-3xl p-4 bg-gradient-to-r from-[#1E1B4B] via-[#7F1D1D] to-[#EA580C] text-white shadow-md flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
                          <Bomb className="w-6 h-6 text-amber-300" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded-lg bg-rose-500 text-white font-display font-bold text-[10px]">
                              #100 · WMD · {isAr ? 'أسطوري فائق' : 'Ultra-Legendary'}
                            </span>
                            <span className="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-900 font-display font-bold text-[10px] tabular-nums">
                              {isAr ? `المملوكة: ${save.nukeCount}` : `Owned: ${save.nukeCount}`}
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-base sm:text-lg mt-0.5 truncate">
                            {isAr ? NUCLEAR_BOMB_WEAPON.arabicName : NUCLEAR_BOMB_WEAPON.name}
                          </h3>
                          <p className="text-[11px] font-semibold text-amber-100">
                            {isAr ? NUCLEAR_BOMB_WEAPON.summaryAr : NUCLEAR_BOMB_WEAPON.summaryEn}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            sound.unlock();
                            if (save.gems < NUCLEAR_BOMB_WEAPON.costGems) {
                              sound.playExplosionBoom(false);
                              showToast(isAr ? `تحتاج ${NUCLEAR_BOMB_WEAPON.costGems} جوهرة` : `Need ${NUCLEAR_BOMB_WEAPON.costGems} Gems`);
                              return;
                            }
                            sound.playCoinChing(2);
                            setSave((p) => ({
                              ...p,
                              gems: p.gems - NUCLEAR_BOMB_WEAPON.costGems,
                              nukeCount: p.nukeCount + 1,
                              ownedWeaponIds: p.ownedWeaponIds.includes(NUCLEAR_BOMB_WEAPON.id)
                                ? p.ownedWeaponIds
                                : [...p.ownedWeaponIds, NUCLEAR_BOMB_WEAPON.id],
                            }));
                            showToast(isAr ? '+1 قنبلة نووية!' : '+1 Nuclear Bomb!');
                          }}
                          className="px-3 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-display font-bold text-xs cursor-pointer flex items-center gap-1 tabular-nums"
                        >
                          <Gem className="w-3.5 h-3.5" /> {NUCLEAR_BOMB_WEAPON.costGems}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.unlock();
                            if (save.coins < NUCLEAR_BOMB_WEAPON.costCoins) {
                              sound.playExplosionBoom(false);
                              showToast(isAr ? `تحتاج ${NUCLEAR_BOMB_WEAPON.costCoins.toLocaleString()} عملة` : `Need ${NUCLEAR_BOMB_WEAPON.costCoins.toLocaleString()} Coins`);
                              return;
                            }
                            sound.playCoinChing(2);
                            setSave((p) => ({
                              ...p,
                              coins: p.coins - NUCLEAR_BOMB_WEAPON.costCoins,
                              nukeCount: p.nukeCount + 1,
                              ownedWeaponIds: p.ownedWeaponIds.includes(NUCLEAR_BOMB_WEAPON.id)
                                ? p.ownedWeaponIds
                                : [...p.ownedWeaponIds, NUCLEAR_BOMB_WEAPON.id],
                            }));
                            showToast(isAr ? '+1 قنبلة نووية!' : '+1 Nuclear Bomb!');
                          }}
                          className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-display font-bold text-xs cursor-pointer flex items-center gap-1 tabular-nums"
                        >
                          <Coins className="w-3.5 h-3.5" /> {NUCLEAR_BOMB_WEAPON.costCoins.toLocaleString()}
                        </button>
                      </div>
                    </div>

                    {/* Rarity Filters & Search */}
                    <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-display font-bold text-sm text-slate-900">
                          {isAr
                            ? `ترسانة الـ 100 سلاح (${save.ownedWeaponIds.length}/100)`
                            : `100-Tier Arsenal (${save.ownedWeaponIds.length}/100)`}
                        </div>
                        {save.equippedWeaponId && (
                          <span className="px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-200 text-[#1B4F72] font-display font-bold text-[11px]">
                            {isAr ? 'المجهز:' : 'Equipped:'}{' '}
                            {(() => {
                              const ew = WEAPON_CATALOG.find((x) => x.id === save.equippedWeaponId);
                              return ew ? `#${ew.tier} ${isAr ? ew.arabicName : ew.name}` : save.equippedWeaponId;
                            })()}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setWeaponRarityFilter('all');
                            setWeaponShopPage(0);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-display font-bold cursor-pointer ${
                            weaponRarityFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {isAr ? 'الكل (100)' : 'All (100)'}
                        </button>
                        {(['rare', 'epic', 'mythic', 'legendary', 'ultra'] as WeaponRarity[]).map((rar) => {
                          const meta = RARITY_META[rar];
                          const active = weaponRarityFilter === rar;
                          return (
                            <button
                              key={rar}
                              type="button"
                              onClick={() => {
                                setWeaponRarityFilter(rar);
                                setWeaponShopPage(0);
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-display font-bold cursor-pointer ${
                                active ? 'bg-[#1B4F72] text-white' : `${meta.badgeBg} ${meta.badgeText}`
                              }`}
                            >
                              {isAr ? meta.labelAr : meta.labelEn}
                            </button>
                          );
                        })}
                      </div>

                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={weaponSearch}
                          onChange={(e) => {
                            setWeaponSearch(e.target.value);
                            setWeaponShopPage(0);
                          }}
                          placeholder={isAr ? 'ابحث عن سلاح #1-100...' : 'Search weapon #1-100...'}
                          className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#38A3FF]"
                        />
                      </div>

                      {(() => {
                        const filteredArsenal = WEAPON_CATALOG.filter((w) => {
                          if (weaponRarityFilter !== 'all' && w.rarity !== weaponRarityFilter) return false;
                          if (weaponSearch.trim()) {
                            const q = weaponSearch.trim().toLowerCase();
                            return (
                              w.name.toLowerCase().includes(q) ||
                              w.arabicName.includes(q) ||
                              String(w.tier) === q
                            );
                          }
                          return true;
                        });
                        const pageSize = 20;
                        const totalPages = Math.max(1, Math.ceil(filteredArsenal.length / pageSize));
                        const safePage = Math.min(weaponShopPage, totalPages - 1);
                        const pageItems = filteredArsenal.slice(safePage * pageSize, safePage * pageSize + pageSize);
                        return (
                          <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {pageItems.map((w) => {
                            const meta = RARITY_META[w.rarity];
                            const owned = save.ownedWeaponIds.includes(w.id);
                            const equipped = save.equippedWeaponId === w.id;
                            return (
                              <div
                                key={w.id}
                                className={`p-3 rounded-2xl border-2 ${meta.border} ${meta.cardBg} flex flex-col justify-between gap-2`}
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-2">
                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-display font-bold ${meta.badgeBg} ${meta.badgeText}`}>
                                      #{w.tier} · {isAr ? meta.labelAr : meta.labelEn}
                                    </span>
                                  </div>
                                  <div className="font-display font-bold text-sm text-slate-900 mt-1">
                                    {isAr ? w.arabicName : w.name}
                                  </div>
                                  <p className="text-[11px] font-semibold text-slate-600 mt-0.5">
                                    {isAr ? w.summaryAr : w.summaryEn}
                                  </p>
                                </div>

                                {owned ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      sound.playBoing();
                                      setSave((p) => ({
                                        ...p,
                                        equippedWeaponId: equipped ? null : w.id,
                                      }));
                                    }}
                                    className={`w-full py-1.5 rounded-xl font-display font-bold text-xs cursor-pointer ${
                                      equipped ? 'bg-[#38A3FF] text-white' : 'bg-white border border-slate-300 text-slate-800'
                                    }`}
                                  >
                                    {equipped ? t.active : isAr ? 'تجهيز' : 'Equip'}
                                  </button>
                                ) : (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        sound.unlock();
                                        if (save.coins < w.costCoins) {
                                          sound.playExplosionBoom(false);
                                          showToast(isAr ? `تحتاج ${w.costCoins} عملة` : `Need ${w.costCoins} Coins`);
                                          return;
                                        }
                                        sound.playCoinChing(1);
                                        setSave((p) => ({
                                          ...p,
                                          coins: p.coins - w.costCoins,
                                          ownedWeaponIds: [...p.ownedWeaponIds, w.id],
                                          equippedWeaponId: w.id,
                                        }));
                                      }}
                                      className="flex-1 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-xs cursor-pointer flex items-center justify-center gap-1 tabular-nums"
                                    >
                                      <Coins className="w-3.5 h-3.5" /> {w.costCoins.toLocaleString()}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        sound.unlock();
                                        if (save.gems < w.costGems) {
                                          sound.playExplosionBoom(false);
                                          showToast(isAr ? `تحتاج ${w.costGems} جوهرة` : `Need ${w.costGems} Gems`);
                                          return;
                                        }
                                        sound.playCoinChing(2);
                                        setSave((p) => ({
                                          ...p,
                                          gems: p.gems - w.costGems,
                                          ownedWeaponIds: [...p.ownedWeaponIds, w.id],
                                          equippedWeaponId: w.id,
                                        }));
                                      }}
                                      className="px-2.5 py-1.5 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-display font-bold text-xs cursor-pointer flex items-center justify-center gap-1 tabular-nums"
                                    >
                                      <Gem className="w-3.5 h-3.5" /> {w.costGems}
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                            </div>
                            {totalPages > 1 && (
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                                <button
                                  type="button"
                                  disabled={safePage <= 0}
                                  onClick={() => setWeaponShopPage(Math.max(0, safePage - 1))}
                                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 font-display font-bold text-xs text-slate-800 cursor-pointer"
                                >
                                  {isAr ? 'السابق' : 'Prev'}
                                </button>
                                <div className="flex items-center gap-1 flex-wrap">
                                  {Array.from({ length: totalPages }).map((_, idx) => (
                                    <button
                                      key={idx}
                                      type="button"
                                      onClick={() => setWeaponShopPage(idx)}
                                      className={`w-7 h-7 rounded-lg font-display font-bold text-xs cursor-pointer tabular-nums ${
                                        safePage === idx
                                          ? 'bg-[#38A3FF] text-white'
                                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                      }`}
                                    >
                                      {idx + 1}
                                    </button>
                                  ))}
                                </div>
                                <button
                                  type="button"
                                  disabled={safePage >= totalPages - 1}
                                  onClick={() => setWeaponShopPage(Math.min(totalPages - 1, safePage + 1))}
                                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 font-display font-bold text-xs text-slate-800 cursor-pointer"
                                >
                                  {isAr ? 'التالي' : 'Next'}
                                </button>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}

                {/* SUB-TAB 3: 20 Ball & Projectile Skins + No-Face Cosmetic Skins Store */}
                {shopSubTab === 'skins' && (
                  <div className="space-y-4 pb-2">
                    {/* 20 Ball & Projectile Skins Store */}
                    <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-[#38A3FF]" />
                            <span>
                              {isAr
                                ? 'متجر الكرات والقذائف (20 سكن حصري)'
                                : 'Ball & Projectile Skins Store (20 Exclusive Skins)'}
                            </span>
                          </h3>
                          <p className="text-[11px] font-semibold text-slate-500">
                            {isAr
                              ? 'تظهر في المعارك الحية وفي تصدير فيديو الإعادة!'
                              : 'Renders live on battlefield units and inside Replay Studio video exports!'}
                          </p>
                        </div>
                        {save.equippedBallSkin && (
                          <button
                            type="button"
                            onClick={() => {
                              sound.playBoing();
                              setSave((p) => ({ ...p, equippedBallSkin: null }));
                            }}
                            className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-bold text-[11px] cursor-pointer"
                          >
                            {isAr ? 'إلغاء التجهيز' : 'Unequip Ball'}
                          </button>
                        )}
                      </div>

                      {([
                        {
                          rarity: 'rare' as BallSkinRarity,
                          titleEn: 'Rare Balls (1,000 Coins)',
                          titleAr: 'كرات نادرة (1,000 عملة)',
                          badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
                        },
                        {
                          rarity: 'epic' as BallSkinRarity,
                          titleEn: 'Epic Balls (2,000 Coins)',
                          titleAr: 'كرات ملحمية (2,000 عملة)',
                          badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
                        },
                        {
                          rarity: 'mythic' as BallSkinRarity,
                          titleEn: 'Mythic 3D Orbs (4,000 Coins)',
                          titleAr: 'كرات ميثيك ثلاثية الأبعاد (4,000 عملة)',
                          badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
                        },
                        {
                          rarity: 'legendary' as BallSkinRarity,
                          titleEn: 'Legendary Apex Orbs (6,000 Coins)',
                          titleAr: 'كرات أسطورية مطلقة (6,000 عملة)',
                          badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
                        },
                      ]).map((tier) => {
                        const tierSkins = BALL_SKINS_CATALOG.filter((b) => b.rarity === tier.rarity);
                        return (
                          <div key={tier.rarity} className="space-y-2 pt-1">
                            <div className="flex items-center justify-between">
                              <span className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-display font-bold ${tier.badgeClass}`}>
                                {isAr ? tier.titleAr : tier.titleEn}
                              </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                              {tierSkins.map((sk) => {
                                const owned = save.ownedBallSkins.includes(sk.id);
                                const equipped = save.equippedBallSkin === sk.id;
                                return (
                                  <div
                                    key={sk.id}
                                    className={`p-3 rounded-2xl border-2 flex flex-col justify-between gap-2.5 transition-all ${
                                      equipped
                                        ? 'border-[#38A3FF] bg-sky-50/60 shadow-sm'
                                        : 'border-slate-200 bg-slate-50'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <BallSkinPreview skin={sk} sizeClass="w-14 h-14" />
                                      <div className="min-w-0 flex-1">
                                        <div className="text-[10px] font-bold text-slate-400 tabular-nums">
                                          #{sk.num} · {sk.rarity.toUpperCase()}
                                        </div>
                                        <div className="font-display font-bold text-xs text-slate-900 leading-tight line-clamp-2">
                                          {isAr ? sk.nameAr : sk.nameEn}
                                        </div>
                                        <div className="text-[10px] font-semibold text-sky-700 truncate mt-0.5">
                                          ✨ {isAr ? sk.effectAr : sk.effectEn}
                                        </div>
                                      </div>
                                    </div>
                                    {owned ? (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          sound.playBoing();
                                          setSave((p) => ({
                                            ...p,
                                            equippedBallSkin: equipped ? null : sk.id,
                                          }));
                                        }}
                                        className={`w-full py-1.5 rounded-xl font-display font-bold text-xs cursor-pointer ${
                                          equipped
                                            ? 'bg-[#38A3FF] text-white'
                                            : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
                                        }`}
                                      >
                                        {equipped ? t.active : isAr ? 'تجهيز' : 'Equip'}
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (save.coins < sk.costCoins) {
                                            sound.playExplosionBoom(false);
                                            showToast(
                                              isAr
                                                ? `تحتاج ${sk.costCoins.toLocaleString()} عملة`
                                                : `Need ${sk.costCoins.toLocaleString()} Coins`
                                            );
                                            return;
                                          }
                                          sound.playCoinChing(1);
                                          setSave((p) => ({
                                            ...p,
                                            coins: p.coins - sk.costCoins,
                                            ownedBallSkins: [...p.ownedBallSkins, sk.id],
                                            equippedBallSkin: sk.id,
                                          }));
                                          showToast(
                                            isAr
                                              ? `تم شراء وتجهيز: ${sk.nameAr}!`
                                              : `Unlocked & Equipped: ${sk.nameEn}!`
                                          );
                                        }}
                                        className="w-full py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-xs cursor-pointer flex items-center justify-center gap-1 tabular-nums"
                                      >
                                        <Coins className="w-3.5 h-3.5" /> {sk.costCoins.toLocaleString()}
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Troop Visuals */}
                    <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2.5">
                      <h3 className="font-display font-bold text-sm text-slate-900">
                        {isAr ? 'أشكال القوات المتحركة (بدون وجوه)' : 'Troop March Visuals (No Faces)'}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {TROOP_SKINS.map((sk) => {
                          const owned = save.ownedTroopSkins.includes(sk.id);
                          const equipped = save.equippedTroopSkin === sk.id;
                          return (
                            <div key={sk.id} className="p-3 rounded-2xl border-2 border-slate-200 bg-slate-50 flex flex-col justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <span className="w-8 h-8 rounded-xl border-2 border-white shadow-xs shrink-0" style={{ backgroundColor: sk.previewHex }} />
                                <div className="min-w-0">
                                  <div className="font-display font-bold text-xs text-slate-900 truncate">
                                    {isAr ? sk.nameAr : sk.nameEn}
                                  </div>
                                  {!isAr && (
                                    <div className="text-[10px] font-semibold text-slate-500">{sk.nameAr}</div>
                                  )}
                                </div>
                              </div>
                              {owned ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    sound.playBoing();
                                    setSave((p) => ({ ...p, equippedTroopSkin: sk.id }));
                                  }}
                                  className={`w-full py-1.5 rounded-xl font-display font-bold text-xs cursor-pointer ${
                                    equipped ? 'bg-[#38A3FF] text-white' : 'bg-white border border-slate-300 text-slate-800'
                                  }`}
                                >
                                  {equipped ? t.active : isAr ? 'تجهيز' : 'Equip'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (save.coins < sk.costCoins) {
                                      sound.playExplosionBoom(false);
                                      showToast(isAr ? `تحتاج ${sk.costCoins} عملة` : `-${sk.costCoins} Coins`);
                                      return;
                                    }
                                    sound.playCoinChing(1);
                                    setSave((p) => ({
                                      ...p,
                                      coins: p.coins - sk.costCoins,
                                      ownedTroopSkins: [...p.ownedTroopSkins, sk.id],
                                      equippedTroopSkin: sk.id,
                                    }));
                                  }}
                                  className="w-full py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-xs cursor-pointer flex items-center justify-center gap-1"
                                >
                                  <Coins className="w-3.5 h-3.5" /> {sk.costCoins}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Capture Effects */}
                    <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2.5">
                      <h3 className="font-display font-bold text-sm text-slate-900">
                        {isAr ? 'تأثيرات السيطرة على الأقاليم' : 'Territory Capture FX'}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {CAPTURE_FX_SKINS.map((fx) => {
                          const owned = save.ownedCaptureFxs.includes(fx.id);
                          const equipped = save.equippedCaptureFx === fx.id;
                          return (
                            <div key={fx.id} className="p-3 rounded-2xl border-2 border-slate-200 bg-slate-50 flex flex-col justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <span className="w-8 h-8 rounded-full border-2 border-white shadow-xs shrink-0" style={{ backgroundColor: fx.previewHex }} />
                                <div className="min-w-0">
                                  <div className="font-display font-bold text-xs text-slate-900 truncate">
                                    {isAr ? fx.nameAr : fx.nameEn}
                                  </div>
                                  {!isAr && (
                                    <div className="text-[10px] font-semibold text-slate-500">{fx.nameAr}</div>
                                  )}
                                </div>
                              </div>
                              {owned ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    sound.playBoing();
                                    setSave((p) => ({ ...p, equippedCaptureFx: fx.id }));
                                  }}
                                  className={`w-full py-1.5 rounded-xl font-display font-bold text-xs cursor-pointer ${
                                    equipped ? 'bg-[#38A3FF] text-white' : 'bg-white border border-slate-300 text-slate-800'
                                  }`}
                                >
                                  {equipped ? t.active : isAr ? 'تجهيز' : 'Equip'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (save.coins < fx.costCoins) {
                                      sound.playExplosionBoom(false);
                                      showToast(isAr ? `تحتاج ${fx.costCoins} عملة` : `-${fx.costCoins} Coins`);
                                      return;
                                    }
                                    sound.playCoinChing(1);
                                    setSave((p) => ({
                                      ...p,
                                      coins: p.coins - fx.costCoins,
                                      ownedCaptureFxs: [...p.ownedCaptureFxs, fx.id],
                                      equippedCaptureFx: fx.id,
                                    }));
                                  }}
                                  className="w-full py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-xs cursor-pointer flex items-center justify-center gap-1"
                                >
                                  <Coins className="w-3.5 h-3.5" /> {fx.costCoins}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Faction Color Palettes */}
                    <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2.5">
                      <h3 className="font-display font-bold text-sm text-slate-900">
                        {isAr ? 'ألوان الفصيل والأقاليم' : 'Faction Color Palettes'}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {FACTION_PALETTES.map((pal) => {
                          const owned = save.ownedPalettes.includes(pal.id);
                          const equipped = save.equippedPalette === pal.id;
                          return (
                            <div key={pal.id} className="p-3 rounded-2xl border-2 border-slate-200 bg-slate-50 flex flex-col justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="flex -space-x-1 shrink-0">
                                  <span className="w-5 h-5 rounded-full border border-white" style={{ backgroundColor: pal.fill }} />
                                  <span className="w-5 h-5 rounded-full border border-white" style={{ backgroundColor: pal.node }} />
                                </div>
                                <div className="min-w-0">
                                  <div className="font-display font-bold text-xs text-slate-900 truncate">
                                    {isAr ? pal.nameAr : pal.nameEn}
                                  </div>
                                  {!isAr && (
                                    <div className="text-[10px] font-semibold text-slate-500">{pal.nameAr}</div>
                                  )}
                                </div>
                              </div>
                              {owned ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    sound.playBoing();
                                    setSave((p) => ({ ...p, equippedPalette: pal.id }));
                                  }}
                                  className={`w-full py-1.5 rounded-xl font-display font-bold text-xs cursor-pointer ${
                                    equipped ? 'bg-[#38A3FF] text-white' : 'bg-white border border-slate-300 text-slate-800'
                                  }`}
                                >
                                  {equipped ? t.active : isAr ? 'تجهيز' : 'Equip'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (save.coins < pal.costCoins) {
                                      sound.playExplosionBoom(false);
                                      showToast(isAr ? `تحتاج ${pal.costCoins} عملة` : `-${pal.costCoins} Coins`);
                                      return;
                                    }
                                    sound.playCoinChing(1);
                                    setSave((p) => ({
                                      ...p,
                                      coins: p.coins - pal.costCoins,
                                      ownedPalettes: [...p.ownedPalettes, pal.id],
                                      equippedPalette: pal.id,
                                    }));
                                  }}
                                  className="w-full py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-xs cursor-pointer flex items-center justify-center gap-1"
                                >
                                  <Coins className="w-3.5 h-3.5" /> {pal.costCoins}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-TAB 3B: 9 Legendary Avatars (10,000 Coins each — Player & Clan Emblem) */}
                {shopSubTab === 'avatars' && (
                  <div className="space-y-3 pb-2">
                    <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 flex items-center gap-1.5">
                            <Crown className="w-4 h-4 text-amber-500" />
                            <span>
                              {isAr
                                ? 'مجموعة الأفاتار الأسطورية الحصرية (10,000 عملة)'
                                : 'Exclusive Legendary Avatars (10,000 Coins)'}
                            </span>
                          </h3>
                          <p className="text-[11px] font-semibold text-slate-500">
                            {isAr
                              ? 'اشترِ وتجهّز كصورة ملف شخصي أو شعار لعشيرتك إذا كنت قائد العشيرة.'
                              : 'Unlock and equip as your Player Profile Avatar or as your Clan Emblem (Leader).'}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-display font-bold text-xs tabular-nums">
                          {LEGENDARY_IMAGE_AVATARS.filter((a) => save.unlockedAvatarIds.includes(a.id)).length}/9{' '}
                          {isAr ? 'مملوكة' : 'Owned'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {LEGENDARY_IMAGE_AVATARS.map((av) => {
                          const owned = save.unlockedAvatarIds.includes(av.id);
                          const equipped = save.avatarId === av.id;
                          const isClanEquipped = activeClanDetails?.avatarId === av.id;
                          return (
                            <div
                              key={av.id}
                              className={`p-3 rounded-2xl border-2 flex flex-col justify-between gap-2.5 ${
                                equipped
                                  ? 'border-[#38A3FF] bg-sky-50/70'
                                  : owned
                                  ? 'border-emerald-300 bg-emerald-50/30'
                                  : 'border-slate-200 bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <AvatarEmblem
                                  avatarId={av.id}
                                  frameId={owned ? 'diamond' : 'wood'}
                                  sizeClass="w-16 h-16"
                                  alt={isAr ? av.nameAr : av.nameEn}
                                />
                                <div className="min-w-0">
                                  <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-display font-bold text-[10px]">
                                    #{av.num} · {isAr ? 'أسطوري' : 'Legendary'}
                                  </span>
                                  <div className="font-display font-bold text-sm text-slate-900 mt-1 truncate">
                                    {isAr ? av.nameAr : av.nameEn}
                                  </div>
                                  <div className="text-[11px] font-bold text-amber-700 tabular-nums">
                                    {owned
                                      ? isAr ? 'مملوك' : 'Owned'
                                      : `${av.costCoins.toLocaleString()} ${isAr ? 'عملة' : 'Coins'}`}
                                  </div>
                                </div>
                              </div>

                              {owned ? (
                                <div className="flex flex-col gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      sound.playBoing();
                                      setSave((p) => ({ ...p, avatarId: av.id, customAvatarDataUrl: null }));
                                      showToast(
                                        isAr
                                          ? `تم تجهيز ${av.nameAr}!`
                                          : `Equipped ${av.nameEn}!`
                                      );
                                    }}
                                    className={`w-full py-1.5 rounded-xl font-display font-bold text-xs cursor-pointer ${
                                      equipped
                                        ? 'bg-[#38A3FF] text-white'
                                        : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
                                    }`}
                                  >
                                    {equipped
                                      ? isAr ? 'مجهز للملف الشخصي' : 'Equipped Profile'
                                      : isAr ? 'تجهيز للملف الشخصي' : 'Equip Profile'}
                                  </button>
                                  {isClanLeader && activeClanDetails && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        sound.playBoing();
                                        mpClient.updateClanAvatar(activeClanDetails.id, av.id);
                                        showToast(
                                          isAr ? 'تم تحديث شعار العشيرة!' : 'Updated Clan Emblem!'
                                        );
                                      }}
                                      className={`w-full py-1 rounded-xl font-display font-bold text-[11px] cursor-pointer ${
                                        isClanEquipped
                                          ? 'bg-emerald-600 text-white'
                                          : 'bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                                      }`}
                                    >
                                      {isClanEquipped
                                        ? isAr ? 'شعار العشيرة الحالي' : 'Active Clan Emblem'
                                        : isAr ? 'تعيين كشعار للعشيرة' : 'Set as Clan Emblem'}
                                    </button>
                                  )}
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    sound.unlock();
                                    if (save.coins < av.costCoins) {
                                      sound.playExplosionBoom(false);
                                      showToast(
                                        isAr
                                          ? `تحتاج ${av.costCoins.toLocaleString()} عملة`
                                          : `Need ${av.costCoins.toLocaleString()} Coins`
                                      );
                                      return;
                                    }
                                    sound.playVictoryFanfare();
                                    setSave((p) => ({
                                      ...p,
                                      coins: p.coins - av.costCoins,
                                      unlockedAvatarIds: p.unlockedAvatarIds.includes(av.id)
                                        ? p.unlockedAvatarIds
                                        : [...p.unlockedAvatarIds, av.id],
                                      avatarId: av.id,
                                      customAvatarDataUrl: null,
                                    }));
                                    showToast(
                                      isAr
                                        ? `تم فتح وتجهيز ${av.nameAr}!`
                                        : `Unlocked & Equipped ${av.nameEn}!`
                                    );
                                  }}
                                  className="w-full py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-display font-bold text-xs shadow-[0_3px_0_#B45309] cursor-pointer flex items-center justify-center gap-1.5 tabular-nums"
                                >
                                  <Coins className="w-3.5 h-3.5" />
                                  <span>{av.costCoins.toLocaleString()}</span>
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-TAB 4: AdMob Rewarded Store */}
                {shopSubTab === 'ads' && (
                  <div className="space-y-3 pb-2">
                    {save.adFreeUntil > adTickNow && (
                      <div className="rounded-3xl p-4 bg-gradient-to-r from-rose-500 to-purple-600 text-white shadow-md flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <Sparkles className="w-6 h-6 text-amber-300 shrink-0" />
                          <div>
                            <div className="font-display font-bold text-sm">
                              {isAr ? 'وضع اللعب بدون إعلانات نشط!' : 'Ad-Free Pass Active!'}
                            </div>
                            <div className="text-xs font-semibold text-white/85">
                              {isAr ? 'الوقت المتبقي' : 'Remaining'}: {formatAdFreeCountdown(save.adFreeUntil, adTickNow)}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {save.pendingTroopBoostPct > 0 && (
                      <div className="rounded-2xl px-4 py-2.5 bg-emerald-50 border border-emerald-200 text-emerald-900 font-display font-bold text-xs flex items-center justify-between">
                        <span>
                          {isAr
                            ? `تعزيز جنود بداية المعركة جاهز للمباراة القادمة: +${save.pendingTroopBoostPct}%`
                            : `Queued Starting Troops Boost for next match: +${save.pendingTroopBoostPct}%`}
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {AD_STORE_ITEMS.map((item) => {
                        const done = Math.min(item.adsRequired, save.adProgress[item.id] ?? 0);
                        const pct = Math.round((done / item.adsRequired) * 100);
                        return (
                          <div
                            key={item.id}
                            className="bg-white rounded-3xl p-4 border-2 border-slate-200 shadow-sm flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className="px-2.5 py-0.5 rounded-lg text-white font-display font-bold text-[10px]"
                                  style={{ background: `linear-gradient(90deg, ${item.accentFrom}, ${item.accentTo})` }}
                                >
                                  {done}/{item.adsRequired} {isAr ? 'إعلان' : 'Ads'}
                                </span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase">{item.category}</span>
                              </div>
                              <div className="font-display font-bold text-sm text-slate-900">
                                {isAr ? item.titleAr : item.titleEn}
                              </div>
                              <p className="text-xs font-semibold text-slate-500">
                                {isAr ? item.subtitleAr : item.subtitleEn}
                              </p>
                              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mt-1">
                                <div
                                  className="h-full transition-all duration-300"
                                  style={{
                                    width: `${pct}%`,
                                    background: `linear-gradient(90deg, ${item.accentFrom}, ${item.accentTo})`,
                                  }}
                                />
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                sound.unlock();
                                sound.playBoing();
                                void requestNativeRewardedAd(
                                  isAr ? item.titleAr : item.titleEn,
                                  () => {
                                    const nextProg = (save.adProgress[item.id] ?? 0) + 1;
                                    if (nextProg >= item.adsRequired) {
                                      grantAdStoreItem(item);
                                    } else {
                                      setSave((prev) => ({
                                        ...prev,
                                        adProgress: {
                                          ...prev.adProgress,
                                          [item.id]: nextProg,
                                        },
                                      }));
                                      showToast(
                                        isAr
                                          ? `تم التقدم: ${nextProg}/${item.adsRequired} إعلانات`
                                          : `Progress: ${nextProg}/${item.adsRequired} ads`
                                      );
                                    }
                                  }
                                );
                              }}
                              className="w-full py-2.5 px-4 rounded-xl text-white font-display font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                              style={{ background: `linear-gradient(90deg, ${item.accentFrom}, ${item.accentTo})` }}
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                              <span>
                                {done + 1 >= item.adsRequired
                                  ? isAr ? 'شاهد إعلاناً واستلم المكافأة' : 'Watch Ad & Claim'
                                  : isAr ? `شاهد إعلاناً (${done}/${item.adsRequired})` : `Watch Ad (${done}/${item.adsRequired})`}
                              </span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* CLANS & BI-WEEKLY COMPETITION TAB (REAL CLANS ONLY, MAX 30 MEMBERS, CODE/NAME SEARCH, EQUAL PRIZE SPLIT) */}
            {activeLobbyTab === 'clans' && (
              <div className="w-full max-w-4xl flex-1 overflow-y-auto space-y-3 pb-4 pr-0.5">
                {/* Bi-Weekly Clan Competition + Treasury Donation Banner */}
                <div className="rounded-3xl p-4 bg-gradient-to-r from-[#1B4F72] via-[#2D8CE0] to-[#0F766E] text-white shadow-md flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-display font-bold uppercase tracking-wider text-amber-300">
                        {isAr ? 'بطولة العشائر نصف الشهرية (أفضل 200 عشيرة)' : 'Bi-Weekly Clan Competition (Top 200 Pools)'}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-white/20 text-white font-display font-bold text-[10px] tabular-nums">
                        {isAr ? 'المتبقي:' : 'Ends in:'} {formatCycleCountdown(biWeeklyEndsAt, isAr, adTickNow)}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-display font-bold text-[10px]">
                        {isAr
                          ? `مستوى العشيرة ${activeClanDetails?.clanLevel ?? 1}`
                          : `Clan Lv.${activeClanDetails?.clanLevel ?? 1}`}
                      </span>
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold mt-0.5">
                      {t.factionClans} · {localizeWeeklyContinent(weeklyContinent)}
                    </h2>
                    <p className="text-xs font-semibold text-sky-100 mt-0.5">
                      {isAr
                        ? 'جوائز العملات من المركز #1 (900,000) إلى #200 (100,000) تُوزع بالتساوي على الأعضاء (حد أقصى 30 عضواً).'
                        : 'Top 200 coin pools (900,000 down to 100,000 Coins) split equally among all clan members (max 30).'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {activeClanDetails ? (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/15 border border-white/25 text-xs font-display font-bold tabular-nums">
                        <AvatarEmblem avatarId={activeClanDetails.avatarId} frameId="crystal" sizeClass="w-8 h-8" />
                        <div className="leading-tight">
                          <div>[{activeClanDetails.tag}] {activeClanDetails.name}</div>
                          <div className="text-[10px] text-sky-100">
                            {activeClanDetails.code} · {activeClanDetails.memberCount}/{activeClanDetails.maxMembers} · {activeClanDetails.treasuryCoins.toLocaleString()} {isAr ? 'عملة' : 'Coins'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => mpClient.leaveClan(activeClanDetails.id)}
                          className="ml-1 px-2 py-1 rounded-xl bg-rose-500/85 hover:bg-rose-500 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                          title={isAr ? 'مغادرة العشيرة' : 'Leave Clan'}
                        >
                          <LogOut className="w-3 h-3" />
                          <span>{isAr ? 'مغادرة' : 'Leave'}</span>
                        </button>
                      </div>
                    ) : (
                      <div className="px-3.5 py-2 rounded-2xl bg-white/15 border border-white/25 text-xs font-display font-bold">
                        {isAr ? 'لست منضماً لعشيرة بعد' : 'Not in a clan yet'}
                      </div>
                    )}
                    {[50, 200, 500].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          sound.unlock();
                          const cid = activeClanDetails?.id || save.activeClanId;
                          if (!cid) {
                            showToast(isAr ? 'انضم إلى عشيرة أو أسّس عشيرة أولاً' : 'Join or create a clan first');
                            return;
                          }
                          if (save.coins < amt) {
                            sound.playExplosionBoom(false);
                            showToast(isAr ? `تحتاج ${amt} عملة` : `-${amt} Coins`);
                            return;
                          }
                          sound.playCoinChing(1);
                          setSave((p) => ({ ...p, coins: p.coins - amt }));
                          const donorName =
                            save.playerName === 'Commander' && isAr
                              ? 'قائد ميداني'
                              : save.playerName || (isAr ? 'قائد ميداني' : 'Commander');
                          mpClient.donateClanTreasury(cid, amt, donorName);
                          showToast(isAr ? `تبرعت بـ ${amt} عملة لخزينة العشيرة!` : `Donated ${amt} Coins to Clan Treasury!`);
                        }}
                        className="px-3 py-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-display font-bold text-xs cursor-pointer shadow-[0_3px_0_#B45309] active:translate-y-0.5 flex items-center gap-1 tabular-nums whitespace-nowrap"
                      >
                        <Coins className="w-3.5 h-3.5" />
                        <span>{isAr ? `تبرع ${amt}` : `Donate ${amt}`}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Shared Clan Treasury Perk Chests */}
                <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-1.5">
                      <Gift className="w-4 h-4 text-amber-500" />
                      <span>{isAr ? 'صناديق ومزايا خزينة العشيرة المشتركة' : 'Shared Clan Treasury Perk Chests'}</span>
                    </h3>
                    <span className="text-xs font-bold text-amber-700 tabular-nums">
                      {isAr
                        ? `رصيد الخزينة: ${(activeClanDetails?.treasuryCoins ?? 0).toLocaleString()} عملة`
                        : `Treasury: ${(activeClanDetails?.treasuryCoins ?? 0).toLocaleString()} Coins`}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {CLAN_PERK_CHESTS.map((chest) => {
                      const treasury = activeClanDetails?.treasuryCoins ?? 0;
                      const unlocked = treasury >= chest.reqTreasury;
                      const claimed = save.claimedClanPerkIds.includes(chest.id);
                      const pct = Math.min(100, Math.round((treasury / Math.max(1, chest.reqTreasury)) * 100));
                      return (
                        <div
                          key={chest.id}
                          className={`p-3 rounded-2xl border-2 flex flex-col justify-between gap-2 ${
                            claimed
                              ? 'bg-slate-50 border-slate-200 opacity-80'
                              : unlocked
                              ? 'bg-emerald-50/70 border-emerald-400'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1 text-[10px] font-display font-bold">
                              <span className="text-sky-700">
                                {isAr ? `المستوى ${chest.reqLevel}` : `Lv.${chest.reqLevel}`}
                              </span>
                              <span className="text-slate-600 tabular-nums">
                                {Math.min(treasury, chest.reqTreasury).toLocaleString()}/{chest.reqTreasury.toLocaleString()}
                              </span>
                            </div>
                            <div className="font-display font-bold text-xs text-slate-900 mt-0.5">
                              {isAr ? chest.titleAr : chest.titleEn}
                            </div>
                            <p className="text-[10px] font-semibold text-slate-500 mt-0.5">
                              {isAr ? chest.perkDescAr : chest.perkDescEn}
                            </p>
                            <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden mt-1.5">
                              <div
                                style={{ width: `${pct}%` }}
                                className={`h-full ${claimed ? 'bg-slate-400' : unlocked ? 'bg-[#22C55E]' : 'bg-[#38A3FF]'}`}
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!unlocked || claimed}
                            onClick={() => {
                              sound.unlock();
                              if (!unlocked || claimed) return;
                              sound.playCoinChing(2);
                              setSave((p) => ({
                                ...p,
                                coins: p.coins + chest.rewardCoins,
                                gems: p.gems + chest.rewardGems,
                                tickets: p.tickets + chest.rewardTickets,
                                profileXp: p.profileXp + 150,
                                claimedClanPerkIds: [...p.claimedClanPerkIds, chest.id],
                              }));
                              showToast(
                                isAr
                                  ? `تم استلام +${chest.rewardCoins} عملة · +${chest.rewardGems} جوهرة!`
                                  : `Claimed +${chest.rewardCoins} Coins · +${chest.rewardGems} Gems!`
                              );
                            }}
                            className={`w-full py-1.5 rounded-xl font-display font-bold text-[11px] ${
                              claimed
                                ? 'bg-slate-200 text-slate-500 cursor-default'
                                : unlocked
                                ? 'bg-[#22C55E] hover:bg-[#16A34A] text-white cursor-pointer shadow-[0_2px_0_#15803D]'
                                : 'bg-white border border-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            {claimed
                              ? isAr ? 'تم الاستلام' : 'Claimed'
                              : unlocked
                              ? isAr ? `استلام (+${chest.rewardCoins})` : `Claim (+${chest.rewardCoins})`
                              : isAr ? 'مقفل' : 'Locked'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Real Clan Directory Search + Create Clan */}
                  <div className="bg-white rounded-3xl p-4 border border-slate-200 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-sm text-slate-900">
                        {isAr ? 'العشائر الحقيقية وبطولة الـ 14 يوماً' : 'Real Clans & Bi-Weekly Rankings'}
                      </h3>
                      <span className="text-[11px] font-bold text-sky-700 tabular-nums">
                        {clanList.length} {isAr ? 'عشيرة حقيقية' : 'Real Clans'}
                      </span>
                    </div>

                    {/* Search by Clan Name or Clan Code */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={clanSearchQuery}
                        onChange={(e) => {
                          const q = e.target.value;
                          setClanSearchQuery(q);
                          mpClient.searchClans(q);
                        }}
                        placeholder={isAr ? 'ابحث باسم العشيرة أو الرمز (CLN-...)...' : 'Search by Clan Name or Code (CLN-...)...'}
                        className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#38A3FF]"
                      />
                    </div>

                    <div className="max-h-[290px] overflow-y-auto space-y-2 pr-0.5">
                      {filteredClans.length === 0 ? (
                        <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-1">
                          <Shield className="w-8 h-8 text-slate-400 mx-auto" />
                          <div className="font-display font-bold text-xs text-slate-700">
                            {clanSearchQuery.trim()
                              ? isAr ? 'لا توجد عشيرة مطابقة لهذا الاسم أو الرمز' : 'No real clan matches your search'
                              : isAr ? 'لا توجد عشائر حقيقية بعد — كن أول من يؤسس عشيرة!' : 'No real clans yet — create the very first clan below!'}
                          </div>
                        </div>
                      ) : (
                        filteredClans.map((c, idx) => {
                          const rank = c.rank ?? idx + 1;
                          const active = save.activeClanId === c.id;
                          const isFull = c.memberCount >= (c.maxMembers || 30);
                          const pool = c.projectedPool ?? getClanCompetitionCoinPool(rank);
                          const perMember = Math.floor(pool / Math.max(1, c.memberCount));
                          return (
                            <div
                              key={c.id}
                              className={`flex items-center justify-between gap-2 p-3 rounded-2xl border-2 ${
                                active ? 'bg-sky-50 border-[#38A3FF]' : 'bg-slate-50 border-slate-200'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <AvatarEmblem avatarId={c.avatarId} frameId="wood" sizeClass="w-10 h-10" />
                                <div className="min-w-0">
                                  <div className="font-display font-bold text-sm text-slate-900 truncate">
                                    #{rank} [{c.tag}] {c.name}
                                  </div>
                                  <div className="text-[11px] font-semibold text-slate-500 truncate">
                                    {c.code} · {c.motto}
                                  </div>
                                  <div className="text-[10px] font-bold text-amber-700 mt-0.5 tabular-nums">
                                    {isAr
                                      ? `${c.weeklyPoints.toLocaleString()} ن · ${c.memberCount}/${c.maxMembers || 30} عضو · حصة العضو ~${perMember.toLocaleString()} عملة`
                                      : `${c.weeklyPoints.toLocaleString()} pts · ${c.memberCount}/${c.maxMembers || 30} · ~${perMember.toLocaleString()} Coins/member`}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={!active && isFull}
                                onClick={() => {
                                  sound.unlock();
                                  sound.playBoing();
                                  if (active) {
                                    mpClient.leaveClan(c.id);
                                    return;
                                  }
                                  const joinName =
                                    save.playerName === 'Commander' && isAr
                                      ? 'قائد ميداني'
                                      : save.playerName || (isAr ? 'قائد ميداني' : 'Commander');
                                  mpClient.joinClan(c.id, joinName);
                                }}
                                className={`px-3 py-1.5 rounded-xl font-display font-bold text-xs shrink-0 whitespace-nowrap ${
                                  active
                                    ? 'bg-[#38A3FF] text-white cursor-pointer'
                                    : isFull
                                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                    : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 cursor-pointer'
                                }`}
                              >
                                {active
                                  ? isAr ? 'نشطة (غادر)' : 'Active (Leave)'
                                  : isFull
                                  ? isAr ? 'مكتملة 30/30' : 'Full 30/30'
                                  : isAr ? 'انضمام' : 'Join'}
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Create Real Clan Form + 3D Faceless Crest Picker */}
                    <div className="pt-2.5 border-t border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-display font-bold text-slate-700">
                          {isAr ? 'تأسيس عشيرة حقيقية جديدة (بحد أقصى 30 عضواً)' : 'Create New Real Clan (Max 30 Members)'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                        {LEGENDARY_IMAGE_AVATARS.filter((av) => save.unlockedAvatarIds.includes(av.id)).map((av) => (
                          <button
                            key={av.id}
                            type="button"
                            onClick={() => setNewClanAvatarId(av.id)}
                            className={`p-1 rounded-xl border-2 shrink-0 cursor-pointer ${
                              newClanAvatarId === av.id ? 'border-amber-500 bg-amber-50' : 'border-slate-200 bg-white'
                            }`}
                            title={isAr ? av.nameAr : av.nameEn}
                          >
                            <AvatarEmblem avatarId={av.id} frameId="diamond" sizeClass="w-8 h-8" />
                          </button>
                        ))}
                        {AVATAR_CATALOG_100.slice(0, 12).map((crest) => (
                          <button
                            key={crest.id}
                            type="button"
                            onClick={() => setNewClanAvatarId(crest.id)}
                            className={`p-1 rounded-xl border-2 shrink-0 cursor-pointer ${
                              newClanAvatarId === crest.id ? 'border-[#38A3FF] bg-sky-50' : 'border-slate-200 bg-white'
                            }`}
                            title={isAr ? crest.labelAr : crest.labelEn}
                          >
                            <AvatarEmblem avatarId={crest.id} frameId="wood" sizeClass="w-8 h-8" />
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newClanName}
                          onChange={(e) => setNewClanName(e.target.value)}
                          placeholder={isAr ? 'اسم العشيرة' : 'Clan Name'}
                          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          maxLength={4}
                          value={newClanTag}
                          onChange={(e) => setNewClanTag(e.target.value.toUpperCase())}
                          placeholder={isAr ? 'الرمز' : 'TAG'}
                          className="w-16 px-2 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-display font-bold uppercase"
                        />
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newClanMotto}
                          onChange={(e) => setNewClanMotto(e.target.value)}
                          placeholder={isAr ? 'الشعار...' : 'Motto...'}
                          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newClanName.trim()) return;
                            sound.playBoing();
                            const creatorName =
                              save.playerName === 'Commander' && isAr
                                ? 'قائد ميداني'
                                : save.playerName || (isAr ? 'قائد ميداني' : 'Commander');
                            mpClient.createClan(
                              newClanName.trim(),
                              newClanTag.trim() || 'CLN',
                              newClanMotto.trim(),
                              creatorName,
                              newClanAvatarId
                            );
                            setNewClanName('');
                            setNewClanTag('');
                            setNewClanMotto('');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display font-bold text-xs flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{isAr ? 'إنشاء' : 'Create'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Clan Members & Contributions + Live Clan Chat */}
                  <div className="flex flex-col gap-3">
                    {/* Clan Members & Contributions List */}
                    <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-[#38A3FF]" />
                          <span>{isAr ? 'أعضاء العشيرة والمساهمات' : 'Clan Members & Contributions'}</span>
                        </h3>
                        <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                          {(activeClanDetails?.members ?? []).length} {isAr ? 'عضو' : 'Members'}
                        </span>
                      </div>
                      <div className="max-h-[160px] overflow-y-auto space-y-1.5 pr-0.5">
                        {(activeClanDetails?.members ?? []).length === 0 ? (
                          <div className="text-xs font-semibold text-slate-400 text-center py-3">
                            {isAr ? 'انضم إلى عشيرة لعرض الأعضاء' : 'Join a clan to view members'}
                          </div>
                        ) : (
                          activeClanDetails?.members.map((mem, idx) => (
                            <div
                              key={`${mem.playerCode || mem.name}-${idx}`}
                              className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-display font-bold text-slate-900 truncate">{mem.name}</span>
                                <span
                                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                                    mem.role === 'leader'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-sky-100 text-sky-800'
                                  }`}
                                >
                                  {mem.role === 'leader'
                                    ? isAr ? 'قائد' : 'Leader'
                                    : isAr ? 'عضو' : 'Member'}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="font-display font-bold text-amber-700 tabular-nums flex items-center gap-1">
                                  <Coins className="w-3 h-3 text-amber-500" />
                                  {mem.donatedCoins.toLocaleString()}
                                </span>
                                {isClanLeader && mem.role !== 'leader' && activeClanDetails && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      sound.playBoing();
                                      mpClient.kickClanMember(
                                        activeClanDetails.id,
                                        mem.playerCode || '',
                                        mem.name
                                      );
                                      showToast(
                                        isAr ? `تم طرد ${mem.name}` : `Kicked ${mem.name}`
                                      );
                                    }}
                                    className="px-2 py-0.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-display font-bold text-[10px] cursor-pointer"
                                  >
                                    {isAr ? 'طرد' : 'Kick'}
                                  </button>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                      {isClanLeader && activeClanDetails && (
                        <div className="pt-2 border-t border-slate-100 space-y-1.5">
                          <div className="text-[11px] font-display font-bold text-slate-700">
                            {isAr ? 'تحديث شعار العشيرة (للقائد فقط)' : 'Leader: Update Clan Emblem'}
                          </div>
                          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                            {LEGENDARY_IMAGE_AVATARS.filter((av) => save.unlockedAvatarIds.includes(av.id)).map((av) => (
                              <button
                                key={av.id}
                                type="button"
                                onClick={() => {
                                  sound.playBoing();
                                  mpClient.updateClanAvatar(activeClanDetails.id, av.id);
                                }}
                                className={`p-0.5 rounded-xl border-2 shrink-0 cursor-pointer ${
                                  activeClanDetails.avatarId === av.id
                                    ? 'border-amber-500 bg-amber-50'
                                    : 'border-slate-200 bg-white'
                                }`}
                                title={isAr ? av.nameAr : av.nameEn}
                              >
                                <AvatarEmblem avatarId={av.id} frameId="diamond" sizeClass="w-8 h-8" />
                              </button>
                            ))}
                            {AVATAR_CATALOG_100.slice(0, 10).map((crest) => (
                              <button
                                key={crest.id}
                                type="button"
                                onClick={() => {
                                  sound.playBoing();
                                  mpClient.updateClanAvatar(activeClanDetails.id, crest.id);
                                }}
                                className={`p-0.5 rounded-xl border-2 shrink-0 cursor-pointer ${
                                  activeClanDetails.avatarId === crest.id
                                    ? 'border-[#38A3FF] bg-sky-50'
                                    : 'border-slate-200 bg-white'
                                }`}
                                title={isAr ? crest.labelAr : crest.labelEn}
                              >
                                <AvatarEmblem avatarId={crest.id} frameId="wood" sizeClass="w-8 h-8" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Live Clan Chat Panel */}
                    <div className="bg-white rounded-3xl p-4 border border-slate-200 flex flex-col gap-2.5 flex-1 min-h-[220px]">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-sm text-slate-900">
                          {isAr ? 'دردشة العشيرة المباشرة' : 'Live Clan Chat'}
                        </h3>
                        <span className="text-[11px] font-bold text-sky-700">
                          {activeClanDetails ? activeClanDetails.name : save.selectedClan}
                        </span>
                      </div>

                      <div className="h-[175px] overflow-y-auto bg-slate-50 rounded-2xl p-3 space-y-2 border border-slate-200">
                        {(activeClanDetails?.messages ?? []).length === 0 ? (
                          <div className="text-xs font-semibold text-slate-400 text-center py-6">
                            {isAr ? 'لا توجد رسائل بعد. ابدأ المحادثة!' : 'No messages yet. Say hello to your clan!'}
                          </div>
                        ) : (
                          activeClanDetails?.messages.map((m) => (
                            <div key={m.id} className="bg-white rounded-xl px-3 py-2 border border-slate-200/80 shadow-2xs">
                              <div className="font-display font-bold text-[11px] text-[#1B4F72]">{m.sender}</div>
                              <div className="text-xs font-semibold text-slate-800 break-words">{m.text}</div>
                            </div>
                          ))
                        )}
                      </div>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const cid = activeClanDetails?.id || save.activeClanId;
                          if (!cid || !clanChatInput.trim()) return;
                          const senderName =
                            save.playerName === 'Commander' && isAr
                              ? 'قائد ميداني'
                              : save.playerName || (isAr ? 'قائد ميداني' : 'Commander');
                          mpClient.sendClanChat(cid, clanChatInput.trim(), senderName);
                          setClanChatInput('');
                        }}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          maxLength={240}
                          value={clanChatInput}
                          onChange={(e) => setClanChatInput(e.target.value)}
                          placeholder={isAr ? 'اكتب رسالة للعشيرة...' : 'Write to clan chat...'}
                          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
                        />
                        <button
                          type="submit"
                          className="px-3.5 py-2 rounded-xl bg-[#38A3FF] hover:bg-[#1D8FE8] text-white font-display font-bold text-xs flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* UPGRADES TAB (INFINITE +50% COST & EFFECT SCALING PER PURCHASE) */}
            {activeLobbyTab === 'upgrades' && (
              <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-lg border border-slate-200 my-auto">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-2xl font-bold text-slate-900">{t.armyUpgrades}</h2>
                  <span className="px-2.5 py-0.5 rounded-xl bg-sky-100 text-[#1B4F72] font-display font-bold text-[11px] whitespace-nowrap">
                    {isAr ? 'ترقية لانهائية +50%' : 'Infinite +50% Scaling'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-500 mt-0.5">
                  {isAr
                    ? 'لا يوجد حد أقصى — كل ترقية تزيد التكلفة والفعالية بنسبة +50% بشكل متراكم!'
                    : 'No level cap — every purchase boosts both effectiveness and cost by +50%.'}
                </p>
                <div className="mt-4 space-y-3">
                  {[
                    {
                      key: 'startingTroops' as const,
                      title: t.upgTroops,
                      desc: isAr ? '+50% قوات ابتدائية متراكمة في كل ترقية' : '+50% compounding starting garrison per purchase',
                    },
                    {
                      key: 'marchSpeed' as const,
                      title: t.upgSpeed,
                      desc: isAr ? '+50% سرعة مسير الجيوش في كل ترقية' : '+50% compounding march speed per purchase',
                    },
                    {
                      key: 'regenSpeed' as const,
                      title: t.upgRegen,
                      desc: isAr ? '+50% سرعة تجدد القوات في كل ترقية' : '+50% compounding regeneration rate per purchase',
                    },
                    {
                      key: 'troopArmor' as const,
                      title: isAr ? 'درع الجنود' : 'Troop Armor',
                      desc: isAr ? '+50% صلابة ودفاع للأقاليم في كل ترقية' : '+50% compounding territory armor per purchase',
                    },
                  ].map((up, idx) => {
                    const lvl = save.upgrades[up.key];
                    const cost = getInfiniteUpgradeCost(up.key, lvl);
                    const mult = Math.pow(1.5, lvl);
                    const nextMult = Math.pow(1.5, lvl + 1);
                    const showTutHand = tutorialStep === 'upgrades_buy' && idx === 0;
                    return (
                      <div
                        key={up.key}
                        className="relative flex items-center justify-between gap-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-200"
                      >
                        <div className="min-w-0">
                          <div className="font-display font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
                            <span>{up.title}</span>
                            <span className="text-xs text-[#38A3FF] tabular-nums">
                              {isAr ? `م.${lvl}` : `Lv.${lvl}`} · ×{mult.toFixed(2)} → ×{nextMult.toFixed(2)}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">{up.desc}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleBuyUpgrade(up.key)}
                          className="relative px-3.5 py-2 rounded-xl font-display font-bold text-xs flex items-center gap-1 shrink-0 cursor-pointer bg-amber-500 hover:bg-amber-600 text-white shadow-[0_3px_0_#B45309] active:translate-y-0.5 tabular-nums whitespace-nowrap"
                        >
                          <Coins className="w-3.5 h-3.5" /> {cost.toLocaleString()}
                          {showTutHand && (
                            <div
                              className="absolute -top-6 right-1 pointer-events-none animate-hand-poke z-20 drop-shadow-[0_3px_4px_rgba(15,23,42,0.35)]"
                              aria-hidden="true"
                            >
                              <svg viewBox="0 0 36 36" className="w-8 h-8">
                                <path
                                  d="M15 4 C13 4 12 6 12 8 V17 L9.5 14.5 C8 13 6 14 6 16 C6 18 11 25 14 28 C16 30 19 31 23 31 C28 31 30 27 30 21 V14 C30 12 28 11 26.5 12 C25.5 10.5 23.5 10.5 22.5 11.5 C21.5 10 19.5 10 18.5 11.5 V8 C18.5 5.5 17 4 15 4 Z"
                                  fill="#FFFFFF"
                                  stroke="#1E293B"
                                  strokeWidth="2.2"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </div>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            {/* CODEX TAB: WORLD COUNTRY CODEX & PROGRESS TRACKER */}
            {activeLobbyTab === 'codex' && (
              <div className="w-full max-w-4xl flex-1 overflow-y-auto space-y-3 pb-4 pr-0.5">
                <div className="bg-white rounded-3xl p-4 shadow-md border border-slate-200 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-[#38A3FF]" />
                        <span>{wt.codexTitle}</span>
                      </h2>
                      <p className="text-xs font-semibold text-slate-500 mt-0.5">{wt.codexSub}</p>
                    </div>
                    <div className="px-3 py-1.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs font-display font-bold text-[#1B4F72] tabular-nums">
                      {wt.conquered}: {conqueredCountriesCount} / {WORLD_COUNTRIES.length}
                    </div>
                  </div>

                  {/* Codex Search, Continent Filter, & Status Filter */}
                  <div className="flex flex-wrap items-center gap-2 justify-between">
                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 max-w-full">
                      {(['All', 'Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'] as const).map(
                        (cont) => (
                          <button
                            key={cont}
                            type="button"
                            onClick={() => {
                              sound.unlock();
                              sound.playChainSelect(0);
                              setContinentFilter(cont);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-display font-bold whitespace-nowrap cursor-pointer shrink-0 ${
                              continentFilter === cont
                                ? 'bg-[#1B4F72] text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {cont === 'All' ? wt.all : localizeContinent(cont)}
                          </button>
                        )
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-center gap-1">
                        {(
                          [
                            { id: 'all', label: wt.all },
                            { id: 'unlocked', label: wt.unlocked },
                            { id: 'conquered', label: wt.conquered },
                            { id: 'locked', label: wt.locked },
                          ] as const
                        ).map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setCodexStatusFilter(st.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-display font-bold cursor-pointer ${
                              codexStatusFilter === st.id
                                ? 'bg-[#38A3FF] text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                      <div className="relative min-w-[150px]">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={countrySearch}
                          onChange={(e) => setCountrySearch(e.target.value)}
                          placeholder={wt.searchCountry}
                          className="w-full pl-8 pr-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#38A3FF]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* World Country Codex Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pb-2">
                  {filteredCountries
                    .filter(({ country, idx }) => {
                      const cTotal = getCountryTotalLevels(country.areaKm2);
                      const cDoneCount = save.completedLevelsByCountry[country.code]?.length ?? 0;
                      const isFinished = cDoneCount >= cTotal;
                      const isUnl = idx <= save.unlockedCountryIdx || save.airdropUnlockedCodes.includes(country.code);
                      if (codexStatusFilter === 'conquered') return isFinished;
                      if (codexStatusFilter === 'unlocked') return isUnl && !isFinished;
                      if (codexStatusFilter === 'locked') return !isUnl;
                      return true;
                    })
                    .map(({ country, idx, localizedName }) => {
                      const cTotal = getCountryTotalLevels(country.areaKm2);
                      const cDoneCount = save.completedLevelsByCountry[country.code]?.length ?? 0;
                      const isFinished = cDoneCount >= cTotal;
                      const isUnl = idx <= save.unlockedCountryIdx || save.airdropUnlockedCodes.includes(country.code);
                      const subSummary = getSubdivisionSummary(country.code, country.areaKm2);
                      const conqueredProvs = getCountryConqueredProvincesCount(country);
                      const pct = Math.min(100, Math.round((conqueredProvs / Math.max(1, subSummary.count)) * 100));
                      const unitLabel = subUnitLabels[subSummary.unitKey];

                      return (
                        <button
                          key={country.code}
                          type="button"
                          onClick={() => {
                            handleSelectCountry(idx);
                            if (isUnl) {
                              setActiveLobbyTab('battle');
                            } else {
                              sound.playExplosionBoom(false);
                              showToast(wt.conquerPrev);
                            }
                          }}
                          className={`flex flex-col justify-between p-3.5 rounded-2xl border-2 text-start transition-all cursor-pointer ${
                            isFinished
                              ? 'bg-sky-50 border-[#38A3FF] shadow-xs'
                              : isUnl
                              ? 'bg-white border-emerald-300 hover:border-[#22C55E] shadow-xs'
                              : 'bg-slate-100/90 border-slate-200 opacity-85 hover:opacity-100'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 w-full">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="text-2xl leading-none shrink-0" aria-hidden="true">
                                {countryCodeToFlag(country.code)}
                              </span>
                              <div className="min-w-0">
                                <div className="font-display font-bold text-sm text-slate-900 truncate">
                                  #{idx + 1} · {localizedName}
                                </div>
                                {localizedName !== country.name && (
                                  <div className="text-[11px] font-semibold text-slate-500 truncate">
                                    {country.name}
                                  </div>
                                )}
                              </div>
                            </div>

                            <span
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-display font-bold flex items-center gap-1 shrink-0 ${
                                isFinished
                                  ? 'bg-[#38A3FF] text-white'
                                  : isUnl
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-slate-300 text-slate-700'
                              }`}
                            >
                              {isFinished ? (
                                <>
                                  <Check className="w-3 h-3" /> {wt.conquered}
                                </>
                              ) : isUnl ? (
                                wt.unlocked
                              ) : (
                                <>
                                  <Lock className="w-3 h-3" /> {wt.locked}
                                </>
                              )}
                            </span>
                          </div>

                          <div className="mt-3 w-full">
                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 tabular-nums">
                              <span>
                                {subUnitLabels.conqueredWord}: {conqueredProvs} / {subSummary.count} {unitLabel}
                              </span>
                              <span>
                                {cDoneCount}/{cTotal} {wt.levelsWord}
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden mt-1.5">
                              <div
                                style={{ width: `${pct}%` }}
                                className={`h-full transition-all ${
                                  isFinished ? 'bg-[#38A3FF]' : isUnl ? 'bg-[#22C55E]' : 'bg-slate-400'
                                }`}
                              />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}
            {/* MISSIONS & ENLARGED STACKED PROFILE PROGRESSION TAB */}
            {activeLobbyTab === 'missions' && (
              <div className="w-full max-w-4xl flex-1 overflow-y-auto space-y-3 pb-4 pr-0.5">
                {/* Profile Level & 6-Tier Snapshot Banner (Large Avatar Vertically Stacked Above Large Username) */}
                <div className="bg-white rounded-3xl p-4 shadow-md border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex flex-col items-center text-center gap-2 min-w-0 sm:flex-1">
                    <AvatarEmblem
                      avatarId={save.avatarId}
                      customAvatarDataUrl={save.customAvatarDataUrl}
                      frameId={save.frameId}
                      sizeClass="w-20 h-20"
                      alt={save.playerName === 'Commander' && isAr ? 'قائد ميداني' : (save.playerName || (isAr ? 'قائد ميداني' : 'Commander'))}
                    />
                    <div className="min-w-0 w-full max-w-xs">
                      <div className="font-display font-bold text-xl sm:text-2xl text-slate-900 truncate">
                        {save.playerName === 'Commander' && isAr ? 'قائد ميداني' : (save.playerName || (isAr ? 'قائد ميداني' : 'Commander'))}
                      </div>
                      <div className="text-xs font-bold text-sky-700 truncate">
                        {isAr ? `مستوى ${profileProgress.level}` : `Lv.${profileProgress.level}`} · {isAr ? save.activeTitleAr : save.activeTitleEn}
                      </div>
                      <div className="mt-1.5 mx-auto w-48 sm:w-56 h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          style={{ width: `${Math.round((profileProgress.currentXp / profileProgress.nextLevelXp) * 100)}%` }}
                          className="h-full bg-[#38A3FF] transition-all"
                        />
                      </div>
                      <div className="text-[10px] font-bold text-slate-500 mt-0.5 tabular-nums">
                        {isAr
                          ? `${profileProgress.currentXp} / ${profileProgress.nextLevelXp} خبرة · ${conqueredCountriesCount} دولة · ${conqueredAreaMillion.toFixed(2)} مليون كم²`
                          : `${profileProgress.currentXp} / ${profileProgress.nextLevelXp} XP · ${conqueredCountriesCount} Countries · ${conqueredAreaMillion.toFixed(2)}M km²`}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sound.unlock();
                      sound.playBoing();
                      setNameDraft(save.playerName === 'Commander' && isAr ? 'قائد ميداني' : (save.playerName || (isAr ? 'قائد ميداني' : 'Commander')));
                      setEditingName(false);
                      setShowProfileModal(true);
                    }}
                    className="px-4 py-2.5 rounded-2xl bg-[#1B4F72] hover:bg-[#153E5B] text-white font-display font-bold text-xs cursor-pointer flex items-center gap-1.5 shrink-0"
                  >
                    <Award className="w-4 h-4 text-amber-300" />
                    <span>{isAr ? 'الرتب الـ 6 والإطارات' : '6-Tier Ranks & Frames'}</span>
                  </button>
                </div>

                {/* Daily & Career Missions Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pb-2">
                  {MISSIONS_CATALOG.map((m) => {
                    const cur = getMissionCurrentValue(m.metric);
                    const pct = Math.min(100, Math.round((cur / m.target) * 100));
                    const claimed = isMissionClaimed(m);
                    const ready = !claimed && cur >= m.target;

                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col justify-between p-4 rounded-2xl border-2 bg-white shadow-xs ${
                          claimed
                            ? 'border-slate-200 opacity-75'
                            : ready
                            ? 'border-[#22C55E] bg-emerald-50/40'
                            : 'border-slate-200'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                            <span className="text-slate-500">
                              {m.kind === 'daily'
                                ? isAr ? 'مهمة يومية' : 'Daily Task'
                                : isAr ? 'مهمة مسيرة' : 'Career Quest'}
                            </span>
                            <span className="text-slate-700 tabular-nums">
                              {Math.min(cur, m.target)} / {m.target}
                            </span>
                          </div>
                          <div className="font-display font-bold text-sm text-slate-900 mt-1">
                            {isAr ? m.titleAr : m.titleEn}
                          </div>
                          <p className="text-xs font-semibold text-slate-500 mt-0.5">
                            {isAr ? m.descAr : m.descEn}
                          </p>
                          <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden mt-2.5">
                            <div
                              style={{ width: `${pct}%` }}
                              className={`h-full transition-all ${claimed ? 'bg-slate-400' : ready ? 'bg-[#22C55E]' : 'bg-[#38A3FF]'}`}
                            />
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="text-[11px] font-bold text-amber-700 tabular-nums">
                            {isAr
                              ? `+${m.rewardXp} خبرة · +${m.rewardCoins} عملة${m.rewardTickets ? ` · +${m.rewardTickets} تذكرة` : ''}${m.rewardGems ? ` · +${m.rewardGems} جوهرة` : ''}${m.unlockFrame ? ` · إطار ${m.unlockFrame === 'crystal' ? 'كريستالي' : m.unlockFrame === 'diamond' ? 'ماسي' : 'خشبي'}` : ''}`
                              : `+${m.rewardXp} XP · +${m.rewardCoins} Coins${m.rewardTickets ? ` · +${m.rewardTickets} Tickets` : ''}${m.rewardGems ? ` · +${m.rewardGems} Gems` : ''}${m.unlockFrame ? ` · ${m.unlockFrame.toUpperCase()} Frame` : ''}`}
                          </div>
                          <button
                            type="button"
                            disabled={!ready}
                            onClick={() => handleClaimMission(m)}
                            className={`px-3.5 py-1.5 rounded-xl font-display font-bold text-xs shrink-0 ${
                              claimed
                                ? 'bg-slate-200 text-slate-500 cursor-default'
                                : ready
                                ? 'bg-[#22C55E] hover:bg-[#16A34A] text-white shadow-[0_3px_0_#15803D] cursor-pointer'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            {claimed
                              ? isAr ? 'تم الاستلام' : 'Claimed'
                              : ready
                              ? isAr ? 'استلام' : 'Claim'
                              : isAr ? 'قيد التقدم' : 'In Progress'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SOCIAL HUB TAB (LIVE ONLINE PLAYERS, FRIENDS, DMS & ROOM INVITES) */}
            {activeLobbyTab === 'social' && (
              <div className="w-full max-w-4xl flex-1 overflow-y-auto pb-4 pr-0.5">
                <SocialHub
                  myPlayerCode={save.playerCode}
                  myName={
                    save.playerName === 'Commander' && isAr
                      ? 'قائد ميداني'
                      : save.playerName || (isAr ? 'قائد ميداني' : 'Commander')
                  }
                  myCountryCode={save.countryCode || 'EG'}
                  myLang={lang}
                  isAr={isAr}
                  onlineCount={onlineCount}
                  onlinePlayers={onlinePlayers}
                  friends={save.friends}
                  incomingRequests={save.incomingFriendRequests}
                  outgoingRequestCodes={save.outgoingFriendRequests}
                  dmThreads={save.dmThreads}
                  onChangeMyCountry={(code) => setSave((p) => ({ ...p, countryCode: code }))}
                  onSendFriendRequest={(targetCode) => {
                    mpClient.sendFriendRequest(targetCode);
                    setSave((p) => ({
                      ...p,
                      outgoingFriendRequests: p.outgoingFriendRequests.includes(targetCode)
                        ? p.outgoingFriendRequests
                        : [...p.outgoingFriendRequests, targetCode],
                    }));
                  }}
                  onRespondRequest={(fromCode, accept) => {
                    mpClient.respondFriendRequest(fromCode, accept);
                    if (!accept) {
                      setSave((p) => ({
                        ...p,
                        incomingFriendRequests: p.incomingFriendRequests.filter((r) => r.playerCode !== fromCode),
                      }));
                    }
                  }}
                  onSendDm={(targetCode, text) => mpClient.sendDirectMessage(targetCode, text)}
                  onInviteToRoom={(targetCode, mode) => mpClient.sendRoomInvite(targetCode, mode)}
                  onCopyPlayerCode={() => {
                    navigator.clipboard?.writeText(save.playerCode);
                    showToast(isAr ? `تم نسخ الرمز ${save.playerCode}` : `Copied ID ${save.playerCode}`);
                  }}
                />
              </div>
            )}
          </div>

          {/* Floating Incoming Room Invite Toast Banner */}
          {roomInviteBanner && (
            <div className="fixed top-20 inset-x-0 z-30 flex justify-center px-4 pointer-events-none">
              <div className="pointer-events-auto max-w-md w-full bg-slate-900 text-white rounded-2xl p-3.5 border-2 border-sky-400 shadow-2xl flex items-center justify-between gap-3 animate-modal-pop">
                <div className="min-w-0">
                  <div className="font-display font-bold text-xs text-amber-300">
                    {isAr ? 'دعوة معركة مباشرة!' : 'Live Room Invite!'}
                  </div>
                  <div className="text-xs font-semibold truncate">
                    {roomInviteBanner.fromName} ({roomInviteBanner.roomCode})
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      sound.unlock();
                      sound.playBoing();
                      mpClient.joinRoom({
                        roomCode: roomInviteBanner.roomCode,
                        playerName:
                          save.playerName === 'Commander' && isAr
                            ? 'قائد ميداني'
                            : save.playerName || (isAr ? 'قائد ميداني' : 'Commander'),
                        avatarId: save.avatarId,
                        frameId: save.frameId,
                      });
                      setRoomInviteBanner(null);
                      setActiveLobbyTab('battle');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold text-xs cursor-pointer"
                  >
                    {isAr ? 'قبول ودخول' : 'Accept & Join'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoomInviteBanner(null)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-display font-bold text-xs cursor-pointer"
                  >
                    {isAr ? 'رفض' : 'Decline'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Fixed Mobile-Safe Bottom Dock lifted cleanly above native AdMob banner safe area */}
          <div
            style={{
              bottom: bannerHeightDp > 0 ? `${bannerHeightDp}px` : '0px',
              paddingBottom: bannerHeightDp > 0 ? '0px' : 'env(safe-area-inset-bottom)',
            }}
            className="fixed left-0 right-0 z-50 flex flex-col bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.08)]"
          >
            <nav
              aria-label={isAr ? 'التنقل الرئيسي' : 'Main Navigation'}
              className="flex items-center justify-between sm:justify-around w-full max-w-4xl mx-auto px-1 sm:px-3 py-1.5 overflow-x-auto no-scrollbar"
            >
              {[
                { id: 'shop' as const, label: t.shop, icon: ShoppingBag },
                { id: 'clans' as const, label: t.clans, icon: Shield },
                { id: 'social' as const, label: isAr ? 'الأصدقاء' : 'Social', icon: Users },
                { id: 'battle' as const, label: t.battle, icon: Swords },
                { id: 'codex' as const, label: wt.codex, icon: BookOpen },
                { id: 'missions' as const, label: isAr ? 'المهام' : 'Missions', icon: Target },
                { id: 'upgrades' as const, label: t.upgrades, icon: Zap },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeLobbyTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      sound.unlock();
                      sound.playBoing();
                      setActiveLobbyTab(tab.id);
                      if (tab.id === 'upgrades') {
                        setTutorialStep((cur) => (cur === 'upgrades_open' ? 'upgrades_buy' : cur));
                      }
                    }}
                    className={`relative flex-1 flex flex-col items-center justify-center py-1.5 px-1 sm:px-3.5 rounded-2xl transition-all cursor-pointer min-w-[46px] sm:min-w-[64px] shrink-0 ${
                      isActive
                        ? 'bg-[#38A3FF]/12 text-[#1B4F72]'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${isActive ? 'text-[#38A3FF]' : ''}`} />
                    <span className="font-display text-[10px] sm:text-xs font-bold mt-0.5 whitespace-nowrap leading-tight">
                      {tab.label}
                    </span>

                    {tab.id === 'social' && (
                      <span className="absolute top-0.5 right-0.5 sm:right-1 px-1 py-0.2 rounded-full bg-emerald-500 text-white text-[9px] font-display font-bold tabular-nums leading-tight shadow-xs">
                        {save.incomingFriendRequests.length > 0 ? `+${save.incomingFriendRequests.length}` : onlineCount}
                      </span>
                    )}

                    {/* Bouncing white cartoon hand pointer tutorial */}
                    {((tab.id === 'battle' && (tutorialStep === 'choose_country' || tutorialStep === 'start_match') && activeLobbyTab !== 'battle') ||
                      (tab.id === 'upgrades' && tutorialStep === 'upgrades_open')) && (
                      <div
                        className="absolute -top-6 -right-1 pointer-events-none animate-hand-poke drop-shadow-[0_3px_4px_rgba(15,23,42,0.3)]"
                        aria-hidden="true"
                      >
                        <svg viewBox="0 0 36 36" className="w-8 h-8">
                          <path
                            d="M15 4 C13 4 12 6 12 8 V17 L9.5 14.5 C8 13 6 14 6 16 C6 18 11 25 14 28 C16 30 19 31 23 31 C28 31 30 27 30 21 V14 C30 12 28 11 26.5 12 C25.5 10.5 23.5 10.5 22.5 11.5 C21.5 10 19.5 10 18.5 11.5 V8 C18.5 5.5 17 4 15 4 Z"
                            fill="#FFFFFF"
                            stroke="#1E293B"
                            strokeWidth="2.2"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SCREEN 2: ACTIVE GAMEPLAY SCREEN                                     */}
      {/* ==================================================================== */}
      {screen === 'playing' && (
        <>
          {/* Fullscreen 100% x 100dvh HTML5 Canvas Arena */}
          <main dir="ltr" className="fixed inset-0 w-full h-[100dvh] overflow-hidden z-0 bg-[#E8ECEF]">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={handleWheel}
              className="block w-full h-[100dvh] cursor-crosshair touch-none"
            />
            {tutorialStep === 'in_match_drag' && (
              <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
                <div className="flex flex-col items-center gap-2 px-5 py-3 rounded-3xl bg-slate-900/75 text-white shadow-xl border border-white/25 animate-pulse">
                  <div className="flex items-center gap-3">
                    <span className="w-4 h-4 rounded-full bg-[#38A3FF] border-2 border-white" />
                    <span className="font-display font-bold text-xs tracking-wider">━━━━━▶</span>
                    <span className="w-4 h-4 rounded-full bg-[#E63946] border-2 border-white" />
                  </div>
                  <div className="font-display font-bold text-xs">
                    {isAr ? 'اسحب من قلعتك الزرقاء نحو العدو للسيطرة!' : 'Drag from your Blue Castle to capture an enemy node!'}
                  </div>
                </div>
              </div>
            )}
          </main>

          {/* Floating Interactive Zoom & Recenter Controls */}
          <div className="fixed right-3 bottom-[126px] z-20 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => zoomByFactor(1.22)}
              aria-label={isAr ? 'تكبير الخريطة' : 'Zoom In'}
              className="w-9 h-9 rounded-xl bg-white/90 hover:bg-white border border-slate-300 shadow-md flex items-center justify-center text-slate-800 cursor-pointer active:scale-95"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => zoomByFactor(0.82)}
              aria-label={isAr ? 'تصغير الخريطة' : 'Zoom Out'}
              className="w-9 h-9 rounded-xl bg-white/90 hover:bg-white border border-slate-300 shadow-md flex items-center justify-center text-slate-800 cursor-pointer active:scale-95"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={recenterCamera}
              aria-label={isAr ? 'توسيط الخريطة' : 'Recenter Map'}
              className="w-9 h-9 rounded-xl bg-white/90 hover:bg-white border border-slate-300 shadow-md flex items-center justify-center text-[#1B4F72] cursor-pointer active:scale-95"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Floating Top HUD & Team Identification Bar */}
          <div className="fixed top-0 inset-x-0 z-20 pointer-events-none flex flex-col">
            <header className="pointer-events-auto flex items-center justify-between gap-2.5 sm:gap-4 px-3 sm:px-5 py-2 bg-white/85 backdrop-blur-md border-b border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.06)]">
              {/* Back < button + Active Mode/Match Badge */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    sound.unlock();
                    sound.playBoing();
                    flushMatchStatsToSave();
                    if (simRef.current?.isMultiplayer) {
                      mpClient.leaveRoom();
                      setMpRoom(null);
                    }
                    cwSeriesRef.current = null;
                    setCwSeries(null);
                    setCwVsIntro(null);
                    contWarSessionRef.current = null;
                    setContWarSession(null);
                    setScreen('lobby');
                  }}
                  aria-label={t.backToLobby}
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-700 transition-all cursor-pointer"
                >
                  <ChevronLeft className={`w-5 h-5 ${langMeta.rtl ? 'rotate-180' : ''}`} />
                </button>
                <span className="font-display text-sm sm:text-base font-bold text-slate-900 whitespace-nowrap hidden sm:inline">
                  {simRef.current?.gameMode === 'continent_wars' && contWarSession?.active
                    ? (() => {
                        const curId =
                          contWarSession.phase === 'clearing_home_territory'
                            ? contWarSession.playerContinent
                            : contWarSession.enemyContinent;
                        const def = getContinentWarDef(curId);
                        const curNum =
                          contWarSession.phase === 'clearing_home_territory'
                            ? Math.min(contWarSession.homeTotalTerritories, contWarSession.homeTerritoriesCleared + 1)
                            : Math.min(contWarSession.enemyTotalTerritories, contWarSession.enemyTerritoriesCleared + 1);
                        const totNum =
                          contWarSession.phase === 'clearing_home_territory'
                            ? contWarSession.homeTotalTerritories
                            : contWarSession.enemyTotalTerritories;
                        return `${def.emoji} ${isAr ? def.nameAr : def.nameEn} · ${curNum}/${totNum}`;
                      })()
                    : simRef.current?.isMultiplayer && mpRoom
                    ? `${isAr ? 'الساحة' : 'Arena'} ${mpRoom.code} (${mpRoom.players.length}/${mpRoom.maxPlayers})`
                    : `${currentCountryFlag} ${currentCountryDisplayName} · ${t.level} ${clampedSelectedLevelIdx + 1}/${totalCountryLevels}`}
                </span>
                {simRef.current?.gameMode === 'continent_wars' && contWarSession?.active && (
                  <span className="px-2.5 py-1 rounded-xl bg-indigo-950 text-white border border-indigo-400/50 font-display font-bold text-xs flex items-center gap-1.5 whitespace-nowrap shadow-xs">
                    <Globe className="w-3.5 h-3.5 text-indigo-300" />
                    <span>
                      {contWarSession.phase === 'clearing_home_territory'
                        ? isAr
                          ? `تأمين ${getContinentWarDef(contWarSession.playerContinent).nameAr}`
                          : `Secure ${getContinentWarDef(contWarSession.playerContinent).nameEn}`
                        : isAr
                        ? `غزو ${getContinentWarDef(contWarSession.enemyContinent).nameAr}`
                        : `Invade ${getContinentWarDef(contWarSession.enemyContinent).nameEn}`}
                    </span>
                    <span className="text-[10px] text-amber-300 tabular-nums">
                      ·{' '}
                      {contWarSession.phase === 'clearing_home_territory'
                        ? `${contWarSession.homeTerritoriesCleared}/${contWarSession.homeTotalTerritories}`
                        : `${contWarSession.enemyTerritoriesCleared}/${contWarSession.enemyTotalTerritories}`}
                    </span>
                  </span>
                )}
                {simRef.current?.gameMode === 'country_wars' && !simRef.current.isMultiplayer && cwSeries?.active && (
                  <span className="px-2.5 py-1 rounded-xl bg-slate-900 text-white border border-slate-700 font-display font-bold text-xs flex items-center gap-1.5 tabular-nums whitespace-nowrap shadow-xs">
                    <span>{countryCodeToFlag(cwSeries.playerCountry)}</span>
                    <span className="text-sky-300">{cwSeries.playerWins}</span>
                    <span className="text-slate-400">-</span>
                    <span className="text-rose-400">{cwSeries.opponentWins}</span>
                    <span>{countryCodeToFlag(cwSeries.opponentCountry)}</span>
                    <span className="text-[10px] text-amber-300">· R{cwSeries.currentRound}/3</span>
                  </span>
                )}
                {simRef.current?.gameMode === 'boss' && (
                  <span className="px-2.5 py-1 rounded-xl bg-rose-100 border border-rose-300 text-rose-800 font-display font-bold text-xs flex items-center gap-1">
                    <Skull className="w-3.5 h-3.5" /> {isAr ? 'معركة الزعيم' : 'Boss Overlord'}
                  </span>
                )}
                {simRef.current?.gameMode === 'blitz' && (
                  <span className="px-2.5 py-1 rounded-xl bg-rose-100 border border-rose-300 text-rose-700 font-display font-bold text-xs flex items-center gap-1 tabular-nums">
                    <Timer className="w-3.5 h-3.5" /> {blitzSecondsLeft}{isAr ? 'ث' : 's'}
                  </span>
                )}
                {simRef.current?.gameMode === 'survival' && (
                  <span className="px-2.5 py-1 rounded-xl bg-amber-100 border border-amber-300 text-amber-800 font-display font-bold text-xs flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5" /> {isAr ? `الموجة ${survivalWaveNum}` : `Wave ${survivalWaveNum}`}
                  </span>
                )}
                {simRef.current?.gameMode === 'siege' && (
                  <span className="px-2.5 py-1 rounded-xl bg-yellow-100 border border-yellow-400 text-yellow-900 font-display font-bold text-xs flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5" /> {isAr ? 'حصار القلاع' : 'Siege'}
                  </span>
                )}
              </div>

              {/* Pill-shaped horizontal tug-of-war territory domination bar */}
              <div className="flex-1 max-w-md mx-auto flex flex-col gap-1 min-w-[130px]">
                <div className="w-full h-4 rounded-full bg-slate-200 overflow-hidden flex shadow-inner border-2 border-white">
                  {controlsStats.player > 0 && (
                    <div
                      style={{
                        width: `${controlsStats.player}%`,
                        backgroundColor: getResolvedFactionStyle(
                          'player',
                          save.equippedPalette,
                          simRef.current?.gameMode === 'country_wars' ? simRef.current.factionCountries.player : undefined
                        ).fill,
                      }}
                      className="h-full transition-all duration-200"
                    />
                  )}
                  {controlsStats.neutral > 0 && (
                    <div
                      style={{ width: `${controlsStats.neutral}%` }}
                      className="h-full bg-[#CBD5E1] transition-all duration-200"
                    />
                  )}
                  {(['enemy1', 'enemy2', 'enemy3', 'enemy4', 'enemy5'] as const).map((ef) =>
                    controlsStats[ef] > 0 ? (
                      <div
                        key={ef}
                        style={{
                          width: `${controlsStats[ef]}%`,
                          backgroundColor: getResolvedFactionStyle(
                            ef,
                            save.equippedPalette,
                            simRef.current?.gameMode === 'country_wars' ? simRef.current.factionCountries[ef] : undefined
                          ).fill,
                        }}
                        className="h-full transition-all duration-200"
                      />
                    ) : null
                  )}
                </div>
                <div className="flex items-center justify-center gap-2.5 text-[11px] font-bold tabular-nums text-slate-600 leading-none">
                  {controlsStats.activeFactions.map((f) => {
                    const fc = simRef.current?.gameMode === 'country_wars' ? simRef.current.factionCountries[f] : undefined;
                    return (
                      <span key={f} className="flex items-center gap-1 whitespace-nowrap">
                        <span
                          className="inline-block w-2 h-2 rounded-full"
                          style={{ backgroundColor: getResolvedFactionStyle(f, save.equippedPalette, fc).fill }}
                        />
                        {fc && <span aria-hidden="true">{countryCodeToFlag(fc)}</span>}
                        <span>{controlsStats[f]}%</span>
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Coin Counter + Restart + Mute */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <div
                  ref={coinBadgeRef}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-display font-bold text-xs sm:text-sm tabular-nums"
                >
                  <Coins className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{save.coins}</span>
                </div>
                {!simRef.current?.isMultiplayer && (
                  <button
                    type="button"
                    onClick={() => {
                      flushMatchStatsToSave();
                      startLevel(clampedSelectedLevelIdx, selectedCountryIdx);
                    }}
                    aria-label={isAr ? 'إعادة المرحلة' : 'Restart Level'}
                    className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-700 transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={save.muted ? (isAr ? 'تفعيل الصوت' : 'Unmute Sound') : (isAr ? 'كتم الصوت' : 'Mute Sound')}
                  className={`w-10 h-10 rounded-xl active:scale-95 flex items-center justify-center transition-all cursor-pointer ${
                    save.muted ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {save.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
            </header>

            {/* Persistent Clean Team Identification Banner */}
            <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-1 bg-slate-900/90 backdrop-blur-md text-white border-b border-slate-700/80 text-xs">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-xl bg-white/10 border border-white/25 font-display font-bold">
                  <span
                    className="w-3 h-3 rounded-full border border-white shrink-0"
                    style={{ backgroundColor: teamBanner.myHex }}
                  />
                  <span>
                    {isAr ? `فريقك: ${teamBanner.myColorName}` : `Your Team: ${teamBanner.myColorName}`}
                  </span>
                </div>

                {(teamBanner.allies.length > 0 || teamBanner.enemies.length > 0) && (
                  <div className="hidden md:flex items-center gap-2 text-[11px] font-semibold text-slate-200">
                    {teamBanner.allies.length > 0 && (
                      <>
                        <span className="flex items-center gap-1">
                          <span className="text-sky-300 font-bold">{isAr ? 'الحلفاء:' : 'Allies:'}</span>
                          {teamBanner.allies.map((a, idx) => (
                            <span key={`${a.name}-${idx}`} className="inline-flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: a.hex }} />
                              <span>{a.name}</span>
                            </span>
                          ))}
                        </span>
                        <span className="text-slate-500">{isAr ? 'ضد' : 'vs'}</span>
                      </>
                    )}
                    <span className="flex items-center gap-1">
                      <span className="text-rose-300 font-bold">{isAr ? 'الأعداء:' : 'Enemies:'}</span>
                      {teamBanner.enemies.map((e, idx) => (
                        <span key={`${e.name}-${idx}`} className="inline-flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: e.hex }} />
                          <span>{e.name}</span>
                        </span>
                      ))}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Top Floating Map Event & Active Buff Badges */}
          {(activeEventBanner ||
            activeBuffs.freeze > 0 ||
            activeBuffs.rush > 0 ||
            activeBuffs.shield > 0 ||
            activeBuffs.doubleCoins > 0 ||
            speedBoostLeft > 0) && (
            <div className="pointer-events-none fixed top-[92px] sm:top-[98px] left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-2 max-w-[92vw]">
              {activeEventBanner && (
                <div className="px-3.5 py-1.5 rounded-2xl bg-slate-900/90 text-amber-300 font-display font-bold text-xs shadow-lg border border-amber-300/40">
                  {activeEventBanner}
                </div>
              )}
              {speedBoostLeft > 0 && (
                <span className="px-2.5 py-1 rounded-xl bg-amber-500 text-slate-950 font-display font-bold text-[11px] tabular-nums shadow-md">
                  {isAr ? `سرعة ×4 (${speedBoostLeft}ث)` : `4x Speed ${speedBoostLeft}s`}
                </span>
              )}
              {activeBuffs.freeze > 0 && (
                <span className="px-2.5 py-1 rounded-xl bg-cyan-600 text-white font-display font-bold text-[11px] tabular-nums shadow-md">
                  {isAr ? `تجميد ${activeBuffs.freeze}ث` : `Freeze ${activeBuffs.freeze}s`}
                </span>
              )}
              {activeBuffs.rush > 0 && (
                <span className="px-2.5 py-1 rounded-xl bg-orange-600 text-white font-display font-bold text-[11px] tabular-nums shadow-md">
                  {isAr ? `اندفاع ${activeBuffs.rush}ث` : `Rush ${activeBuffs.rush}s`}
                </span>
              )}
              {activeBuffs.shield > 0 && (
                <span className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white font-display font-bold text-[11px] tabular-nums shadow-md">
                  {isAr ? `درع ${activeBuffs.shield}ث` : `Shield ${activeBuffs.shield}s`}
                </span>
              )}
              {activeBuffs.doubleCoins > 0 && (
                <span className="px-2.5 py-1 rounded-xl bg-amber-500 text-slate-900 font-display font-bold text-[11px] tabular-nums shadow-md">
                  {isAr ? `عملات ×2 (${activeBuffs.doubleCoins}ث)` : `2x Coins ${activeBuffs.doubleCoins}s`}
                </span>
              )}
            </div>
          )}

          {/* Turn-Based Voice Chat Control (Strictly Real Human Players Only — Disabled vs Bots) */}
          <div className="fixed top-[92px] sm:top-[98px] right-3 z-20">
            {mpRoom && mpRoom.players.length > 1 ? (
              voiceSpeaker.id === myClientId ? (
                <button
                  type="button"
                  onClick={() => mpClient.releaseVoiceFloor()}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs shadow-lg border-2 border-white cursor-pointer animate-pulse"
                >
                  <Mic className="w-4 h-4" />
                  <span>{isAr ? 'تتحدث الآن · إيقاف' : 'Speaking · Release'}</span>
                </button>
              ) : voiceSpeaker.id ? (
                <button
                  type="button"
                  disabled
                  className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-amber-500/95 text-slate-950 font-display font-bold text-xs shadow-lg border-2 border-white cursor-not-allowed"
                >
                  <MicOff className="w-4 h-4" />
                  <span>
                    {isAr
                      ? `مشغول · ${voiceSpeaker.name}`
                      : `Busy / In Use (${voiceSpeaker.name})`}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    sound.unlock();
                    mpClient.acquireVoiceFloor();
                  }}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#38A3FF] hover:bg-[#1D8FE8] text-white font-display font-bold text-xs shadow-lg border-2 border-white cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                  <span>{isAr ? 'اضغط للتحدث' : 'Tap to Speak'}</span>
                </button>
              )
            ) : (
              <button
                type="button"
                disabled
                title={
                  isAr
                    ? 'المحادثة الصوتية معطّلة ضد البوتات وتعمل مع اللاعبين الحقيقيين فقط'
                    : 'Voice chat is disabled in solo or bot matches — join friends/players to talk'
                }
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-800/80 text-slate-300 font-display font-bold text-[11px] shadow border border-white/20 cursor-not-allowed"
              >
                <MicOff className="w-3.5 h-3.5 text-rose-400" />
                <span>{isAr ? 'الصوت معطّل ضد البوتات' : 'Voice disabled vs Bots'}</span>
              </button>
            )}
          </div>

          {/* Active Tactical Weapon Targeting Prompt Banner */}
          {armedWeapon && phase === 'playing' && (
            <div className="fixed bottom-[122px] left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-2xl bg-slate-900/95 text-white border border-sky-400/50 shadow-xl max-w-[94vw]">
              <Crosshair className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
              <span className="font-display font-bold text-xs sm:text-sm">
                {armedWeapon === 'thunderbolt'
                  ? isAr
                    ? 'برق صاعق رعدي: اضغط على إقليم عدو للاستيلاء عليه فوراً'
                    : 'Thunderbolt: Tap an enemy territory to strike & capture'
                  : armedWeapon === 'troop_surge'
                  ? isAr
                    ? 'زيادة الجنود: اضغط على إقليم صديق لمضاعفة جنوده ×3'
                    : 'Troop Surge: Tap a friendly territory to triple troops'
                  : isAr
                  ? `صاروخ ثلاثي: اختر 3 أقاليم معادية (${tripleTargets.length}/3)`
                  : `Triple Missile: Select 3 enemy territories (${tripleTargets.length}/3)`}
              </span>
              {armedWeapon === 'triple_missile' && tripleTargets.length > 0 && (
                <button
                  type="button"
                  onClick={() => launchTripleMissiles(tripleTargets)}
                  className="px-2.5 py-1 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-xs cursor-pointer"
                >
                  {isAr ? 'إطلاق الآن' : 'Launch'}
                </button>
              )}
              <button
                type="button"
                onClick={cancelArmedWeapon}
                className="px-2.5 py-1 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-display font-bold text-xs cursor-pointer"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
            </div>
          )}

          {/* Pro Cinematic Country Wars VS Intro Overlay */}
          {cwVsIntro && (
            <div
              onClick={() => {
                if (cwVsTimerRef.current) {
                  window.clearTimeout(cwVsTimerRef.current);
                  cwVsTimerRef.current = null;
                }
                setCwVsIntro(null);
              }}
              className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/88 backdrop-blur-md cursor-pointer overflow-hidden px-4"
            >
              <div
                className="absolute inset-0 pointer-events-none opacity-45"
                style={{
                  background:
                    'linear-gradient(115deg, rgba(29,143,232,0.45) 0%, rgba(15,23,42,0.15) 48%, rgba(230,57,70,0.45) 100%)',
                }}
              />
              <div className="relative z-10 w-full max-w-2xl flex flex-col items-center gap-5">
                <div className="px-4 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-amber-300 font-display font-bold text-xs sm:text-sm tracking-widest uppercase">
                  {cwVsIntro.round === 3 && cwVsIntro.playerWins === 1 && cwVsIntro.opponentWins === 1
                    ? isAr
                      ? '⚡ جولة الحسم الفاصلة (3/3) ⚡'
                      : '⚡ TIEBREAKER ROUND 3/3 ⚡'
                    : isAr
                    ? `حرب الدول · الجولة ${cwVsIntro.round} من 3 (الأفضل من 3)`
                    : `COUNTRY WARS · ROUND ${cwVsIntro.round} OF 3 (BEST OF 3)`}
                </div>

                <div className="w-full grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-5">
                  {/* Player Nation Banner */}
                  <div className="animate-vs-left flex flex-col items-center text-center p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-sky-500/30 to-blue-900/65 border-2 border-sky-400/70 shadow-[0_12px_32px_rgba(56,163,255,0.35)]">
                    <span className="text-5xl sm:text-6xl drop-shadow-md">
                      {countryCodeToFlag(cwVsIntro.playerCountry)}
                    </span>
                    <div className="font-display font-bold text-sm sm:text-lg text-white mt-2 truncate max-w-full">
                      {isAr
                        ? getNationFlagTheme(cwVsIntro.playerCountry).nameAr
                        : getNationFlagTheme(cwVsIntro.playerCountry).nameEn}
                    </div>
                    <div className="text-[11px] font-bold text-sky-200 mt-0.5 tabular-nums">
                      {isAr ? `الانتصارات: ${cwVsIntro.playerWins}` : `Wins: ${cwVsIntro.playerWins}`}
                    </div>
                  </div>

                  {/* Center VS Burst Emblem */}
                  <div className="animate-vs-pop flex flex-col items-center justify-center px-2">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600 border-2 border-white shadow-[0_0_30px_rgba(251,146,60,0.75)] flex items-center justify-center rotate-3">
                      <span className="font-display font-black text-2xl sm:text-3xl text-white tracking-wider drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
                        VS
                      </span>
                    </div>
                    <div className="mt-2 px-2.5 py-0.5 rounded-full bg-slate-900/90 border border-slate-700 text-xs font-display font-bold text-white tabular-nums">
                      {cwVsIntro.playerWins} - {cwVsIntro.opponentWins}
                    </div>
                  </div>

                  {/* Opponent Nation Banner */}
                  <div className="animate-vs-right flex flex-col items-center text-center p-4 sm:p-5 rounded-3xl bg-gradient-to-bl from-rose-500/30 to-red-950/70 border-2 border-rose-400/70 shadow-[0_12px_32px_rgba(244,63,94,0.35)]">
                    <span className="text-5xl sm:text-6xl drop-shadow-md">
                      {countryCodeToFlag(cwVsIntro.opponentCountry)}
                    </span>
                    <div className="font-display font-bold text-sm sm:text-lg text-white mt-2 truncate max-w-full">
                      {isAr
                        ? getNationFlagTheme(cwVsIntro.opponentCountry).nameAr
                        : getNationFlagTheme(cwVsIntro.opponentCountry).nameEn}
                    </div>
                    <div className="text-[11px] font-bold text-rose-200 mt-0.5 tabular-nums">
                      {isAr ? `الانتصارات: ${cwVsIntro.opponentWins}` : `Wins: ${cwVsIntro.opponentWins}`}
                    </div>
                  </div>
                </div>

                <div className="text-xs font-bold text-slate-300 tracking-wide">
                  {isAr ? 'اضغط في أي مكان للمتابعة الفورية' : 'Tap anywhere to deploy immediately'}
                </div>
              </div>
            </div>
          )}

          {/* 5-Second Tactical Pre-Match Countdown Buffer (Map Visible Underneath for Scouting) */}
          {phase === 'playing' && !cwVsIntro && preMatchCountdown !== null && preMatchCountdown > 0 && (
            <div className="fixed inset-0 z-30 pointer-events-none flex flex-col items-center justify-center px-4">
              <div className="pointer-events-auto flex flex-col items-center gap-2.5 px-8 py-5 rounded-3xl bg-slate-900/85 backdrop-blur-md border-2 border-sky-400/70 shadow-[0_18px_48px_rgba(15,23,42,0.55)] animate-modal-pop text-center">
                <div className="text-[11px] font-display font-bold uppercase tracking-widest text-sky-300">
                  {isAr ? 'استعد لبدء المعركة!' : 'BATTLE STARTS IN'}
                </div>
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#38A3FF] to-[#1D4ED8] border-2 border-white shadow-[0_0_28px_rgba(56,163,255,0.65)] flex items-center justify-center">
                  <span className="font-display font-black text-5xl text-white tabular-nums drop-shadow">
                    {preMatchCountdown}
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-200 max-w-[230px]">
                  {isAr
                    ? 'استعرض الخريطة وحدد هدفك الأول'
                    : 'Scout the battlefield & plan your first strike'}
                </div>
                {!simRef.current?.isMultiplayer && (
                  <button
                    type="button"
                    onClick={() => {
                      preMatchCountdownRef.current = 0;
                      setPreMatchCountdown(null);
                      sound.playBoing();
                    }}
                    className="mt-1 px-4 py-1.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display font-bold text-xs shadow-[0_3px_0_#15803D] cursor-pointer"
                  >
                    {isAr ? 'انطلق الآن' : 'Deploy Now'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Bottom Floating Controls: Tactical Weapons Drawer + Strictly 4 Power-Up Buttons */}
          {phase === 'playing' && (
            <div className="fixed bottom-0 inset-x-0 z-20 flex flex-col">
              {/* Tactical Weapons Bar (All 6 Weapons + Tier-100 Nuke if Owned) */}
              <div className="bg-slate-900/90 backdrop-blur-md text-white border-t border-slate-700/80 px-2 sm:px-4 py-1.5">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <button
                    type="button"
                    onClick={() => setShowWeaponsDrawer((v) => !v)}
                    className="flex items-center gap-1.5 text-[11px] font-display font-bold text-amber-300 cursor-pointer"
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    <span>{isAr ? 'الترسانة التكتيكية (6 أسلحة)' : 'Tactical Weapons (6)'}</span>
                  </button>
                  {save.nukeCount > 0 && (
                    <button
                      type="button"
                      onClick={launchWmdNuclearBomb}
                      className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-rose-600 to-amber-500 text-white font-display font-bold text-[11px] flex items-center gap-1 cursor-pointer shadow-sm"
                    >
                      <Bomb className="w-3.5 h-3.5" />
                      <span>{isAr ? `قنبلة نووية (${save.nukeCount})` : `Nuclear Bomb (${save.nukeCount})`}</span>
                    </button>
                  )}
                </div>
                {showWeaponsDrawer && (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                    {TACTICAL_WEAPONS.map((w) => {
                      const charges = save.weaponCharges[w.id] ?? 0;
                      const affordable = charges > 0 || save.coins >= w.costCoins;
                      const isArmed = armedWeapon === w.id;
                      const Icon =
                        w.id === 'thunderbolt'
                          ? Zap
                          : w.id === 'triple_missile'
                          ? Rocket
                          : w.id === 'troop_surge'
                          ? Users
                          : w.id === 'speed_boost'
                          ? Flame
                          : w.id === 'blizzard'
                          ? Snowflake
                          : Bomb;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => triggerTacticalWeapon(w.id)}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl font-display font-bold text-[11px] whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                            isArmed
                              ? 'border-amber-300 ring-2 ring-amber-400 bg-sky-700 text-white'
                              : affordable
                              ? `border-white/25 bg-gradient-to-b ${w.accentBg} text-white hover:brightness-110`
                              : 'border-slate-700 bg-slate-800 text-slate-400 opacity-75'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{isAr ? w.nameAr : w.nameEn}</span>
                          <span className="px-1.5 py-0.5 rounded-md bg-black/30 text-[10px] tabular-nums">
                            {charges > 0 ? `×${charges}` : `${w.costCoins}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Dedicated Bottom Footer: Strictly 4 Power-Up Buttons ONLY */}
              <footer className="flex items-center justify-center gap-2 sm:gap-3 px-3 py-2 bg-white/90 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-4px_14px_rgba(15,23,42,0.08)]">
                {(
                  [
                    { kind: 'freeze' as const, label: isAr ? 'تجميد' : 'Freeze', icon: Snowflake, bg: 'from-cyan-500 to-sky-600' },
                    { kind: 'rush' as const, label: isAr ? 'اندفاع' : 'Rush', icon: Zap, bg: 'from-amber-500 to-orange-600' },
                    { kind: 'shield' as const, label: isAr ? 'درع' : 'Shield', icon: Shield, bg: 'from-emerald-500 to-teal-600' },
                    { kind: 'sabotage' as const, label: isAr ? 'تخريب' : 'Sabotage', icon: ShieldAlert, bg: 'from-rose-500 to-red-700' },
                  ] as const
                ).map((pw) => {
                  const cd = powerupCooldowns[pw.kind];
                  const Icon = pw.icon;
                  return (
                    <button
                      key={pw.kind}
                      type="button"
                      disabled={cd > 0}
                      onClick={() => {
                        sound.unlock();
                        applyPowerupEffect(pw.kind, true, true);
                      }}
                      className={`flex items-center justify-center gap-1.5 px-3.5 sm:px-5 py-2 rounded-full font-display font-bold text-xs sm:text-sm border-2 border-white shadow-md transition-all whitespace-nowrap ${
                        cd > 0
                          ? 'bg-slate-600 text-slate-200 cursor-not-allowed'
                          : `bg-gradient-to-b ${pw.bg} text-white hover:brightness-110 active:translate-y-0.5 cursor-pointer`
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>
                        {pw.label} {cd > 0 ? `(${cd}${isAr ? 'ث' : 's'})` : ''}
                      </span>
                    </button>
                  );
                })}
              </footer>
            </div>
          )}

          {/* MEGA NUKE TARGET ENEMY COLOR SELECTION MODAL */}
          {showMegaNukeMenu && phase === 'playing' && (
            <div
              dir={langMeta.rtl ? 'rtl' : 'ltr'}
              className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-4"
            >
              <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border-2 border-white space-y-4 animate-modal-pop">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                      <Bomb className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-slate-900">
                        {isAr ? 'قنبلة عملاقة · اختر لون العدو' : 'Mega Nuke · Choose Enemy Color'}
                      </h3>
                      <p className="text-[11px] font-semibold text-slate-500">
                        {isAr ? 'ستُمسح وتُحتل جميع أقاليم اللون المحدد فوراً' : 'Wipes out and conquers ALL territories of that color'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowMegaNukeMenu(false)}
                    className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  {(['enemy1', 'enemy2', 'enemy3', 'enemy4', 'enemy5'] as Faction[])
                    .map((fac) => {
                      const sim = simRef.current;
                      const count = sim ? sim.states.filter((st) => st.owner === fac).length : 0;
                      const isAlly = sim ? areAllies(fac, 'player', sim.teamMap) : false;
                      return { fac, count, isAlly };
                    })
                    .filter((item) => item.count > 0 && !item.isAlly)
                    .map(({ fac, count }) => {
                      const st = getResolvedFactionStyle(fac, save.equippedPalette);
                      const label = getFactionColorLabel(fac, save.equippedPalette, lang);
                      return (
                        <button
                          key={fac}
                          type="button"
                          onClick={() => launchMegaNukeAtColor(fac)}
                          className="w-full flex items-center justify-between gap-3 p-3 rounded-2xl border-2 border-slate-200 hover:border-rose-400 bg-slate-50 hover:bg-rose-50/60 transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-6 h-6 rounded-full border-2 border-white shadow-xs"
                              style={{ backgroundColor: st.fill }}
                            />
                            <span className="font-display font-bold text-sm text-slate-900">{label}</span>
                          </div>
                          <span className="px-2.5 py-1 rounded-xl bg-rose-600 text-white font-display font-bold text-xs tabular-nums">
                            {isAr ? `مسح ${count} أقاليم` : `Nuke ${count} States`}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ==================================================================== */}
      {/* SCREEN 3A: VICTORY MODAL (SKYCRAPERS, LAURELS, NO-FACE SHIELD!)      */}
      {/* ==================================================================== */}
      {screen === 'playing' && phase === 'won' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-[3px] p-3 sm:p-4 overflow-y-auto">
          <div className="relative flex flex-col items-center text-center max-w-sm w-full animate-modal-pop">
            <div className="relative w-64 h-44 -mb-6 flex items-center justify-center">
              <svg viewBox="0 0 240 180" className="absolute inset-0 w-full h-full overflow-visible">
                <g transform="translate(120, 95)">
                  <g className="animate-sunburst">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <polygon
                        key={i}
                        points="0,0 -13,-105 13,-105"
                        fill="rgba(255, 213, 79, 0.35)"
                        transform={`rotate(${i * 30})`}
                      />
                    ))}
                  </g>
                </g>

                <g fill="#FFCA28" stroke="#D97706" strokeWidth="1.2">
                  <ellipse cx="48" cy="115" rx="11" ry="6" transform="rotate(-35 48 115)" />
                  <ellipse cx="42" cy="96" rx="11" ry="6" transform="rotate(-20 42 96)" />
                  <ellipse cx="45" cy="77" rx="11" ry="6" transform="rotate(5 45 77)" />
                  <ellipse cx="56" cy="60" rx="10" ry="5.5" transform="rotate(28 56 60)" />

                  <ellipse cx="192" cy="115" rx="11" ry="6" transform="rotate(35 192 115)" />
                  <ellipse cx="198" cy="96" rx="11" ry="6" transform="rotate(20 198 96)" />
                  <ellipse cx="195" cy="77" rx="11" ry="6" transform="rotate(-5 195 77)" />
                  <ellipse cx="184" cy="60" rx="10" ry="5.5" transform="rotate(-28 184 60)" />
                </g>

                <g stroke="#1B4F72" strokeWidth="2.5" strokeLinejoin="round">
                  <rect x="68" y="65" width="28" height="72" rx="3" fill="#2D8CE0" />
                  <rect x="94" y="42" width="36" height="95" rx="4" fill="#38A3FF" />
                  <rect x="128" y="56" width="34" height="81" rx="3" fill="#2176C7" />
                  <g fill="#E0F2FE" stroke="none">
                    <rect x="102" y="54" width="6" height="8" rx="1" />
                    <rect x="116" y="54" width="6" height="8" rx="1" />
                    <rect x="102" y="70" width="6" height="8" rx="1" />
                    <rect x="116" y="70" width="6" height="8" rx="1" />
                    <rect x="75" y="78" width="5" height="7" rx="1" />
                    <rect x="137" y="68" width="5" height="7" rx="1" />
                  </g>
                </g>

                <g transform="translate(120, 122)">
                  <line x1="-18" y1="2" x2="-40" y2="-46" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" />
                  <polygon points="-40,-46 -64,-38 -38,-28" fill="#38A3FF" stroke="#1B4F72" strokeWidth="1.5" />

                  <line x1="18" y1="2" x2="40" y2="-46" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" />
                  <polygon points="40,-46 64,-38 38,-28" fill="#FF5252" stroke="#991B1B" strokeWidth="1.5" />

                  <path
                    d="M0,-24 L21,-15 V2 C21,15 11,23 0,28 C-11,23 -21,15 -21,2 V-15 Z"
                    fill="#FFCA28"
                    stroke="#78350F"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  <polygon points="0,-13 4,-3 14,0 4,3 0,13 -4,3 -14,0 -4,-3" fill="#FFFFFF" />
                </g>
              </svg>
            </div>

            <div className="relative z-20 -mb-4 px-10 py-2.5 rounded-2xl bg-gradient-to-b from-[#2EE06B] to-[#16A34A] border-2 border-white shadow-[0_6px_0_#15803D,0_10px_20px_rgba(22,163,74,0.45)]">
              <h1 className="font-display text-3xl font-bold tracking-wider text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.2)]">
                {t.victory}
              </h1>
            </div>

            <div className="w-full bg-white rounded-3xl px-6 pt-9 pb-6 shadow-[0_24px_60px_rgba(15,23,42,0.35)] border-2 border-white">
              <div
                ref={rewardCardRef}
                className="py-3 px-4 rounded-2xl bg-amber-50 border-2 border-amber-200 flex flex-col items-center"
              >
                <span className="font-display text-xs font-bold tracking-widest text-amber-800">
                  {t.yourReward}
                </span>
                <div className="flex items-center gap-2 mt-1 text-3xl font-display font-bold text-amber-600 tabular-nums">
                  <Coins className="w-8 h-8 text-amber-500 animate-bounce" />
                  <span>
                    +
                    {((simRef.current?.powerups.doubleCoinsTimer ?? 0) > 0
                      ? (simRef.current?.level.reward ?? currentLevel.reward) * 2
                      : simRef.current?.level.reward ?? currentLevel.reward) *
                      (victoryAdClaimed ? 3 : 1)}
                  </span>
                </div>
              </div>

              {/* Country Wars Best-of-3 Series Scoreboard */}
              {simRef.current?.gameMode === 'country_wars' && !simRef.current.isMultiplayer && cwSeries?.active && (
                <div className="mt-3 p-3 rounded-2xl bg-slate-900 text-white border border-slate-700 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-display font-bold">
                    <span className="text-sky-300">
                      {isAr ? 'سلسلة حرب الدول (الأفضل من 3)' : 'Country Wars · Best of 3'}
                    </span>
                    <span className="text-amber-300">
                      {cwSeries.seriesStatus === 'won'
                        ? isAr ? '🏆 بطل السلسلة (+1,500 عملة)' : '🏆 Series Won (+1,500 Coins)'
                        : cwSeries.playerWins === 1 && cwSeries.opponentWins === 1
                        ? isAr ? 'جولة الحسم الفاصلة 3/3!' : 'Tiebreaker Round 3!'
                        : isAr ? `الجولة ${cwSeries.currentRound}/3` : `Round ${cwSeries.currentRound}/3`}
                    </span>
                  </div>
                  <div className="flex items-center justify-center gap-4 text-lg font-display font-bold tabular-nums">
                    <span>{countryCodeToFlag(cwSeries.playerCountry)}</span>
                    <span className="text-sky-400">{cwSeries.playerWins}</span>
                    <span className="text-slate-400 text-sm">—</span>
                    <span className="text-rose-400">{cwSeries.opponentWins}</span>
                    <span>{countryCodeToFlag(cwSeries.opponentCountry)}</span>
                  </div>
                </div>
              )}

              {/* Continent Wars 2-Phase Conquest Banner */}
              {simRef.current?.gameMode === 'continent_wars' && contWarSession?.active && (
                <div className="mt-3 p-3 rounded-2xl bg-indigo-950 text-white border border-indigo-500/60 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-display font-bold">
                    <span className="text-indigo-200">
                      {isAr ? 'حرب القارات · غزو من مرحلتين' : 'Continent Wars · 2-Phase Conquest'}
                    </span>
                    <span className="text-amber-300 tabular-nums">
                      {contWarSession.status === 'victory'
                        ? isAr ? '🏆 نصر أسطوري (+200 عملة)' : '🏆 Legendary Victory (+200)'
                        : contWarSession.phase === 'clearing_home_territory'
                        ? `${contWarSession.homeTerritoriesCleared}/${contWarSession.homeTotalTerritories}`
                        : `${contWarSession.enemyTerritoriesCleared}/${contWarSession.enemyTotalTerritories}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-center gap-3 text-sm font-display font-bold">
                    <span>
                      {getContinentWarDef(contWarSession.playerContinent).emoji}{' '}
                      {isAr
                        ? getContinentWarDef(contWarSession.playerContinent).nameAr
                        : getContinentWarDef(contWarSession.playerContinent).nameEn}{' '}
                      ({contWarSession.homeTerritoriesCleared}/{contWarSession.homeTotalTerritories})
                    </span>
                    <span className="text-indigo-300">→</span>
                    <span>
                      {getContinentWarDef(contWarSession.enemyContinent).emoji}{' '}
                      {isAr
                        ? getContinentWarDef(contWarSession.enemyContinent).nameAr
                        : getContinentWarDef(contWarSession.enemyContinent).nameEn}{' '}
                      ({contWarSession.enemyTerritoriesCleared}/{contWarSession.enemyTotalTerritories})
                    </span>
                  </div>
                  {contWarSession.phase1JustCompleted && (
                    <div className="text-[11px] font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 rounded-xl px-2.5 py-1.5">
                      {isAr
                        ? `لقد سيطرت على قاره بأكملها (${getContinentWarDef(contWarSession.playerContinent).nameAr})، انتقل لسيطرة على القاره الأخرى (${getContinentWarDef(contWarSession.enemyContinent).nameAr})!`
                        : `You conquered an entire continent (${getContinentWarDef(contWarSession.playerContinent).nameEn})! Advance to conquer ${getContinentWarDef(contWarSession.enemyContinent).nameEn}!`}
                    </div>
                  )}
                  {contWarSession.status === 'victory' && (
                    <div className="text-[11px] font-bold text-amber-200 bg-amber-950/60 border border-amber-500/40 rounded-xl px-2.5 py-1.5">
                      {isAr
                        ? 'انتصار أسطوري! لقد أتممت غزو القارتين بنجاح! يمكنك بدء حرب قارية جديدة متى شئت.'
                        : 'Legendary Victory! You conquered both continents! Start a new Continent War anytime.'}
                    </div>
                  )}
                </div>
              )}

              {/* Match Victory Recap Card */}
              {victoryRecap && (
                <div className="mt-3 p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-slate-700">
                      {isAr ? 'ملخص المعركة' : 'Victory Recap'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-display font-bold text-xs">
                      {isAr ? `التقييم ${victoryRecap.rank}` : `Rank ${victoryRecap.rank}`}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-center tabular-nums">
                    <div className="p-2 rounded-xl bg-white border border-slate-200">
                      <div className="text-[10px] font-bold text-slate-500">
                        {isAr ? 'الأقاليم' : 'Territories'}
                      </div>
                      <div className="font-display font-bold text-sm text-slate-900">
                        {victoryRecap.territoriesCaptured}
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-slate-200">
                      <div className="text-[10px] font-bold text-slate-500">
                        {isAr ? 'الخصوم' : 'Defeated'}
                      </div>
                      <div className="font-display font-bold text-sm text-slate-900">
                        {victoryRecap.troopsDefeated}
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-slate-200">
                      <div className="text-[10px] font-bold text-slate-500">
                        {isAr ? 'المدة' : 'Time'}
                      </div>
                      <div className="font-display font-bold text-sm text-slate-900">
                        {String(Math.floor(victoryRecap.durationSec / 60)).padStart(2, '0')}:
                        {String(victoryRecap.durationSec % 60).padStart(2, '0')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        sound.unlock();
                        sound.playBoing();
                        const summaryText = buildSocialShareText({
                          mapLabel: victoryRecap.mapLabel,
                          rank: victoryRecap.rank,
                          territoriesCaptured: victoryRecap.territoriesCaptured,
                          troopsDefeated: victoryRecap.troopsDefeated,
                          durationSec: victoryRecap.durationSec,
                          isAr,
                        });
                        const res = await triggerNativeShare({
                          title: isAr ? 'لقطة نصر · Legendary States' : 'Victory Recap · Legendary States',
                          text: summaryText,
                        });
                        if (res === 'shared' || res === 'cancelled') return;
                        const copied = await copyShareHashtagAndCaption(summaryText);
                        showToast(
                          copied
                            ? isAr
                              ? 'تم نسخ النصر مع #Legendary_States!'
                              : 'Victory & #Legendary_States copied!'
                            : isAr
                            ? 'ملخص النصر جاهز!'
                            : 'Victory summary ready!'
                        );
                      }}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#38A3FF] hover:bg-[#1D8FE8] text-white font-display font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_2px_0_#1B4F72] whitespace-nowrap"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{isAr ? 'مشاركة لقطات النصر' : 'Share Victory'}</span>
                    </button>
                    {lastVictoryReplayId && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            sound.unlock();
                            sound.playBoing();
                            setReplayInitialId(lastVictoryReplayId);
                            setAutoExportReplayVideo(false);
                            setShowReplayModal(true);
                          }}
                          className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-display font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_2px_0_#020617] whitespace-nowrap"
                        >
                          <Film className="w-3.5 h-3.5 text-sky-400" />
                          <span>{isAr ? 'مشاهدة الإعادة' : 'Watch Replay'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.unlock();
                            sound.playBoing();
                            setReplayInitialId(lastVictoryReplayId);
                            setAutoExportReplayVideo(true);
                            setShowReplayModal(true);
                          }}
                          title={isAr ? 'تصدير فيديو كامل المدة' : 'Export Full Video'}
                          className="p-2 rounded-xl bg-white hover:bg-sky-50 border border-slate-200 text-[#1B4F72] cursor-pointer shrink-0"
                        >
                          <Video className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Direct Social Share Engine (#Legendary_States · WhatsApp Only) */}
                  <div className="pt-1.5 border-t border-slate-200/80 flex flex-wrap items-center justify-center gap-1.5">
                    {(() => {
                      const caption = buildSocialShareText({
                        mapLabel: victoryRecap.mapLabel,
                        rank: victoryRecap.rank,
                        territoriesCaptured: victoryRecap.territoriesCaptured,
                        troopsDefeated: victoryRecap.troopsDefeated,
                        durationSec: victoryRecap.durationSec,
                        isAr,
                      });
                      return (
                        <>
                          <a
                            href={buildPlatformShareUrl('whatsapp', caption)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              void copyShareHashtagAndCaption(caption);
                            }}
                            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-[11px] transition-colors"
                          >
                            WhatsApp
                          </a>
                          <button
                            type="button"
                            onClick={async () => {
                              const ok = await copyShareHashtagAndCaption(caption);
                              showToast(ok ? '#Legendary_States Copied!' : '#Legendary_States Ready');
                            }}
                            className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-display font-bold text-[10px] cursor-pointer"
                          >
                            #Legendary_States
                          </button>
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {!victoryAdClaimed && (
                <button
                  type="button"
                  onClick={() => {
                    sound.unlock();
                    sound.playBoing();
                    void requestNativeRewardedAd(
                      isAr ? '+500 عملة · 3x مضاعفة + 2 برق صاعق' : '+500 Coins · 3x Reward + 2 Thunderbolt',
                      () => {
                        setVictoryAdClaimed(true);
                        setSave((prev) => ({
                          ...prev,
                          coins: prev.coins + 500,
                          weaponCharges: {
                            ...prev.weaponCharges,
                            thunderbolt: (prev.weaponCharges.thunderbolt ?? 0) + 2,
                          },
                        }));
                        showToast(
                          isAr
                            ? 'تمت إضافة +500 عملة ومضاعفة الجائزة 3x + 2 برق صاعق!'
                            : '+500 Coins · 3x Reward + 2 Thunderbolt Activated!'
                        );
                      }
                    );
                  }}
                  className="mt-3 w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-display font-bold text-xs sm:text-sm shadow-[0_4px_0_#B45309] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {isAr
                      ? 'شاهد إعلاناً: +500 عملة · مضاعفة 3x + برق صاعق'
                      : 'Watch Ad: +500 Coins · 3x Coins + Thunderbolt'}
                  </span>
                </button>
              )}

              {mpRoom && mpRoom.players.length > 1 && (
                <div className="mt-3 p-2.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-left">
                  <div className="text-[11px] font-display font-bold text-slate-600">
                    {isAr ? 'اللاعبون في المباراة' : 'Match Players'}
                  </div>
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {mpRoom.players
                      .filter((pl) => pl.playerCode && pl.playerCode !== save.playerCode)
                      .map((pl) => {
                        const alreadyFriend = save.friends.some((f) => f.playerCode === pl.playerCode);
                        const sent = save.outgoingFriendRequests.includes(pl.playerCode!);
                        return (
                          <div key={pl.id} className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-slate-800 truncate">{pl.name}</span>
                            {alreadyFriend ? (
                              <span className="text-[10px] font-bold text-emerald-600">
                                {isAr ? 'صديق' : 'Friend'}
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={sent}
                                onClick={() => {
                                  mpClient.sendFriendRequest(pl.playerCode!);
                                  setSave((p) => ({
                                    ...p,
                                    outgoingFriendRequests: p.outgoingFriendRequests.includes(pl.playerCode!)
                                      ? p.outgoingFriendRequests
                                      : [...p.outgoingFriendRequests, pl.playerCode!],
                                  }));
                                  showToast(isAr ? 'تم إرسال طلب الصداقة' : 'Friend request sent');
                                }}
                                className="px-2 py-1 rounded-lg bg-[#38A3FF] disabled:bg-slate-200 disabled:text-slate-500 text-white font-display font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                              >
                                <UserPlus className="w-3 h-3" />
                                <span>{sent ? (isAr ? 'مُرسل' : 'Sent') : isAr ? 'إضافة صديق' : 'Add Friend'}</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {simRef.current?.gameMode === 'country_wars' &&
              !simRef.current.isMultiplayer &&
              cwSeries?.active &&
              cwSeries.seriesStatus === 'playing' ? (
                <button
                  type="button"
                  disabled={isCollectingReward}
                  onClick={() => {
                    if (isCollectingReward) return;
                    setIsCollectingReward(true);
                    sound.unlock();
                    const baseReward = simRef.current?.level.reward ?? currentLevel.reward;
                    const roundReward =
                      ((simRef.current?.powerups.doubleCoinsTimer ?? 0) > 0 ? baseReward * 2 : baseReward) *
                      (victoryAdClaimed ? 3 : 1);
                    setSave((prev) => ({
                      ...prev,
                      totalWins: prev.totalWins + 1,
                      profileXp: prev.profileXp + 40,
                    }));
                    triggerFlyingCoins(roundReward, () => {
                      recordMatchCompletionAndMaybeShowInterstitial(() => {
                        startCountryWarsSeriesRound(cwSeries.currentRound + 1, cwSeries.opponentCountry);
                      });
                    });
                  }}
                  className="mt-4 w-full py-3.5 px-6 rounded-2xl bg-gradient-to-b from-[#2EE06B] to-[#1DB954] hover:from-[#26D060] hover:to-[#18A349] active:translate-y-1 text-white font-display text-lg sm:text-xl font-bold tracking-wide shadow-[0_5px_0_#138038,0_12px_24px_rgba(34,197,94,0.4)] transition-all cursor-pointer animate-cta-bounce"
                >
                  {isCollectingReward
                    ? t.collecting
                    : cwSeries.playerWins === 1 && cwSeries.opponentWins === 1
                    ? isAr ? 'جولة الحسم الفاصلة (3/3)!' : 'Tiebreaker Round 3!'
                    : isAr
                    ? `الجولة التالية (${cwSeries.currentRound + 1}/3)`
                    : `Next Round (${cwSeries.currentRound + 1}/3)`}
                </button>
              ) : simRef.current?.gameMode === 'continent_wars' &&
                contWarSession?.active &&
                contWarSession.status !== 'victory' ? (
                <div className="mt-4 space-y-2">
                  <button
                    type="button"
                    disabled={isCollectingReward}
                    onClick={() => {
                      if (isCollectingReward) return;
                      setIsCollectingReward(true);
                      sound.unlock();
                      const baseReward = simRef.current?.level.reward ?? currentLevel.reward;
                      const territoryReward =
                        ((simRef.current?.powerups.doubleCoinsTimer ?? 0) > 0 ? baseReward * 2 : baseReward) *
                        (victoryAdClaimed ? 3 : 1);
                      setSave((prev) => {
                        const todayKey = new Date().toISOString().slice(0, 10);
                        const sameDay = prev.dailyMissionDate === todayKey;
                        return {
                          ...prev,
                          totalWins: prev.totalWins + 1,
                          profileXp: prev.profileXp + 50,
                          playerScore: prev.playerScore + 100,
                          dailyMissionDate: todayKey,
                          dailyWins: (sameDay ? prev.dailyWins : 0) + 1,
                        };
                      });
                      triggerFlyingCoins(territoryReward, () => {
                        recordMatchCompletionAndMaybeShowInterstitial(() => {
                          startContinentWarPhase(contWarSession.phase, { resumeSession: contWarSession });
                        });
                      });
                    }}
                    className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-b from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 active:translate-y-1 text-white font-display text-lg sm:text-xl font-bold tracking-wide shadow-[0_5px_0_#4338CA,0_12px_24px_rgba(99,102,241,0.4)] transition-all cursor-pointer animate-cta-bounce"
                  >
                    {isCollectingReward
                      ? t.collecting
                      : contWarSession.phase1JustCompleted
                      ? isAr
                        ? `غزو ${getContinentWarDef(contWarSession.enemyContinent).nameAr} (المرحلة 2/2) →`
                        : `Invade ${getContinentWarDef(contWarSession.enemyContinent).nameEn} (Phase 2/2) →`
                      : contWarSession.phase === 'clearing_home_territory'
                      ? isAr
                        ? `الإقليم التالي (${contWarSession.homeTerritoriesCleared}/${contWarSession.homeTotalTerritories}) →`
                        : `Next Territory (${contWarSession.homeTerritoriesCleared}/${contWarSession.homeTotalTerritories}) →`
                      : isAr
                      ? `الغزو التالي (${contWarSession.enemyTerritoriesCleared}/${contWarSession.enemyTotalTerritories}) →`
                      : `Next Conquest (${contWarSession.enemyTerritoriesCleared}/${contWarSession.enemyTotalTerritories}) →`}
                  </button>
                  <button
                    type="button"
                    disabled={isCollectingReward}
                    onClick={handleVictoryContinue}
                    className="w-full py-2 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-bold text-xs cursor-pointer"
                  >
                    {isAr ? 'حفظ التقدم والعودة للوبي' : 'Save Progress & Lobby'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isCollectingReward}
                  onClick={handleVictoryContinue}
                  className="mt-4 w-full py-3.5 px-6 rounded-2xl bg-gradient-to-b from-[#2EE06B] to-[#1DB954] hover:from-[#26D060] hover:to-[#18A349] active:translate-y-1 text-white font-display text-xl font-bold tracking-wide shadow-[0_5px_0_#138038,0_12px_24px_rgba(34,197,94,0.4)] transition-all cursor-pointer animate-cta-bounce"
                >
                  {isCollectingReward ? t.collecting : t.continueBtn}
                </button>
              )}

              {!simRef.current?.isMultiplayer &&
                !(simRef.current?.gameMode === 'country_wars' && cwSeries?.active && cwSeries.seriesStatus === 'playing') &&
                !(simRef.current?.gameMode === 'continent_wars' && contWarSession?.active && contWarSession.status !== 'victory') && (
                <button
                  type="button"
                  onClick={() => startLevel(clampedSelectedLevelIdx, selectedCountryIdx)}
                  className="mt-3 py-1.5 px-4 text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {t.replayLevel}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SCREEN 3B: DEFEAT MODAL (NO-FACE CRACKED SHIELD + SURRENDER FLAG)    */}
      {/* ==================================================================== */}
      {screen === 'playing' && phase === 'lost' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 backdrop-blur-[3px] p-3 sm:p-4 overflow-y-auto">
          <div className="relative flex flex-col items-center text-center max-w-sm w-full animate-modal-pop">
            <div className="relative w-52 h-36 -mb-5 flex items-center justify-center">
              <svg viewBox="0 0 200 150" className="w-full h-full overflow-visible">
                <g transform="translate(100, 32)">
                  <g className="animate-sunburst">
                    <text x="-28" y="4" fontSize="16" fill="#FFCA28">★</text>
                    <text x="16" y="4" fontSize="16" fill="#FFCA28">★</text>
                    <text x="-6" y="-14" fontSize="14" fill="#FFFFFF">✦</text>
                  </g>
                </g>

                <g transform="translate(100, 95)">
                  <line x1="20" y1="4" x2="42" y2="-38" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
                  <polygon points="42,-38 74,-30 40,-16" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />

                  <path
                    d="M0,-22 L24,-12 V6 C24,20 13,28 0,34 C-13,28 -24,20 -24,6 V-12 Z"
                    fill="#E2E8F0"
                    stroke="#334155"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  <path d="M-4,-14 L4,-3 L-3,6 L5,19" fill="none" stroke="#DC2626" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              </svg>
            </div>

            <div className="relative z-20 -mb-4 px-10 py-2.5 rounded-2xl bg-gradient-to-b from-[#FF5252] to-[#DC2626] border-2 border-white shadow-[0_6px_0_#991B1B,0_10px_20px_rgba(220,38,38,0.45)]">
              <h1 className="font-display text-3xl font-bold tracking-wider text-white">
                {t.defeat}
              </h1>
            </div>

            <div className="w-full bg-white rounded-3xl px-6 pt-9 pb-6 shadow-[0_24px_60px_rgba(15,23,42,0.38)] border-2 border-white">
              <p className="text-sm font-bold text-slate-600">{t.defeatSub}</p>

              {simRef.current?.gameMode === 'country_wars' && !simRef.current.isMultiplayer && cwSeries?.active && (
                <div className="mt-3 p-3 rounded-2xl bg-slate-900 text-white border border-slate-700 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-display font-bold">
                    <span className="text-sky-300">
                      {isAr ? 'سلسلة حرب الدول (الأفضل من 3)' : 'Country Wars · Best of 3'}
                    </span>
                    <span className="text-amber-300">
                      {cwSeries.seriesStatus === 'lost'
                        ? isAr ? 'انتهت السلسلة' : 'Series Lost'
                        : cwSeries.playerWins === 1 && cwSeries.opponentWins === 1
                        ? isAr ? 'جولة الحسم الفاصلة 3/3!' : 'Tiebreaker Round 3!'
                        : isAr ? `الجولة ${cwSeries.currentRound}/3` : `Round ${cwSeries.currentRound}/3`}
                    </span>
                  </div>
                  <div className="flex items-center justify-center gap-4 text-lg font-display font-bold tabular-nums">
                    <span>{countryCodeToFlag(cwSeries.playerCountry)}</span>
                    <span className="text-sky-400">{cwSeries.playerWins}</span>
                    <span className="text-slate-400 text-sm">—</span>
                    <span className="text-rose-400">{cwSeries.opponentWins}</span>
                    <span>{countryCodeToFlag(cwSeries.opponentCountry)}</span>
                  </div>
                </div>
              )}

              {simRef.current?.gameMode === 'continent_wars' && contWarSession?.active && (
                <div className="mt-3 p-3 rounded-2xl bg-indigo-950 text-white border border-indigo-500/60 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-display font-bold">
                    <span className="text-indigo-200">
                      {isAr ? 'حرب القارات · غزو من مرحلتين' : 'Continent Wars · 2-Phase Conquest'}
                    </span>
                    <span className="text-rose-300 tabular-nums">
                      {contWarSession.phase === 'clearing_home_territory'
                        ? `${contWarSession.homeTerritoriesCleared}/${contWarSession.homeTotalTerritories}`
                        : `${contWarSession.enemyTerritoriesCleared}/${contWarSession.enemyTotalTerritories}`}
                    </span>
                  </div>
                </div>
              )}

              {!rewardedReviveUsed && simRef.current && (
                <button
                  type="button"
                  onClick={() => {
                    sound.unlock();
                    sound.playBoing();
                    void requestNativeRewardedAd(
                      isAr
                        ? 'عودة للقتال: 3x قوات + صاروخ ثلاثي + برق صاعق'
                        : 'Revive: 3x Troops + Triple Missile + Thunderbolt',
                      () => {
                        const sim = simRef.current;
                        if (!sim) return;
                        const playerOwned = sim.states.filter((s) => s.owner === 'player');
                        if (playerOwned.length > 0) {
                          for (const ps of playerOwned) {
                            ps.troops = Math.min(TROOP_SOFT_CAP, Math.max(24, ps.troops * 3));
                          }
                        } else {
                          const target = [...sim.states].sort((a, b) => a.troops - b.troops)[0];
                          if (target) {
                            target.owner = 'player';
                            target.troops = 36;
                          }
                        }
                        sim.pendingEnd = null;
                        sim.phase = 'playing';
                        setPhase('playing');
                        setRewardedReviveUsed(true);
                        setSave((prev) => ({
                          ...prev,
                          weaponCharges: {
                            ...prev.weaponCharges,
                            triple_missile: (prev.weaponCharges.triple_missile ?? 0) + 1,
                            thunderbolt: (prev.weaponCharges.thunderbolt ?? 0) + 1,
                          },
                        }));
                        showToast(
                          isAr
                            ? 'تم الإنعاش! 3x قوات + صاروخ + برق!'
                            : 'Revived! 3x Troops + Missile + Lightning!'
                        );
                      }
                    );
                  }}
                  className="mt-4 w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-display font-bold text-xs sm:text-sm shadow-[0_4px_0_#0F766E] flex items-center justify-center gap-2 cursor-pointer animate-cta-bounce"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {isAr
                      ? 'شاهد إعلاناً للعودة: 3x قوات + صواريخ + برق'
                      : 'Watch Ad to Revive: 3x Troops + Missiles + Lightning'}
                  </span>
                </button>
              )}

              {mpRoom && mpRoom.players.length > 1 && (
                <div className="mt-3 p-2.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-left">
                  <div className="text-[11px] font-display font-bold text-slate-600">
                    {isAr ? 'اللاعبون في المباراة' : 'Match Players'}
                  </div>
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {mpRoom.players
                      .filter((pl) => pl.playerCode && pl.playerCode !== save.playerCode)
                      .map((pl) => {
                        const alreadyFriend = save.friends.some((f) => f.playerCode === pl.playerCode);
                        const sent = save.outgoingFriendRequests.includes(pl.playerCode!);
                        return (
                          <div key={pl.id} className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-slate-800 truncate">{pl.name}</span>
                            {alreadyFriend ? (
                              <span className="text-[10px] font-bold text-emerald-600">
                                {isAr ? 'صديق' : 'Friend'}
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={sent}
                                onClick={() => {
                                  mpClient.sendFriendRequest(pl.playerCode!);
                                  setSave((p) => ({
                                    ...p,
                                    outgoingFriendRequests: p.outgoingFriendRequests.includes(pl.playerCode!)
                                      ? p.outgoingFriendRequests
                                      : [...p.outgoingFriendRequests, pl.playerCode!],
                                  }));
                                  showToast(isAr ? 'تم إرسال طلب الصداقة' : 'Friend request sent');
                                }}
                                className="px-2 py-1 rounded-lg bg-[#38A3FF] disabled:bg-slate-200 disabled:text-slate-500 text-white font-display font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                              >
                                <UserPlus className="w-3 h-3" />
                                <span>{sent ? (isAr ? 'مُرسل' : 'Sent') : isAr ? 'إضافة صديق' : 'Add Friend'}</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {!simRef.current?.isMultiplayer &&
              simRef.current?.gameMode === 'country_wars' &&
              cwSeries?.active ? (
                <button
                  type="button"
                  onClick={() =>
                    recordMatchCompletionAndMaybeShowInterstitial(() => {
                      if (cwSeries.seriesStatus === 'playing') {
                        startCountryWarsSeriesRound(cwSeries.currentRound + 1, cwSeries.opponentCountry);
                      } else {
                        startCountryWarsSeriesRound(1);
                      }
                    })
                  }
                  className="mt-4 w-full py-3.5 px-6 rounded-2xl bg-[#38A3FF] hover:bg-[#1D8FE8] active:translate-y-1 text-white font-display text-lg sm:text-xl font-bold tracking-wide shadow-[0_5px_0_#1B4F72,0_12px_24px_rgba(56,163,255,0.35)] transition-all cursor-pointer"
                >
                  {cwSeries.seriesStatus === 'playing'
                    ? cwSeries.playerWins === 1 && cwSeries.opponentWins === 1
                      ? isAr ? 'جولة الحسم الفاصلة (3/3)!' : 'Tiebreaker Round 3!'
                      : isAr
                      ? `الجولة التالية (${cwSeries.currentRound + 1}/3)`
                      : `Next Round (${cwSeries.currentRound + 1}/3)`
                    : isAr
                    ? 'سلسلة جديدة (الأفضل من 3)'
                    : 'New Best-of-3 Series'}
                </button>
              ) : simRef.current?.gameMode === 'continent_wars' && contWarSession?.active ? (
                <button
                  type="button"
                  onClick={() =>
                    recordMatchCompletionAndMaybeShowInterstitial(() => {
                      startContinentWarPhase(contWarSession.phase);
                    })
                  }
                  className="mt-4 w-full py-3.5 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-500 active:translate-y-1 text-white font-display text-lg sm:text-xl font-bold tracking-wide shadow-[0_5px_0_#4338CA] transition-all cursor-pointer"
                >
                  {isAr ? 'إعادة هذه المرحلة القارية' : 'Retry Continent Phase'}
                </button>
              ) : !simRef.current?.isMultiplayer ? (
                <button
                  type="button"
                  onClick={() =>
                    recordMatchCompletionAndMaybeShowInterstitial(() => {
                      startLevel(clampedSelectedLevelIdx, selectedCountryIdx);
                    })
                  }
                  className="mt-4 w-full py-3.5 px-6 rounded-2xl bg-[#38A3FF] hover:bg-[#1D8FE8] active:translate-y-1 text-white font-display text-xl font-bold tracking-wide shadow-[0_5px_0_#1B4F72,0_12px_24px_rgba(56,163,255,0.35)] transition-all cursor-pointer"
                >
                  {t.tryAgain}
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => {
                  flushMatchStatsToSave();
                  recordMatchCompletionAndMaybeShowInterstitial(() => {
                    if (simRef.current?.isMultiplayer) {
                      mpClient.leaveRoom();
                      setMpRoom(null);
                    }
                    cwSeriesRef.current = null;
                    setCwSeries(null);
                    contWarSessionRef.current = null;
                    setContWarSession(null);
                    setScreen('lobby');
                  });
                }}
                className="mt-3 py-1.5 px-4 text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {t.backToLobby}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* LOBBY POPOVER MODALS: SETTINGS, DAILY OPS, LEAGUE, LANGUAGE          */}
      {/* ==================================================================== */}
      {showSettings && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-xs bg-white rounded-3xl p-5 shadow-2xl border border-slate-200 animate-modal-pop">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-900">{t.settings}</h2>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={handleToggleMute}
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer"
              >
                <span className="font-display font-bold text-sm text-slate-800">{t.soundFx}</span>
                <span className={`px-3 py-1 rounded-xl text-xs font-bold ${save.muted ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  {save.muted ? t.muted : t.on}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSave((p) => ({ ...p, shakeEnabled: !p.shakeEnabled }))}
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer"
              >
                <span className="font-display font-bold text-sm text-slate-800">{t.screenShake}</span>
                <span className={`px-3 py-1 rounded-xl text-xs font-bold ${save.shakeEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                  {save.shakeEnabled ? t.on : t.off}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.playBoing();
                  setShowSettings(false);
                  setShowLangModal(true);
                }}
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-sky-50 border border-sky-200 cursor-pointer"
              >
                <span className="font-display font-bold text-sm text-slate-800 flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-[#38A3FF]" />
                  {t.languageLabel}
                </span>
                <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-[#38A3FF] text-white">
                  {langMeta.nativeName}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.playBoing();
                  setShowSettings(false);
                  setActiveLobbyTab('battle');
                  setTutorialStep('profile_open');
                }}
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 cursor-pointer"
              >
                <span className="font-display font-bold text-sm text-emerald-900 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-emerald-600" />
                  {isAr ? 'إعادة التدريب التفاعلي' : 'Replay Interactive Tutorial'}
                </span>
                <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-emerald-600 text-white">
                  {isAr ? 'ابدأ' : 'Start'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem(SAVE_KEY);
                    localStorage.removeItem(TUTORIAL_DONE_KEY);
                  } catch {
                    // Ignore storage restrictions
                  }
                  sound.setMuted(DEFAULT_SAVE.muted);
                  setSave({ ...DEFAULT_SAVE, playerCode: generatePlayerCode() });
                  setSelectedCountryIdx(0);
                  setSelectedLevelIdx(0);
                  setTutorialStep('profile_open');
                  setActiveLobbyTab('battle');
                  setShowSettings(false);
                  showToast(
                    isAr
                      ? 'تمت إعادة ضبط التقدم (1,000 عملة)'
                      : 'Progress Reset (1,000 Coins)'
                  );
                }}
                className="w-full py-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-display font-bold text-sm cursor-pointer"
              >
                {t.resetProgress}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDailyOps && (
        <div
          dir={langMeta.rtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-3 sm:p-4"
        >
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl border border-slate-200 animate-modal-pop max-h-[90dvh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-sm">
                  <Flame className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 leading-tight">
                    {isAr ? 'مكافأة السلسلة اليومية' : 'Daily Streak Rewards'}
                  </h2>
                  <p className="text-[11px] font-bold text-amber-600 tabular-nums">
                    {isAr
                      ? `سلسلتك الحالية: ${effectiveDailyStreak} يوم`
                      : `Current Streak: ${effectiveDailyStreak} Day${effectiveDailyStreak === 1 ? '' : 's'}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDailyOps(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 7-Day Escalating Daily Streak Grid */}
            <div className="grid grid-cols-4 gap-2">
              {DAILY_STREAK_REWARDS.map((tier, idx) => {
                const isDay7 = tier.day === 7;
                const isClaimedInCycle = streakClaimedToday
                  ? idx <= currentStreakCycleStep
                  : idx < currentStreakCycleStep;
                const isTodayTarget = !streakClaimedToday && idx === currentStreakCycleStep;
                return (
                  <div
                    key={tier.day}
                    className={`relative rounded-2xl p-2 border-2 flex flex-col items-center text-center transition-all ${
                      isDay7 ? 'col-span-2' : ''
                    } ${
                      isClaimedInCycle
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                        : isTodayTarget
                        ? 'bg-gradient-to-b from-amber-50 to-orange-50 border-amber-400 shadow-[0_3px_0_#D97706]'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span className="text-[10px] font-display font-bold uppercase tracking-wide">
                      {isAr ? `اليوم ${tier.day}` : `Day ${tier.day}`}
                    </span>
                    <div className="my-1 flex items-center justify-center gap-1">
                      {tier.weaponId ? (
                        <Zap className="w-4 h-4 text-amber-500" />
                      ) : tier.gems > 0 ? (
                        <Gem className="w-4 h-4 text-sky-500" />
                      ) : (
                        <Coins className="w-4 h-4 text-amber-500" />
                      )}
                      {isClaimedInCycle && <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />}
                    </div>
                    <span className="text-[10px] font-bold leading-tight tabular-nums">
                      {isAr ? tier.labelAr : tier.labelEn}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={streakClaimedToday}
              onClick={handleClaimDailyStreak}
              className={`w-full py-3 rounded-2xl font-display font-bold text-sm sm:text-base text-white transition-all ${
                !streakClaimedToday
                  ? 'bg-gradient-to-b from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 shadow-[0_4px_0_#B45309] active:translate-y-0.5 cursor-pointer'
                  : 'bg-slate-300 text-slate-600 cursor-default'
              }`}
            >
              {!streakClaimedToday
                ? isAr
                  ? `استلم مكافأة اليوم ${effectiveDailyStreak + 1}!`
                  : `Claim Day ${effectiveDailyStreak + 1} Streak Reward!`
                : isAr
                ? 'تم استلام مكافأة السلسلة لليوم ✓'
                : 'Today’s Streak Claimed ✓'}
            </button>

            {/* Daily Supply Card */}
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Sparkles className="w-8 h-8 text-[#38A3FF] shrink-0" />
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm text-slate-900 truncate">{t.dailyOps}</div>
                  <div className="text-xs font-bold text-slate-500">
                    {isAr ? '+75 عملة · +2 تذكرة' : '+75 Coins · +2 Tickets'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClaimDailyOps}
                className={`px-3.5 py-2 rounded-xl font-display font-bold text-xs text-white shrink-0 cursor-pointer ${
                  dailyAvailable
                    ? 'bg-[#22C55E] hover:bg-[#16A34A] shadow-[0_3px_0_#15803D]'
                    : 'bg-slate-400 cursor-default'
                }`}
              >
                {dailyAvailable ? t.claimSupply : t.claimedToday}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 10-DAY GLOBAL TOP-200 PLAYER LEADERBOARD & BI-WEEKLY TOP-200 CLAN MODAL */}
      {showLeague && (
        <div
          dir={langMeta.rtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-5"
        >
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border-2 border-white overflow-hidden flex flex-col max-h-[88dvh] animate-modal-pop">
            <div className="px-5 py-4 bg-gradient-to-r from-[#1E293B] via-[#1B4F72] to-[#2D8CE0] text-white flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <h2 className="font-display text-lg sm:text-xl font-bold flex items-center gap-2 truncate">
                  <Trophy className="w-5 h-5 text-amber-300 shrink-0" />
                  <span>{isAr ? 'التصنيف العالمي (أفضل 200)' : 'Global Rankings (Top 200)'}</span>
                </h2>
                <p className="text-[11px] font-semibold text-sky-100 tabular-nums mt-0.5">
                  {leagueModalTab === 'players'
                    ? `${isAr ? 'دورة 10 أيام · ينتهي خلال:' : '10-Day Cycle · Ends in:'} ${formatCycleCountdown(leaderboardData.endsAt, isAr, adTickNow)}`
                    : `${isAr ? 'بطولة 14 يوماً · ينتهي خلال:' : '14-Day Clan Cycle · Ends in:'} ${formatCycleCountdown(biWeeklyEndsAt, isAr, adTickNow)}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLeague(false)}
                className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Sub-Tabs */}
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap shrink-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    mpClient.fetchLeaderboard();
                    setLeagueModalTab('players');
                  }}
                  className={`px-3 py-1.5 rounded-xl font-display font-bold text-xs cursor-pointer ${
                    leagueModalTab === 'players' ? 'bg-[#1B4F72] text-white' : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  {isAr ? 'أفضل 200 لاعب (10 أيام)' : 'Top 200 Players (10-Day)'}
                </button>
                <button
                  type="button"
                  onClick={() => setLeagueModalTab('clans')}
                  className={`px-3 py-1.5 rounded-xl font-display font-bold text-xs cursor-pointer ${
                    leagueModalTab === 'clans' ? 'bg-[#0F766E] text-white' : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  {isAr ? 'أفضل 200 عشيرة (14 يوماً)' : 'Top 200 Clans (Bi-Weekly)'}
                </button>
              </div>
              <span className="text-[11px] font-bold text-slate-600 tabular-nums">
                {isAr ? `نقاطك: ${computedPlayerScore.toLocaleString()}` : `Your Score: ${computedPlayerScore.toLocaleString()}`}
              </span>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 bg-slate-50/70">
              {/* Single Dynamic Global Rank Badge */}
              <DynamicGlobalRankBadge rank={myGlobalRank} score={computedPlayerScore} isAr={isAr} />

              {leagueModalTab === 'players' ? (
                <div className="space-y-1.5">
                  {leaderboardData.entries.length === 0 ? (
                    <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center text-xs font-bold text-slate-500">
                      {isAr ? 'يتم مزامنة المتصدرين الحقيقيين الآن...' : 'Syncing live player leaderboard...'}
                    </div>
                  ) : (
                    leaderboardData.entries.slice(0, 200).map((entry) => {
                      const isMe = entry.playerCode === save.playerCode;
                      const tier = entry.badgeTier ?? getLeaderboardTierForRank(entry.rank);
                      const prize = entry.projectedCoins || getLeaderboardCoinReward(entry.rank);
                      return (
                        <div
                          key={entry.playerCode}
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-2xl border ${
                            isMe ? 'bg-sky-50 border-[#38A3FF]' : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-7 text-center font-display font-bold text-xs text-slate-700 tabular-nums shrink-0">
                              #{entry.rank}
                            </span>
                            {tier && <LeaderboardRankBadge tier={tier} size="sm" />}
                            <AvatarEmblem
                              avatarId={entry.avatarId}
                              frameId={(entry.frameId as AvatarFrameId) || 'wood'}
                              sizeClass="w-8 h-8"
                            />
                            <div className="min-w-0">
                              <div className="font-display font-bold text-xs text-slate-900 truncate flex items-center gap-1">
                                <span>{countryCodeToFlag(entry.countryCode || 'EG')}</span>
                                <span>{entry.name}</span>
                                {isMe && (
                                  <span className="px-1.5 py-0.2 rounded bg-[#38A3FF] text-white text-[9px]">
                                    {isAr ? 'أنت' : 'YOU'}
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] font-semibold text-slate-500 tabular-nums truncate">
                                {entry.wins} {isAr ? 'فوز' : 'Wins'} · {entry.countriesConquered} {isAr ? 'دولة' : 'Nations'}
                                {entry.clanName ? ` · [${entry.clanName}]` : ''}
                              </div>
                            </div>
                          </div>
                          <div className="text-end shrink-0">
                            <div className="font-display font-bold text-xs text-slate-900 tabular-nums">
                              {entry.score.toLocaleString()} {isAr ? 'ن' : 'pts'}
                            </div>
                            <div className="text-[10px] font-bold text-amber-700 tabular-nums flex items-center justify-end gap-0.5">
                              <Coins className="w-3 h-3 text-amber-500" /> +{prize.toLocaleString()}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              ) : (
                <div className="space-y-1.5">
                  {clanList.length === 0 ? (
                    <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center text-xs font-bold text-slate-500">
                      {isAr ? 'لا توجد عشائر حقيقية في البطولة بعد.' : 'No real clans entered in this cycle yet.'}
                    </div>
                  ) : (
                    clanList.slice(0, 200).map((c, idx) => {
                      const rank = c.rank ?? idx + 1;
                      const pool = c.projectedPool ?? getClanCompetitionCoinPool(rank);
                      const share = Math.floor(pool / Math.max(1, c.memberCount));
                      return (
                        <div
                          key={c.id}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-white border border-slate-200"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-7 text-center font-display font-bold text-xs text-slate-700 tabular-nums shrink-0">
                              #{rank}
                            </span>
                            <AvatarEmblem avatarId={c.avatarId} frameId="crystal" sizeClass="w-8 h-8" />
                            <div className="min-w-0">
                              <div className="font-display font-bold text-xs text-slate-900 truncate">
                                [{c.tag}] {c.name} · {c.code}
                              </div>
                              <div className="text-[10px] font-semibold text-slate-500 tabular-nums">
                                {c.memberCount}/{c.maxMembers || 30} {isAr ? 'عضو' : 'Members'} · {c.weeklyPoints.toLocaleString()} {isAr ? 'نقطة' : 'pts'}
                              </div>
                            </div>
                          </div>
                          <div className="text-end shrink-0">
                            <div className="font-display font-bold text-xs text-amber-700 tabular-nums">
                              {pool.toLocaleString()} {isAr ? 'إجمالي' : 'Pool'}
                            </div>
                            <div className="text-[10px] font-bold text-emerald-700 tabular-nums">
                              {share.toLocaleString()} {isAr ? '/ عضو' : '/ member'}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STARTUP / SWITCH LANGUAGE SELECTION MODAL (TOP 20 LANGUAGES) */}
      {showLangModal && (
        <div
          dir="ltr"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-3 sm:p-5"
        >
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-[0_24px_70px_rgba(15,23,42,0.4)] border-2 border-white overflow-hidden flex flex-col max-h-[88dvh] animate-modal-pop">
            <div className="relative px-5 py-4 bg-gradient-to-r from-[#38A3FF] via-[#2D8CE0] to-[#1B4F72] text-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                  <Globe className="w-6 h-6 text-white" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-base sm:text-xl font-bold tracking-wide leading-tight truncate">
                    SELECT YOUR LANGUAGE / اختر لغتك
                  </h2>
                  <p className="text-[11px] sm:text-xs font-semibold text-sky-100 mt-0.5">
                    Top 20 World Languages · Tactical UI & Atlas
                  </p>
                </div>
              </div>
              {screen !== 'splash' && (
                <button
                  type="button"
                  onClick={() => setShowLangModal(false)}
                  aria-label="Close"
                  className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50/70">
              {LANGUAGES.map((item, idx) => {
                const isSelected = item.code === lang && loadSavedLang() !== null;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => selectLanguage(item.code)}
                    className={`group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl border-2 text-left transition-all cursor-pointer active:scale-[0.98] ${
                      isSelected
                        ? 'bg-sky-50 border-[#38A3FF] shadow-[0_4px_14px_rgba(56,163,255,0.22)]'
                        : 'bg-white border-slate-200 hover:border-[#38A3FF]/70 hover:bg-sky-50/40 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-slate-100 group-hover:bg-[#38A3FF]/15 text-slate-600 font-display font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm text-slate-900 truncate">
                          {item.nativeName}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-500 truncate">
                          {item.englishName} · {item.arabicName}
                        </div>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="w-6 h-6 rounded-full bg-[#38A3FF] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SCREEN 4: CALM BREAK SCREEN (HEALTHY PLAYTIME EXIT)                  */}
      {/* ==================================================================== */}
      {screen === 'break' && (
        <div className="relative flex flex-col items-center justify-center w-full h-full bg-gradient-to-b from-[#E6F4F1] via-[#E8ECEF] to-[#DDE5EC] p-6 text-center">
          <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl border-2 border-white flex flex-col items-center gap-4 animate-modal-pop">
            <div className="w-20 h-20 rounded-3xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <Coffee className="w-10 h-10" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {wellnessStrings.breakScreenTitle}
            </h1>
            <p className="text-sm font-semibold text-slate-600 leading-relaxed">
              {wellnessStrings.breakScreenSub}
            </p>
            <button
              type="button"
              onClick={() => {
                sound.unlock();
                sound.playBoing();
                setScreen('lobby');
              }}
              className="mt-2 w-full py-3.5 px-6 rounded-2xl bg-[#38A3FF] hover:bg-[#1D8FE8] text-white font-display font-bold text-base shadow-[0_4px_0_#1B4F72] cursor-pointer"
            >
              {wellnessStrings.resumeGameBtn}
            </button>
          </div>
        </div>
      )}

      {/* PLAYER PROFILE, NON-FACIAL AVATARS, FRAMES & 6-TIER PROGRESSION MODAL */}
      {showProfileModal && (
        <div
          dir={langMeta.rtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-3 sm:p-5"
        >
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border-2 border-white overflow-hidden flex flex-col max-h-[90dvh] animate-modal-pop">
            {/* Stacked Large Avatar ABOVE Large Editable Player Username */}
            <div className="relative px-5 py-5 bg-gradient-to-r from-[#1E293B] via-[#1B4F72] to-[#38A3FF] text-white flex flex-col items-center text-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                aria-label="Close"
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <AvatarEmblem
                avatarId={save.avatarId}
                customAvatarDataUrl={save.customAvatarDataUrl}
                frameId={save.frameId}
                sizeClass="w-24 h-24"
              />

              <div className="w-full max-w-sm flex flex-col items-center gap-1">
                {editingName ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const clean = nameDraft.trim().slice(0, 24) || (isAr ? 'قائد ميداني' : 'Commander');
                      setSave((p) => ({ ...p, playerName: clean }));
                      setEditingName(false);
                      sound.playBoing();
                      if (tutorialStep === 'profile_name') {
                        const compliment = getNameComplimentText(lang);
                        showToast(compliment);
                        setShowProfileModal(false);
                        setTimeout(() => {
                          setTutorialStep('choose_country');
                        }, 1100);
                      }
                    }}
                    className="flex items-center gap-2 w-full justify-center"
                  >
                    <input
                      type="text"
                      maxLength={24}
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-white text-slate-900 font-display font-bold text-base text-center w-48 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-[#22C55E] text-white font-display font-bold text-xs cursor-pointer"
                    >
                      {isAr ? 'حفظ' : 'Save'}
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-2xl font-bold truncate max-w-[260px]">
                      {save.playerName === 'Commander' && isAr ? 'قائد ميداني' : (save.playerName || (isAr ? 'قائد ميداني' : 'Commander'))}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setNameDraft(save.playerName === 'Commander' && isAr ? 'قائد ميداني' : (save.playerName || (isAr ? 'قائد ميداني' : 'Commander')));
                        setEditingName(true);
                      }}
                      className="px-2.5 py-0.5 rounded-lg bg-white/20 hover:bg-white/30 text-[11px] font-display font-bold cursor-pointer"
                    >
                      {isAr ? 'تعديل' : 'Edit'}
                    </button>
                  </div>
                )}
                <p className="text-xs font-semibold text-sky-100">
                  {isAr ? `مستوى ${profileProgress.level}` : `Lv.${profileProgress.level}`} · {isAr ? save.activeTitleAr : save.activeTitleEn}
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-5 bg-slate-50/70">
              {/* Single Dynamic Global Rank Badge */}
              <DynamicGlobalRankBadge rank={myGlobalRank} score={computedPlayerScore} isAr={isAr} />

              {/* Section 0: 9 Exclusive Legendary Avatars (10,000 Coins each) */}
              <div className="bg-white rounded-2xl p-4 border border-amber-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-1.5">
                      <Crown className="w-4 h-4 text-amber-500" />
                      <span>
                        {isAr ? 'الأفاتار الأسطورية الحصرية (10,000 عملة)' : 'Legendary Beast & Crystal Avatars (10,000 Coins)'}
                      </span>
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {isAr
                        ? '9 أفاتار حصرية قابلة للتجهيز للملف الشخصي أو شعاراً للعشيرة.'
                        : '9 exclusive high-detail emblems — equip for your profile or clan.'}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-3 gap-2.5">
                  {LEGENDARY_IMAGE_AVATARS.map((av) => {
                    const owned = save.unlockedAvatarIds.includes(av.id);
                    const active = save.avatarId === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => {
                          if (owned) {
                            sound.playBoing();
                            setSave((p) => ({ ...p, avatarId: av.id, customAvatarDataUrl: null }));
                            if (tutorialStep === 'profile_avatar') {
                              setTutorialStep('profile_name');
                              setEditingName(true);
                            }
                            return;
                          }
                          sound.unlock();
                          if (save.coins < av.costCoins) {
                            sound.playExplosionBoom(false);
                            showToast(
                              isAr
                                ? `تحتاج ${av.costCoins.toLocaleString()} عملة`
                                : `Need ${av.costCoins.toLocaleString()} Coins`
                            );
                            return;
                          }
                          sound.playVictoryFanfare();
                          setSave((p) => ({
                            ...p,
                            coins: p.coins - av.costCoins,
                            unlockedAvatarIds: [...p.unlockedAvatarIds, av.id],
                            avatarId: av.id,
                            customAvatarDataUrl: null,
                          }));
                          showToast(isAr ? `تم فتح وتجهيز ${av.nameAr}!` : `Unlocked & Equipped ${av.nameEn}!`);
                          if (tutorialStep === 'profile_avatar') {
                            setTutorialStep('profile_name');
                            setEditingName(true);
                          }
                        }}
                        className={`flex flex-col items-center p-2 rounded-2xl border-2 cursor-pointer transition-all ${
                          active
                            ? 'border-[#38A3FF] bg-sky-50'
                            : owned
                            ? 'border-emerald-300 bg-emerald-50/40'
                            : 'border-slate-200 bg-slate-50 hover:border-amber-300'
                        }`}
                      >
                        <AvatarEmblem
                          avatarId={av.id}
                          frameId={owned ? 'diamond' : 'wood'}
                          sizeClass="w-12 h-12"
                          alt={isAr ? av.nameAr : av.nameEn}
                        />
                        <span className="text-[10px] font-display font-bold text-slate-900 mt-1 truncate max-w-full">
                          {isAr ? av.nameAr : av.nameEn}
                        </span>
                        <span className="text-[9px] font-bold text-amber-700 tabular-nums">
                          {owned
                            ? active
                              ? isAr ? 'مجهز' : 'Active'
                              : isAr ? 'مملوك' : 'Owned'
                            : `${av.costCoins.toLocaleString()} 💰`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 1: 100 3D Faceless Epic Avatars / Crests & Shields with Unlock Criteria */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-sm text-slate-900">
                      {isAr ? 'مكتبة الـ 100 شعار ثلاثي الأبعاد (بدون وجوه)' : '100 3D Faceless Epic Crests & Shields'}
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {isAr
                        ? 'شعارات وأدرع ماسية ثلاثية الأبعاد قابلة للفتح بالانتصارات أو العملات — خالية من الوجوه والصلبان.'
                        : 'Unlock via wins, conquered nations, or coins — 100% faceless & cross-free.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    {(
                      [
                        { id: 'all', labelEn: 'All 100', labelAr: 'الكل (100)' },
                        { id: 'heraldic_crest', labelEn: 'Crests 1–50', labelAr: 'الشعارات 1–50' },
                        { id: 'diamond_shield', labelEn: 'Shields 51–100', labelAr: 'الأدرع 51–100' },
                        { id: 'unlocked', labelEn: 'Unlocked', labelAr: 'المفتوحة' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setProfileAvatarFilter(f.id)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-display font-bold cursor-pointer ${
                          profileAvatarFilter === f.id
                            ? 'bg-[#38A3FF] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {isAr ? f.labelAr : f.labelEn}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-[260px] overflow-y-auto pr-0.5">
                  {AVATAR_CATALOG_100.filter((preset) => {
                    const unlocked = isAvatarUnlocked(preset, {
                      unlockedAvatarIds: save.unlockedAvatarIds,
                      totalWins: save.totalWins,
                      countriesConquered: conqueredCountriesCount,
                    });
                    if (profileAvatarFilter === 'unlocked') return unlocked;
                    if (profileAvatarFilter === 'heraldic_crest') return preset.category === 'heraldic_crest';
                    if (profileAvatarFilter === 'diamond_shield') return preset.category === 'diamond_shield';
                    return true;
                  }).map((preset) => {
                    const unlocked = isAvatarUnlocked(preset, {
                      unlockedAvatarIds: save.unlockedAvatarIds,
                      totalWins: save.totalWins,
                      countriesConquered: conqueredCountriesCount,
                    });
                    const active = save.avatarId === preset.id && !save.customAvatarDataUrl;
                    const reqLabel =
                      preset.unlockType === 'free'
                        ? isAr ? 'مجاني' : 'Free'
                        : preset.unlockType === 'wins'
                        ? isAr ? `${preset.unlockReq} فوز` : `${preset.unlockReq} Wins`
                        : preset.unlockType === 'countries'
                        ? isAr ? `${preset.unlockReq} دولة` : `${preset.unlockReq} Nations`
                        : `${preset.unlockReq.toLocaleString()} 💰`;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        title={isAr ? preset.labelAr : preset.labelEn}
                        onClick={() => {
                          if (unlocked) {
                            sound.playBoing();
                            setSave((p) => ({ ...p, avatarId: preset.id, customAvatarDataUrl: null }));
                            if (tutorialStep === 'profile_avatar') {
                              setTutorialStep('profile_name');
                              setEditingName(true);
                            }
                            return;
                          }
                          if (preset.unlockType === 'coins') {
                            if (save.coins < preset.unlockReq) {
                              sound.playExplosionBoom(false);
                              showToast(isAr ? `تحتاج ${preset.unlockReq.toLocaleString()} عملة` : `Need ${preset.unlockReq.toLocaleString()} Coins`);
                              return;
                            }
                            sound.playCoinChing(2);
                            setSave((p) => ({
                              ...p,
                              coins: p.coins - preset.unlockReq,
                              unlockedAvatarIds: [...p.unlockedAvatarIds, preset.id],
                              avatarId: preset.id,
                              customAvatarDataUrl: null,
                            }));
                            showToast(isAr ? `تم فتح وتجهيز #${preset.num}!` : `Unlocked & Equipped #${preset.num}!`);
                            if (tutorialStep === 'profile_avatar') {
                              setTutorialStep('profile_name');
                              setEditingName(true);
                            }
                            return;
                          }
                          sound.playExplosionBoom(false);
                          showToast(isAr ? `يتطلب: ${reqLabel}` : `Requires: ${reqLabel}`);
                        }}
                        className={`relative flex flex-col items-center p-1.5 rounded-2xl border-2 cursor-pointer transition-all ${
                          active
                            ? 'border-[#38A3FF] bg-sky-50'
                            : unlocked
                            ? 'border-slate-200 hover:border-slate-300 bg-white'
                            : 'border-slate-200 bg-slate-100/80 opacity-80'
                        }`}
                      >
                        <div className="relative">
                          <AvatarEmblem
                            avatarId={preset.id}
                            customAvatarDataUrl={null}
                            frameId={save.frameId}
                            sizeClass="w-10 h-10"
                          />
                          {!unlocked && (
                            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-800 text-white flex items-center justify-center shadow">
                              <Lock className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </div>
                        <span className="text-[9px] font-bold text-slate-700 mt-1 truncate max-w-full tabular-nums">
                          #{preset.num} · {unlocked ? (isAr ? 'مفتوح' : 'Ready') : reqLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Profile Border Frames (Wood, Crystal, Diamond) */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
                <h3 className="font-display font-bold text-sm text-slate-900">
                  {isAr ? 'إطارات الملف الشخصي (خشبي · كريستالي · ماسي)' : 'Profile Border Frames (Wood · Crystal · Diamond)'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {AVATAR_FRAMES.map((frame) => {
                    const unlocked = isFrameUnlocked(frame.id);
                    const equipped = save.frameId === frame.id;
                    return (
                      <button
                        key={frame.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          sound.playBoing();
                          setSave((p) => ({ ...p, frameId: frame.id }));
                        }}
                        className={`flex items-center gap-2.5 p-3 rounded-2xl border-2 text-start transition-all ${
                          equipped
                            ? 'border-[#38A3FF] bg-sky-50 cursor-pointer'
                            : unlocked
                            ? 'border-slate-200 hover:border-slate-300 bg-white cursor-pointer'
                            : 'border-slate-200 bg-slate-100 opacity-65 cursor-not-allowed'
                        }`}
                      >
                        <AvatarEmblem
                          avatarId={save.avatarId}
                          customAvatarDataUrl={save.customAvatarDataUrl}
                          frameId={frame.id}
                          sizeClass="w-10 h-10"
                        />
                        <div className="min-w-0">
                          <div className="font-display font-bold text-xs text-slate-900 truncate">
                            {isAr ? frame.nameAr : frame.nameEn}
                          </div>
                          <div className="text-[10px] font-semibold text-slate-500">
                            {equipped
                              ? isAr ? 'مجهز' : 'Equipped'
                              : unlocked
                              ? isAr ? 'اضغط للتجهيز' : 'Tap to Equip'
                              : isAr ? frame.descAr : frame.descEn}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 3: 6-Tier Conquest Progression Ranks & Rewards */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-1.5">
                      <Crown className="w-4 h-4 text-amber-500" />
                      <span>{isAr ? 'تدرّج الرتب الـ 6 للفتح' : '6-Tier Conquest Progression'}</span>
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-500 tabular-nums">
                      {isAr
                        ? `المفتوحة: ${conqueredCountriesCount} دولة · ${conqueredAreaMillion.toFixed(2)} مليون كم² إجمالي المساحة`
                        : `Conquered: ${conqueredCountriesCount} Countries · ${conqueredAreaMillion.toFixed(2)}M km² Total Landmass`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                    {([10, 15, 20] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setSave((p) => ({ ...p, rareAreaThresholdM: m }))}
                        className={`px-2 py-1 rounded-lg text-[10px] font-display font-bold cursor-pointer ${
                          save.rareAreaThresholdM === m ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                        }`}
                      >
                        {isAr ? `>${m} مليون كم²` : `>${m}M km²`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PROGRESSION_TIERS.map((tier) => {
                    const claimed = save.claimedTierIds.includes(tier.id);
                    const unlocked = conqueredCountriesCount >= tier.reqCountries;
                    return (
                      <div
                        key={tier.id}
                        className={`flex flex-col justify-between p-3.5 rounded-2xl border-2 ${tier.border} ${tier.cardBg}`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-display font-bold text-white ${tier.badgeBg}`}>
                              {tier.order}. {isAr ? tier.nameAr : tier.nameEn}
                            </span>
                            <span className="text-[11px] font-bold text-slate-700 tabular-nums">
                              {Math.min(conqueredCountriesCount, tier.reqCountries)}/{tier.reqCountries}
                            </span>
                          </div>
                          <div className="font-display font-bold text-sm text-slate-900 mt-1.5">
                            {isAr ? tier.titleAr : tier.titleEn}
                          </div>
                          <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                            {tier.id === 'rare'
                              ? isAr
                                ? `10 دول · هدف المساحة > ${save.rareAreaThresholdM} مليون كم²`
                                : `10 Countries · Area Target > ${save.rareAreaThresholdM}M km²`
                              : isAr
                              ? tier.reqAreaNoteAr
                              : tier.reqAreaNoteEn}
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-xs font-display font-bold text-amber-700 flex items-center gap-1 tabular-nums">
                            <Coins className="w-3.5 h-3.5 text-amber-500" /> +{tier.rewardCoins.toLocaleString()}
                          </span>
                          <button
                            type="button"
                            disabled={!unlocked && !claimed}
                            onClick={() => {
                              if (claimed) {
                                sound.playBoing();
                                setSave((p) => ({
                                  ...p,
                                  activeTitleEn: tier.titleEn,
                                  activeTitleAr: tier.titleAr,
                                }));
                                showToast(isAr ? `تم تجهيز لقب ${tier.titleAr}!` : `${tier.titleEn} equipped!`);
                              } else {
                                handleClaimProgressionTier(tier);
                              }
                            }}
                            className={`px-3 py-1.5 rounded-xl font-display font-bold text-[11px] ${
                              claimed
                                ? 'bg-white border border-slate-300 text-slate-800 cursor-pointer'
                                : unlocked
                                ? 'bg-[#22C55E] hover:bg-[#16A34A] text-white shadow-[0_2px_0_#15803D] cursor-pointer'
                                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {claimed
                              ? save.activeTitleEn === tier.titleEn
                                ? isAr ? 'اللقب نشط' : 'Title Active'
                                : isAr ? 'تجهيز اللقب' : 'Equip Title'
                              : unlocked
                              ? isAr ? 'استلام المكافأة' : 'Claim Reward'
                              : isAr ? 'مغلق' : 'Locked'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Healthy Playtime Wellness Reminder Modal (1h then 3h max/session) */}
      {wellnessModal && (
        <div
          dir={langMeta.rtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border-2 border-white text-center space-y-4 animate-modal-pop">
            <div className="w-16 h-16 rounded-3xl bg-sky-50 border border-sky-200 flex items-center justify-center mx-auto text-[#38A3FF]">
              <Coffee className="w-8 h-8" />
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              {wellnessStrings.title}
            </h2>
            <p className="text-sm font-semibold text-slate-600 leading-relaxed">
              {wellnessModal === '1h' ? wellnessStrings.bodyOneHour : wellnessStrings.bodyThreeHours}
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.playBoing();
                  setWellnessModal(null);
                  if (simRef.current?.isMultiplayer) {
                    mpClient.leaveRoom();
                    setMpRoom(null);
                  }
                  setScreen('break');
                }}
                className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-bold text-xs sm:text-sm cursor-pointer"
              >
                {wellnessStrings.exitBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.playBoing();
                  setWellnessModal(null);
                }}
                className="flex-1 py-3 px-4 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display font-bold text-xs sm:text-sm shadow-[0_3px_0_#15803D] cursor-pointer"
              >
                {wellnessStrings.stayBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Flying Victory Coins Animation Overlay */}
      {flyingCoins.map((fc) => (
        <FlyingCoinSprite key={fc.id} coin={fc} />
      ))}

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-2xl bg-slate-900 text-white font-display font-bold text-xs sm:text-sm shadow-xl animate-modal-pop whitespace-nowrap">
          {toastMsg}
        </div>
      )}

      {/* Interactive Guided Tutorial Non-Blocking Visual Coach Card (Circles & Hand Guidance Only) */}
      {activeTutorialPrompt && screen !== 'splash' && (
        <div
          dir={langMeta.rtl ? 'rtl' : 'ltr'}
          className="fixed bottom-[calc(6.5rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[60] w-[92vw] max-w-md pointer-events-auto"
        >
          <div className="rounded-2xl bg-slate-900/95 text-white px-4 py-3 shadow-[0_14px_34px_rgba(15,23,42,0.45)] border border-sky-400/60 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-display font-bold text-sky-300">
                <Sparkles className="w-3.5 h-3.5 shrink-0 animate-pulse" />
                <span>{activeTutorialPrompt.title}</span>
              </div>
              <div className="font-display font-bold text-xs sm:text-sm text-white mt-0.5 leading-snug">
                {activeTutorialPrompt.voiceText}
              </div>
              <div className="text-[11px] font-semibold text-slate-300 mt-0.5">
                {activeTutorialPrompt.hint}
              </div>
            </div>
            <div className="flex flex-col gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.setItem(TUTORIAL_DONE_KEY, 'true');
                  } catch {
                    // Ignore
                  }
                  setSave((p) => ({ ...p, tutorialCompleted: true }));
                  setTutorialStep('done');
                }}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-slate-200 text-[11px] font-display font-bold cursor-pointer whitespace-nowrap"
              >
                {isAr ? 'تخطي' : 'Skip'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Conquest Replay Studio Modal (Visual Replay Library, Study Player & Video Export) */}
      <ReplayModal
        open={showReplayModal}
        replays={savedReplays}
        initialReplayId={replayInitialId}
        autoExportVideo={autoExportReplayVideo}
        isAr={isAr}
        isRtl={langMeta.rtl}
        lang={lang}
        onClose={() => {
          setShowReplayModal(false);
          setAutoExportReplayVideo(false);
        }}
        onDeleteReplay={(id) => {
          setSavedReplays(deleteSavedReplay(id));
          if (lastVictoryReplayId === id) setLastVictoryReplayId(null);
          showToast(isAr ? 'تم حذف ملف الإعادة' : 'Replay deleted');
        }}
        onImportReplay={(rep) => {
          setSavedReplays(loadSavedReplays());
          setReplayInitialId(rep.id);
        }}
        onToast={showToast}
      />

      {/* Non-rewarding AdMob SDK loading indicator (no timer or fake creative) */}
      <AdMobLoadingOverlay
        visible={rewardAdLoading.visible}
        rewardLabel={rewardAdLoading.rewardLabel}
        isAr={isAr}
      />
    </div>
  );
}

// Animated flying coin sprite that arcs from Victory reward card into top coin counter
function FlyingCoinSprite({ coin }: { coin: FlyingCoin }) {
  const [pos, setPos] = useState({ x: coin.startX, y: coin.startY, scale: 0.6, rot: 0, opacity: 0 });

  useEffect(() => {
    let raf = 0;
    const t0 = performance.now() + coin.delay;
    const dur = 620;

    const step = (now: number) => {
      if (now < t0) {
        raf = requestAnimationFrame(step);
        return;
      }
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      const arcLift = Math.sin(p * Math.PI) * -75;
      setPos({
        x: coin.startX + (coin.endX - coin.startX) * ease,
        y: coin.startY + (coin.endY - coin.startY) * ease + arcLift,
        scale: p < 0.2 ? 0.6 + p * 3 : 1.2 - p * 0.4,
        rot: p * 540,
        opacity: p > 0.88 ? (1 - p) / 0.12 : 1,
      });
      if (p < 1) raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [coin]);

  return (
    <div
      style={{
        left: pos.x,
        top: pos.y,
        opacity: pos.opacity,
        transform: `translate(-50%, -50%) scale(${pos.scale}) rotate(${pos.rot}deg)`,
      }}
      className="fixed z-[70] w-7 h-7 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-amber-700 shadow-md flex items-center justify-center pointer-events-none"
    >
      <span className="font-display text-xs font-bold text-amber-900">$</span>
    </div>
  );
}
