import React from 'react';
import type { BallSkinDef } from './profile';

interface BallSkinPreviewProps {
  skin: BallSkinDef;
  sizeClass?: string;
}

export const BallSkinPreview: React.FC<BallSkinPreviewProps> = ({ skin, sizeClass = 'w-14 h-14' }) => {
  if (skin.imageUrl) {
    return (
      <div
        className={`relative ${sizeClass} rounded-2xl flex items-center justify-center shrink-0 overflow-hidden bg-slate-950 border border-white/20 shadow-md`}
        style={{ boxShadow: `0 0 18px ${skin.glowHex}55` }}
      >
        <img
          src={skin.imageUrl}
          alt={skin.nameEn}
          loading="lazy"
          className="w-[90%] h-[90%] object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
        />
      </div>
    );
  }

  // Procedural 3D SVG for Mythic (#11-15) and Legendary (#16-20) Orbs
  const gradId = `ball_grad_${skin.id}`;
  const auraId = `ball_aura_${skin.id}`;

  return (
    <div
      className={`relative ${sizeClass} rounded-2xl flex items-center justify-center shrink-0 overflow-hidden bg-slate-950 border border-white/25 shadow-md`}
      style={{ boxShadow: `0 0 20px ${skin.glowHex}77` }}
    >
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <defs>
          <radialGradient id={auraId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={skin.secondaryHex} stopOpacity="0.65" />
            <stop offset="70%" stopColor={skin.glowHex} stopOpacity="0.3" />
            <stop offset="100%" stopColor={skin.glowHex} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={gradId} cx="35%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="28%" stopColor={skin.secondaryHex} />
            <stop offset="72%" stopColor={skin.primaryHex} />
            <stop offset="100%" stopColor={skin.glowHex} />
          </radialGradient>
        </defs>

        <circle cx="40" cy="40" r="36" fill={`url(#${auraId})`} />

        {/* Orbital rings */}
        <ellipse
          cx="40"
          cy="40"
          rx="31"
          ry="12"
          transform="rotate(-24 40 40)"
          fill="none"
          stroke={skin.secondaryHex}
          strokeWidth="2.2"
          strokeOpacity="0.8"
        />
        {skin.rarity === 'legendary' && (
          <ellipse
            cx="40"
            cy="40"
            rx="32"
            ry="13"
            transform="rotate(32 40 40)"
            fill="none"
            stroke="#FEF08A"
            strokeWidth="2"
            strokeOpacity="0.85"
          />
        )}

        {/* Main 3D Core Sphere */}
        <circle
          cx="40"
          cy="40"
          r="21"
          fill={`url(#${gradId})`}
          stroke={skin.rarity === 'legendary' ? '#FEF08A' : skin.secondaryHex}
          strokeWidth="2"
        />

        {/* Specular highlight */}
        <ellipse
          cx="33"
          cy="31"
          rx="7"
          ry="3.6"
          transform="rotate(-28 33 31)"
          fill="rgba(255,255,255,0.75)"
        />

        {/* Crown/Sparkle accents for Legendary */}
        {skin.rarity === 'legendary' && (
          <>
            <polygon points="40,8 43,15 50,15 44,19 46,26 40,22 34,26 36,19 30,15 37,15" fill="#FEF08A" />
            <circle cx="17" cy="24" r="2.2" fill="#FFFFFF" />
            <circle cx="64" cy="54" r="2.2" fill="#FFFFFF" />
            <circle cx="62" cy="20" r="1.8" fill={skin.secondaryHex} />
          </>
        )}
      </svg>
    </div>
  );
};
