import type { FactionPaletteId, TroopSkinId } from './profile';
import { FACTION_PALETTES } from './profile';
import type { GameModeId, PowerupKind } from './multiplayer';
import { getNationFlagTheme } from './flags';

export const REPLAY_STORAGE_KEY = 'legendary_states_replays_v1';
export const MAX_SAVED_REPLAYS = 20;

export const REPLAY_FACTION_ORDER = [
  'neutral',
  'player',
  'enemy1',
  'enemy2',
  'enemy3',
  'enemy4',
  'enemy5',
] as const;

export type ReplayFactionName = (typeof REPLAY_FACTION_ORDER)[number];

export function factionToReplayCode(faction: ReplayFactionName): number {
  const idx = REPLAY_FACTION_ORDER.indexOf(faction);
  return idx >= 0 ? idx : 0;
}

export function replayCodeToFaction(code: number): ReplayFactionName {
  return REPLAY_FACTION_ORDER[code] ?? 'neutral';
}

export interface ReplayTerritoryInit {
  id: number;
  name: string;
  x: number;
  y: number;
  o: number; // faction code 0..6
  t: number; // starting troops
  p: number[]; // flattened polygon [x0, y0, x1, y1, ...]
  b?: 1; // isSiegeBastion
  c?: 1; // isBossCitadel
}

export type ReplayEvent =
  | {
      t: number; // elapsed seconds (1 decimal)
      k: 'm'; // troop dispatch move
      f: number; // faction code
      s: number[]; // source territory IDs
      d: number; // destination territory ID
    }
  | {
      t: number;
      k: 'p'; // powerup activation
      p: PowerupKind;
      me: 0 | 1; // 1 = player caster, 0 = enemy
    }
  | {
      t: number;
      k: 'w'; // tactical / WMD weapon
      w: string;
      tgts: number[];
      f?: number;
    };

export interface ReplayCheckpoint {
  t: number;
  // [factionCode, troops] indexed by territory id
  s: Array<[number, number]>;
}

export interface MatchReplayFile {
  v: 1;
  id: string;
  createdAt: number;
  mapLabel: string;
  countryCode: string;
  gameMode: GameModeId;
  paletteId: FactionPaletteId;
  ballSkinId?: string;
  troopSkinId?: TroopSkinId;
  factionCountries?: Partial<Record<string, string>>;
  teamMap?: Record<string, number> | null;
  durationSec: number;
  rank: 'S' | 'A' | 'B';
  territoriesCaptured: number;
  troopsDefeated: number;
  speedMult: number;
  regenInterval: number;
  defenseArmorPct: number;
  portals?: Array<[number, number, number, number]>;
  initialStates: ReplayTerritoryInit[];
  events: ReplayEvent[];
  checkpoints: ReplayCheckpoint[];
}

export const REPLAY_FACTION_BASE_COLORS: Record<ReplayFactionName, { fill: string; dark: string; labelEn: string; labelAr: string }> = {
  neutral: { fill: '#A0A8B0', dark: '#5F6770', labelEn: 'Neutral', labelAr: 'محايد' },
  player: { fill: '#38A3FF', dark: '#1B4F72', labelEn: 'You', labelAr: 'أنت' },
  enemy1: { fill: '#FF5252', dark: '#78281F', labelEn: 'Red', labelAr: 'الأحمر' },
  enemy2: { fill: '#FFCA28', dark: '#7D6608', labelEn: 'Yellow', labelAr: 'الأصفر' },
  enemy3: { fill: '#AB47BC', dark: '#4A148C', labelEn: 'Purple', labelAr: 'البنفسجي' },
  enemy4: { fill: '#FB8C00', dark: '#7C2D12', labelEn: 'Orange', labelAr: 'البرتقالي' },
  enemy5: { fill: '#14B8A6', dark: '#0F766E', labelEn: 'Teal', labelAr: 'التركوازي' },
};

export function getReplayFactionColors(
  factionCode: number,
  paletteId: FactionPaletteId,
  factionCountries?: Partial<Record<string, string>>
): { fill: string; dark: string } {
  const faction = replayCodeToFaction(factionCode);
  const countryCode = factionCountries?.[faction];
  if (countryCode && faction !== 'neutral') {
    const theme = getNationFlagTheme(countryCode);
    return { fill: theme.primary, dark: theme.unitTip };
  }
  if (faction === 'player') {
    const pal = FACTION_PALETTES.find((p) => p.id === paletteId);
    if (pal) return { fill: pal.fill, dark: pal.node };
  }
  const base = REPLAY_FACTION_BASE_COLORS[faction];
  return { fill: base.fill, dark: base.dark };
}

export function loadSavedReplays(): MatchReplayFile[] {
  try {
    const raw = localStorage.getItem(REPLAY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidReplayFile).sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

function persistReplayList(list: MatchReplayFile[]): MatchReplayFile[] {
  const trimmed = list.slice(0, MAX_SAVED_REPLAYS);
  let candidate = [...trimmed];
  while (candidate.length > 0) {
    try {
      localStorage.setItem(REPLAY_STORAGE_KEY, JSON.stringify(candidate));
      return candidate;
    } catch {
      // If localStorage quota is tight, drop the oldest replay and retry
      candidate = candidate.slice(0, -1);
    }
  }
  return [];
}

export function saveMatchReplay(replay: MatchReplayFile): MatchReplayFile[] {
  const existing = loadSavedReplays().filter((r) => r.id !== replay.id);
  const next = [replay, ...existing].slice(0, MAX_SAVED_REPLAYS);
  return persistReplayList(next);
}

export function deleteSavedReplay(id: string): MatchReplayFile[] {
  const next = loadSavedReplays().filter((r) => r.id !== id);
  return persistReplayList(next);
}

export function isValidReplayFile(item: unknown): item is MatchReplayFile {
  if (!item || typeof item !== 'object') return false;
  const r = item as Partial<MatchReplayFile>;
  return (
    r.v === 1 &&
    typeof r.id === 'string' &&
    typeof r.createdAt === 'number' &&
    typeof r.mapLabel === 'string' &&
    Array.isArray(r.initialStates) &&
    r.initialStates.length > 0 &&
    Array.isArray(r.events) &&
    Array.isArray(r.checkpoints)
  );
}

export function importReplayFromJson(
  raw: string
): { ok: true; replay: MatchReplayFile; list: MatchReplayFile[] } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw);
    if (!isValidReplayFile(parsed)) {
      return { ok: false, error: 'Invalid Legendary States replay JSON format.' };
    }
    const normalized: MatchReplayFile = {
      ...parsed,
      id: parsed.id || `rep_${Date.now()}`,
      createdAt: Number(parsed.createdAt) || Date.now(),
      durationSec: Math.max(1, Number(parsed.durationSec) || 1),
    };
    const list = saveMatchReplay(normalized);
    return { ok: true, replay: normalized, list };
  } catch {
    return { ok: false, error: 'Could not parse JSON file.' };
  }
}

export function downloadReplayJsonFile(replay: MatchReplayFile): void {
  const json = JSON.stringify(replay);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const safeMap = replay.mapLabel.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/gi, '-').replace(/^-|-$/g, '') || 'match';
  const a = document.createElement('a');
  a.href = url;
  a.download = `legendary-states-${safeMap}-${replay.rank}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function estimateReplayByteSize(replay: MatchReplayFile): number {
  try {
    return new Blob([JSON.stringify(replay)]).size;
  } catch {
    return JSON.stringify(replay).length;
  }
}

export function formatReplayDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function formatReplayTimestamp(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const tenths = Math.floor((clamped * 10) % 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export function describeReplayEvent(
  ev: ReplayEvent,
  states: ReplayTerritoryInit[],
  paletteId: FactionPaletteId,
  factionCountries: Partial<Record<string, string>> | undefined,
  isAr: boolean
): { title: string; detail: string; badge: string; color: string; isPlayer: boolean } {
  if (ev.k === 'm') {
    const faction = replayCodeToFaction(ev.f);
    const { fill } = getReplayFactionColors(ev.f, paletteId, factionCountries);
    const isPlayer = faction === 'player';
    const actor = isAr ? REPLAY_FACTION_BASE_COLORS[faction].labelAr : REPLAY_FACTION_BASE_COLORS[faction].labelEn;
    const srcNames = ev.s
      .map((id) => states[id]?.name || `#${id + 1}`)
      .slice(0, 3)
      .join(', ');
    const more = ev.s.length > 3 ? (isAr ? ` +${ev.s.length - 3}` : ` +${ev.s.length - 3}`) : '';
    const dstName = states[ev.d]?.name || `#${ev.d + 1}`;
    return {
      title: `${srcNames}${more} → ${dstName}`,
      detail: isAr ? `${actor} · تحريك قوات (${ev.s.length})` : `${actor} · Dispatch (${ev.s.length})`,
      badge: isAr ? 'هجوم' : 'Move',
      color: fill,
      isPlayer,
    };
  }
  if (ev.k === 'p') {
    const namesEn: Record<PowerupKind, string> = {
      freeze: 'Freeze',
      rush: 'Troop Rush',
      shield: 'Iron Shield',
      sabotage: 'Sabotage',
    };
    const namesAr: Record<PowerupKind, string> = {
      freeze: 'تجميد',
      rush: 'اندفاع القوات',
      shield: 'درع حديدي',
      sabotage: 'تخريب',
    };
    const colors: Record<PowerupKind, string> = {
      freeze: '#0EA5E9',
      rush: '#F97316',
      shield: '#10B981',
      sabotage: '#EF4444',
    };
    return {
      title: isAr ? namesAr[ev.p] : namesEn[ev.p],
      detail: ev.me
        ? isAr
          ? 'قدرة تكتيكية (أنت)'
          : 'Tactical Power-Up (You)'
        : isAr
        ? 'قدرة تكتيكية (الخصم)'
        : 'Tactical Power-Up (Enemy)',
      badge: isAr ? 'قدرة' : 'Power',
      color: colors[ev.p],
      isPlayer: ev.me === 1,
    };
  }

  const wEn: Record<string, string> = {
    thunderbolt: 'Thunderbolt Strike',
    triple_missile: 'Triple Missile',
    troop_surge: 'Troop Surge ×3',
    speed_boost: 'Speed Boost ×4',
    blizzard: 'Blizzard Freeze',
    mega_nuke: 'Mega Nuke',
    wmd_nuke: 'Tier-100 WMD Nuke',
  };
  const wAr: Record<string, string> = {
    thunderbolt: 'صاعقة البرق',
    triple_missile: 'صاروخ ثلاثي',
    troop_surge: 'تضاعف الجنود ×3',
    speed_boost: 'سرعة الجنود ×4',
    blizzard: 'عاصفة جليدية',
    mega_nuke: 'قنبلة عملاقة',
    wmd_nuke: 'القنبلة النووية الكبرى',
  };
  const tgtText =
    ev.tgts.length > 0
      ? ev.tgts
          .slice(0, 3)
          .map((id) => states[id]?.name || `#${id + 1}`)
          .join(', ')
      : isAr
      ? 'كامل الخريطة'
      : 'Map-wide';
  return {
    title: isAr ? wAr[ev.w] || ev.w : wEn[ev.w] || ev.w,
    detail: tgtText,
    badge: isAr ? 'سلاح' : 'Weapon',
    color: '#F59E0B',
    isPlayer: true,
  };
}
