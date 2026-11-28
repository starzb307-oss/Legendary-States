import {
  type MatchReplayFile,
  type ReplayEvent,
  formatReplayTimestamp,
  getReplayFactionColors,
  replayCodeToFaction,
} from './replay';
import { getLocalizedBattleLabels, type LangCode } from './i18n';
import { drawBallProjectileOnCanvas, getBallSkinImage, preloadAllBallSkinImages } from './ballRenderer';
import { getBallSkinDef } from './profile';

export interface SimTerritory {
  id: number;
  name: string;
  x: number;
  y: number;
  owner: number;
  troops: number;
  regenTimer: number;
  outgoing: { targetId: number; faction: number; remaining: number; cooldown: number } | null;
}

export interface SimUnit {
  faction: number;
  sx: number;
  sy: number;
  cx: number;
  cy: number;
  tx: number;
  ty: number;
  t: number;
  tSpeed: number;
  targetId: number;
  alive: boolean;
}

export interface SimBlast {
  x: number;
  y: number;
  color: string;
  age: number;
  duration: number;
}

export interface EvaluatedFrame {
  territories: SimTerritory[];
  units: SimUnit[];
  blasts: SimBlast[];
  freezeTimer: number;
  rushTimer: number;
  shieldTimer: number;
  speedBoostTimer: number;
  activeEventIdx: number;
}

function areReplayAllies(fA: number, fB: number, teamMap?: Record<string, number> | null): boolean {
  if (fA === fB) return true;
  if (fA === 0 || fB === 0 || !teamMap) return false;
  const nA = replayCodeToFaction(fA);
  const nB = replayCodeToFaction(fB);
  const tA = teamMap[nA];
  const tB = teamMap[nB];
  return tA !== undefined && tB !== undefined && tA === tB;
}

export function getReplayTotalDuration(replay: MatchReplayFile): number {
  const lastEv = replay.events[replay.events.length - 1]?.t ?? 0;
  const lastCp = replay.checkpoints[replay.checkpoints.length - 1]?.t ?? 0;
  return Math.max(1, replay.durationSec, lastEv, lastCp);
}

export function evaluateReplayAtTime(replay: MatchReplayFile, targetTime: number): EvaluatedFrame {
  const totalDur = getReplayTotalDuration(replay);
  const clampedTarget = Math.max(0, Math.min(targetTime, totalDur));

  let startT = 0;
  let baseSnapshot: Array<[number, number]> | null = null;
  for (const cp of replay.checkpoints) {
    if (cp.t <= clampedTarget && cp.t >= startT) {
      startT = cp.t;
      baseSnapshot = cp.s;
    }
  }

  const territories: SimTerritory[] = replay.initialStates.map((st, idx) => {
    const snap = baseSnapshot?.[idx];
    return {
      id: st.id,
      name: st.name,
      x: st.x,
      y: st.y,
      owner: snap ? snap[0] : st.o,
      troops: snap ? snap[1] : st.t,
      regenTimer: 0,
      outgoing: null,
    };
  });

  let freezeTimer = 0;
  let rushTimer = 0;
  let shieldTimer = 0;
  let speedBoostTimer = 0;
  const units: SimUnit[] = [];
  const blasts: SimBlast[] = [];

  const applyEvent = (ev: ReplayEvent) => {
    if (ev.k === 'm') {
      const dst = territories[ev.d];
      if (!dst) return;
      for (const sid of ev.s) {
        const src = territories[sid];
        if (!src || src.id === dst.id) continue;
        if (src.owner === ev.f && src.troops > 0) {
          src.outgoing = {
            targetId: dst.id,
            faction: ev.f,
            remaining: src.troops,
            cooldown: 0,
          };
        }
      }
      return;
    }

    if (ev.k === 'p') {
      if (ev.p === 'freeze') {
        if (ev.me) freezeTimer = 5;
      } else if (ev.p === 'rush') {
        if (ev.me) rushTimer = 8;
      } else if (ev.p === 'shield') {
        if (ev.me) shieldTimer = 10;
      } else if (ev.p === 'sabotage') {
        for (const st of territories) {
          if (st.owner === 0) continue;
          const hit = ev.me
            ? !areReplayAllies(st.owner, 1, replay.teamMap)
            : areReplayAllies(st.owner, 1, replay.teamMap);
          if (hit) {
            st.troops = Math.max(1, Math.floor(st.troops * 0.7));
            blasts.push({ x: st.x, y: st.y, color: '#EF4444', age: 0, duration: 0.65 });
          }
        }
      }
      return;
    }

    if (ev.w === 'speed_boost') {
      speedBoostTimer = 10;
      for (const st of territories) {
        if (st.owner === 1) blasts.push({ x: st.x, y: st.y, color: '#F59E0B', age: 0, duration: 0.75 });
      }
    } else if (ev.w === 'blizzard') {
      freezeTimer = Math.max(freezeTimer, 7);
      for (const st of territories) {
        if (st.owner !== 0 && !areReplayAllies(st.owner, 1, replay.teamMap)) {
          blasts.push({ x: st.x, y: st.y, color: '#38BDF8', age: 0, duration: 0.75 });
        }
      }
    } else if (ev.w === 'troop_surge') {
      for (const tid of ev.tgts) {
        const st = territories[tid];
        if (st) {
          st.troops = Math.min(999, Math.max(3, st.troops * 3));
          blasts.push({ x: st.x, y: st.y, color: '#22C55E', age: 0, duration: 0.85 });
        }
      }
    } else if (ev.w === 'thunderbolt' || ev.w === 'triple_missile') {
      const color = ev.w === 'thunderbolt' ? '#38BDF8' : '#F97316';
      for (const tid of ev.tgts) {
        const st = territories[tid];
        if (st) {
          st.owner = 1;
          st.troops = Math.max(14, Math.min(36, Math.ceil(st.troops * 0.6) + 10));
          st.outgoing = null;
          blasts.push({ x: st.x, y: st.y, color, age: 0, duration: 0.8 });
        }
      }
    } else if (ev.w === 'mega_nuke' || ev.w === 'wmd_nuke') {
      for (const tid of ev.tgts) {
        const st = territories[tid];
        if (st) {
          st.owner = 1;
          st.troops = ev.w === 'wmd_nuke' ? 15 : 16;
          st.outgoing = null;
          blasts.push({ x: st.x, y: st.y, color: '#EF4444', age: 0, duration: 1.1 });
        }
      }
    }
  };

  for (const ev of replay.events) {
    if (ev.t > startT - 0.6 && ev.t <= startT && ev.k !== 'm') {
      const age = startT - ev.t;
      if (ev.k === 'w') {
        for (const tid of ev.tgts) {
          const st = territories[tid];
          if (st) blasts.push({ x: st.x, y: st.y, color: '#F59E0B', age, duration: 0.85 });
        }
      }
    }
  }

  const pendingEvents = replay.events.filter((ev) =>
    startT === 0 ? ev.t >= 0 && ev.t <= clampedTarget : ev.t > startT && ev.t <= clampedTarget
  );
  let evCursor = 0;

  const dt = 1 / 30;
  let tCur = startT;
  const maxSteps = 220;
  let stepGuard = 0;

  while (tCur < clampedTarget - 1e-4 && stepGuard < maxSteps) {
    stepGuard++;
    const stepDt = Math.min(dt, clampedTarget - tCur);
    tCur += stepDt;

    while (evCursor < pendingEvents.length && pendingEvents[evCursor].t <= tCur + 1e-4) {
      applyEvent(pendingEvents[evCursor]);
      evCursor++;
    }

    if (freezeTimer > 0) freezeTimer = Math.max(0, freezeTimer - stepDt);
    if (rushTimer > 0) rushTimer = Math.max(0, rushTimer - stepDt);
    if (shieldTimer > 0) shieldTimer = Math.max(0, shieldTimer - stepDt);
    if (speedBoostTimer > 0) speedBoostTimer = Math.max(0, speedBoostTimer - stepDt);

    for (let i = blasts.length - 1; i >= 0; i--) {
      blasts[i].age += stepDt;
      if (blasts[i].age >= blasts[i].duration) blasts.splice(i, 1);
    }

    for (const st of territories) {
      if (st.owner !== 0) {
        const isFrozen = freezeTimer > 0 && !areReplayAllies(st.owner, 1, replay.teamMap);
        if (!isFrozen && st.troops < 99) {
          st.regenTimer += stepDt;
          if (st.regenTimer >= Math.max(0.25, replay.regenInterval || 0.8)) {
            st.regenTimer = 0;
            st.troops += 1;
          }
        }
      }

      if (st.outgoing) {
        if (st.outgoing.faction !== st.owner || st.troops <= 0 || st.outgoing.remaining <= 0) {
          st.outgoing = null;
        } else {
          st.outgoing.cooldown -= stepDt;
          if (st.outgoing.cooldown <= 0) {
            const dst = territories[st.outgoing.targetId];
            if (!dst) {
              st.outgoing = null;
              continue;
            }
            const waveSize = Math.min(3, st.troops, st.outgoing.remaining);
            st.troops -= waveSize;
            st.outgoing.remaining -= waveSize;
            st.outgoing.cooldown = 0.075;

            const dist = Math.max(24, Math.hypot(dst.x - st.x, dst.y - st.y));
            const midX = (st.x + dst.x) * 0.5;
            const midY = (st.y + dst.y) * 0.5;
            const nx = -(dst.y - st.y) / dist;
            const ny = (dst.x - st.x) / dist;
            const rushMult = st.owner === 1 && rushTimer > 0 ? 1.85 : 1;
            const sbMult = st.owner === 1 && speedBoostTimer > 0 ? 4 : 1;
            const speed = 175 * (replay.speedMult || 1) * rushMult * sbMult;

            for (let k = 0; k < waveSize; k++) {
              const offset = (k - (waveSize - 1) * 0.5) * 9;
              units.push({
                faction: st.owner,
                sx: st.x + nx * offset,
                sy: st.y + ny * offset,
                cx: midX + nx * offset * 1.4,
                cy: midY + ny * offset * 1.4,
                tx: dst.x,
                ty: dst.y,
                t: 0,
                tSpeed: speed / dist,
                targetId: dst.id,
                alive: true,
              });
            }
            if (st.outgoing.remaining <= 0 || st.troops <= 0) st.outgoing = null;
          }
        }
      }
    }

    for (let i = units.length - 1; i >= 0; i--) {
      const u = units[i];
      if (!u.alive) {
        units.splice(i, 1);
        continue;
      }
      const isEnemy = !areReplayAllies(u.faction, 1, replay.teamMap);
      const uMult = isEnemy && freezeTimer > 0 ? 0.15 : 1;
      u.t += u.tSpeed * uMult * stepDt;
      if (u.t >= 1) {
        const dst = territories[u.targetId];
        if (dst) {
          if (areReplayAllies(u.faction, dst.owner, replay.teamMap)) {
            dst.troops += 1;
          } else {
            const shieldActive = dst.owner === 1 && shieldTimer > 0;
            const dmgRoll = shieldActive ? 0.45 : 1;
            if (dst.troops > 0) {
              dst.troops = Math.max(0, dst.troops - dmgRoll);
            }
            if (dst.troops <= 0) {
              dst.owner = u.faction;
              dst.troops = 1;
              dst.outgoing = null;
              const c = getReplayFactionColors(u.faction, replay.paletteId, replay.factionCountries);
              blasts.push({ x: dst.x, y: dst.y, color: c.fill, age: 0, duration: 0.42 });
            }
          }
        }
        units.splice(i, 1);
      }
    }
  }

  if (clampedTarget === 0) {
    while (evCursor < pendingEvents.length && pendingEvents[evCursor].t === 0) {
      applyEvent(pendingEvents[evCursor]);
      evCursor++;
    }
  }

  for (const st of territories) {
    st.troops = Math.max(0, Math.round(st.troops));
  }

  let activeEventIdx = -1;
  for (let i = 0; i < replay.events.length; i++) {
    if (replay.events[i].t <= clampedTarget + 0.05) activeEventIdx = i;
    else break;
  }

  return {
    territories,
    units,
    blasts,
    freezeTimer,
    rushTimer,
    shieldTimer,
    speedBoostTimer,
    activeEventIdx,
  };
}

export function renderReplayCanvasFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
  replay: MatchReplayFile,
  frame: EvaluatedFrame,
  highlightedStepIdx: number,
  options?: {
    videoHudTime?: number;
    videoTotalDuration?: number;
    frameTimeSec?: number;
    showVictoryBanner?: boolean;
    isAr?: boolean;
    lang?: LangCode;
    zoomLevel?: number;
    panX?: number;
    panY?: number;
  }
): void {
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const st of replay.initialStates) {
    for (let i = 0; i < st.p.length; i += 2) {
      const px = st.p[i];
      const py = st.p[i + 1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    minX = Math.min(minX, st.x - 24);
    maxX = Math.max(maxX, st.x + 24);
    minY = Math.min(minY, st.y - 24);
    maxY = Math.max(maxY, st.y + 24);
  }
  const bw = Math.max(120, maxX - minX);
  const bh = Math.max(120, maxY - minY);
  const topPad = options?.videoHudTime !== undefined ? 54 : 34;
  const pad = 26;
  const fitScale = Math.min((w - pad * 2) / bw, (h - topPad - pad) / bh);
  const zoomLevel = Math.max(0.5, Math.min(3.0, options?.zoomLevel ?? 1.0));
  const scale = fitScale * zoomLevel;
  const maxPanX = Math.max(24, bw * scale * 0.48);
  const maxPanY = Math.max(24, bh * scale * 0.48);
  const clampedPanX = Math.max(-maxPanX, Math.min(maxPanX, options?.panX ?? 0));
  const clampedPanY = Math.max(-maxPanY, Math.min(maxPanY, options?.panY ?? 0));
  const ox = w * 0.5 - ((minX + maxX) * 0.5) * scale + clampedPanX;
  const oy = topPad + (h - topPad - pad) * 0.5 - ((minY + maxY) * 0.5) * scale + clampedPanY;
  const toSx = (lx: number) => ox + lx * scale;
  const toSy = (ly: number) => oy + ly * scale;

  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, '#E8F2FA');
  bgGrad.addColorStop(1, '#D3E3F0');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1;
  const gridStep = 48;
  for (let gx = gridStep; gx < w; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = gridStep; gy < h; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  for (let i = 0; i < replay.initialStates.length; i++) {
    const init = replay.initialStates[i];
    const live = frame.territories[i];
    const { fill } = getReplayFactionColors(live.owner, replay.paletteId, replay.factionCountries);

    if (init.p.length >= 6) {
      ctx.beginPath();
      ctx.moveTo(toSx(init.p[0]), toSy(init.p[1]));
      for (let k = 2; k < init.p.length; k += 2) {
        ctx.lineTo(toSx(init.p[k]), toSy(init.p[k + 1]));
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
    }
  }

  if (replay.portals) {
    for (const [ax, ay, bx, by] of replay.portals) {
      for (const [px, py] of [
        [ax, ay],
        [bx, by],
      ]) {
        ctx.beginPath();
        ctx.arc(toSx(px), toSy(py), Math.max(5, 8 * scale), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(139, 92, 246, 0.35)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#7C3AED';
        ctx.stroke();
      }
    }
  }

  const activeEv = highlightedStepIdx >= 0 ? replay.events[highlightedStepIdx] : undefined;
  if (activeEv) {
    if (activeEv.k === 'm') {
      const dst = frame.territories[activeEv.d];
      const { fill } = getReplayFactionColors(activeEv.f, replay.paletteId, replay.factionCountries);
      if (dst) {
        const dx = toSx(dst.x);
        const dy = toSy(dst.y);
        for (const sid of activeEv.s) {
          const src = frame.territories[sid];
          if (!src) continue;
          const sx = toSx(src.x);
          const sy = toSy(src.y);
          ctx.save();
          ctx.strokeStyle = '#0F172A';
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.globalAlpha = 0.25;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(dx, dy);
          ctx.stroke();

          ctx.globalAlpha = 0.95;
          ctx.strokeStyle = fill;
          ctx.lineWidth = 3.2;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(dx, dy);
          ctx.stroke();
          ctx.setLineDash([]);

          const ang = Math.atan2(dy - sy, dx - sx);
          const tipX = dx - Math.cos(ang) * 18;
          const tipY = dy - Math.sin(ang) * 18;
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.moveTo(tipX, tipY);
          ctx.lineTo(tipX - Math.cos(ang - 0.5) * 11, tipY - Math.sin(ang - 0.5) * 11);
          ctx.lineTo(tipX - Math.cos(ang + 0.5) * 11, tipY - Math.sin(ang + 0.5) * 11);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        ctx.beginPath();
        ctx.arc(dx, dy, 21, 0, Math.PI * 2);
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    } else if (activeEv.k === 'w') {
      for (const tid of activeEv.tgts) {
        const st = frame.territories[tid];
        if (!st) continue;
        ctx.beginPath();
        ctx.arc(toSx(st.x), toSy(st.y), 22, 0, Math.PI * 2);
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
  }

  for (const b of frame.blasts) {
    const p = Math.min(1, b.age / Math.max(0.1, b.duration));
    ctx.save();
    ctx.globalAlpha = 1 - p;
    ctx.beginPath();
    ctx.arc(toSx(b.x), toSy(b.y), 12 + p * 34, 0, Math.PI * 2);
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  const animTime = options?.videoHudTime ?? options?.frameTimeSec ?? 0;
  for (const u of frame.units) {
    const p = Math.max(0, Math.min(1, u.t));
    const inv = 1 - p;
    const lx = inv * inv * u.sx + 2 * inv * p * u.cx + p * p * u.tx;
    const ly = inv * inv * u.sy + 2 * inv * p * u.cy + p * p * u.ty;
    const sx = toSx(lx);
    const sy = toSy(ly);
    const { fill, dark } = getReplayFactionColors(u.faction, replay.paletteId, replay.factionCountries);

    if (u.faction === 1 && replay.ballSkinId) {
      const dx = 2 * inv * (u.cx - u.sx) + 2 * p * (u.tx - u.cx);
      const dy = 2 * inv * (u.cy - u.sy) + 2 * p * (u.ty - u.cy);
      const ang = Math.atan2(dy, dx);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      const drew = drawBallProjectileOnCanvas(ctx, Math.max(6, 7.2 * scale), animTime, replay.ballSkinId, fill, dark);
      ctx.restore();
      if (drew) continue;
    }

    ctx.beginPath();
    ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = dark;
    ctx.stroke();
  }

  for (let i = 0; i < frame.territories.length; i++) {
    const st = frame.territories[i];
    const init = replay.initialStates[i];
    const sx = toSx(st.x);
    const sy = toSy(st.y);
    const { dark } = getReplayFactionColors(st.owner, replay.paletteId, replay.factionCountries);

    const nodeR = init.c ? 16 : init.b ? 14 : 12;
    ctx.beginPath();
    ctx.arc(sx, sy, nodeR, 0, Math.PI * 2);
    ctx.fillStyle = st.owner === 0 ? '#FFFFFF' : dark;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = init.c ? '#FACC15' : '#FFFFFF';
    ctx.stroke();

    ctx.font = '700 10px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = st.owner === 0 ? '#1E293B' : '#FFFFFF';
    ctx.fillText(String(st.troops), sx, sy + 0.5);

    ctx.font = '700 9.5px ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillText(st.name, sx, sy + nodeR + 9);

    if (st.owner !== 0) {
      const isAlly = areReplayAllies(st.owner, 1, replay.teamMap);
      const battleLabels = getLocalizedBattleLabels(options?.lang ?? (options?.isAr ? 'ar' : 'en'));
      const word = isAlly ? battleLabels.friend : battleLabels.enemy;
      let minX = sx - 32;
      let maxX = sx + 32;
      let minY = sy - 32;
      let maxY = sy + 32;
      if (init.p.length >= 6) {
        minX = Infinity;
        maxX = -Infinity;
        minY = Infinity;
        maxY = -Infinity;
        for (let k = 0; k < init.p.length; k += 2) {
          const px = toSx(init.p[k]);
          const py = toSy(init.p[k + 1]);
          if (px < minX) minX = px;
          if (px > maxX) maxX = px;
          if (py < minY) minY = py;
          if (py > maxY) maxY = py;
        }
      }
      const polyW = Math.max(40, maxX - minX);
      const polyH = Math.max(36, maxY - minY);
      const fontSz = Math.round(Math.max(13, Math.min(26 * scale, polyW * 0.24, polyH * 0.26)));
      const topSpace = sy - nodeR - 4 - minY;
      const botSpace = maxY - (sy + nodeR + 18);
      const labelY =
        topSpace >= fontSz * 0.9
          ? minY + topSpace * 0.5
          : botSpace >= fontSz * 0.9
          ? sy + nodeR + 18 + botSpace * 0.5
          : sy - nodeR - fontSz * 0.6;

      ctx.save();
      ctx.font = `900 ${fontSz}px ui-sans-serif, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(4, fontSz * 0.25);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.94)';
      ctx.strokeText(word, (minX + maxX) * 0.5, labelY);
      ctx.lineWidth = Math.max(2, fontSz * 0.12);
      ctx.strokeStyle = isAlly ? '#059669' : '#DC2626';
      ctx.strokeText(word, (minX + maxX) * 0.5, labelY);
      ctx.fillStyle = isAlly ? '#ECFDF5' : '#FEF2F2';
      ctx.fillText(word, (minX + maxX) * 0.5, labelY);
      ctx.restore();
    }
  }

  // Video Export HUD overlay bar
  if (options?.videoHudTime !== undefined && options.videoTotalDuration !== undefined) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.fillRect(0, 0, w, 44);
    ctx.font = '700 15px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`LEGENDARY STATES · ${replay.mapLabel} · Rank ${replay.rank}`, 16, 22);

    ctx.font = '700 13px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#38BDF8';
    ctx.fillText(
      `${formatReplayTimestamp(options.videoHudTime)} / ${formatReplayTimestamp(options.videoTotalDuration)}`,
      w - 16,
      22
    );

    if (options.showVictoryBanner) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(w * 0.25, h * 0.41, w * 0.5, 76);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.strokeRect(w * 0.25, h * 0.41, w * 0.5, 76);
      ctx.font = '800 26px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FACC15';
      ctx.fillText(options.isAr ? `انتصار · التقييم ${replay.rank}` : `VICTORY · RANK ${replay.rank}`, w * 0.5, h * 0.41 + 38);
    }
  }

  ctx.restore();
}

interface ReplaySimCursor {
  tCur: number;
  evCursor: number;
  territories: SimTerritory[];
  units: SimUnit[];
  blasts: SimBlast[];
  freezeTimer: number;
  rushTimer: number;
  shieldTimer: number;
  speedBoostTimer: number;
}

function createReplaySimCursor(replay: MatchReplayFile): ReplaySimCursor {
  return {
    tCur: 0,
    evCursor: 0,
    territories: replay.initialStates.map((st) => ({
      id: st.id,
      name: st.name,
      x: st.x,
      y: st.y,
      owner: st.o,
      troops: st.t,
      regenTimer: 0,
      outgoing: null,
    })),
    units: [],
    blasts: [],
    freezeTimer: 0,
    rushTimer: 0,
    shieldTimer: 0,
    speedBoostTimer: 0,
  };
}

function advanceReplaySimCursor(replay: MatchReplayFile, cursor: ReplaySimCursor, targetTime: number): EvaluatedFrame {
  const totalDur = getReplayTotalDuration(replay);
  const clampedTarget = Math.max(cursor.tCur, Math.min(targetTime, totalDur));

  const applyEvent = (ev: ReplayEvent) => {
    if (ev.k === 'm') {
      const dst = cursor.territories[ev.d];
      if (!dst) return;
      for (const sid of ev.s) {
        const src = cursor.territories[sid];
        if (!src || src.id === dst.id) continue;
        if (src.owner === ev.f && src.troops > 0) {
          src.outgoing = {
            targetId: dst.id,
            faction: ev.f,
            remaining: src.troops,
            cooldown: 0,
          };
        }
      }
      return;
    }

    if (ev.k === 'p') {
      if (ev.p === 'freeze') {
        if (ev.me) cursor.freezeTimer = 5;
      } else if (ev.p === 'rush') {
        if (ev.me) cursor.rushTimer = 8;
      } else if (ev.p === 'shield') {
        if (ev.me) cursor.shieldTimer = 10;
      } else if (ev.p === 'sabotage') {
        for (const st of cursor.territories) {
          if (st.owner === 0) continue;
          const hit = ev.me
            ? !areReplayAllies(st.owner, 1, replay.teamMap)
            : areReplayAllies(st.owner, 1, replay.teamMap);
          if (hit) {
            st.troops = Math.max(1, Math.floor(st.troops * 0.7));
            cursor.blasts.push({ x: st.x, y: st.y, color: '#EF4444', age: 0, duration: 0.65 });
          }
        }
      }
      return;
    }

    if (ev.w === 'speed_boost') {
      cursor.speedBoostTimer = 10;
      for (const st of cursor.territories) {
        if (st.owner === 1) cursor.blasts.push({ x: st.x, y: st.y, color: '#F59E0B', age: 0, duration: 0.75 });
      }
    } else if (ev.w === 'blizzard') {
      cursor.freezeTimer = Math.max(cursor.freezeTimer, 7);
      for (const st of cursor.territories) {
        if (st.owner !== 0 && !areReplayAllies(st.owner, 1, replay.teamMap)) {
          cursor.blasts.push({ x: st.x, y: st.y, color: '#38BDF8', age: 0, duration: 0.75 });
        }
      }
    } else if (ev.w === 'troop_surge') {
      for (const tid of ev.tgts) {
        const st = cursor.territories[tid];
        if (st) {
          st.troops = Math.min(999, Math.max(3, st.troops * 3));
          cursor.blasts.push({ x: st.x, y: st.y, color: '#22C55E', age: 0, duration: 0.85 });
        }
      }
    } else if (ev.w === 'thunderbolt' || ev.w === 'triple_missile') {
      const color = ev.w === 'thunderbolt' ? '#38BDF8' : '#F97316';
      for (const tid of ev.tgts) {
        const st = cursor.territories[tid];
        if (st) {
          st.owner = 1;
          st.troops = Math.max(14, Math.min(36, Math.ceil(st.troops * 0.6) + 10));
          st.outgoing = null;
          cursor.blasts.push({ x: st.x, y: st.y, color, age: 0, duration: 0.8 });
        }
      }
    } else if (ev.w === 'mega_nuke' || ev.w === 'wmd_nuke') {
      for (const tid of ev.tgts) {
        const st = cursor.territories[tid];
        if (st) {
          st.owner = 1;
          st.troops = ev.w === 'wmd_nuke' ? 15 : 16;
          st.outgoing = null;
          cursor.blasts.push({ x: st.x, y: st.y, color: '#EF4444', age: 0, duration: 1.1 });
        }
      }
    }
  };

  while (cursor.evCursor < replay.events.length && replay.events[cursor.evCursor].t <= cursor.tCur + 1e-4) {
    applyEvent(replay.events[cursor.evCursor]);
    cursor.evCursor++;
  }

  const dt = 1 / 30;
  let guard = 0;
  while (cursor.tCur < clampedTarget - 1e-4 && guard < 180) {
    guard++;
    const stepDt = Math.min(dt, clampedTarget - cursor.tCur);
    cursor.tCur += stepDt;

    while (cursor.evCursor < replay.events.length && replay.events[cursor.evCursor].t <= cursor.tCur + 1e-4) {
      applyEvent(replay.events[cursor.evCursor]);
      cursor.evCursor++;
    }

    if (cursor.freezeTimer > 0) cursor.freezeTimer = Math.max(0, cursor.freezeTimer - stepDt);
    if (cursor.rushTimer > 0) cursor.rushTimer = Math.max(0, cursor.rushTimer - stepDt);
    if (cursor.shieldTimer > 0) cursor.shieldTimer = Math.max(0, cursor.shieldTimer - stepDt);
    if (cursor.speedBoostTimer > 0) cursor.speedBoostTimer = Math.max(0, cursor.speedBoostTimer - stepDt);

    for (let i = cursor.blasts.length - 1; i >= 0; i--) {
      cursor.blasts[i].age += stepDt;
      if (cursor.blasts[i].age >= cursor.blasts[i].duration) cursor.blasts.splice(i, 1);
    }

    for (const st of cursor.territories) {
      if (st.owner !== 0) {
        const isFrozen = cursor.freezeTimer > 0 && !areReplayAllies(st.owner, 1, replay.teamMap);
        if (!isFrozen && st.troops < 99) {
          st.regenTimer += stepDt;
          if (st.regenTimer >= Math.max(0.25, replay.regenInterval || 0.8)) {
            st.regenTimer = 0;
            st.troops += 1;
          }
        }
      }

      if (st.outgoing) {
        if (st.outgoing.faction !== st.owner || st.troops <= 0 || st.outgoing.remaining <= 0) {
          st.outgoing = null;
        } else {
          st.outgoing.cooldown -= stepDt;
          if (st.outgoing.cooldown <= 0) {
            const dst = cursor.territories[st.outgoing.targetId];
            if (!dst) {
              st.outgoing = null;
              continue;
            }
            const waveSize = Math.min(3, st.troops, st.outgoing.remaining);
            st.troops -= waveSize;
            st.outgoing.remaining -= waveSize;
            st.outgoing.cooldown = 0.075;

            const dist = Math.max(24, Math.hypot(dst.x - st.x, dst.y - st.y));
            const midX = (st.x + dst.x) * 0.5;
            const midY = (st.y + dst.y) * 0.5;
            const nx = -(dst.y - st.y) / dist;
            const ny = (dst.x - st.x) / dist;
            const rushMult = st.owner === 1 && cursor.rushTimer > 0 ? 1.85 : 1;
            const sbMult = st.owner === 1 && cursor.speedBoostTimer > 0 ? 4 : 1;
            const speed = 175 * (replay.speedMult || 1) * rushMult * sbMult;

            for (let k = 0; k < waveSize; k++) {
              const offset = (k - (waveSize - 1) * 0.5) * 9;
              cursor.units.push({
                faction: st.owner,
                sx: st.x + nx * offset,
                sy: st.y + ny * offset,
                cx: midX + nx * offset * 1.4,
                cy: midY + ny * offset * 1.4,
                tx: dst.x,
                ty: dst.y,
                t: 0,
                tSpeed: speed / dist,
                targetId: dst.id,
                alive: true,
              });
            }
            if (st.outgoing.remaining <= 0 || st.troops <= 0) st.outgoing = null;
          }
        }
      }
    }

    for (let i = cursor.units.length - 1; i >= 0; i--) {
      const u = cursor.units[i];
      if (!u.alive) {
        cursor.units.splice(i, 1);
        continue;
      }
      const isEnemy = !areReplayAllies(u.faction, 1, replay.teamMap);
      const uMult = isEnemy && cursor.freezeTimer > 0 ? 0.15 : 1;
      u.t += u.tSpeed * uMult * stepDt;
      if (u.t >= 1) {
        const dst = cursor.territories[u.targetId];
        if (dst) {
          if (areReplayAllies(u.faction, dst.owner, replay.teamMap)) {
            dst.troops += 1;
          } else {
            const shieldActive = dst.owner === 1 && cursor.shieldTimer > 0;
            const dmgRoll = shieldActive ? 0.45 : 1;
            if (dst.troops > 0) {
              dst.troops = Math.max(0, dst.troops - dmgRoll);
            }
            if (dst.troops <= 0) {
              dst.owner = u.faction;
              dst.troops = 1;
              dst.outgoing = null;
              const c = getReplayFactionColors(u.faction, replay.paletteId, replay.factionCountries);
              cursor.blasts.push({ x: dst.x, y: dst.y, color: c.fill, age: 0, duration: 0.42 });
            }
          }
        }
        cursor.units.splice(i, 1);
      }
    }
  }

  let activeEventIdx = -1;
  for (let i = 0; i < replay.events.length; i++) {
    if (replay.events[i].t <= clampedTarget + 0.05) activeEventIdx = i;
    else break;
  }

  return {
    territories: cursor.territories.map((t) => ({ ...t, troops: Math.max(0, Math.round(t.troops)) })),
    units: cursor.units,
    blasts: cursor.blasts,
    freezeTimer: cursor.freezeTimer,
    rushTimer: cursor.rushTimer,
    shieldTimer: cursor.shieldTimer,
    speedBoostTimer: cursor.speedBoostTimer,
    activeEventIdx,
  };
}

export interface ExportVideoResultSuccess {
  ok: true;
  filename: string;
  blob: Blob;
  mimeType: string;
  durationSec: number;
}

export async function exportReplayAsVideo(
  replay: MatchReplayFile,
  isAr: boolean,
  onProgress: (pct: number) => void,
  abortSignal?: { cancelled: boolean },
  options?: { speedMultiplier?: 1 | 2; autoDownload?: boolean }
): Promise<ExportVideoResultSuccess | { ok: false; cancelled?: boolean; error: string }> {
  if (typeof document === 'undefined') {
    return { ok: false, error: 'Video export requires a browser environment.' };
  }

  preloadAllBallSkinImages();
  const equippedBall = getBallSkinDef(replay.ballSkinId);
  if (equippedBall?.imageUrl) {
    getBallSkinImage(equippedBall.imageUrl);
    await new Promise((r) => window.setTimeout(r, 180));
  }

  const totalDur = getReplayTotalDuration(replay);
  const recordSpeed: 1 | 2 = options?.speedMultiplier ?? 1;
  const autoDownload = options?.autoDownload !== false;
  const safeMap =
    replay.mapLabel
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06ff]+/gi, '-')
      .replace(/^-|-$/g, '') || 'match';

  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { ok: false, error: 'Canvas 2D context unavailable.' };
  }

  const canRecord =
    typeof MediaRecorder !== 'undefined' && typeof canvas.captureStream === 'function';

  if (canRecord) {
    const mimeCandidates = [
      'video/mp4;codecs=avc1.42E01E',
      'video/mp4',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
    const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
    const filename = `legendary-states-${safeMap}-${replay.rank}.${ext}`;

    const fps = 24;
    const frameIntervalMs = 1000 / fps;
    const outroHoldSec = 1.5;
    const simWallDurationSec = totalDur / recordSpeed;
    const totalExportSec = simWallDurationSec + outroHoldSec;
    const totalFrames = Math.max(fps, Math.ceil(totalExportSec * fps));

    // Paint frame 0 before starting stream capture so the initial keyframe is crisp
    const cursor = createReplaySimCursor(replay);
    const initialFrame = advanceReplaySimCursor(replay, cursor, 0);
    renderReplayCanvasFrame(ctx, 960, 600, 1, replay, initialFrame, initialFrame.activeEventIdx, {
      videoHudTime: 0,
      videoTotalDuration: totalDur,
      showVictoryBanner: false,
      isAr,
      lang: isAr ? 'ar' : 'en',
    });

    const stream = canvas.captureStream(fps);
    const videoTrack = stream.getVideoTracks()[0] as (MediaStreamTrack & { requestFrame?: () => void }) | undefined;
    const chunks: BlobPart[] = [];
    let recorder: MediaRecorder;
    try {
      recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2_800_000 })
        : new MediaRecorder(stream);
    } catch {
      recorder = new MediaRecorder(stream);
    }

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const donePromise = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
      recorder.onerror = () => reject(new Error('MediaRecorder encoding failed.'));
    });

    // Deterministic fixed-timestep frame pump guarantees full match duration without 3-second truncation
    recorder.start(250);
    const startPerf = performance.now();

    for (let fIdx = 0; fIdx <= totalFrames; fIdx++) {
      if (abortSignal?.cancelled) break;

      const simTime = Math.min(totalDur, (fIdx / fps) * recordSpeed);
      const showBanner = simTime >= totalDur - 1e-3 && fIdx / fps >= simWallDurationSec;
      const frame = advanceReplaySimCursor(replay, cursor, simTime);
      renderReplayCanvasFrame(ctx, 960, 600, 1, replay, frame, frame.activeEventIdx, {
        videoHudTime: simTime,
        videoTotalDuration: totalDur,
        showVictoryBanner: showBanner,
        isAr,
        lang: isAr ? 'ar' : 'en',
      });
      videoTrack?.requestFrame?.();

      onProgress(Math.min(99, Math.round((fIdx / totalFrames) * 100)));

      const nextTargetPerf = startPerf + (fIdx + 1) * frameIntervalMs;
      const waitMs = Math.max(4, nextTargetPerf - performance.now());
      await new Promise((r) => window.setTimeout(r, waitMs));
    }

    try {
      if (recorder.state === 'recording') {
        recorder.requestData?.();
        await new Promise((r) => window.setTimeout(r, 120));
        recorder.stop();
      }
    } catch {
      // ignore stop race
    }
    stream.getTracks().forEach((tr) => tr.stop());

    if (abortSignal?.cancelled) {
      return { ok: false, cancelled: true, error: 'Cancelled' };
    }

    try {
      const blob = await donePromise;
      if (blob.size > 0) {
        onProgress(100);
        if (autoDownload) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.setTimeout(() => URL.revokeObjectURL(url), 2500);
        }
        return {
          ok: true,
          filename,
          blob,
          mimeType: mimeType || 'video/webm',
          durationSec: Math.round(totalExportSec),
        };
      }
    } catch {
      // Fall through to standalone visual HTML5 snapshot fallback if MediaRecorder yields 0 bytes
    }
  }

  const frame = evaluateReplayAtTime(replay, totalDur);
  renderReplayCanvasFrame(ctx, 960, 600, 1, replay, frame, frame.activeEventIdx, {
    videoHudTime: totalDur,
    videoTotalDuration: totalDur,
    showVictoryBanner: true,
    isAr,
    lang: isAr ? 'ar' : 'en',
  });
  const posterDataUrl = canvas.toDataURL('image/png');
  const htmlPlayer = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Legendary States Replay - ${replay.mapLabel}</title><style>body{margin:0;background:#0f172a;color:#f8fafc;font-family:system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;padding:16px}img{max-width:100%;border-radius:16px;border:2px solid #38bdf8;box-shadow:0 20px 50px rgba(0,0,0,.5)}h1{font-size:18px;margin:12px 0 4px}p{font-size:13px;color:#94a3b8;margin:0}</style></head><body><img src="${posterDataUrl}" alt="Replay"/><h1>Legendary States · ${replay.mapLabel} (Rank ${replay.rank})</h1><p>${replay.events.length} Conquest Steps · ${Math.round(totalDur)}s</p></body></html>`;
  const htmlBlob = new Blob([htmlPlayer], { type: 'text/html' });
  const filename = `legendary-states-${safeMap}-${replay.rank}.html`;
  if (autoDownload) {
    const htmlUrl = URL.createObjectURL(htmlBlob);
    const a = document.createElement('a');
    a.href = htmlUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(htmlUrl), 1500);
  }
  onProgress(100);
  return { ok: true, filename, blob: htmlBlob, mimeType: 'text/html', durationSec: Math.round(totalDur) };
}
