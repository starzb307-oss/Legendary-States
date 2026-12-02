export type GenderOption = 'male' | 'female';
export type GameModeId = 'campaign' | 'survival' | 'blitz' | 'siege' | 'boss' | 'team2v2' | 'team3v3' | 'country_wars' | 'continent_wars';
export type RoomModeId = 'standard' | 'blitz' | 'survival' | 'siege' | 'boss' | 'team2v2' | 'team3v3' | 'country_wars' | 'country_wars_2v2' | 'continent_wars';
export type RoomGameSpeed = 'normal' | 'fast' | 'turbo';
export type MapEventKind = 'vault' | 'sandstorm' | 'volcano' | 'fortress';
export type PowerupKind = 'freeze' | 'rush' | 'shield' | 'sabotage';

export interface OnlinePlayerProfile {
  clientId?: string;
  playerCode: string;
  name: string;
  countryCode: string;
  language: string;
  avatarId: string;
  frameId: string;
  inRoom?: boolean;
}

export interface DirectMessageItem {
  id: string;
  fromPlayerCode: string;
  fromName: string;
  toPlayerCode: string;
  text: string;
  ts: number;
}

export interface RoomInvitePayload {
  roomCode: string;
  fromPlayerCode: string;
  fromName: string;
  gameMode: RoomModeId;
  maxPlayers: number;
}

export type MpConnectionStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected'
  | 'unconfigured';

export interface RoomPlayerInfo {
  id: string;
  playerCode?: string;
  name: string;
  slot: number;
  team: number;
  avatarId: string;
  frameId: string;
  countryCode?: string;
  isHost: boolean;
  connected?: boolean;
}

export interface RoomSnapshot {
  code: string;
  hostId: string;
  maxPlayers: number;
  mapAreaKm2: number;
  gameMode: RoomModeId;
  gameSpeed?: RoomGameSpeed;
  mapId?: string;
  isLanRoom?: boolean;
  wifiSsid?: string;
  status: 'waiting' | 'playing';
  seed: number;
  isMatchmade: boolean;
  activeSpeakerId: string | null;
  activeSpeakerName: string | null;
  playerContinent?: string;
  enemyContinent?: string;
  players: RoomPlayerInfo[];
}

export interface LanRoomSummary {
  code: string;
  hostName: string;
  wifiSsid: string;
  sameSubnet: boolean;
  gameMode: RoomModeId;
  gameSpeed: RoomGameSpeed;
  mapId: string;
  playerCount: number;
  maxPlayers: number;
}

export interface ClanMember {
  playerCode?: string;
  name: string;
  role: 'leader' | 'member';
  donatedCoins: number;
  joinedAt: number;
}

export interface ClanSummary {
  rank?: number;
  id: string;
  code: string;
  name: string;
  tag: string;
  avatarId: string;
  motto: string;
  maxMembers: number;
  weeklyPoints: number;
  treasuryCoins: number;
  clanLevel: number;
  memberCount: number;
  projectedPool?: number;
}

export interface ClanChatMsg {
  id: string;
  sender: string;
  text: string;
  ts: number;
}

export interface ActiveClanDetails extends ClanSummary {
  members: ClanMember[];
  messages: ClanChatMsg[];
}

export type LeaderboardBadgeTier = 'crystal' | 'blue' | 'gold' | 'green' | 'purple' | 'red';

export interface GlobalLeaderboardEntry {
  rank: number;
  playerCode: string;
  name: string;
  avatarId: string;
  frameId: string;
  countryCode: string;
  clanName: string;
  score: number;
  wins: number;
  countriesConquered: number;
  badgeTier: LeaderboardBadgeTier | null;
  projectedCoins: number;
  badgeCounts: Record<LeaderboardBadgeTier, number>;
}

export interface GlobalLeaderboardPayload {
  cycleId: number;
  endsAt: number;
  entries: GlobalLeaderboardEntry[];
}

export interface LbCycleRewardNotice {
  cycleId: number;
  rank: number;
  coins: number;
  badgeTier: LeaderboardBadgeTier;
}

export interface ClanCycleRewardNotice {
  cycleId: number;
  rank: number;
  clanName: string;
  totalPool: number;
  memberShare: number;
  memberCount: number;
}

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

export function getDefaultAreaForPlayers(playerCount: number): number {
  return AREA_SCALE_PRESETS.find((p) => p.players === playerCount)?.areaKm2 ?? 2_000_000;
}

export function getTerritoryCountForArea(areaKm2: number): number {
  if (areaKm2 === 800_000) return 13;
  return AREA_SCALE_PRESETS.find((p) => p.areaKm2 === areaKm2)?.territories ?? 18;
}

/**
 * Deterministic PRNG so all players in a multiplayer room build the exact same map geometry from seed.
 */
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
  slotOwner: number; // -1 for neutral, 0..5 for player slots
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

  // Pick evenly spread perimeter bases for 2..6 player slots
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

export interface ServerEventCallbacks {
  onHello?: (data: {
    clientId: string;
    weeklyContinent: string;
    biWeeklyCycleId: number;
    biWeeklyEndsAt: number;
    clans: ClanSummary[];
    onlineCount: number;
    onlinePlayers: OnlinePlayerProfile[];
    leaderboard?: GlobalLeaderboardPayload;
  }) => void;
  onPresenceDirectory?: (data: { onlineCount: number; onlinePlayers: OnlinePlayerProfile[] }) => void;
  onFriendPendingSync?: (requests: OnlinePlayerProfile[]) => void;
  onFriendRequestReceived?: (from: OnlinePlayerProfile) => void;
  onFriendAccepted?: (friend: OnlinePlayerProfile) => void;
  onFriendError?: (message: string) => void;
  onDirectMessage?: (message: DirectMessageItem) => void;
  onDmError?: (message: string) => void;
  onRoomInviteReceived?: (invite: RoomInvitePayload) => void;
  onRoomInviteSent?: (data: { targetPlayerCode: string; roomCode: string }) => void;
  onCountryWarsQueueStatus?: (data: { targetPlayers: number; isTeam2v2: boolean; queuedCount: number }) => void;
  onCountryWarsMatched?: (room: RoomSnapshot) => void;
  onContinentWarsQueueStatus?: (data: { playerContinent: string; enemyContinent: string; queuedCount: number }) => void;
  onContinentWarsMatched?: (room: RoomSnapshot) => void;
  onRoomState?: (room: RoomSnapshot | null) => void;
  onRoomStarted?: (room: RoomSnapshot) => void;
  onRoomResumed?: (room: RoomSnapshot) => void;
  onRoomError?: (message: string) => void;
  onConnectionStatus?: (status: MpConnectionStatus, detail?: string) => void;
  onLanRoomsDirectory?: (rooms: LanRoomSummary[]) => void;
  onMatchmakingStatus?: (status: { language: string; gender: GenderOption; matchedCount: number }) => void;
  onMatchmakingMatched?: (data: { room: RoomSnapshot; language: string; gender: GenderOption }) => void;
  onVoiceState?: (state: { activeSpeakerId: string | null; activeSpeakerName: string | null }) => void;
  onVoiceBusy?: (state: { activeSpeakerId: string; activeSpeakerName: string }) => void;
  onRemoteDispatch?: (data: { slot: number; sourceIds: number[]; targetId: number }) => void;
  onRemotePowerup?: (data: { slot: number; powerup: PowerupKind }) => void;
  onMapEventSpawn?: (ev: { id: string; kind: MapEventKind; seedRoll: number; duration: number }) => void;
  onStateSnapshot?: (states: Array<{ id: number; slotOwner: number; troops: number }>) => void;
  onClanDirectory?: (data: {
    weeklyContinent: string;
    biWeeklyCycleId: number;
    biWeeklyEndsAt: number;
    clans: ClanSummary[];
  }) => void;
  onClanJoined?: (data: { clan: ActiveClanDetails; clans: ClanSummary[] }) => void;
  onClanLeft?: (data: { clans: ClanSummary[] }) => void;
  onClanKicked?: (data: { clanName: string; clans: ClanSummary[] }) => void;
  onClanError?: (message: string) => void;
  onClanMessage?: (data: { clanId: string; message: ClanChatMsg }) => void;
  onClanCycleReward?: (reward: ClanCycleRewardNotice) => void;
  onLeaderboardDirectory?: (data: GlobalLeaderboardPayload) => void;
  onLeaderboardCycleReward?: (reward: LbCycleRewardNotice) => void;
  onVoiceError?: (message: string) => void;
}

function normalizeWsUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (/^wss?:\/\//i.test(trimmed)) {
    const clean = trimmed.replace(/\/+$/, '');
    return clean.endsWith('/ws') ? clean : `${clean}/ws`;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    const wsBase = trimmed.replace(/^http/i, 'ws').replace(/\/+$/, '');
    return wsBase.endsWith('/ws') ? wsBase : `${wsBase}/ws`;
  }
  return null;
}

function isCapacitorNativeRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  if (cap && typeof cap.isNativePlatform === 'function') {
    try {
      if (cap.isNativePlatform()) return true;
    } catch {
      // ignore
    }
  }
  if (window.location.protocol === 'capacitor:' || window.location.protocol === 'file:') {
    return true;
  }
  // Capacitor Android WebView typically serves bundled assets on https://localhost or http://localhost without a dev port
  const isBareLocalhost =
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
    !window.location.port;
  return isBareLocalhost;
}

export function resolveBackendWsUrl(): { url: string | null; reason?: string } {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const explicitWs = normalizeWsUrl(env.VITE_WS_URL || '');
  if (explicitWs) return { url: explicitWs };

  const explicitServer = normalizeWsUrl(env.VITE_SERVER_URL || '');
  if (explicitServer) return { url: explicitServer };

  if (typeof window !== 'undefined') {
    try {
      const storedOverride = normalizeWsUrl(window.localStorage.getItem('ls_backend_url') || '');
      if (storedOverride) return { url: storedOverride };
    } catch {
      // ignore storage access issues
    }
  }

  if (isCapacitorNativeRuntime()) {
    return { url: null, reason: 'native_backend_unconfigured' };
  }

  if (typeof window === 'undefined' || !window.location.host) {
    return { url: null, reason: 'no_window' };
  }
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return { url: `${proto}//${window.location.host}/ws` };
}

export class RealtimeMultiplayerManager {
  private ws: WebSocket | null = null;
  private clientId: string | null = null;
  private callbacks: ServerEventCallbacks = {};
  private reconnectTimer: number | null = null;
  private heartbeatTimer: number | null = null;
  private pongTimeoutTimer: number | null = null;
  private actionTimeoutTimer: number | null = null;
  private connectionStatus: MpConnectionStatus = 'idle';
  private hasConnectedOnce = false;
  private reconnectAttempts = 0;
  private pendingQueue: Array<Record<string, unknown>> = [];
  private lastRegisterParams: {
    playerCode: string;
    playerName: string;
    countryCode: string;
    language: string;
    avatarId: string;
    frameId: string;
    friendCodes: string[];
  } | null = null;
  private localStream: MediaStream | null = null;
  private peerConnections = new Map<string, RTCPeerConnection>();
  private audioElements = new Map<string, HTMLAudioElement>();
  private currentRoom: RoomSnapshot | null = null;

  public setCallbacks(cb: ServerEventCallbacks) {
    this.callbacks = cb;
    this.callbacks.onConnectionStatus?.(this.connectionStatus);
  }

  public getClientId(): string | null {
    return this.clientId;
  }

  public getConnectionStatus(): MpConnectionStatus {
    return this.connectionStatus;
  }

  public getCurrentRoom(): RoomSnapshot | null {
    return this.currentRoom;
  }

  private setStatus(status: MpConnectionStatus, detail?: string) {
    this.connectionStatus = status;
    this.callbacks.onConnectionStatus?.(status, detail);
  }

  private clearHeartbeat() {
    if (this.heartbeatTimer !== null) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.pongTimeoutTimer !== null) {
      window.clearTimeout(this.pongTimeoutTimer);
      this.pongTimeoutTimer = null;
    }
  }

  private startHeartbeat(ws: WebSocket) {
    this.clearHeartbeat();
    this.heartbeatTimer = window.setInterval(() => {
      if (this.ws !== ws || ws.readyState !== WebSocket.OPEN) return;
      try {
        ws.send(JSON.stringify({ type: 'ping', ts: Date.now() }));
      } catch {
        return;
      }
      if (this.pongTimeoutTimer !== null) window.clearTimeout(this.pongTimeoutTimer);
      this.pongTimeoutTimer = window.setTimeout(() => {
        if (this.ws === ws && ws.readyState === WebSocket.OPEN) {
          try {
            ws.close(4000, 'Heartbeat timeout');
          } catch {
            // ignore
          }
        }
      }, 9000);
    }, 15000);
  }

  private clearActionTimeout() {
    if (this.actionTimeoutTimer !== null) {
      window.clearTimeout(this.actionTimeoutTimer);
      this.actionTimeoutTimer = null;
    }
  }

  private armRoomActionTimeout(timeoutMessage: string) {
    this.clearActionTimeout();
    this.actionTimeoutTimer = window.setTimeout(() => {
      this.actionTimeoutTimer = null;
      this.callbacks.onRoomError?.(timeoutMessage);
    }, 8500);
  }

  private enqueueMessage(payload: Record<string, unknown>) {
    const type = String(payload.type || '');
    // Do not buffer high-frequency state snapshots while offline
    if (type === 'game:state_snapshot') return;
    const singletonTypes = new Set([
      'player:register',
      'lan:list',
      'clan:list',
      'leaderboard:list',
      'room:create',
      'room:join',
    ]);
    if (singletonTypes.has(type)) {
      this.pendingQueue = this.pendingQueue.filter((item) => item.type !== type);
    }
    this.pendingQueue.push(payload);
    if (this.pendingQueue.length > 40) {
      this.pendingQueue = this.pendingQueue.slice(-40);
    }
  }

  private flushPendingQueue(ws: WebSocket) {
    if (ws.readyState !== WebSocket.OPEN || this.pendingQueue.length === 0) return;
    const toSend = [...this.pendingQueue];
    this.pendingQueue = [];
    for (const msg of toSend) {
      try {
        ws.send(JSON.stringify(msg));
      } catch {
        this.pendingQueue.unshift(msg);
        break;
      }
    }
  }

  public connect() {
    if (typeof window === 'undefined') return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    const resolved = resolveBackendWsUrl();
    if (!resolved.url) {
      this.setStatus('unconfigured', resolved.reason);
      return;
    }

    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.setStatus(this.hasConnectedOnce ? 'reconnecting' : 'connecting');
    let ws: WebSocket;
    try {
      ws = new WebSocket(resolved.url);
    } catch {
      this.setStatus('disconnected', 'WebSocket init failed');
      return;
    }
    this.ws = ws;

    ws.onopen = () => {
      if (this.ws !== ws) return;
      this.hasConnectedOnce = true;
      this.reconnectAttempts = 0;
      this.setStatus('connected');
      this.startHeartbeat(ws);
      this.flushPendingQueue(ws);
    };

    ws.onmessage = async (event) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(event.data)) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = String(msg.type || '');
      if (this.pongTimeoutTimer !== null) {
        window.clearTimeout(this.pongTimeoutTimer);
        this.pongTimeoutTimer = null;
      }
      switch (type) {
        case 'pong':
          break;
        case 'session:hello':
          this.clientId = String(msg.clientId || '');
          this.setStatus('connected');
          if (this.lastRegisterParams) {
            this.send({
              type: 'player:register',
              ...this.lastRegisterParams,
              reconnectRoomCode: this.currentRoom?.code,
            });
          }
          this.callbacks.onHello?.({
            clientId: this.clientId,
            weeklyContinent: String(msg.weeklyContinent || 'Europe'),
            biWeeklyCycleId: Number(msg.biWeeklyCycleId || 0),
            biWeeklyEndsAt: Number(msg.biWeeklyEndsAt || Date.now() + 14 * 86400000),
            clans: (msg.clans as ClanSummary[]) || [],
            onlineCount: Number(msg.onlineCount || 1),
            onlinePlayers: (msg.onlinePlayers as OnlinePlayerProfile[]) || [],
            leaderboard: msg.leaderboard as GlobalLeaderboardPayload | undefined,
          });
          break;
        case 'presence:directory':
          this.callbacks.onPresenceDirectory?.({
            onlineCount: Number(msg.onlineCount || 0),
            onlinePlayers: (msg.onlinePlayers as OnlinePlayerProfile[]) || [],
          });
          break;
        case 'friend:pending_sync':
          this.callbacks.onFriendPendingSync?.((msg.requests as OnlinePlayerProfile[]) || []);
          break;
        case 'friend:request_received':
          this.callbacks.onFriendRequestReceived?.(msg.from as OnlinePlayerProfile);
          break;
        case 'friend:accepted':
          this.callbacks.onFriendAccepted?.(msg.friend as OnlinePlayerProfile);
          break;
        case 'friend:error':
          this.callbacks.onFriendError?.(String(msg.error || 'Friend error'));
          break;
        case 'dm:message':
          this.callbacks.onDirectMessage?.(msg.message as DirectMessageItem);
          break;
        case 'dm:error':
          this.callbacks.onDmError?.(String(msg.error || 'Direct message locked'));
          break;
        case 'room:invite_received':
          this.callbacks.onRoomInviteReceived?.({
            roomCode: String(msg.roomCode || ''),
            fromPlayerCode: String(msg.fromPlayerCode || ''),
            fromName: String(msg.fromName || 'Player'),
            gameMode: (msg.gameMode as RoomModeId) || 'standard',
            maxPlayers: Number(msg.maxPlayers || 2),
          });
          break;
        case 'room:invite_sent':
          this.callbacks.onRoomInviteSent?.({
            targetPlayerCode: String(msg.targetPlayerCode || ''),
            roomCode: String(msg.roomCode || ''),
          });
          break;
        case 'country_wars:queue_status':
          this.callbacks.onCountryWarsQueueStatus?.({
            targetPlayers: Number(msg.targetPlayers || 2),
            isTeam2v2: Boolean(msg.isTeam2v2),
            queuedCount: Number(msg.queuedCount || 1),
          });
          break;
        case 'country_wars:matched':
          this.currentRoom = msg.room as RoomSnapshot;
          this.callbacks.onCountryWarsMatched?.(this.currentRoom);
          break;
        case 'continent_wars:queue_status':
          this.callbacks.onContinentWarsQueueStatus?.({
            playerContinent: String(msg.playerContinent || 'Africa'),
            enemyContinent: String(msg.enemyContinent || 'Asia'),
            queuedCount: Number(msg.queuedCount || 1),
          });
          break;
        case 'continent_wars:matched':
          this.currentRoom = msg.room as RoomSnapshot;
          this.callbacks.onContinentWarsMatched?.(this.currentRoom);
          break;
        case 'room:state':
          this.clearActionTimeout();
          this.currentRoom = (msg.room as RoomSnapshot) || null;
          this.callbacks.onRoomState?.(this.currentRoom);
          break;
        case 'room:left':
          this.clearActionTimeout();
          this.currentRoom = null;
          this.cleanupVoiceResources();
          this.callbacks.onRoomState?.(null);
          break;
        case 'room:started':
          this.clearActionTimeout();
          this.currentRoom = msg.room as RoomSnapshot;
          this.callbacks.onRoomStarted?.(this.currentRoom);
          break;
        case 'room:resumed':
          this.clearActionTimeout();
          this.currentRoom = msg.room as RoomSnapshot;
          this.callbacks.onRoomResumed?.(this.currentRoom);
          break;
        case 'room:error':
          this.clearActionTimeout();
          this.callbacks.onRoomError?.(String(msg.error || 'Room error'));
          break;
        case 'lan:rooms':
          this.callbacks.onLanRoomsDirectory?.((msg.rooms as LanRoomSummary[]) || []);
          break;
        case 'matchmaking:status':
          this.callbacks.onMatchmakingStatus?.({
            language: String(msg.language || 'en'),
            gender: msg.gender === 'female' ? 'female' : 'male',
            matchedCount: Number(msg.matchedCount || 1),
          });
          break;
        case 'matchmaking:matched':
          this.currentRoom = msg.room as RoomSnapshot;
          this.callbacks.onMatchmakingMatched?.({
            room: this.currentRoom,
            language: String(msg.language || 'en'),
            gender: msg.gender === 'female' ? 'female' : 'male',
          });
          break;
        case 'voice:state': {
          const activeSpeakerId = (msg.activeSpeakerId as string | null) ?? null;
          const activeSpeakerName = (msg.activeSpeakerName as string | null) ?? null;
          if (this.currentRoom) {
            this.currentRoom = { ...this.currentRoom, activeSpeakerId, activeSpeakerName };
          }
          if (activeSpeakerId && activeSpeakerId === this.clientId) {
            await this.startBroadcastingVoice();
          } else {
            this.stopBroadcastingVoice();
          }
          this.callbacks.onVoiceState?.({ activeSpeakerId, activeSpeakerName });
          break;
        }
        case 'voice:busy':
          this.callbacks.onVoiceBusy?.({
            activeSpeakerId: String(msg.activeSpeakerId || ''),
            activeSpeakerName: String(msg.activeSpeakerName || 'Player'),
          });
          break;
        case 'voice:error':
          this.callbacks.onVoiceError?.(String(msg.error || 'Voice chat unavailable'));
          break;
        case 'rtc:signal':
          await this.handleIncomingRtcSignal(
            String(msg.fromId || ''),
            msg.signal as { sdp?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit }
          );
          break;
        case 'game:dispatch':
          this.callbacks.onRemoteDispatch?.({
            slot: Number(msg.slot || 0),
            sourceIds: (msg.sourceIds as number[]) || [],
            targetId: Number(msg.targetId || 0),
          });
          break;
        case 'game:powerup':
          this.callbacks.onRemotePowerup?.({
            slot: Number(msg.slot || 0),
            powerup: msg.powerup as PowerupKind,
          });
          break;
        case 'game:event_spawn':
          this.callbacks.onMapEventSpawn?.(
            msg.event as { id: string; kind: MapEventKind; seedRoll: number; duration: number }
          );
          break;
        case 'game:state_snapshot':
          this.callbacks.onStateSnapshot?.(
            (msg.states as Array<{ id: number; slotOwner: number; troops: number }>) || []
          );
          break;
        case 'clan:directory':
          this.callbacks.onClanDirectory?.({
            weeklyContinent: String(msg.weeklyContinent || 'Europe'),
            biWeeklyCycleId: Number(msg.biWeeklyCycleId || 0),
            biWeeklyEndsAt: Number(msg.biWeeklyEndsAt || Date.now() + 14 * 86400000),
            clans: (msg.clans as ClanSummary[]) || [],
          });
          break;
        case 'clan:joined':
          this.callbacks.onClanJoined?.({
            clan: msg.clan as ActiveClanDetails,
            clans: (msg.clans as ClanSummary[]) || [],
          });
          break;
        case 'clan:left':
          this.callbacks.onClanLeft?.({
            clans: (msg.clans as ClanSummary[]) || [],
          });
          break;
        case 'clan:kicked':
          this.callbacks.onClanKicked?.({
            clanName: String(msg.clanName || ''),
            clans: (msg.clans as ClanSummary[]) || [],
          });
          break;
        case 'clan:error':
          this.callbacks.onClanError?.(String(msg.error || 'Clan error'));
          break;
        case 'clan:chat_message':
          this.callbacks.onClanMessage?.({
            clanId: String(msg.clanId || ''),
            message: msg.message as ClanChatMsg,
          });
          break;
        case 'clan:cycle_reward':
          this.callbacks.onClanCycleReward?.(msg.reward as ClanCycleRewardNotice);
          break;
        case 'leaderboard:directory':
          this.callbacks.onLeaderboardDirectory?.({
            cycleId: Number(msg.cycleId || 0),
            endsAt: Number(msg.endsAt || Date.now() + 10 * 86400000),
            entries: (msg.entries as GlobalLeaderboardEntry[]) || [],
          });
          break;
        case 'leaderboard:cycle_reward':
          this.callbacks.onLeaderboardCycleReward?.(msg.reward as LbCycleRewardNotice);
          break;
      }
    };

    ws.onerror = () => {
      if (this.ws !== ws) return;
      this.setStatus(this.hasConnectedOnce ? 'reconnecting' : 'disconnected');
    };

    ws.onclose = () => {
      if (this.ws === ws) {
        this.ws = null;
      }
      this.clearHeartbeat();
      this.setStatus(this.hasConnectedOnce ? 'reconnecting' : 'disconnected');
      const delay = Math.min(8000, 1500 + this.reconnectAttempts * 1000);
      this.reconnectAttempts = Math.min(this.reconnectAttempts + 1, 6);
      if (this.reconnectTimer !== null) window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = window.setTimeout(() => this.connect(), delay);
    };
  }

  public send(payload: Record<string, unknown>) {
    const resolved = resolveBackendWsUrl();
    if (!resolved.url) {
      this.setStatus('unconfigured', resolved.reason);
      const t = String(payload.type || '');
      if (t.startsWith('room:') || t.startsWith('matchmaking:') || t.startsWith('country_wars:') || t.startsWith('continent_wars:')) {
        this.callbacks.onRoomError?.('Multiplayer server URL is not configured for this APK (VITE_SERVER_URL).');
      }
      return;
    }

    this.connect();
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(payload));
        return;
      } catch {
        // Fall through to queue if send fails mid-transition
      }
    }
    this.enqueueMessage(payload);
  }

  public createRoom(params: {
    playerName: string;
    avatarId: string;
    frameId: string;
    maxPlayers: number;
    mapAreaKm2: number;
    gameMode: RoomModeId;
    isLanRoom?: boolean;
    wifiSsid?: string;
    gameSpeed?: RoomGameSpeed;
    mapId?: string;
  }) {
    const resolved = resolveBackendWsUrl();
    if (!resolved.url) {
      this.setStatus('unconfigured', resolved.reason);
      this.callbacks.onRoomError?.('Multiplayer server URL is not configured for this APK (VITE_SERVER_URL).');
      return;
    }
    this.armRoomActionTimeout('Unable to reach multiplayer server. Please check your connection.');
    this.send({ type: 'room:create', ...params });
  }

  public joinRoom(params: {
    roomCode: string;
    playerName: string;
    avatarId: string;
    frameId: string;
    wifiSsid?: string;
  }) {
    const resolved = resolveBackendWsUrl();
    if (!resolved.url) {
      this.setStatus('unconfigured', resolved.reason);
      this.callbacks.onRoomError?.('Multiplayer server URL is not configured for this APK (VITE_SERVER_URL).');
      return;
    }
    this.armRoomActionTimeout('Unable to reach multiplayer server. Please check your connection.');
    this.send({ type: 'room:join', ...params });
  }

  public listLanRooms() {
    this.send({ type: 'lan:list' });
  }

  public updateRoomConfig(params: {
    maxPlayers?: number;
    mapAreaKm2?: number;
    autoScaleArea?: boolean;
    gameMode?: RoomModeId;
    gameSpeed?: RoomGameSpeed;
    mapId?: string;
  }) {
    this.send({ type: 'room:update_config', ...params });
  }

  public startRoom() {
    this.send({ type: 'room:start' });
  }

  public leaveRoom() {
    this.cleanupVoiceResources();
    this.send({ type: 'room:leave' });
  }

  public joinMatchmaking(params: {
    playerName: string;
    avatarId: string;
    frameId: string;
    language: string;
    gender: GenderOption;
  }) {
    this.send({ type: 'matchmaking:join', ...params });
  }

  public cancelMatchmaking() {
    this.send({ type: 'matchmaking:cancel' });
  }

  public acquireVoiceFloor() {
    this.send({ type: 'voice:acquire' });
  }

  public releaseVoiceFloor() {
    this.stopBroadcastingVoice();
    this.send({ type: 'voice:release' });
  }

  public sendDispatch(sourceIds: number[], targetId: number) {
    this.send({ type: 'game:dispatch', sourceIds, targetId });
  }

  public sendPowerup(powerup: PowerupKind) {
    this.send({ type: 'game:powerup', powerup });
  }

  public sendSnapshot(states: Array<{ id: number; slotOwner: number; troops: number }>) {
    this.send({ type: 'game:state_snapshot', states });
  }

  public createClan(name: string, tag: string, motto: string, playerName: string, avatarId = 'crest_1') {
    this.send({ type: 'clan:create', name, tag, motto, playerName, avatarId });
  }

  public joinClan(clanId: string, playerName: string) {
    this.send({ type: 'clan:join', clanId, playerName });
  }

  public leaveClan(clanId?: string) {
    this.send({ type: 'clan:leave', clanId });
  }

  public kickClanMember(clanId: string, targetPlayerCode: string, targetName = '') {
    this.send({ type: 'clan:kick', clanId, targetPlayerCode, targetName });
  }

  public updateClanAvatar(clanId: string, avatarId: string) {
    this.send({ type: 'clan:update_avatar', clanId, avatarId });
  }

  public searchClans(query: string) {
    this.send({ type: 'clan:search', query });
  }

  public sendClanChat(clanId: string, text: string, playerName: string) {
    this.send({ type: 'clan:chat', clanId, text, playerName });
  }

  public donateClanTreasury(clanId: string, amount: number, playerName: string) {
    this.send({ type: 'clan:donate', clanId, amount, playerName });
  }

  public fetchLeaderboard() {
    this.send({ type: 'leaderboard:list' });
  }

  public submitLeaderboardScore(params: {
    score: number;
    wins: number;
    countriesConquered: number;
    clanName: string;
    badgeCounts: Record<LeaderboardBadgeTier, number>;
  }) {
    this.send({ type: 'leaderboard:submit', ...params });
  }

  public registerPlayer(params: {
    playerCode: string;
    playerName: string;
    countryCode: string;
    language: string;
    avatarId: string;
    frameId: string;
    friendCodes: string[];
  }) {
    this.lastRegisterParams = params;
    this.send({
      type: 'player:register',
      ...params,
      reconnectRoomCode: this.currentRoom?.code,
    });
  }

  public sendFriendRequest(targetPlayerCode: string) {
    this.send({ type: 'friend:request', targetPlayerCode });
  }

  public respondFriendRequest(fromPlayerCode: string, accept: boolean) {
    this.send({ type: 'friend:respond', fromPlayerCode, accept });
  }

  public sendDirectMessage(targetPlayerCode: string, text: string) {
    this.send({ type: 'dm:send', targetPlayerCode, text });
  }

  public sendRoomInvite(targetPlayerCode: string, inviteMode: '1v1' | 'coop' = '1v1') {
    this.send({ type: 'room:invite', targetPlayerCode, inviteMode });
  }

  public joinCountryWarsQueue(params: {
    playerCode: string;
    playerName: string;
    avatarId: string;
    frameId: string;
    countryCode: string;
    targetPlayers: number;
    isTeam2v2: boolean;
  }) {
    this.send({ type: 'country_wars:queue', ...params });
  }

  public cancelCountryWarsQueue() {
    this.send({ type: 'country_wars:cancel' });
  }

  public joinContinentWarsQueue(params: {
    playerCode: string;
    playerName: string;
    avatarId: string;
    frameId: string;
    countryCode: string;
    playerContinent: string;
    enemyContinent: string;
    targetPlayers?: number;
  }) {
    this.send({ type: 'continent_wars:queue', ...params });
  }

  public cancelContinentWarsQueue() {
    this.send({ type: 'continent_wars:cancel' });
  }

  public reportClanVictoryPoints(points: number) {
    this.send({ type: 'clan:score', points });
  }

  private async startBroadcastingVoice() {
    if (!this.currentRoom || typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return;
    }
    try {
      if (!this.localStream) {
        this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      for (const peer of this.currentRoom.players) {
        if (peer.id === this.clientId) continue;
        const pc = this.getOrCreatePeerConnection(peer.id);
        this.localStream.getTracks().forEach((track) => {
          if (!pc.getSenders().some((s) => s.track === track)) {
            pc.addTrack(track, this.localStream!);
          }
        });
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        this.send({
          type: 'rtc:signal',
          targetId: peer.id,
          signal: { sdp: pc.localDescription },
        });
      }
    } catch {
      this.callbacks.onVoiceError?.('Microphone permission denied or unavailable; floor lock still active.');
    }
  }

  private stopBroadcastingVoice() {
    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => t.stop());
      this.localStream = null;
    }
  }

  private getOrCreatePeerConnection(peerId: string): RTCPeerConnection {
    const existing = this.peerConnections.get(peerId);
    if (existing) return existing;

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });

    pc.onicecandidate = (e) => {
      if (e.candidate) {
        this.send({
          type: 'rtc:signal',
          targetId: peerId,
          signal: { candidate: e.candidate.toJSON() },
        });
      }
    };

    pc.ontrack = (e) => {
      const stream = e.streams[0];
      if (!stream) return;
      let audio = this.audioElements.get(peerId);
      if (!audio) {
        audio = new Audio();
        audio.autoplay = true;
        this.audioElements.set(peerId, audio);
      }
      audio.srcObject = stream;
      audio.play().catch(() => {
        // Autoplay may wait for gesture
      });
    };

    this.peerConnections.set(peerId, pc);
    return pc;
  }

  private async handleIncomingRtcSignal(
    fromId: string,
    signal: { sdp?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit } | null
  ) {
    if (!fromId || !signal) return;
    try {
      const pc = this.getOrCreatePeerConnection(fromId);
      if (signal.sdp) {
        await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
        if (signal.sdp.type === 'offer') {
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          this.send({
            type: 'rtc:signal',
            targetId: fromId,
            signal: { sdp: pc.localDescription },
          });
        }
      } else if (signal.candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
      }
    } catch {
      // Ignore transient ICE negotiation timing error
    }
  }

  private cleanupVoiceResources() {
    this.stopBroadcastingVoice();
    for (const pc of this.peerConnections.values()) {
      pc.close();
    }
    this.peerConnections.clear();
    for (const a of this.audioElements.values()) {
      a.srcObject = null;
    }
    this.audioElements.clear();
  }
}

export const mpClient = new RealtimeMultiplayerManager();
