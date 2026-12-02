import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type GenderFilter = 'male' | 'female';
type RoomGameMode = 'standard' | 'blitz' | 'survival' | 'siege' | 'boss' | 'team2v2' | 'team3v3' | 'country_wars' | 'country_wars_2v2' | 'continent_wars';
type RoomGameSpeed = 'normal' | 'fast' | 'turbo';

export interface RoomPlayer {
  id: string;
  playerCode: string;
  name: string;
  slot: number; // 0..5
  team: number; // 0 or 1 in team modes
  avatarId: string;
  frameId: string;
  countryCode: string;
  isHost: boolean;
  connected?: boolean;
  disconnectedAt?: number;
}

interface RoomState {
  code: string;
  hostId: string;
  maxPlayers: number; // 2..6
  mapAreaKm2: number; // 500000..4000000
  gameMode: RoomGameMode;
  gameSpeed: RoomGameSpeed;
  mapId: string; // 'arena' or ISO country code
  isLanRoom: boolean;
  wifiSsid: string;
  hostIpSubnet: string;
  status: 'waiting' | 'playing';
  seed: number;
  isMatchmade: boolean;
  matchLanguage?: string;
  matchGender?: GenderFilter;
  activeSpeakerId: string | null;
  activeSpeakerName: string | null;
  playerContinent?: string;
  enemyContinent?: string;
  players: Map<string, RoomPlayer>;
  eventTimer: NodeJS.Timeout | null;
}

interface MatchQueueEntry {
  clientId: string;
  playerCode: string;
  name: string;
  language: string;
  gender: GenderFilter;
  avatarId: string;
  frameId: string;
  countryCode: string;
  joinedAt: number;
}

interface CountryWarsQueueEntry {
  clientId: string;
  playerCode: string;
  name: string;
  avatarId: string;
  frameId: string;
  countryCode: string;
  targetPlayers: number; // 2,3,4,5,6
  isTeam2v2: boolean;
  joinedAt: number;
}

interface ContinentWarsQueueEntry {
  clientId: string;
  playerCode: string;
  name: string;
  avatarId: string;
  frameId: string;
  countryCode: string;
  playerContinent: string;
  enemyContinent: string;
  targetPlayers: number;
  joinedAt: number;
}

interface ClanMessage {
  id: string;
  sender: string;
  text: string;
  ts: number;
}

interface ClanMember {
  playerCode: string;
  name: string;
  role: 'leader' | 'member';
  donatedCoins: number;
  joinedAt: number;
}

interface ClanRecord {
  id: string;
  code: string;
  name: string;
  tag: string;
  avatarId: string;
  motto: string;
  maxMembers: number;
  weeklyPoints: number;
  treasuryCoins: number;
  memberCount: number;
  members: ClanMember[];
  messages: ClanMessage[];
  createdAt: number;
}

type LeaderboardBadgeTier = 'crystal' | 'blue' | 'gold' | 'green' | 'purple' | 'red';

interface GlobalLeaderboardEntry {
  playerCode: string;
  name: string;
  avatarId: string;
  frameId: string;
  countryCode: string;
  clanName: string;
  score: number;
  wins: number;
  countriesConquered: number;
  badgeCounts: Record<LeaderboardBadgeTier, number>;
  updatedAt: number;
}

interface PendingLbReward {
  cycleId: number;
  rank: number;
  coins: number;
  badgeTier: LeaderboardBadgeTier;
}

interface PendingClanReward {
  cycleId: number;
  rank: number;
  clanName: string;
  totalPool: number;
  memberShare: number;
  memberCount: number;
}

interface ClientSession {
  id: string;
  ws: WebSocket;
  playerCode: string;
  name: string;
  avatarId: string;
  frameId: string;
  countryCode: string;
  language: string;
  ipSubnet: string;
  roomCode: string | null;
  clanId: string | null;
}

interface SocialProfile {
  playerCode: string;
  name: string;
  countryCode: string;
  language: string;
  avatarId: string;
  frameId: string;
}

const DEFAULT_AREA_BY_PLAYERS: Record<number, number> = {
  2: 500_000,
  3: 1_000_000,
  4: 2_000_000,
  5: 3_000_000,
  6: 4_000_000,
};

const VALID_AREAS = new Set([500_000, 800_000, 1_000_000, 2_000_000, 3_000_000, 4_000_000]);
const VALID_MODES = new Set<RoomGameMode>([
  'standard',
  'blitz',
  'survival',
  'siege',
  'boss',
  'team2v2',
  'team3v3',
  'country_wars',
  'country_wars_2v2',
  'continent_wars',
]);
const WEEKLY_CONTINENTS = ['Europe', 'Asia', 'Africa', 'Americas', 'Oceania'];
const TEN_DAYS_MS = 10 * 24 * 60 * 60 * 1000;
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;
const MAX_CLAN_MEMBERS = 30;

function getLeaderboardTierForRank(rank: number): LeaderboardBadgeTier | null {
  if (rank <= 0 || rank > 200) return null;
  if (rank === 1) return 'crystal';
  if (rank <= 3) return 'blue';
  if (rank <= 10) return 'gold';
  if (rank <= 50) return 'green';
  if (rank <= 100) return 'purple';
  return 'red';
}

function getLeaderboardCoinReward(rank: number): number {
  if (rank <= 0 || rank > 200) return 0;
  if (rank === 1) return 50_000;
  if (rank === 2) return 40_000;
  if (rank === 3) return 32_000;
  if (rank <= 10) return 28_000 - (rank - 4) * 1_500;
  if (rank <= 50) return 18_000 - (rank - 11) * 200;
  if (rank <= 100) return 10_000 - (rank - 51) * 70;
  return Math.max(5_000, 6_500 - (rank - 101) * 15);
}

function getClanCompetitionCoinPool(rank: number): number {
  if (rank <= 0 || rank > 200) return 0;
  return Math.max(100_000, Math.round(900_000 - (rank - 1) * 4_020));
}

function generateClanCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'CLN-';
  for (let i = 0; i < 5; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function getClanLevel(treasuryCoins: number): number {
  if (treasuryCoins >= 10000) return 5;
  if (treasuryCoins >= 6000) return 4;
  if (treasuryCoins >= 3000) return 3;
  if (treasuryCoins >= 1500) return 2;
  return 1;
}

function getWeeklyContinent(): string {
  const weekIdx = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
  return WEEKLY_CONTINENTS[weekIdx % WEEKLY_CONTINENTS.length];
}

function generateClientId(): string {
  return `p_${Math.random().toString(36).slice(2, 10)}`;
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function generateLanRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'LAN-';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function extractIpSubnet(rawAddr: string | undefined): string {
  const ip = (rawAddr || '').replace(/^::ffff:/, '').trim();
  if (!ip) return 'local';
  if (ip === '127.0.0.1' || ip === '::1') return 'local';
  const v4 = ip.split('.');
  if (v4.length === 4) return `${v4[0]}.${v4[1]}.${v4[2]}`;
  return ip.split(':').slice(0, 4).join(':') || 'local';
}

function sanitizeText(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  const cleaned = val.replace(/[\r\n\t]+/g, ' ').trim();
  return cleaned ? cleaned.slice(0, maxLen) : fallback;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  const clients = new Map<string, ClientSession>();
  const rooms = new Map<string, RoomState>();
  const matchmakingQueue = new Map<string, MatchQueueEntry>();
  const countryWarsQueue = new Map<string, CountryWarsQueueEntry>();
  const continentWarsQueue = new Map<string, ContinentWarsQueueEntry>();
  const profileByCode = new Map<string, SocialProfile>();
  // Authoritative mutual friendships keyed by sorted pair `CODE_A::CODE_B`
  const friendPairs = new Set<string>();
  const pendingFriendRequests = new Map<string, Map<string, SocialProfile>>();
  // Grace-period timers when a room player's socket drops: key = `${roomCode}::${playerCode}`
  const pendingDisconnectTimers = new Map<string, NodeJS.Timeout>();
  const RECONNECT_GRACE_MS = 25_000;

  function getReconnectKey(roomCode: string, playerCode: string): string {
    return `${roomCode}::${playerCode}`;
  }

  function clearPendingDisconnectTimer(roomCode: string, playerCode: string) {
    const key = getReconnectKey(roomCode, playerCode);
    const timer = pendingDisconnectTimers.get(key);
    if (timer) {
      clearTimeout(timer);
      pendingDisconnectTimers.delete(key);
    }
  }

  function getFriendPairKey(a: string, b: string): string {
    return a < b ? `${a}::${b}` : `${b}::${a}`;
  }

  function areMutualFriends(a: string, b: string): boolean {
    if (!a || !b || a === b) return false;
    return friendPairs.has(getFriendPairKey(a, b));
  }

  function findClientByPlayerCode(code: string): ClientSession | undefined {
    for (const c of clients.values()) {
      if (c.playerCode === code) return c;
    }
    return undefined;
  }

  function getOnlinePlayersDirectory() {
    const seenCodes = new Set<string>();
    const list: Array<SocialProfile & { clientId: string; inRoom: boolean }> = [];
    for (const c of clients.values()) {
      if (!c.playerCode || seenCodes.has(c.playerCode)) continue;
      seenCodes.add(c.playerCode);
      list.push({
        clientId: c.id,
        playerCode: c.playerCode,
        name: c.name,
        countryCode: c.countryCode,
        language: c.language,
        avatarId: c.avatarId,
        frameId: c.frameId,
        inRoom: Boolean(c.roomCode),
      });
    }
    return list;
  }

  let presenceBroadcastScheduled = false;
  function broadcastPresenceDirectory() {
    if (presenceBroadcastScheduled) return;
    presenceBroadcastScheduled = true;
    setTimeout(() => {
      presenceBroadcastScheduled = false;
      const onlinePlayers = getOnlinePlayersDirectory();
      const onlineCount = Math.max(clients.size, onlinePlayers.length);
      const payload = {
        type: 'presence:directory',
        onlineCount,
        onlinePlayers,
      };
      for (const c of clients.values()) {
        sendJson(c.ws, payload);
      }
    }, 25);
  }

  // Zero fake/pre-seeded clans — only real player-created clans exist
  const clans = new Map<string, ClanRecord>();
  const leaderboardEntries = new Map<string, GlobalLeaderboardEntry>();
  const pendingLbRewards = new Map<string, PendingLbReward>();
  const pendingClanRewards = new Map<string, PendingClanReward>();

  let currentLbCycleId = Math.floor(Date.now() / TEN_DAYS_MS);
  let lbCycleEndsAt = (currentLbCycleId + 1) * TEN_DAYS_MS;

  let currentBiWeeklyCycleId = Math.floor(Date.now() / FOURTEEN_DAYS_MS);
  let biWeeklyEndsAt = (currentBiWeeklyCycleId + 1) * FOURTEEN_DAYS_MS;

  function deliverPendingCycleRewards(session: ClientSession) {
    const lbReward = pendingLbRewards.get(session.playerCode);
    if (lbReward) {
      pendingLbRewards.delete(session.playerCode);
      sendJson(session.ws, {
        type: 'leaderboard:cycle_reward',
        reward: lbReward,
      });
    }
    const clanReward = pendingClanRewards.get(session.playerCode);
    if (clanReward) {
      pendingClanRewards.delete(session.playerCode);
      sendJson(session.ws, {
        type: 'clan:cycle_reward',
        reward: clanReward,
      });
    }
  }

  function checkCycleRollovers() {
    const now = Date.now();
    const latestLbCycle = Math.floor(now / TEN_DAYS_MS);
    if (latestLbCycle > currentLbCycleId) {
      const sortedPlayers = Array.from(leaderboardEntries.values())
        .sort((a, b) => b.score - a.score || b.countriesConquered - a.countriesConquered || b.wins - a.wins)
        .slice(0, 200);
      sortedPlayers.forEach((entry, idx) => {
        const rank = idx + 1;
        const coins = getLeaderboardCoinReward(rank);
        const tier = getLeaderboardTierForRank(rank);
        if (tier && coins > 0) {
          entry.badgeCounts[tier] = (entry.badgeCounts[tier] ?? 0) + 1;
          pendingLbRewards.set(entry.playerCode, {
            cycleId: currentLbCycleId,
            rank,
            coins,
            badgeTier: tier,
          });
        }
        entry.score = 0; // Fresh 10-day cycle points reset
      });
      currentLbCycleId = latestLbCycle;
      lbCycleEndsAt = (currentLbCycleId + 1) * TEN_DAYS_MS;
      for (const c of clients.values()) {
        deliverPendingCycleRewards(c);
      }
    }

    const latestBiWeekly = Math.floor(now / FOURTEEN_DAYS_MS);
    if (latestBiWeekly > currentBiWeeklyCycleId) {
      const sortedClans = Array.from(clans.values())
        .sort((a, b) => b.weeklyPoints - a.weeklyPoints)
        .slice(0, 200);
      sortedClans.forEach((clan, idx) => {
        const rank = idx + 1;
        const pool = getClanCompetitionCoinPool(rank);
        const count = Math.max(1, clan.members.length);
        const memberShare = Math.floor(pool / count);
        for (const mem of clan.members) {
          if (mem.playerCode) {
            pendingClanRewards.set(mem.playerCode, {
              cycleId: currentBiWeeklyCycleId,
              rank,
              clanName: clan.name,
              totalPool: pool,
              memberShare,
              memberCount: count,
            });
          }
        }
        clan.weeklyPoints = 0;
      });
      currentBiWeeklyCycleId = latestBiWeekly;
      biWeeklyEndsAt = (currentBiWeeklyCycleId + 1) * FOURTEEN_DAYS_MS;
      for (const c of clients.values()) {
        deliverPendingCycleRewards(c);
      }
    }
  }

  function getLeaderboardPayload() {
    checkCycleRollovers();
    const list = Array.from(leaderboardEntries.values())
      .sort((a, b) => b.score - a.score || b.countriesConquered - a.countriesConquered || b.wins - a.wins)
      .slice(0, 200)
      .map((entry, idx) => ({
        ...entry,
        rank: idx + 1,
        badgeTier: getLeaderboardTierForRank(idx + 1),
        projectedCoins: getLeaderboardCoinReward(idx + 1),
      }));
    return {
      cycleId: currentLbCycleId,
      endsAt: lbCycleEndsAt,
      entries: list,
    };
  }

  function sendJson(ws: WebSocket, payload: Record<string, unknown>) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  }

  function serializeRoom(room: RoomState) {
    return {
      code: room.code,
      hostId: room.hostId,
      maxPlayers: room.maxPlayers,
      mapAreaKm2: room.mapAreaKm2,
      gameMode: room.gameMode,
      gameSpeed: room.gameSpeed,
      mapId: room.mapId,
      isLanRoom: room.isLanRoom,
      wifiSsid: room.wifiSsid,
      status: room.status,
      seed: room.seed,
      isMatchmade: room.isMatchmade,
      activeSpeakerId: room.activeSpeakerId,
      activeSpeakerName: room.activeSpeakerName,
      playerContinent: room.playerContinent,
      enemyContinent: room.enemyContinent,
      players: Array.from(room.players.values()).sort((a, b) => a.slot - b.slot),
    };
  }

  function getLanRoomsForSession(session: ClientSession) {
    return Array.from(rooms.values())
      .filter((r) => {
        if (!r.isLanRoom || r.status !== 'waiting') return false;
        const sameSubnet =
          r.hostIpSubnet === session.ipSubnet ||
          r.hostIpSubnet === 'local' ||
          session.ipSubnet === 'local';
        const hasNamedWifi = Boolean(r.wifiSsid && r.wifiSsid !== 'LOCAL-WIFI');
        return sameSubnet || hasNamedWifi;
      })
      .map((r) => {
        const host = r.players.get(r.hostId);
        return {
          code: r.code,
          hostName: host?.name || 'Host',
          wifiSsid: r.wifiSsid,
          sameSubnet: r.hostIpSubnet === session.ipSubnet || r.hostIpSubnet === 'local' || session.ipSubnet === 'local',
          gameMode: r.gameMode,
          gameSpeed: r.gameSpeed,
          mapId: r.mapId,
          playerCount: r.players.size,
          maxPlayers: r.maxPlayers,
        };
      });
  }

  function broadcastLanRooms() {
    for (const c of clients.values()) {
      sendJson(c.ws, {
        type: 'lan:rooms',
        rooms: getLanRoomsForSession(c),
      });
    }
  }

  function broadcastToRoom(room: RoomState, payload: Record<string, unknown>, excludeClientId?: string) {
    for (const pid of room.players.keys()) {
      if (excludeClientId && pid === excludeClientId) continue;
      const client = clients.get(pid);
      if (client) sendJson(client.ws, payload);
    }
  }

  function broadcastVoiceState(room: RoomState) {
    broadcastToRoom(room, {
      type: 'voice:state',
      roomCode: room.code,
      activeSpeakerId: room.activeSpeakerId,
      activeSpeakerName: room.activeSpeakerName,
    });
  }

  function clearRoomEventTimer(room: RoomState) {
    if (room.eventTimer) {
      clearInterval(room.eventTimer);
      room.eventTimer = null;
    }
  }

  function startRoomEventLoop(room: RoomState) {
    clearRoomEventTimer(room);
    const eventKinds = ['vault', 'sandstorm', 'volcano', 'fortress'] as const;
    room.eventTimer = setInterval(() => {
      if (room.status !== 'playing' || room.players.size === 0) {
        clearRoomEventTimer(room);
        return;
      }
      const kind = eventKinds[Math.floor(Math.random() * eventKinds.length)];
      broadcastToRoom(room, {
        type: 'game:event_spawn',
        event: {
          id: `ev_${Date.now()}_${Math.floor(Math.random() * 999)}`,
          kind,
          seedRoll: Math.random(),
          duration: kind === 'volcano' ? 2.2 : 15,
        },
      });
    }, 13500);
  }

  function removePlayerByIdFromRoom(roomCode: string, playerId: string) {
    const room = rooms.get(roomCode);
    if (!room) return;

    const existingPlayer = room.players.get(playerId);
    if (existingPlayer?.playerCode) {
      clearPendingDisconnectTimer(room.code, existingPlayer.playerCode);
    }

    const wasSpeaker = room.activeSpeakerId === playerId;
    room.players.delete(playerId);

    if (wasSpeaker) {
      room.activeSpeakerId = null;
      room.activeSpeakerName = null;
    }

    if (room.players.size === 0) {
      clearRoomEventTimer(room);
      rooms.delete(room.code);
      if (room.isLanRoom) broadcastLanRooms();
      return;
    }

    if (room.hostId === playerId) {
      const nextHost =
        Array.from(room.players.values()).find((p) => p.connected !== false) ??
        Array.from(room.players.values())[0];
      if (nextHost) {
        for (const p of room.players.values()) {
          p.isHost = p.id === nextHost.id;
        }
        room.hostId = nextHost.id;
      }
    }

    broadcastToRoom(room, {
      type: 'room:state',
      room: serializeRoom(room),
    });
    if (room.isLanRoom) broadcastLanRooms();
    if (wasSpeaker) {
      broadcastVoiceState(room);
    }
  }

  function removeClientFromRoom(client: ClientSession) {
    if (!client.roomCode) return;
    const roomCode = client.roomCode;
    client.roomCode = null;
    removePlayerByIdFromRoom(roomCode, client.id);
  }

  function assignSlotsAndTeams(room: RoomState) {
    const list = Array.from(room.players.values()).sort((a, b) => a.slot - b.slot);
    list.forEach((p, idx) => {
      p.slot = idx;
      if (room.gameMode === 'team2v2' || room.gameMode === 'country_wars_2v2') {
        p.team = idx % 2;
      } else if (room.gameMode === 'team3v3') {
        p.team = idx < 3 ? 0 : 1;
      } else if (room.gameMode === 'boss') {
        p.team = 0;
      } else {
        p.team = idx;
      }
    });
  }

  function serializeClanDetails(c: ClanRecord) {
    return {
      id: c.id,
      code: c.code,
      name: c.name,
      tag: c.tag,
      avatarId: c.avatarId,
      motto: c.motto,
      maxMembers: c.maxMembers,
      weeklyPoints: c.weeklyPoints,
      treasuryCoins: c.treasuryCoins,
      clanLevel: getClanLevel(c.treasuryCoins),
      memberCount: c.members.length,
      members: [...c.members].sort((a, b) => b.donatedCoins - a.donatedCoins),
      messages: c.messages,
    };
  }

  function getClanListPayload(query = '') {
    checkCycleRollovers();
    const q = query.trim().toLowerCase();
    const sorted = Array.from(clans.values()).sort((a, b) => b.weeklyPoints - a.weeklyPoints);
    return sorted
      .map((c, idx) => ({
        rank: idx + 1,
        id: c.id,
        code: c.code,
        name: c.name,
        tag: c.tag,
        avatarId: c.avatarId,
        motto: c.motto,
        maxMembers: c.maxMembers,
        weeklyPoints: c.weeklyPoints,
        treasuryCoins: c.treasuryCoins,
        clanLevel: getClanLevel(c.treasuryCoins),
        memberCount: c.members.length,
        projectedPool: getClanCompetitionCoinPool(idx + 1),
      }))
      .filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.tag.toLowerCase().includes(q)
        );
      });
  }

  function broadcastClanDirectory() {
    const payload = {
      type: 'clan:directory',
      weeklyContinent: getWeeklyContinent(),
      biWeeklyCycleId: currentBiWeeklyCycleId,
      biWeeklyEndsAt,
      clans: getClanListPayload(),
    };
    for (const c of clients.values()) {
      sendJson(c.ws, payload);
    }
  }

  function broadcastMatchmakingCounts() {
    const counts = new Map<string, number>();
    for (const entry of matchmakingQueue.values()) {
      const key = `${entry.language}:${entry.gender}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    for (const entry of matchmakingQueue.values()) {
      const client = clients.get(entry.clientId);
      if (!client) continue;
      const key = `${entry.language}:${entry.gender}`;
      sendJson(client.ws, {
        type: 'matchmaking:status',
        language: entry.language,
        gender: entry.gender,
        matchedCount: counts.get(key) ?? 1,
      });
    }
  }

  function tryFormMatchmadeRoom(language: string, gender: GenderFilter, forceLaunchMin2 = false) {
    const compatible = Array.from(matchmakingQueue.values())
      .filter((e) => e.language === language && e.gender === gender)
      .sort((a, b) => a.joinedAt - b.joinedAt);

    const threshold = forceLaunchMin2 ? 2 : 2;
    if (compatible.length < threshold) return;

    // Pair 2 to 6 compatible players sharing the exact spoken language & gender
    const batch = compatible.slice(0, Math.min(6, compatible.length));
    let code = generateRoomCode();
    while (rooms.has(code)) code = generateRoomCode();

    const maxPlayers = Math.max(2, Math.min(6, batch.length));
    const hostEntry = batch[0];
    const room: RoomState = {
      code,
      hostId: hostEntry.clientId,
      maxPlayers,
      mapAreaKm2: DEFAULT_AREA_BY_PLAYERS[maxPlayers] ?? 500_000,
      gameMode: maxPlayers === 4 ? 'standard' : 'standard',
      gameSpeed: 'normal',
      mapId: 'arena',
      isLanRoom: false,
      wifiSsid: '',
      hostIpSubnet: 'global',
      status: 'waiting',
      seed: Math.floor(Math.random() * 1_000_000),
      isMatchmade: true,
      matchLanguage: language,
      matchGender: gender,
      activeSpeakerId: null,
      activeSpeakerName: null,
      players: new Map(),
      eventTimer: null,
    };

    batch.forEach((entry, idx) => {
      matchmakingQueue.delete(entry.clientId);
      const c = clients.get(entry.clientId);
      if (!c) return;
      removeClientFromRoom(c);
      c.roomCode = code;
      room.players.set(c.id, {
        id: c.id,
        playerCode: entry.playerCode,
        name: entry.name,
        slot: idx,
        team: idx,
        avatarId: entry.avatarId,
        frameId: entry.frameId,
        countryCode: entry.countryCode,
        isHost: idx === 0,
      });
    });

    if (room.players.size < 2) return;
    rooms.set(code, room);

    broadcastToRoom(room, {
      type: 'matchmaking:matched',
      room: serializeRoom(room),
      language,
      gender,
    });
    broadcastMatchmakingCounts();
  }

  function broadcastCountryWarsQueueStatus() {
    const counts = new Map<string, number>();
    for (const entry of countryWarsQueue.values()) {
      const key = `${entry.targetPlayers}:${entry.isTeam2v2 ? 1 : 0}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    for (const entry of countryWarsQueue.values()) {
      const client = clients.get(entry.clientId);
      if (!client) continue;
      const key = `${entry.targetPlayers}:${entry.isTeam2v2 ? 1 : 0}`;
      sendJson(client.ws, {
        type: 'country_wars:queue_status',
        targetPlayers: entry.targetPlayers,
        isTeam2v2: entry.isTeam2v2,
        queuedCount: counts.get(key) ?? 1,
      });
    }
  }

  function tryFormCountryWarsRoom(targetPlayers: number, isTeam2v2: boolean) {
    const compatible = Array.from(countryWarsQueue.values())
      .filter((e) => e.targetPlayers === targetPlayers && e.isTeam2v2 === isTeam2v2)
      .sort((a, b) => a.joinedAt - b.joinedAt);

    // Pair once at least 2 real players are queued (host starts or auto-fills remaining slots with AI bots on launch)
    const minToMatch = Math.min(targetPlayers, 2);
    if (compatible.length < minToMatch) return;

    const batch = compatible.slice(0, targetPlayers);
    let code = generateRoomCode();
    while (rooms.has(code)) code = generateRoomCode();

    const hostEntry = batch[0];
    const roomMode: RoomGameMode = isTeam2v2 && targetPlayers === 4 ? 'country_wars_2v2' : 'country_wars';
    const room: RoomState = {
      code,
      hostId: hostEntry.clientId,
      maxPlayers: targetPlayers,
      mapAreaKm2: DEFAULT_AREA_BY_PLAYERS[targetPlayers] ?? 500_000,
      gameMode: roomMode,
      gameSpeed: 'normal',
      mapId: 'arena',
      isLanRoom: false,
      wifiSsid: '',
      hostIpSubnet: 'global',
      status: 'waiting',
      seed: Math.floor(Math.random() * 1_000_000),
      isMatchmade: true,
      activeSpeakerId: null,
      activeSpeakerName: null,
      players: new Map(),
      eventTimer: null,
    };

    batch.forEach((entry, idx) => {
      countryWarsQueue.delete(entry.clientId);
      const c = clients.get(entry.clientId);
      if (!c) return;
      removeClientFromRoom(c);
      c.roomCode = code;
      room.players.set(c.id, {
        id: c.id,
        playerCode: entry.playerCode,
        name: entry.name,
        slot: idx,
        team: roomMode === 'country_wars_2v2' ? idx % 2 : idx,
        avatarId: entry.avatarId,
        frameId: entry.frameId,
        countryCode: entry.countryCode,
        isHost: idx === 0,
      });
    });

    if (room.players.size < 2) return;
    rooms.set(code, room);

    broadcastToRoom(room, {
      type: 'country_wars:matched',
      room: serializeRoom(room),
    });
    broadcastCountryWarsQueueStatus();
  }

  function broadcastContinentWarsQueueStatus() {
    const totalQueued = continentWarsQueue.size;
    for (const entry of continentWarsQueue.values()) {
      const client = clients.get(entry.clientId);
      if (!client) continue;
      sendJson(client.ws, {
        type: 'continent_wars:queue_status',
        playerContinent: entry.playerContinent,
        enemyContinent: entry.enemyContinent,
        queuedCount: totalQueued,
      });
    }
  }

  function tryFormContinentWarsRoom() {
    const allQueued = Array.from(continentWarsQueue.values()).sort((a, b) => a.joinedAt - b.joinedAt);
    if (allQueued.length < 2) return;

    const batch = allQueued.slice(0, Math.min(4, allQueued.length));
    let code = generateRoomCode();
    while (rooms.has(code)) code = generateRoomCode();

    const hostEntry = batch[0];
    const rivalContinent =
      hostEntry.enemyContinent && hostEntry.enemyContinent !== 'random'
        ? hostEntry.enemyContinent
        : ['Africa', 'Asia', 'Europe', 'Americas', 'Australia'].find((c) => c !== hostEntry.playerContinent) || 'Asia';

    const room: RoomState = {
      code,
      hostId: hostEntry.clientId,
      maxPlayers: Math.max(2, Math.min(4, hostEntry.targetPlayers || 4)),
      mapAreaKm2: 2_000_000,
      gameMode: 'continent_wars',
      gameSpeed: 'normal',
      mapId: 'arena',
      isLanRoom: false,
      wifiSsid: '',
      hostIpSubnet: 'global',
      status: 'waiting',
      seed: Math.floor(Math.random() * 1_000_000),
      isMatchmade: true,
      activeSpeakerId: null,
      activeSpeakerName: null,
      playerContinent: hostEntry.playerContinent,
      enemyContinent: rivalContinent,
      players: new Map(),
      eventTimer: null,
    };

    batch.forEach((entry, idx) => {
      continentWarsQueue.delete(entry.clientId);
      const c = clients.get(entry.clientId);
      if (!c) return;
      removeClientFromRoom(c);
      c.roomCode = code;
      room.players.set(c.id, {
        id: c.id,
        playerCode: entry.playerCode,
        name: entry.name,
        slot: idx,
        team: idx,
        avatarId: entry.avatarId,
        frameId: entry.frameId,
        countryCode: entry.countryCode,
        isHost: idx === 0,
      });
    });

    if (room.players.size < 2) return;
    rooms.set(code, room);

    broadcastToRoom(room, {
      type: 'continent_wars:matched',
      room: serializeRoom(room),
    });
    broadcastContinentWarsQueueStatus();
  }

  const aliveSockets = new WeakMap<WebSocket, boolean>();
  const wsHeartbeatTimer = setInterval(() => {
    for (const c of clients.values()) {
      if (aliveSockets.get(c.ws) === false) {
        try {
          c.ws.terminate();
        } catch {
          // ignore terminate error
        }
        continue;
      }
      aliveSockets.set(c.ws, false);
      try {
        c.ws.ping();
      } catch {
        // ignore ping error
      }
    }
  }, 25_000);
  wss.on('close', () => clearInterval(wsHeartbeatTimer));

  wss.on('connection', (ws, req) => {
    aliveSockets.set(ws, true);
    ws.on('pong', () => {
      aliveSockets.set(ws, true);
    });

    const clientId = generateClientId();
    const fallbackCode = `LS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const rawForwarded = req.headers['x-forwarded-for'];
    const forwardedStr = Array.isArray(rawForwarded) ? rawForwarded[0] : rawForwarded;
    const forwarded = typeof forwardedStr === 'string' ? forwardedStr.split(',')[0]?.trim() : undefined;
    const ipSubnet = extractIpSubnet(forwarded || req.socket.remoteAddress);
    const session: ClientSession = {
      id: clientId,
      ws,
      playerCode: fallbackCode,
      name: 'Commander',
      avatarId: 'hex_bastion',
      frameId: 'wood',
      countryCode: 'EG',
      language: 'en',
      ipSubnet,
      roomCode: null,
      clanId: null,
    };
    clients.set(clientId, session);

    const onlinePlayers = getOnlinePlayersDirectory();
    const lbData = getLeaderboardPayload();
    sendJson(ws, {
      type: 'session:hello',
      clientId,
      weeklyContinent: getWeeklyContinent(),
      biWeeklyCycleId: currentBiWeeklyCycleId,
      biWeeklyEndsAt,
      clans: getClanListPayload(),
      onlineCount: Math.max(clients.size, onlinePlayers.length),
      onlinePlayers,
      leaderboard: lbData,
    });
    sendJson(ws, { type: 'lan:rooms', rooms: getLanRoomsForSession(session) });
    broadcastPresenceDirectory();

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(raw.toString()) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = typeof msg.type === 'string' ? msg.type : '';
      aliveSockets.set(ws, true);
      if (type === 'ping') {
        sendJson(ws, { type: 'pong', ts: Date.now() });
        return;
      }
      if (typeof msg.playerName === 'string') {
        session.name = sanitizeText(msg.playerName, 24, session.name);
      }
      if (typeof msg.avatarId === 'string') {
        session.avatarId = sanitizeText(msg.avatarId, 32, session.avatarId);
      }
      if (typeof msg.frameId === 'string') {
        session.frameId = sanitizeText(msg.frameId, 16, session.frameId);
      }
      if (typeof msg.countryCode === 'string') {
        session.countryCode = sanitizeText(msg.countryCode, 6, session.countryCode).toUpperCase();
      }
      if (typeof msg.language === 'string') {
        session.language = sanitizeText(msg.language, 10, session.language).toLowerCase();
      }
      if (typeof msg.playerCode === 'string') {
        const cleanCode = sanitizeText(msg.playerCode, 16).toUpperCase();
        if (cleanCode.length >= 4) session.playerCode = cleanCode;
      }
      profileByCode.set(session.playerCode, {
        playerCode: session.playerCode,
        name: session.name,
        countryCode: session.countryCode,
        language: session.language,
        avatarId: session.avatarId,
        frameId: session.frameId,
      });

      switch (type) {
        case 'player:register': {
          // Restore any persisted friend codes sent from client's localStorage so mutual checks align across restarts
          if (Array.isArray(msg.friendCodes)) {
            for (const rawFc of msg.friendCodes) {
              const fc = sanitizeText(rawFc, 16).toUpperCase();
              if (fc && fc !== session.playerCode) {
                friendPairs.add(getFriendPairKey(session.playerCode, fc));
              }
            }
          }
          // Deliver any pending friend requests queued for this playerCode
          const pendingMap = pendingFriendRequests.get(session.playerCode);
          if (pendingMap && pendingMap.size > 0) {
            sendJson(ws, {
              type: 'friend:pending_sync',
              requests: Array.from(pendingMap.values()),
            });
          }
          deliverPendingCycleRewards(session);

          // Reconnect recovery: restore room membership if player reconnected within grace period
          const requestedRoomCode = sanitizeText(msg.reconnectRoomCode, 12).toUpperCase();
          const candidateRooms = requestedRoomCode && rooms.has(requestedRoomCode)
            ? [rooms.get(requestedRoomCode)!]
            : Array.from(rooms.values());
          for (const candidateRoom of candidateRooms) {
            const disconnectedEntry = Array.from(candidateRoom.players.values()).find(
              (p) => p.playerCode === session.playerCode && p.connected === false
            );
            if (disconnectedEntry) {
              clearPendingDisconnectTimer(candidateRoom.code, session.playerCode);
              const oldId = disconnectedEntry.id;
              candidateRoom.players.delete(oldId);
              const keepHost = candidateRoom.hostId === oldId || candidateRoom.players.size === 0;
              const restoredPlayer: RoomPlayer = {
                ...disconnectedEntry,
                id: session.id,
                name: session.name,
                avatarId: session.avatarId,
                frameId: session.frameId,
                countryCode: session.countryCode,
                isHost: keepHost,
                connected: true,
                disconnectedAt: undefined,
              };
              if (keepHost) {
                for (const p of candidateRoom.players.values()) p.isHost = false;
                candidateRoom.hostId = session.id;
              }
              candidateRoom.players.set(session.id, restoredPlayer);
              session.roomCode = candidateRoom.code;
              broadcastToRoom(candidateRoom, {
                type: 'room:state',
                room: serializeRoom(candidateRoom),
              });
              if (candidateRoom.status === 'playing') {
                sendJson(ws, {
                  type: 'room:resumed',
                  room: serializeRoom(candidateRoom),
                });
              }
              break;
            }
          }

          broadcastPresenceDirectory();
          break;
        }

        case 'friend:request': {
          const targetCode = sanitizeText(msg.targetPlayerCode, 16).toUpperCase();
          if (!targetCode || targetCode === session.playerCode) return;
          if (areMutualFriends(session.playerCode, targetCode)) {
            sendJson(ws, { type: 'friend:error', error: 'Already friends.' });
            return;
          }
          const senderProfile: SocialProfile = {
            playerCode: session.playerCode,
            name: session.name,
            countryCode: session.countryCode,
            language: session.language,
            avatarId: session.avatarId,
            frameId: session.frameId,
          };
          // If target had already requested us, auto-accept both!
          const myPending = pendingFriendRequests.get(session.playerCode);
          if (myPending?.has(targetCode)) {
            myPending.delete(targetCode);
            friendPairs.add(getFriendPairKey(session.playerCode, targetCode));
            const targetProfile = profileByCode.get(targetCode) ?? {
              playerCode: targetCode,
              name: targetCode,
              countryCode: 'EG',
              language: 'en',
              avatarId: 'hex_bastion',
              frameId: 'wood',
            };
            sendJson(ws, { type: 'friend:accepted', friend: targetProfile });
            const targetClient = findClientByPlayerCode(targetCode);
            if (targetClient) {
              sendJson(targetClient.ws, { type: 'friend:accepted', friend: senderProfile });
            }
            return;
          }

          let targetMap = pendingFriendRequests.get(targetCode);
          if (!targetMap) {
            targetMap = new Map();
            pendingFriendRequests.set(targetCode, targetMap);
          }
          targetMap.set(session.playerCode, senderProfile);
          sendJson(ws, { type: 'friend:request_sent', targetPlayerCode: targetCode });

          const targetClient = findClientByPlayerCode(targetCode);
          if (targetClient) {
            sendJson(targetClient.ws, {
              type: 'friend:request_received',
              from: senderProfile,
            });
          }
          break;
        }

        case 'friend:respond': {
          const fromCode = sanitizeText(msg.fromPlayerCode, 16).toUpperCase();
          const accept = Boolean(msg.accept);
          const myPending = pendingFriendRequests.get(session.playerCode);
          const requesterProfile = myPending?.get(fromCode);
          if (myPending) myPending.delete(fromCode);

          if (!accept || !fromCode) {
            sendJson(ws, { type: 'friend:declined', fromPlayerCode: fromCode });
            return;
          }

          friendPairs.add(getFriendPairKey(session.playerCode, fromCode));
          const resolvedRequester = requesterProfile ??
            profileByCode.get(fromCode) ?? {
              playerCode: fromCode,
              name: fromCode,
              countryCode: 'EG',
              language: 'en',
              avatarId: 'hex_bastion',
              frameId: 'wood',
            };
          const myProfile: SocialProfile = {
            playerCode: session.playerCode,
            name: session.name,
            countryCode: session.countryCode,
            language: session.language,
            avatarId: session.avatarId,
            frameId: session.frameId,
          };
          sendJson(ws, { type: 'friend:accepted', friend: resolvedRequester });
          const requesterClient = findClientByPlayerCode(fromCode);
          if (requesterClient) {
            sendJson(requesterClient.ws, { type: 'friend:accepted', friend: myProfile });
          }
          break;
        }

        case 'dm:send': {
          const targetCode = sanitizeText(msg.targetPlayerCode, 16).toUpperCase();
          const text = sanitizeText(msg.text, 280);
          if (!targetCode || !text) return;
          // Server-side enforcement: Private DM is strictly unlocked ONLY after mutual friend acceptance
          if (!areMutualFriends(session.playerCode, targetCode)) {
            sendJson(ws, {
              type: 'dm:error',
              error: 'Direct messaging is locked until both players accept the friend request.',
            });
            return;
          }
          const dmPayload = {
            id: `dm_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
            fromPlayerCode: session.playerCode,
            fromName: session.name,
            toPlayerCode: targetCode,
            text,
            ts: Date.now(),
          };
          sendJson(ws, { type: 'dm:message', message: dmPayload });
          const targetClient = findClientByPlayerCode(targetCode);
          if (targetClient) {
            sendJson(targetClient.ws, { type: 'dm:message', message: dmPayload });
          }
          break;
        }

        case 'room:invite': {
          const targetCode = sanitizeText(msg.targetPlayerCode, 16).toUpperCase();
          const inviteModeRaw = typeof msg.inviteMode === 'string' ? msg.inviteMode : '1v1';
          if (!targetCode || targetCode === session.playerCode) return;

          let room = session.roomCode ? rooms.get(session.roomCode) : undefined;
          if (!room) {
            let code = generateRoomCode();
            while (rooms.has(code)) code = generateRoomCode();
            const isCoop = inviteModeRaw === 'coop';
            room = {
              code,
              hostId: session.id,
              maxPlayers: isCoop ? 4 : 2,
              mapAreaKm2: isCoop ? 2_000_000 : 500_000,
              gameMode: isCoop ? 'boss' : 'standard',
              gameSpeed: 'normal',
              mapId: 'arena',
              isLanRoom: false,
              wifiSsid: '',
              hostIpSubnet: session.ipSubnet,
              status: 'waiting',
              seed: Math.floor(Math.random() * 1_000_000),
              isMatchmade: false,
              activeSpeakerId: null,
              activeSpeakerName: null,
              players: new Map(),
              eventTimer: null,
            };
            room.players.set(session.id, {
              id: session.id,
              playerCode: session.playerCode,
              name: session.name,
              slot: 0,
              team: 0,
              avatarId: session.avatarId,
              frameId: session.frameId,
              countryCode: session.countryCode,
              isHost: true,
            });
            rooms.set(code, room);
            session.roomCode = code;
            sendJson(ws, { type: 'room:state', room: serializeRoom(room) });
          }

          const targetClient = findClientByPlayerCode(targetCode);
          if (!targetClient) {
            sendJson(ws, { type: 'room:error', error: 'Player is currently offline.' });
            return;
          }
          sendJson(targetClient.ws, {
            type: 'room:invite_received',
            roomCode: room.code,
            fromPlayerCode: session.playerCode,
            fromName: session.name,
            gameMode: room.gameMode,
            maxPlayers: room.maxPlayers,
          });
          sendJson(ws, { type: 'room:invite_sent', targetPlayerCode: targetCode, roomCode: room.code });
          break;
        }

        case 'lan:list': {
          sendJson(ws, { type: 'lan:rooms', rooms: getLanRoomsForSession(session) });
          break;
        }

        case 'room:create': {
          matchmakingQueue.delete(session.id);
          countryWarsQueue.delete(session.id);
          continentWarsQueue.delete(session.id);
          removeClientFromRoom(session);

          const isLanRoom = Boolean(msg.isLanRoom);
          const wifiSsid = isLanRoom ? sanitizeText(msg.wifiSsid, 40, 'LOCAL-WIFI') : '';
          const reqMode = typeof msg.gameMode === 'string' && VALID_MODES.has(msg.gameMode as RoomGameMode)
            ? (msg.gameMode as RoomGameMode)
            : 'standard';
          const reqSpeed: RoomGameSpeed =
            msg.gameSpeed === 'fast' || msg.gameSpeed === 'turbo' ? msg.gameSpeed : 'normal';
          const reqMapId = sanitizeText(msg.mapId, 16, 'arena').toUpperCase();
          const mapId = reqMapId === 'ARENA' || reqMapId.length < 2 ? 'arena' : reqMapId;
          const reqPlayers = Number(msg.maxPlayers);
          let maxPlayers = Number.isInteger(reqPlayers) && reqPlayers >= 2 && reqPlayers <= 6 ? reqPlayers : 4;
          if (reqMode === 'team2v2' || reqMode === 'country_wars_2v2') {
            maxPlayers = 4;
          } else if (reqMode === 'team3v3') {
            maxPlayers = 6;
          }
          const reqArea = Number(msg.mapAreaKm2);
          const mapAreaKm2 = VALID_AREAS.has(reqArea) ? reqArea : DEFAULT_AREA_BY_PLAYERS[maxPlayers];

          let code = isLanRoom ? generateLanRoomCode() : generateRoomCode();
          while (rooms.has(code)) code = isLanRoom ? generateLanRoomCode() : generateRoomCode();

          const room: RoomState = {
            code,
            hostId: session.id,
            maxPlayers,
            mapAreaKm2,
            gameMode: reqMode,
            gameSpeed: reqSpeed,
            mapId,
            isLanRoom,
            wifiSsid,
            hostIpSubnet: session.ipSubnet,
            status: 'waiting',
            seed: Math.floor(Math.random() * 1_000_000),
            isMatchmade: false,
            activeSpeakerId: null,
            activeSpeakerName: null,
            players: new Map(),
            eventTimer: null,
          };
          room.players.set(session.id, {
            id: session.id,
            playerCode: session.playerCode,
            name: session.name,
            slot: 0,
            team: 0,
            avatarId: session.avatarId,
            frameId: session.frameId,
            countryCode: session.countryCode,
            isHost: true,
            connected: true,
          });
          rooms.set(code, room);
          session.roomCode = code;

          sendJson(ws, { type: 'room:state', room: serializeRoom(room) });
          if (isLanRoom) broadcastLanRooms();
          broadcastPresenceDirectory();
          break;
        }

        case 'room:join': {
          const code = sanitizeText(msg.roomCode, 12).toUpperCase();
          const room = rooms.get(code);
          if (!room) {
            sendJson(ws, { type: 'room:error', error: 'Room code not found.' });
            return;
          }
          const disconnectedSamePlayer = Array.from(room.players.values()).find(
            (p) => p.playerCode === session.playerCode && p.connected === false
          );
          if (room.status === 'playing' && !disconnectedSamePlayer && !room.players.has(session.id)) {
            sendJson(ws, { type: 'room:error', error: 'Match already in progress.' });
            return;
          }
          if (room.players.size >= room.maxPlayers && !room.players.has(session.id) && !disconnectedSamePlayer) {
            sendJson(ws, { type: 'room:error', error: 'Room is full.' });
            return;
          }
          if (room.isLanRoom && room.hostId !== session.id) {
            const joinSsid = sanitizeText(msg.wifiSsid, 40, '');
            const ssidOk =
              !room.wifiSsid ||
              room.wifiSsid === 'LOCAL-WIFI' ||
              (joinSsid && joinSsid.toLowerCase() === room.wifiSsid.toLowerCase());
            const subnetOk =
              room.hostIpSubnet === session.ipSubnet ||
              room.hostIpSubnet === 'local' ||
              session.ipSubnet === 'local';
            if (!ssidOk && !subnetOk) {
              sendJson(ws, {
                type: 'room:error',
                error: 'Same Wi-Fi / LAN network required to join this local room.',
              });
              return;
            }
          }

          matchmakingQueue.delete(session.id);
          countryWarsQueue.delete(session.id);
          continentWarsQueue.delete(session.id);
          if (session.roomCode && session.roomCode !== code) {
            removeClientFromRoom(session);
          }
          session.roomCode = code;

          if (disconnectedSamePlayer) {
            clearPendingDisconnectTimer(room.code, session.playerCode);
            const oldId = disconnectedSamePlayer.id;
            room.players.delete(oldId);
            const keepHost = room.hostId === oldId;
            if (keepHost) room.hostId = session.id;
            room.players.set(session.id, {
              ...disconnectedSamePlayer,
              id: session.id,
              name: session.name,
              avatarId: session.avatarId,
              frameId: session.frameId,
              countryCode: session.countryCode,
              isHost: keepHost,
              connected: true,
              disconnectedAt: undefined,
            });
          } else if (!room.players.has(session.id)) {
            const usedSlots = new Set(Array.from(room.players.values()).map((p) => p.slot));
            let nextSlot = 0;
            while (usedSlots.has(nextSlot) && nextSlot < 6) nextSlot++;
            room.players.set(session.id, {
              id: session.id,
              playerCode: session.playerCode,
              name: session.name,
              slot: nextSlot,
              team: nextSlot % 2,
              avatarId: session.avatarId,
              frameId: session.frameId,
              countryCode: session.countryCode,
              isHost: false,
              connected: true,
            });
            assignSlotsAndTeams(room);
          }

          broadcastToRoom(room, { type: 'room:state', room: serializeRoom(room) });
          if (room.status === 'playing') {
            sendJson(ws, { type: 'room:resumed', room: serializeRoom(room) });
          }
          if (room.isLanRoom) broadcastLanRooms();
          broadcastPresenceDirectory();
          break;
        }

        case 'room:update_config': {
          if (!session.roomCode) return;
          const room = rooms.get(session.roomCode);
          if (!room || room.hostId !== session.id || room.status !== 'waiting') return;

          if (typeof msg.gameMode === 'string' && VALID_MODES.has(msg.gameMode as RoomGameMode)) {
            room.gameMode = msg.gameMode as RoomGameMode;
          }
          if (msg.gameSpeed === 'normal' || msg.gameSpeed === 'fast' || msg.gameSpeed === 'turbo') {
            room.gameSpeed = msg.gameSpeed;
          }
          if (typeof msg.mapId === 'string') {
            const cleaned = sanitizeText(msg.mapId, 16, 'arena').toUpperCase();
            room.mapId = cleaned === 'ARENA' || cleaned.length < 2 ? 'arena' : cleaned;
          }
          if (msg.maxPlayers !== undefined) {
            const np = Number(msg.maxPlayers);
            if (Number.isInteger(np) && np >= 2 && np <= 6) {
              const target = Math.max(np, room.players.size);
              if (target !== 4 && (room.gameMode === 'team2v2' || room.gameMode === 'country_wars_2v2')) {
                room.gameMode = room.gameMode === 'country_wars_2v2' ? 'country_wars' : 'standard';
              } else if (target !== 6 && room.gameMode === 'team3v3') {
                room.gameMode = 'standard';
              }
              room.maxPlayers = target;
              if (msg.autoScaleArea) {
                room.mapAreaKm2 = DEFAULT_AREA_BY_PLAYERS[room.maxPlayers];
              }
            }
          }
          if (room.gameMode === 'team2v2' || room.gameMode === 'country_wars_2v2') {
            room.maxPlayers = Math.max(4, room.players.size);
            if (room.players.size > 4) {
              room.gameMode = room.gameMode === 'country_wars_2v2' ? 'country_wars' : 'standard';
            } else if (msg.gameMode !== undefined) {
              room.mapAreaKm2 = DEFAULT_AREA_BY_PLAYERS[4];
            }
          } else if (room.gameMode === 'team3v3') {
            room.maxPlayers = 6;
            if (msg.gameMode !== undefined) {
              room.mapAreaKm2 = DEFAULT_AREA_BY_PLAYERS[6];
            }
          }
          if (msg.mapAreaKm2 !== undefined) {
            const area = Number(msg.mapAreaKm2);
            if (VALID_AREAS.has(area)) room.mapAreaKm2 = area;
          }
          assignSlotsAndTeams(room);
          broadcastToRoom(room, { type: 'room:state', room: serializeRoom(room) });
          if (room.isLanRoom) broadcastLanRooms();
          break;
        }

        case 'room:leave': {
          removeClientFromRoom(session);
          sendJson(ws, { type: 'room:left' });
          broadcastPresenceDirectory();
          break;
        }

        case 'room:start': {
          if (!session.roomCode) return;
          const room = rooms.get(session.roomCode);
          if (!room || room.hostId !== session.id) return;
          room.status = 'playing';
          room.seed = Math.floor(Math.random() * 1_000_000);
          assignSlotsAndTeams(room);
          broadcastToRoom(room, {
            type: 'room:started',
            room: serializeRoom(room),
          });
          if (room.isLanRoom) broadcastLanRooms();
          startRoomEventLoop(room);
          break;
        }

        case 'matchmaking:join': {
          const language = sanitizeText(msg.language, 12, 'en').toLowerCase();
          const gender: GenderFilter = msg.gender === 'female' ? 'female' : 'male';
          removeClientFromRoom(session);
          countryWarsQueue.delete(session.id);
          continentWarsQueue.delete(session.id);
          matchmakingQueue.set(session.id, {
            clientId: session.id,
            playerCode: session.playerCode,
            name: session.name,
            language,
            gender,
            avatarId: session.avatarId,
            frameId: session.frameId,
            countryCode: session.countryCode,
            joinedAt: Date.now(),
          });
          broadcastMatchmakingCounts();
          tryFormMatchmadeRoom(language, gender);
          break;
        }

        case 'matchmaking:cancel': {
          matchmakingQueue.delete(session.id);
          sendJson(ws, { type: 'matchmaking:cancelled' });
          broadcastMatchmakingCounts();
          break;
        }

        case 'country_wars:queue': {
          const reqPlayers = Number(msg.targetPlayers);
          const targetPlayers = Number.isInteger(reqPlayers) && reqPlayers >= 2 && reqPlayers <= 6 ? reqPlayers : 2;
          const isTeam2v2 = Boolean(msg.isTeam2v2) && targetPlayers === 4;
          removeClientFromRoom(session);
          matchmakingQueue.delete(session.id);
          countryWarsQueue.set(session.id, {
            clientId: session.id,
            playerCode: session.playerCode,
            name: session.name,
            avatarId: session.avatarId,
            frameId: session.frameId,
            countryCode: session.countryCode,
            targetPlayers,
            isTeam2v2,
            joinedAt: Date.now(),
          });
          broadcastCountryWarsQueueStatus();
          tryFormCountryWarsRoom(targetPlayers, isTeam2v2);
          break;
        }

        case 'country_wars:cancel': {
          countryWarsQueue.delete(session.id);
          sendJson(ws, { type: 'country_wars:cancelled' });
          broadcastCountryWarsQueueStatus();
          break;
        }

        case 'continent_wars:queue': {
          const validConts = new Set(['Africa', 'Asia', 'Europe', 'Americas', 'Australia']);
          const pCont = typeof msg.playerContinent === 'string' && validConts.has(msg.playerContinent)
            ? msg.playerContinent
            : 'Africa';
          const eCont = typeof msg.enemyContinent === 'string' && (validConts.has(msg.enemyContinent) || msg.enemyContinent === 'random')
            ? msg.enemyContinent
            : 'random';
          const reqPlayers = Number(msg.targetPlayers);
          const targetPlayers = Number.isInteger(reqPlayers) && reqPlayers >= 2 && reqPlayers <= 4 ? reqPlayers : 4;
          removeClientFromRoom(session);
          matchmakingQueue.delete(session.id);
          countryWarsQueue.delete(session.id);
          continentWarsQueue.set(session.id, {
            clientId: session.id,
            playerCode: session.playerCode,
            name: session.name,
            avatarId: session.avatarId,
            frameId: session.frameId,
            countryCode: session.countryCode,
            playerContinent: pCont,
            enemyContinent: eCont,
            targetPlayers,
            joinedAt: Date.now(),
          });
          broadcastContinentWarsQueueStatus();
          tryFormContinentWarsRoom();
          break;
        }

        case 'continent_wars:cancel': {
          continentWarsQueue.delete(session.id);
          sendJson(ws, { type: 'continent_wars:cancelled' });
          broadcastContinentWarsQueueStatus();
          break;
        }

        case 'voice:acquire': {
          if (!session.roomCode) return;
          const room = rooms.get(session.roomCode);
          if (!room) return;
          // Enforce real players/friends only — disallow voice floor when solo against AI bots
          if (room.players.size < 2) {
            sendJson(ws, {
              type: 'voice:error',
              error: 'Voice chat is only active with real players/friends (disabled vs Bots).',
            });
            return;
          }
          if (room.activeSpeakerId && room.activeSpeakerId !== session.id) {
            sendJson(ws, {
              type: 'voice:busy',
              activeSpeakerId: room.activeSpeakerId,
              activeSpeakerName: room.activeSpeakerName,
            });
            return;
          }
          room.activeSpeakerId = session.id;
          room.activeSpeakerName = session.name;
          broadcastVoiceState(room);
          break;
        }

        case 'voice:release': {
          if (!session.roomCode) return;
          const room = rooms.get(session.roomCode);
          if (!room) return;
          if (room.activeSpeakerId === session.id) {
            room.activeSpeakerId = null;
            room.activeSpeakerName = null;
            broadcastVoiceState(room);
          }
          break;
        }

        case 'rtc:signal': {
          if (!session.roomCode) return;
          const room = rooms.get(session.roomCode);
          if (!room) return;
          const targetId = typeof msg.targetId === 'string' ? msg.targetId : '';
          if (!targetId || !room.players.has(targetId)) return;
          const targetClient = clients.get(targetId);
          if (!targetClient) return;
          sendJson(targetClient.ws, {
            type: 'rtc:signal',
            fromId: session.id,
            fromName: session.name,
            signal: msg.signal ?? null,
          });
          break;
        }

        case 'game:dispatch': {
          if (!session.roomCode) return;
          const room = rooms.get(session.roomCode);
          if (!room || room.status !== 'playing') return;
          const player = room.players.get(session.id);
          if (!player) return;
          const sourceIds = Array.isArray(msg.sourceIds)
            ? msg.sourceIds.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < 40)
            : [];
          const targetId = Number(msg.targetId);
          if (!Number.isInteger(targetId) || targetId < 0 || targetId >= 40 || sourceIds.length === 0) return;
          broadcastToRoom(
            room,
            {
              type: 'game:dispatch',
              slot: player.slot,
              sourceIds,
              targetId,
            },
            session.id
          );
          break;
        }

        case 'game:powerup': {
          if (!session.roomCode) return;
          const room = rooms.get(session.roomCode);
          if (!room || room.status !== 'playing') return;
          const player = room.players.get(session.id);
          if (!player) return;
          const powerup = sanitizeText(msg.powerup, 20);
          if (!['freeze', 'rush', 'shield', 'sabotage'].includes(powerup)) return;
          broadcastToRoom(
            room,
            {
              type: 'game:powerup',
              slot: player.slot,
              powerup,
            },
            session.id
          );
          break;
        }

        case 'game:state_snapshot': {
          if (!session.roomCode) return;
          const room = rooms.get(session.roomCode);
          if (!room || room.hostId !== session.id || room.status !== 'playing') return;
          if (!Array.isArray(msg.states)) return;
          broadcastToRoom(
            room,
            {
              type: 'game:state_snapshot',
              states: msg.states.slice(0, 40),
            },
            session.id
          );
          break;
        }

        case 'leaderboard:list': {
          sendJson(ws, {
            type: 'leaderboard:directory',
            ...getLeaderboardPayload(),
          });
          break;
        }

        case 'leaderboard:submit': {
          checkCycleRollovers();
          const score = Math.max(0, Math.floor(Number(msg.score) || 0));
          const wins = Math.max(0, Math.floor(Number(msg.wins) || 0));
          const countriesConquered = Math.max(0, Math.floor(Number(msg.countriesConquered) || 0));
          const clanName = sanitizeText(msg.clanName, 30, '');
          const incomingBadges =
            msg.badgeCounts && typeof msg.badgeCounts === 'object'
              ? (msg.badgeCounts as Partial<Record<LeaderboardBadgeTier, number>>)
              : {};
          const existing = leaderboardEntries.get(session.playerCode);
          leaderboardEntries.set(session.playerCode, {
            playerCode: session.playerCode,
            name: session.name,
            avatarId: session.avatarId,
            frameId: session.frameId,
            countryCode: session.countryCode,
            clanName,
            score: Math.max(score, existing?.score ?? 0),
            wins: Math.max(wins, existing?.wins ?? 0),
            countriesConquered: Math.max(countriesConquered, existing?.countriesConquered ?? 0),
            badgeCounts: {
              crystal: Number(incomingBadges.crystal ?? existing?.badgeCounts.crystal ?? 0),
              blue: Number(incomingBadges.blue ?? existing?.badgeCounts.blue ?? 0),
              gold: Number(incomingBadges.gold ?? existing?.badgeCounts.gold ?? 0),
              green: Number(incomingBadges.green ?? existing?.badgeCounts.green ?? 0),
              purple: Number(incomingBadges.purple ?? existing?.badgeCounts.purple ?? 0),
              red: Number(incomingBadges.red ?? existing?.badgeCounts.red ?? 0),
            },
            updatedAt: Date.now(),
          });
          const payload = {
            type: 'leaderboard:directory',
            ...getLeaderboardPayload(),
          };
          for (const c of clients.values()) {
            sendJson(c.ws, payload);
          }
          break;
        }

        case 'clan:list':
        case 'clan:search': {
          const query = sanitizeText(msg.query, 40, '');
          sendJson(ws, {
            type: 'clan:directory',
            weeklyContinent: getWeeklyContinent(),
            biWeeklyCycleId: currentBiWeeklyCycleId,
            biWeeklyEndsAt,
            clans: getClanListPayload(query),
          });
          break;
        }

        case 'clan:create': {
          const name = sanitizeText(msg.name, 26);
          const tag = sanitizeText(msg.tag, 5, 'WAR').toUpperCase();
          const motto = sanitizeText(msg.motto, 60, 'Tactical supremacy');
          const avatarId = sanitizeText(msg.avatarId, 32, session.avatarId || 'crest_1');
          if (name.length < 2) {
            sendJson(ws, { type: 'clan:error', error: 'Clan name must be at least 2 characters.' });
            return;
          }
          // Leave existing clan if switching
          if (session.clanId) {
            const oldClan = clans.get(session.clanId);
            if (oldClan) {
              oldClan.members = oldClan.members.filter(
                (m) => m.playerCode !== session.playerCode && m.name !== session.name
              );
              oldClan.memberCount = oldClan.members.length;
              if (oldClan.members.length === 0) clans.delete(oldClan.id);
            }
          }
          let code = generateClanCode();
          while (Array.from(clans.values()).some((c) => c.code === code)) {
            code = generateClanCode();
          }
          const id = `clan_${Date.now()}_${Math.floor(Math.random() * 999)}`;
          const newClan: ClanRecord = {
            id,
            code,
            name,
            tag,
            avatarId,
            motto,
            maxMembers: MAX_CLAN_MEMBERS,
            weeklyPoints: 50,
            treasuryCoins: 0,
            memberCount: 1,
            members: [
              {
                playerCode: session.playerCode,
                name: session.name,
                role: 'leader',
                donatedCoins: 0,
                joinedAt: Date.now(),
              },
            ],
            messages: [
              {
                id: `m_${Date.now()}`,
                sender: session.name,
                text: `${name} [${tag}] · ${code} founded!`,
                ts: Date.now(),
              },
            ],
            createdAt: Date.now(),
          };
          clans.set(id, newClan);
          session.clanId = id;
          sendJson(ws, {
            type: 'clan:joined',
            clan: serializeClanDetails(newClan),
            clans: getClanListPayload(),
          });
          broadcastClanDirectory();
          break;
        }

        case 'clan:join': {
          const clanIdOrCode = sanitizeText(msg.clanId, 60);
          const clan =
            clans.get(clanIdOrCode) ??
            Array.from(clans.values()).find(
              (c) => c.code.toUpperCase() === clanIdOrCode.toUpperCase()
            );
          if (!clan) {
            sendJson(ws, { type: 'clan:error', error: 'Clan not found.' });
            return;
          }
          const alreadyMember = clan.members.some(
            (m) => m.playerCode === session.playerCode || m.name === session.name
          );
          if (!alreadyMember && clan.members.length >= clan.maxMembers) {
            sendJson(ws, {
              type: 'clan:error',
              error: `Clan is full (${clan.maxMembers}/${clan.maxMembers} members max).`,
            });
            return;
          }
          if (session.clanId && session.clanId !== clan.id) {
            const oldClan = clans.get(session.clanId);
            if (oldClan) {
              oldClan.members = oldClan.members.filter(
                (m) => m.playerCode !== session.playerCode && m.name !== session.name
              );
              oldClan.memberCount = oldClan.members.length;
              if (oldClan.members.length === 0) clans.delete(oldClan.id);
            }
          }
          session.clanId = clan.id;
          if (!alreadyMember) {
            clan.members.push({
              playerCode: session.playerCode,
              name: session.name,
              role: 'member',
              donatedCoins: 0,
              joinedAt: Date.now(),
            });
          }
          clan.memberCount = clan.members.length;
          sendJson(ws, {
            type: 'clan:joined',
            clan: serializeClanDetails(clan),
            clans: getClanListPayload(),
          });
          broadcastClanDirectory();
          break;
        }

        case 'clan:leave': {
          const clanId = session.clanId || sanitizeText(msg.clanId, 60);
          const clan = clanId ? clans.get(clanId) : undefined;
          session.clanId = null;
          if (clan) {
            clan.members = clan.members.filter(
              (m) => m.playerCode !== session.playerCode && m.name !== session.name
            );
            clan.memberCount = clan.members.length;
            if (clan.members.length === 0) {
              clans.delete(clan.id);
            } else if (!clan.members.some((m) => m.role === 'leader')) {
              clan.members[0].role = 'leader';
            }
          }
          sendJson(ws, { type: 'clan:left', clans: getClanListPayload() });
          broadcastClanDirectory();
          break;
        }

        case 'clan:chat': {
          const clanId = session.clanId || sanitizeText(msg.clanId, 60);
          const clan = clans.get(clanId);
          const text = sanitizeText(msg.text, 220);
          if (!clan || !text) return;
          const entry: ClanMessage = {
            id: `msg_${Date.now()}_${Math.floor(Math.random() * 999)}`,
            sender: session.name,
            text,
            ts: Date.now(),
          };
          clan.messages.push(entry);
          if (clan.messages.length > 40) {
            clan.messages.shift();
          }
          for (const c of clients.values()) {
            if (c.clanId === clan.id) {
              sendJson(c.ws, {
                type: 'clan:chat_message',
                clanId: clan.id,
                message: entry,
              });
            }
          }
          break;
        }

        case 'clan:donate': {
          const clanId = sanitizeText(msg.clanId, 60) || session.clanId || '';
          const clan = clans.get(clanId);
          const rawAmount = Math.floor(Number(msg.amount) || 0);
          const amount = Math.max(10, Math.min(5000, rawAmount));
          if (!clan || rawAmount < 10) return;
          clan.treasuryCoins += amount;
          clan.weeklyPoints += Math.max(2, Math.floor(amount / 10));
          const existingMember = clan.members.find(
            (m) => m.playerCode === session.playerCode || m.name === session.name
          );
          if (existingMember) {
            existingMember.donatedCoins += amount;
          } else if (clan.members.length < clan.maxMembers) {
            clan.members.push({
              playerCode: session.playerCode,
              name: session.name,
              role: 'member',
              donatedCoins: amount,
              joinedAt: Date.now(),
            });
            clan.memberCount = clan.members.length;
          }
          const entry: ClanMessage = {
            id: `don_${Date.now()}_${Math.floor(Math.random() * 999)}`,
            sender: session.name,
            text: `+${amount} 🪙 -> +${Math.max(2, Math.floor(amount / 10))} ⭐`,
            ts: Date.now(),
          };
          clan.messages.push(entry);
          if (clan.messages.length > 40) {
            clan.messages.shift();
          }
          const serializedClan = serializeClanDetails(clan);
          const directoryClans = getClanListPayload();
          const directoryPayload = {
            type: 'clan:directory',
            weeklyContinent: getWeeklyContinent(),
            biWeeklyCycleId: currentBiWeeklyCycleId,
            biWeeklyEndsAt,
            clans: directoryClans,
          };
          for (const c of clients.values()) {
            sendJson(c.ws, directoryPayload);
            if (c.clanId === clan.id) {
              sendJson(c.ws, {
                type: 'clan:chat_message',
                clanId: clan.id,
                message: entry,
              });
              sendJson(c.ws, {
                type: 'clan:joined',
                clan: serializedClan,
                clans: directoryClans,
              });
            }
          }
          break;
        }

        case 'clan:score': {
          const clanId = session.clanId;
          const clan = clanId ? clans.get(clanId) : undefined;
          const pts = Math.max(0, Math.min(250, Math.floor(Number(msg.points) || 0)));
          if (!clan || pts <= 0) return;
          clan.weeklyPoints += pts;
          broadcastClanDirectory();
          break;
        }

        case 'clan:kick': {
          const clanId = sanitizeText(msg.clanId, 60) || session.clanId || '';
          const clan = clanId ? clans.get(clanId) : undefined;
          if (!clan) {
            sendJson(ws, { type: 'clan:error', error: 'Clan not found.' });
            return;
          }
          const isLeader = clan.members.some(
            (m) =>
              m.role === 'leader' &&
              (m.playerCode === session.playerCode || m.name === session.name)
          );
          if (!isLeader) {
            sendJson(ws, { type: 'clan:error', error: 'Only the clan leader can kick members.' });
            return;
          }
          const targetPlayerCode = sanitizeText(msg.targetPlayerCode, 20, '');
          const targetName = sanitizeText(msg.targetName, 30, '');
          const targetMember = clan.members.find(
            (m) =>
              (targetPlayerCode && m.playerCode === targetPlayerCode) ||
              (targetName && m.name === targetName)
          );
          if (!targetMember) {
            sendJson(ws, { type: 'clan:error', error: 'Member not found in clan.' });
            return;
          }
          if (targetMember.role === 'leader') {
            sendJson(ws, { type: 'clan:error', error: 'Leader cannot kick themselves.' });
            return;
          }
          clan.members = clan.members.filter((m) => m !== targetMember);
          clan.memberCount = clan.members.length;
          const directoryClans = getClanListPayload();
          const serializedClan = serializeClanDetails(clan);
          for (const c of clients.values()) {
            if (
              c.clanId === clan.id &&
              ((targetMember.playerCode && c.playerCode === targetMember.playerCode) ||
                c.name === targetMember.name)
            ) {
              c.clanId = null;
              sendJson(c.ws, {
                type: 'clan:kicked',
                clanName: clan.name,
                clans: directoryClans,
              });
            } else if (c.clanId === clan.id) {
              sendJson(c.ws, {
                type: 'clan:joined',
                clan: serializedClan,
                clans: directoryClans,
              });
            }
          }
          broadcastClanDirectory();
          break;
        }

        case 'clan:update_avatar': {
          const clanId = sanitizeText(msg.clanId, 60) || session.clanId || '';
          const clan = clanId ? clans.get(clanId) : undefined;
          if (!clan) {
            sendJson(ws, { type: 'clan:error', error: 'Clan not found.' });
            return;
          }
          const isLeader = clan.members.some(
            (m) =>
              m.role === 'leader' &&
              (m.playerCode === session.playerCode || m.name === session.name)
          );
          if (!isLeader) {
            sendJson(ws, { type: 'clan:error', error: 'Only the clan leader can update the clan emblem.' });
            return;
          }
          const nextAvatarId = sanitizeText(msg.avatarId, 40, clan.avatarId);
          if (!nextAvatarId) return;
          clan.avatarId = nextAvatarId;
          const serializedClan = serializeClanDetails(clan);
          const directoryClans = getClanListPayload();
          for (const c of clients.values()) {
            if (c.clanId === clan.id) {
              sendJson(c.ws, {
                type: 'clan:joined',
                clan: serializedClan,
                clans: directoryClans,
              });
            }
          }
          broadcastClanDirectory();
          break;
        }
      }
    });

    ws.on('close', () => {
      matchmakingQueue.delete(session.id);
      countryWarsQueue.delete(session.id);
      continentWarsQueue.delete(session.id);

      if (session.roomCode) {
        const room = rooms.get(session.roomCode);
        const roomCode = session.roomCode;
        session.roomCode = null;
        if (room) {
          const player = room.players.get(session.id);
          if (player) {
            player.connected = false;
            player.disconnectedAt = Date.now();
            if (room.activeSpeakerId === session.id) {
              room.activeSpeakerId = null;
              room.activeSpeakerName = null;
              broadcastVoiceState(room);
            }
            // If host drops during an active match, immediately migrate host authority to another connected player
            if (room.hostId === session.id && room.status === 'playing') {
              const nextConnected = Array.from(room.players.values()).find(
                (p) => p.id !== session.id && p.connected !== false
              );
              if (nextConnected) {
                for (const p of room.players.values()) p.isHost = p.id === nextConnected.id;
                room.hostId = nextConnected.id;
              }
            }
            broadcastToRoom(room, {
              type: 'room:state',
              room: serializeRoom(room),
            });
            clearPendingDisconnectTimer(roomCode, player.playerCode);
            const droppedId = session.id;
            const timer = setTimeout(() => {
              pendingDisconnectTimers.delete(getReconnectKey(roomCode, player.playerCode));
              const latestRoom = rooms.get(roomCode);
              const latestEntry = latestRoom?.players.get(droppedId);
              if (latestEntry && latestEntry.connected === false) {
                removePlayerByIdFromRoom(roomCode, droppedId);
              }
            }, RECONNECT_GRACE_MS);
            pendingDisconnectTimers.set(getReconnectKey(roomCode, player.playerCode), timer);
          }
        }
      }

      clients.delete(clientId);
      broadcastMatchmakingCounts();
      broadcastCountryWarsQueueStatus();
      broadcastContinentWarsQueueStatus();
      broadcastPresenceDirectory();
    });
  });

  app.get('/api/health', (_req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.json({ ok: true, rooms: rooms.size, clans: clans.size, onlinePlayers: clients.size });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');
    const applyNoCacheHeaders = (res: express.Response) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    };

    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            applyNoCacheHeaders(res);
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      applyNoCacheHeaders(res);
      res.sendFile(indexHtmlPath);
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Legendary States server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
