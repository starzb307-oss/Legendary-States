import React, { useEffect, useState } from 'react';
import {
  AVATAR_FRAMES,
  GLOBAL_RANK_BADGE_IMAGE,
  LEADERBOARD_BADGE_TIERS,
  resolveAvatarPreset,
  resolveLegendaryImageAvatar,
  type AvatarFrameId,
  type AvatarPreset,
  type LeaderboardBadgeTierId,
} from './profile';

interface AvatarEmblemProps {
  avatarId: string;
  customAvatarDataUrl?: string | null;
  frameId: AvatarFrameId;
  sizeClass?: string;
  alt?: string;
}

export const AvatarEmblem: React.FC<AvatarEmblemProps> = ({
  avatarId,
  frameId,
  sizeClass = 'w-11 h-11',
  alt = 'Player Tactical Emblem',
}) => {
  const frame = AVATAR_FRAMES.find((f) => f.id === frameId) ?? AVATAR_FRAMES[0];
  const preset = resolveAvatarPreset(avatarId);
  const legImg = resolveLegendaryImageAvatar(avatarId);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarId]);

  return (
    <div
      aria-label={alt}
      className={`relative rounded-2xl p-[3px] shrink-0 ${frame.ringStyle} ${sizeClass}`}
    >
      {/* Corner facet highlights for Crystal & Diamond frames */}
      {frameId === 'crystal' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 -right-1 w-2.5 h-2.5 rotate-45 bg-cyan-200 border border-white/80 shadow-xs"
        />
      )}
      {frameId === 'diamond' && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-amber-200 border border-white shadow-xs"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-sky-200 border border-white shadow-xs"
          />
        </>
      )}

      <div
        className="relative w-full h-full rounded-[13px] overflow-hidden flex items-center justify-center border border-white/45 shadow-inner"
        style={{
          background: legImg
            ? `linear-gradient(135deg, ${legImg.accentFrom}, ${legImg.accentTo})`
            : `radial-gradient(circle at 30% 25%, ${preset.bgTo}, ${preset.bgFrom} 85%)`,
          boxShadow: 'inset 0 2px 6px rgba(255,255,255,0.35), inset 0 -4px 8px rgba(0,0,0,0.45)',
        }}
      >
        {/* 3D Top Glass Specular Arc */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1/3 -left-1/4 w-[150%] h-[75%] rounded-full bg-gradient-to-b from-white/30 to-transparent z-20"
        />
        {legImg && !imgFailed ? (
          <img
            src={legImg.imageUrl}
            alt={alt || legImg.nameEn}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="relative z-10 w-full h-full object-cover"
          />
        ) : (
          <EmblemSvg3D preset={preset} />
        )}
      </div>
    </div>
  );
};

function EmblemSvg3D({ preset }: { preset: AvatarPreset }) {
  const { category, shapeIdx, accent, rimHighlight } = preset;

  if (category === 'diamond_shield') {
    return (
      <svg viewBox="0 0 48 48" className="relative z-10 w-[82%] h-[82%] drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)]" aria-hidden="true">
        <defs>
          <linearGradient id={`sh_${preset.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={rimHighlight} />
            <stop offset="55%" stopColor={accent} />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        {/* 3D Shield Shell (10 distinct faceted silhouettes) */}
        {shapeIdx % 2 === 0 ? (
          <path
            d="M24 5 L40 11 V23 C40 32, 32 39, 24 43 C16 39, 8 32, 8 23 V11 Z"
            fill={`url(#sh_${preset.id})`}
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        ) : (
          <polygon
            points="24,4 39,14 35,34 24,44 13,34 9,14"
            fill={`url(#sh_${preset.id})`}
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        )}
        {/* Bevel Left-Half 3D Facet Shadow */}
        <path
          d="M24 7 V41 C17 37, 11 31, 11 23 V12.5 Z"
          fill="#0F172A"
          fillOpacity="0.22"
        />
        {/* Inner Faceless Core Motif */}
        {renderCoreMotif(shapeIdx, '#FFFFFF')}
      </svg>
    );
  }

  // Heraldic & Elemental 3D Crests (#1..#50)
  return (
    <svg viewBox="0 0 48 48" className="relative z-10 w-[80%] h-[80%] drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)]" aria-hidden="true">
      {/* 3D Beveled Outer Backing Ring */}
      <polygon
        points="24,4 42,14 42,34 24,44 6,34 6,14"
        fill="#0F172A"
        fillOpacity="0.24"
        stroke={rimHighlight}
        strokeOpacity="0.4"
        strokeWidth="1.2"
      />
      {renderHeraldicShape(shapeIdx, accent, rimHighlight)}
    </svg>
  );
}

function renderCoreMotif(shapeIdx: number, color: string) {
  switch (shapeIdx % 10) {
    case 0: // Diamond Aegis
      return <polygon points="24,13 32,23 24,33 16,23" fill={color} fillOpacity="0.92" />;
    case 1: // Faceted Kite
      return <polygon points="24,11 30,22 24,36 18,22" fill={color} fillOpacity="0.92" />;
    case 2: // Obsidian Buckler
      return (
        <>
          <circle cx="24" cy="23" r="8" fill="none" stroke={color} strokeWidth="2.4" />
          <polygon points="24,17 28,23 24,29 20,23" fill={color} />
        </>
      );
    case 3: // Prism Heater
      return <polygon points="24,12 28,20 36,23 28,26 24,34 20,26 12,23 20,20" fill={color} />;
    case 4: // Royal Tower Plate
      return <path d="M18 33 V19 H15 V14 H20 V17 H28 V14 H33 V19 H30 V33 Z" fill={color} />;
    case 5: // Crescent Fortress
      return <path d="M28 14 C21 15, 16 19, 16 24 C16 29, 21 33, 28 34 C23 32, 21 28, 21 24 C21 20, 23 16, 28 14 Z" fill={color} />;
    case 6: // Starforge Shield
      return <polygon points="24,12 27,20 34,20 28,25 30,33 24,28 18,33 20,25 14,20 21,20" fill={color} />;
    case 7: // Vortex Barrier
      return (
        <>
          <polygon points="24,13 33,23 24,33 15,23" fill="none" stroke={color} strokeWidth="2.2" />
          <circle cx="24" cy="23" r="3.5" fill={color} />
        </>
      );
    case 8: // Monolith Crest
      return <polygon points="24,11 30,17 28,34 20,34 18,17" fill={color} />;
    default: // Zenith Bulwark
      return (
        <>
          <path d="M16 19 L24 12 L32 19 L29 22 L24 17 L19 22 Z" fill={color} />
          <path d="M16 28 L24 21 L32 28 L29 31 L24 26 L19 31 Z" fill={color} />
        </>
      );
  }
}

function renderHeraldicShape(shapeIdx: number, accent: string, highlight: string) {
  switch (shapeIdx % 10) {
    case 0: // Hex Bastion
      return (
        <>
          <polygon points="24,7 38,15 38,33 24,41 10,33 10,15" fill={accent} stroke={highlight} strokeWidth="1.6" />
          <polygon points="24,15 31,19 31,29 24,33 17,29 17,19" fill="#0F172A" fillOpacity="0.28" />
          <polygon points="24,17 27,22 32,24 27,26 24,31 21,26 16,24 21,22" fill="#FFFFFF" />
        </>
      );
    case 1: // Crescent Star
      return (
        <>
          <path
            d="M29 9 C18 10, 11 17, 11 24 C11 31, 18 38, 29 39 C22 36, 19 31, 19 24 C19 17, 22 12, 29 9 Z"
            fill={accent}
          />
          <polygon points="32,16 34.4,21.5 40,24 34.4,26.5 32,32 29.6,26.5 24,24 29.6,21.5" fill="#FFFFFF" />
        </>
      );
    case 2: // Sovereign Crown
      return (
        <>
          <path
            d="M9 33 L7 16 L17 23 L24 11 L31 23 L41 16 L39 33 Z"
            fill={accent}
            stroke={highlight}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect x="10" y="35" width="28" height="4" rx="2" fill={highlight} />
        </>
      );
    case 3: // Prism Starburst
      return (
        <>
          <polygon points="24,6 29.5,18.5 42,24 29.5,29.5 24,42 18.5,29.5 6,24 18.5,18.5" fill={accent} stroke={highlight} strokeWidth="1.4" />
          <polygon points="24,14 30,24 24,34 18,24" fill="#FFFFFF" fillOpacity="0.55" />
        </>
      );
    case 4: // Twin Sabers
      return (
        <>
          <path d="M11 37 L33 11 L37 15 L15 41 Z" fill={accent} />
          <path d="M37 37 L15 11 L11 15 L33 41 Z" fill={accent} />
          <polygon points="24,18 30,24 24,30 18,24" fill="#FFFFFF" />
        </>
      );
    case 5: // Citadel Spire
      return (
        <>
          <path d="M14 39 V18 H10 V11 H16 V15 H21 V9 H27 V15 H32 V11 H38 V18 H34 V39 Z" fill={accent} stroke={highlight} strokeWidth="1.4" />
          <rect x="21" y="25" width="6" height="14" rx="2" fill="#0F172A" fillOpacity="0.35" />
        </>
      );
    case 6: // Solar Phoenix (Faceless flame crest)
      return (
        <>
          <path d="M24 7 C29 14, 38 16, 41 12 C38 22, 34 28, 28 31 L24 41 L20 31 C14 28, 10 22, 7 12 C10 16, 19 14, 24 7 Z" fill={accent} />
          <polygon points="24,16 28,25 24,33 20,25" fill="#FFFFFF" fillOpacity="0.55" />
        </>
      );
    case 7: // Quantum Reactor
      return (
        <>
          <ellipse cx="24" cy="24" rx="17" ry="6.5" fill="none" stroke={accent} strokeWidth="2.4" />
          <ellipse cx="24" cy="24" rx="17" ry="6.5" fill="none" stroke={accent} strokeWidth="2.4" transform="rotate(60 24 24)" />
          <ellipse cx="24" cy="24" rx="17" ry="6.5" fill="none" stroke={accent} strokeWidth="2.4" transform="rotate(120 24 24)" />
          <circle cx="24" cy="24" r="4.5" fill="#FFFFFF" />
        </>
      );
    case 8: // Vanguard Wings
      return (
        <>
          <path d="M24 12 L29 18 L41 12 L34 24 L40 31 L27 29 L24 39 L21 29 L8 31 L14 24 L7 12 L19 18 Z" fill={accent} />
          <polygon points="24,16 28,24 24,32 20,24" fill="#FFFFFF" fillOpacity="0.5" />
        </>
      );
    default: // Apex Chevron
      return (
        <>
          <path d="M10 25 L24 11 L38 25 L34 29 L24 19 L14 29 Z" fill={accent} />
          <path d="M13 35 L24 24 L35 35 L31 39 L24 32 L17 39 Z" fill={highlight} />
        </>
      );
  }
}

export const LeaderboardRankBadge: React.FC<{
  tier: LeaderboardBadgeTierId;
  count?: number;
  size?: 'sm' | 'md';
}> = ({ tier, count, size = 'sm' }) => {
  const meta = LEADERBOARD_BADGE_TIERS.find((t) => t.id === tier) ?? LEADERBOARD_BADGE_TIERS[5];
  const dim = size === 'md' ? 'w-7 h-7' : 'w-5 h-5';
  return (
    <span
      className="inline-flex items-center gap-1 shrink-0"
      title={`${meta.nameEn} (${meta.rankRange})`}
    >
      <span
        className={`relative ${dim} inline-flex items-center justify-center rounded-lg border shadow-xs`}
        style={{
          background: `linear-gradient(135deg, ${meta.gradientFrom}, ${meta.gradientTo})`,
          borderColor: meta.borderHex,
        }}
      >
        <svg viewBox="0 0 24 24" className="w-[74%] h-[74%]" aria-hidden="true">
          <polygon points="12,2 20,9 17,21 7,21 4,9" fill="#FFFFFF" fillOpacity="0.9" />
          <polygon points="12,5 16,10 12,18 8,10" fill={meta.gradientTo} fillOpacity="0.55" />
        </svg>
      </span>
      {typeof count === 'number' && (
        <span className="text-[11px] font-display font-bold text-slate-800 tabular-nums">
          ×{count}
        </span>
      )}
    </span>
  );
};

export const DynamicGlobalRankBadge: React.FC<{
  rank: number;
  score?: number;
  isAr?: boolean;
}> = ({ rank, score, isAr = false }) => {
  const [imgErr, setImgErr] = useState(false);
  const safeRank = Math.max(1, Math.floor(rank || 1));

  return (
    <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1B4F72] to-[#312E81] text-white border border-amber-300/40 shadow-md">
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative w-14 h-14 shrink-0 rounded-full p-[2px] bg-gradient-to-br from-amber-200 via-yellow-400 to-amber-600 shadow-[0_0_18px_rgba(250,204,21,0.45)]">
          <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 flex items-center justify-center">
            {!imgErr ? (
              <img
                src={GLOBAL_RANK_BADGE_IMAGE}
                alt={`Global Rank #${safeRank}`}
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-display font-bold text-base text-amber-300">#{safeRank}</span>
            )}
          </div>
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 text-slate-950 font-display font-bold text-[10px] border border-white shadow tabular-nums whitespace-nowrap">
            #{safeRank}
          </span>
        </div>
        <div className="min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
            {isAr ? 'وسام الترتيب العالمي الديناميكي' : 'Dynamic Global Rank Badge'}
          </div>
          <div className="font-display font-bold text-sm sm:text-base text-white truncate tabular-nums">
            {isAr ? `المركز العالمي #${safeRank}` : `Global Rank #${safeRank}`}
          </div>
          {typeof score === 'number' && (
            <div className="text-[11px] font-semibold text-sky-100 tabular-nums">
              {isAr ? `نقاط التصنيف: ${score.toLocaleString()}` : `Rank Score: ${score.toLocaleString()} pts`}
            </div>
          )}
        </div>
      </div>
      <div className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/25 font-display font-bold text-sm text-amber-200 tabular-nums shrink-0">
        #{safeRank}
      </div>
    </div>
  );
};
