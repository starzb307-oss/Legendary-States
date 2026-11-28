import { BALL_SKINS_CATALOG, getBallSkinDef, type BallSkinDef } from './profile';

const ballImgCache = new Map<string, HTMLImageElement>();
let preloadedAll = false;

export function getBallSkinImage(url: string): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  let img = ballImgCache.get(url);
  if (!img) {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = url;
    ballImgCache.set(url, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export function preloadAllBallSkinImages(): void {
  if (preloadedAll || typeof Image === 'undefined') return;
  preloadedAll = true;
  for (const skin of BALL_SKINS_CATALOG) {
    if (skin.imageUrl) {
      getBallSkinImage(skin.imageUrl);
    }
  }
}

/**
 * Draws any of the 20 Ball & Projectile Skins (cutouts 1-10 or procedural Mythic/Legendary 11-20)
 * at (0, 0) in the caller's already-transformed Canvas 2D context (facing +X direction).
 */
export function drawBallProjectileOnCanvas(
  ctx: CanvasRenderingContext2D,
  radius: number,
  timeSec: number,
  skinId: string | null | undefined,
  fallbackFill: string,
  fallbackTip: string
): boolean {
  const skin: BallSkinDef | undefined = getBallSkinDef(skinId);
  if (!skin) return false;

  const r = Math.max(4, radius);

  // 1. Directional VFX Trail behind the projectile (facing -X)
  ctx.save();
  switch (skin.vfx) {
    case 'plasma':
    case 'plasma_3d':
    case 'electric_arc':
    case 'diamond_lightning': {
      const trailGrad = ctx.createLinearGradient(-r * 2.7, 0, r * 0.4, 0);
      trailGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      trailGrad.addColorStop(0.6, `${skin.primaryHex}66`);
      trailGrad.addColorStop(1, `${skin.secondaryHex}CC`);
      ctx.fillStyle = trailGrad;
      ctx.beginPath();
      ctx.moveTo(-r * 2.7, 0);
      ctx.lineTo(-r * 0.2, -r * 0.72);
      ctx.lineTo(-r * 0.2, r * 0.72);
      ctx.closePath();
      ctx.fill();

      // Crackling electric spark zig-zag
      ctx.strokeStyle = skin.secondaryHex;
      ctx.lineWidth = Math.max(1, r * 0.16);
      ctx.beginPath();
      const j = Math.sin(timeSec * 36) * r * 0.28;
      ctx.moveTo(-r * 1.9, j);
      ctx.lineTo(-r * 1.1, -j);
      ctx.lineTo(-r * 0.5, j * 0.5);
      ctx.stroke();
      break;
    }
    case 'fire':
    case 'magma':
    case 'dragon_flame':
    case 'sacred_flame':
    case 'volcanic_nova': {
      const fGrad = ctx.createLinearGradient(-r * 2.8, 0, r * 0.4, 0);
      fGrad.addColorStop(0, 'rgba(249, 115, 22, 0)');
      fGrad.addColorStop(0.5, `${skin.primaryHex}88`);
      fGrad.addColorStop(1, `${skin.secondaryHex}EE`);
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      const flicker = Math.sin(timeSec * 28) * r * 0.22;
      ctx.moveTo(-r * 2.7, flicker);
      ctx.quadraticCurveTo(-r * 1.1, -r * 0.95, 0, -r * 0.65);
      ctx.lineTo(0, r * 0.65);
      ctx.quadraticCurveTo(-r * 1.1, r * 0.95, -r * 2.7, flicker);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'laser': {
      ctx.fillStyle = `${skin.primaryHex}AA`;
      ctx.beginPath();
      ctx.roundRect(-r * 2.6, -r * 0.34, r * 2.8, r * 0.68, r * 0.34);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(-r * 1.8, -r * 0.14, r * 1.9, r * 0.28, r * 0.14);
      ctx.fill();
      break;
    }
    case 'vortex':
    case 'cosmic_galaxy':
    case 'dark_matter':
    case 'prismatic_dragon': {
      ctx.strokeStyle = `${skin.secondaryHex}AA`;
      ctx.lineWidth = Math.max(1.1, r * 0.16);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.38, timeSec * 5, timeSec * 5 + Math.PI * 1.35);
      ctx.stroke();
      ctx.strokeStyle = `${skin.primaryHex}99`;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.62, -timeSec * 4, -timeSec * 4 + Math.PI * 1.1);
      ctx.stroke();
      break;
    }
    default: {
      ctx.fillStyle = `${skin.primaryHex}55`;
      ctx.beginPath();
      ctx.ellipse(-r * 0.55, 0, r * 1.35, r * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
  ctx.restore();

  // 2. Outer Glow Halo
  ctx.save();
  const halo = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.5);
  halo.addColorStop(0, `${skin.secondaryHex}55`);
  halo.addColorStop(0.65, `${skin.glowHex}44`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Draw Cutout Image (#1-#20) OR Procedural 3D Sphere fallback
  if (skin.imageUrl) {
    const img = getBallSkinImage(skin.imageUrl);
    if (img) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.14, 0, Math.PI * 2);
      ctx.clip();
      const size = r * 2.38;
      ctx.drawImage(img, -size * 0.5, -size * 0.5, size, size);
      ctx.restore();

      // Swirling orbital ring & star sparkles for Mythic & Legendary cutout skins
      if (skin.rarity === 'mythic' || skin.rarity === 'legendary') {
        ctx.save();
        ctx.rotate(timeSec * (skin.rarity === 'legendary' ? 4.2 : 2.8));
        ctx.strokeStyle = `${skin.secondaryHex}CC`;
        ctx.lineWidth = Math.max(1, r * 0.14);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.26, r * 0.46, 0.35, 0, Math.PI * 2);
        ctx.stroke();
        if (skin.rarity === 'legendary') {
          ctx.strokeStyle = `${skin.primaryHex}CC`;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 1.26, r * 0.46, -0.7, 0, Math.PI * 2);
          ctx.stroke();
          for (let k = 0; k < 3; k++) {
            const a = timeSec * 5 + (k * Math.PI * 2) / 3;
            const sx = Math.cos(a) * r * 1.32;
            const sy = Math.sin(a) * r * 1.32;
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(sx, sy, Math.max(1.2, r * 0.17), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Thin faction ownership rim so allies/enemies remain readable
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.14, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(1.2, r * 0.16);
      ctx.strokeStyle = fallbackTip || (skin.rarity === 'legendary' ? '#FEF08A' : skin.secondaryHex);
      ctx.stroke();
      return true;
    }
  }

  // Procedural 3D Multi-Layer Orbs (Mythic #11-15 & Legendary #16-20 + image-load fallback)
  ctx.save();
  const sphGrad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.12, 0, 0, r * 1.12);
  sphGrad.addColorStop(0, '#FFFFFF');
  sphGrad.addColorStop(0.28, skin.secondaryHex);
  sphGrad.addColorStop(0.75, skin.primaryHex);
  sphGrad.addColorStop(1, skin.glowHex || fallbackFill);

  ctx.beginPath();
  ctx.arc(0, 0, r * 1.08, 0, Math.PI * 2);
  ctx.fillStyle = sphGrad;
  ctx.fill();

  // Swirling inner bands for Mythic & Legendary orbs
  if (skin.rarity === 'mythic' || skin.rarity === 'legendary') {
    ctx.save();
    ctx.rotate(timeSec * (skin.rarity === 'legendary' ? 4.5 : 3));
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = Math.max(1, r * 0.14);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.92, r * 0.38, 0.35, 0, Math.PI * 2);
    ctx.stroke();
    if (skin.rarity === 'legendary') {
      ctx.strokeStyle = skin.secondaryHex;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.92, r * 0.38, -0.7, 0, Math.PI * 2);
      ctx.stroke();
      // Orbiting star sparkles
      for (let k = 0; k < 3; k++) {
        const a = timeSec * 5 + (k * Math.PI * 2) / 3;
        const sx = Math.cos(a) * r * 1.25;
        const sy = Math.sin(a) * r * 1.25;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1.2, r * 0.18), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Rim highlight
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.08, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(1.2, r * 0.16);
  ctx.strokeStyle = skin.rarity === 'legendary' ? '#FEF08A' : fallbackTip;
  ctx.stroke();

  // Specular 3D gloss
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.34, -r * 0.36, r * 0.32, r * 0.17, -0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  return true;
}
