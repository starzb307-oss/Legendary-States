// Nation Flag Theme Colors & Offscreen-Cached Canvas2D Vector Flag Renderer
// Renders crisp, recognizable flags clipped inside Country Wars territory polygons at 60 FPS.

export interface NationFlagDef {
  code: string;
  nameEn: string;
  nameAr: string;
  primary: string;
  secondary: string;
  accent: string;
  unitColor: string;
  unitTip: string;
  arrowColor: string;
}

export const COUNTRY_WARS_NATIONS: NationFlagDef[] = [
  { code: 'EG', nameEn: 'Egypt', nameAr: 'مصر', primary: '#CE1126', secondary: '#FFFFFF', accent: '#C09300', unitColor: '#CE1126', unitTip: '#111827', arrowColor: '#CE1126' },
  { code: 'US', nameEn: 'United States', nameAr: 'الولايات المتحدة', primary: '#B22234', secondary: '#3C3B6E', accent: '#FFFFFF', unitColor: '#3C3B6E', unitTip: '#B22234', arrowColor: '#2563EB' },
  { code: 'BR', nameEn: 'Brazil', nameAr: 'البرازيل', primary: '#009C3B', secondary: '#FFDF00', accent: '#002776', unitColor: '#009C3B', unitTip: '#002776', arrowColor: '#16A34A' },
  { code: 'DE', nameEn: 'Germany', nameAr: 'ألمانيا', primary: '#DD0000', secondary: '#FFCE00', accent: '#111111', unitColor: '#DD0000', unitTip: '#111111', arrowColor: '#F59E0B' },
  { code: 'JP', nameEn: 'Japan', nameAr: 'اليابان', primary: '#BC002D', secondary: '#FFFFFF', accent: '#BC002D', unitColor: '#BC002D', unitTip: '#7F1D1D', arrowColor: '#E11D48' },
  { code: 'FR', nameEn: 'France', nameAr: 'فرنسا', primary: '#0055A4', secondary: '#EF4135', accent: '#FFFFFF', unitColor: '#0055A4', unitTip: '#EF4135', arrowColor: '#2563EB' },
  { code: 'GB', nameEn: 'United Kingdom', nameAr: 'المملكة المتحدة', primary: '#012169', secondary: '#C8102E', accent: '#FFFFFF', unitColor: '#012169', unitTip: '#C8102E', arrowColor: '#1D4ED8' },
  { code: 'SA', nameEn: 'Saudi Arabia', nameAr: 'السعودية', primary: '#006C35', secondary: '#FFFFFF', accent: '#006C35', unitColor: '#006C35', unitTip: '#064E3B', arrowColor: '#10B981' },
  { code: 'AE', nameEn: 'UAE', nameAr: 'الإمارات', primary: '#00732F', secondary: '#FF0000', accent: '#111111', unitColor: '#00732F', unitTip: '#111111', arrowColor: '#16A34A' },
  { code: 'TR', nameEn: 'Turkey', nameAr: 'تركيا', primary: '#E30A17', secondary: '#FFFFFF', accent: '#E30A17', unitColor: '#E30A17', unitTip: '#7F1D1D', arrowColor: '#EF4444' },
  { code: 'IT', nameEn: 'Italy', nameAr: 'إيطاليا', primary: '#009246', secondary: '#CE2B37', accent: '#FFFFFF', unitColor: '#009246', unitTip: '#CE2B37', arrowColor: '#16A34A' },
  { code: 'ES', nameEn: 'Spain', nameAr: 'إسبانيا', primary: '#AA151B', secondary: '#F1BF00', accent: '#AA151B', unitColor: '#F1BF00', unitTip: '#AA151B', arrowColor: '#F59E0B' },
  { code: 'CN', nameEn: 'China', nameAr: 'الصين', primary: '#DE2910', secondary: '#FFDE00', accent: '#DE2910', unitColor: '#DE2910', unitTip: '#991B1B', arrowColor: '#EF4444' },
  { code: 'IN', nameEn: 'India', nameAr: 'الهند', primary: '#FF9933', secondary: '#138808', accent: '#000080', unitColor: '#FF9933', unitTip: '#138808', arrowColor: '#F97316' },
  { code: 'RU', nameEn: 'Russia', nameAr: 'روسيا', primary: '#0039A6', secondary: '#D52B1E', accent: '#FFFFFF', unitColor: '#0039A6', unitTip: '#D52B1E', arrowColor: '#2563EB' },
  { code: 'KR', nameEn: 'South Korea', nameAr: 'كوريا الجنوبية', primary: '#0047A0', secondary: '#CD2E3A', accent: '#111111', unitColor: '#0047A0', unitTip: '#CD2E3A', arrowColor: '#3B82F6' },
  { code: 'CA', nameEn: 'Canada', nameAr: 'كندا', primary: '#FF0000', secondary: '#FFFFFF', accent: '#FF0000', unitColor: '#FF0000', unitTip: '#991B1B', arrowColor: '#EF4444' },
  { code: 'MX', nameEn: 'Mexico', nameAr: 'المكسيك', primary: '#006847', secondary: '#CE1126', accent: '#FFFFFF', unitColor: '#006847', unitTip: '#CE1126', arrowColor: '#10B981' },
  { code: 'AR', nameEn: 'Argentina', nameAr: 'الأرجنتين', primary: '#74ACDF', secondary: '#F6B40E', accent: '#FFFFFF', unitColor: '#74ACDF', unitTip: '#1E40AF', arrowColor: '#38BDF8' },
  { code: 'GR', nameEn: 'Greece', nameAr: 'اليونان', primary: '#0D5EAF', secondary: '#FFFFFF', accent: '#0D5EAF', unitColor: '#0D5EAF', unitTip: '#1E3A8A', arrowColor: '#3B82F6' },
  { code: 'MA', nameEn: 'Morocco', nameAr: 'المغرب', primary: '#C1272D', secondary: '#006233', accent: '#006233', unitColor: '#C1272D', unitTip: '#006233', arrowColor: '#DC2626' },
  { code: 'DZ', nameEn: 'Algeria', nameAr: 'الجزائر', primary: '#006233', secondary: '#D21034', accent: '#FFFFFF', unitColor: '#006233', unitTip: '#D21034', arrowColor: '#16A34A' },
  { code: 'AU', nameEn: 'Australia', nameAr: 'أستراليا', primary: '#00008B', secondary: '#FF0000', accent: '#FFFFFF', unitColor: '#00008B', unitTip: '#1E3A8A', arrowColor: '#2563EB' },
  { code: 'PT', nameEn: 'Portugal', nameAr: 'البرتغال', primary: '#006600', secondary: '#FF0000', accent: '#FFCC00', unitColor: '#FF0000', unitTip: '#006600', arrowColor: '#DC2626' },
];

export function getNationFlagTheme(code: string): NationFlagDef {
  const upper = code.toUpperCase();
  const found = COUNTRY_WARS_NATIONS.find((n) => n.code === upper);
  if (found) return found;
  // Deterministic fallback colors derived from code characters
  const h = ((upper.charCodeAt(0) || 65) * 37 + (upper.charCodeAt(1) || 66) * 19) % 360;
  return {
    code: upper,
    nameEn: upper,
    nameAr: upper,
    primary: `hsl(${h}, 72%, 44%)`,
    secondary: '#FFFFFF',
    accent: `hsl(${(h + 140) % 360}, 75%, 48%)`,
    unitColor: `hsl(${h}, 72%, 46%)`,
    unitTip: `hsl(${h}, 78%, 26%)`,
    arrowColor: `hsl(${h}, 78%, 50%)`,
  };
}

const flagCanvasCache = new Map<string, HTMLCanvasElement>();

function draw5PointStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, outerR: number, innerR: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function renderFlagBitmap(code: string): HTMLCanvasElement {
  const w = 180;
  const h = 120;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const upper = code.toUpperCase();

  if (upper === 'EG') {
    ctx.fillStyle = '#CE1126';
    ctx.fillRect(0, 0, w, h / 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, h / 3, w, h / 3);
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, (h * 2) / 3, w, h / 3);
    // Golden Eagle of Saladin emblem
    ctx.fillStyle = '#C09300';
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.37);
    ctx.lineTo(w * 0.57, h * 0.44);
    ctx.lineTo(w * 0.54, h * 0.56);
    ctx.lineTo(w * 0.5, h * 0.62);
    ctx.lineTo(w * 0.46, h * 0.56);
    ctx.lineTo(w * 0.43, h * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFF7D6';
    ctx.fillRect(w * 0.485, h * 0.45, w * 0.03, h * 0.11);
  } else if (upper === 'US') {
    const stripeH = h / 13;
    for (let i = 0; i < 13; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#B22234' : '#FFFFFF';
      ctx.fillRect(0, i * stripeH, w, stripeH + 0.5);
    }
    ctx.fillStyle = '#3C3B6E';
    ctx.fillRect(0, 0, w * 0.42, stripeH * 7);
    ctx.fillStyle = '#FFFFFF';
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 5; col++) {
        ctx.beginPath();
        ctx.arc(9 + col * 15, 8 + r * 14, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (upper === 'BR') {
    ctx.fillStyle = '#009C3B';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FFDF00';
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.14);
    ctx.lineTo(w * 0.86, h * 0.5);
    ctx.lineTo(w * 0.5, h * 0.86);
    ctx.lineTo(w * 0.14, h * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#002776';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w * 0.48, h * 0.62, h * 0.22, -Math.PI * 0.72, -Math.PI * 0.24);
    ctx.stroke();
  } else if (upper === 'DE') {
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 0, w, h / 3);
    ctx.fillStyle = '#DD0000';
    ctx.fillRect(0, h / 3, w, h / 3);
    ctx.fillStyle = '#FFCE00';
    ctx.fillRect(0, (h * 2) / 3, w, h / 3);
  } else if (upper === 'JP') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#BC002D';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.29, 0, Math.PI * 2);
    ctx.fill();
  } else if (upper === 'FR') {
    ctx.fillStyle = '#0055A4';
    ctx.fillRect(0, 0, w / 3, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(w / 3, 0, w / 3, h);
    ctx.fillStyle = '#EF4135';
    ctx.fillRect((w * 2) / 3, 0, w / 3, h);
  } else if (upper === 'IT') {
    ctx.fillStyle = '#009246';
    ctx.fillRect(0, 0, w / 3, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(w / 3, 0, w / 3, h);
    ctx.fillStyle = '#CE2B37';
    ctx.fillRect((w * 2) / 3, 0, w / 3, h);
  } else if (upper === 'MX') {
    ctx.fillStyle = '#006847';
    ctx.fillRect(0, 0, w / 3, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(w / 3, 0, w / 3, h);
    ctx.fillStyle = '#CE1126';
    ctx.fillRect((w * 2) / 3, 0, w / 3, h);
    ctx.fillStyle = '#8B5A2B';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (upper === 'GB') {
    ctx.fillStyle = '#012169';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w, h);
    ctx.moveTo(w, 0); ctx.lineTo(0, h);
    ctx.stroke();
    ctx.strokeStyle = '#C8102E';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w, h);
    ctx.moveTo(w, 0); ctx.lineTo(0, h);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(w * 0.42, 0, w * 0.16, h);
    ctx.fillRect(0, h * 0.37, w, h * 0.26);
    ctx.fillStyle = '#C8102E';
    ctx.fillRect(w * 0.45, 0, w * 0.1, h);
    ctx.fillRect(0, h * 0.42, w, h * 0.16);
  } else if (upper === 'SA') {
    ctx.fillStyle = '#006C35';
    ctx.fillRect(0, 0, w, h);
    // Stylized calligraphy & sword emblem
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(w * 0.24, h * 0.36, w * 0.52, 6);
    ctx.fillRect(w * 0.3, h * 0.46, w * 0.4, 5);
    ctx.fillRect(w * 0.28, h * 0.65, w * 0.44, 5);
    ctx.fillRect(w * 0.68, h * 0.62, 4, 11);
  } else if (upper === 'AE') {
    ctx.fillStyle = '#00732F';
    ctx.fillRect(0, 0, w, h / 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, h / 3, w, h / 3);
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, (h * 2) / 3, w, h / 3);
    ctx.fillStyle = '#FF0000';
    ctx.fillRect(0, 0, w * 0.26, h);
  } else if (upper === 'TR') {
    ctx.fillStyle = '#E30A17';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(w * 0.42, h * 0.5, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E30A17';
    ctx.beginPath();
    ctx.arc(w * 0.47, h * 0.5, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    draw5PointStar(ctx, w * 0.62, h * 0.5, 13, 5.5);
  } else if (upper === 'ES') {
    ctx.fillStyle = '#AA151B';
    ctx.fillRect(0, 0, w, h * 0.25);
    ctx.fillStyle = '#F1BF00';
    ctx.fillRect(0, h * 0.25, w, h * 0.5);
    ctx.fillStyle = '#AA151B';
    ctx.fillRect(0, h * 0.75, w, h * 0.25);
    ctx.fillStyle = '#AA151B';
    ctx.fillRect(w * 0.24, h * 0.38, 18, 26);
  } else if (upper === 'CN') {
    ctx.fillStyle = '#DE2910';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FFDE00';
    draw5PointStar(ctx, w * 0.2, h * 0.28, 16, 7);
    draw5PointStar(ctx, w * 0.34, h * 0.16, 6, 2.5);
    draw5PointStar(ctx, w * 0.38, h * 0.26, 6, 2.5);
    draw5PointStar(ctx, w * 0.38, h * 0.38, 6, 2.5);
    draw5PointStar(ctx, w * 0.34, h * 0.48, 6, 2.5);
  } else if (upper === 'IN') {
    ctx.fillStyle = '#FF9933';
    ctx.fillRect(0, 0, w, h / 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, h / 3, w, h / 3);
    ctx.fillStyle = '#138808';
    ctx.fillRect(0, (h * 2) / 3, w, h / 3);
    ctx.strokeStyle = '#000080';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 14, 0, Math.PI * 2);
    ctx.stroke();
  } else if (upper === 'RU') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h / 3);
    ctx.fillStyle = '#0039A6';
    ctx.fillRect(0, h / 3, w, h / 3);
    ctx.fillStyle = '#D52B1E';
    ctx.fillRect(0, (h * 2) / 3, w, h / 3);
  } else if (upper === 'KR') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#CD2E3A';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 24, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#0047A0';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 24, 0, Math.PI);
    ctx.fill();
  } else if (upper === 'CA') {
    ctx.fillStyle = '#FF0000';
    ctx.fillRect(0, 0, w * 0.25, h);
    ctx.fillRect(w * 0.75, 0, w * 0.25, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(w * 0.25, 0, w * 0.5, h);
    ctx.fillStyle = '#FF0000';
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.25);
    ctx.lineTo(w * 0.62, h * 0.52);
    ctx.lineTo(w * 0.53, h * 0.52);
    ctx.lineTo(w * 0.53, h * 0.72);
    ctx.lineTo(w * 0.47, h * 0.72);
    ctx.lineTo(w * 0.47, h * 0.52);
    ctx.lineTo(w * 0.38, h * 0.52);
    ctx.closePath();
    ctx.fill();
  } else if (upper === 'AR') {
    ctx.fillStyle = '#74ACDF';
    ctx.fillRect(0, 0, w, h / 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, h / 3, w, h / 3);
    ctx.fillStyle = '#74ACDF';
    ctx.fillRect(0, (h * 2) / 3, w, h / 3);
    ctx.fillStyle = '#F6B40E';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 13, 0, Math.PI * 2);
    ctx.fill();
  } else if (upper === 'GR') {
    const sh = h / 9;
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#0D5EAF' : '#FFFFFF';
      ctx.fillRect(0, i * sh, w, sh + 0.5);
    }
    ctx.fillStyle = '#0D5EAF';
    ctx.fillRect(0, 0, w * 0.38, sh * 5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(w * 0.16, 0, w * 0.06, sh * 5);
    ctx.fillRect(0, sh * 2, w * 0.38, sh);
  } else if (upper === 'MA') {
    ctx.fillStyle = '#C1272D';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#006233';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= 5; i++) {
      const ang = -Math.PI / 2 + ((i * 2) % 5) * ((Math.PI * 2) / 5);
      const x = w * 0.5 + Math.cos(ang) * 24;
      const y = h * 0.5 + Math.sin(ang) * 24;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (upper === 'DZ') {
    ctx.fillStyle = '#006233';
    ctx.fillRect(0, 0, w * 0.5, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(w * 0.5, 0, w * 0.5, h);
    ctx.fillStyle = '#D21034';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(w * 0.54, h * 0.5, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#D21034';
    draw5PointStar(ctx, w * 0.55, h * 0.5, 10, 4);
  } else {
    const theme = getNationFlagTheme(upper);
    ctx.fillStyle = theme.primary;
    ctx.fillRect(0, 0, w, h / 3);
    ctx.fillStyle = theme.secondary;
    ctx.fillRect(0, h / 3, w, h / 3);
    ctx.fillStyle = theme.accent;
    ctx.fillRect(0, (h * 2) / 3, w, h / 3);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    draw5PointStar(ctx, w * 0.5, h * 0.5, 14, 6);
  }

  return c;
}

export function getCachedFlagBitmap(code: string): HTMLCanvasElement {
  const key = code.toUpperCase();
  const cached = flagCanvasCache.get(key);
  if (cached) return cached;
  const bmp = renderFlagBitmap(key);
  flagCanvasCache.set(key, bmp);
  return bmp;
}

/**
 * Draws a cached country flag strictly clipped inside the already-traced polygon path.
 * Call right after tracing & filling the territory polygon!
 */
export function drawCountryFlagInsideCurrentClip(
  ctx: CanvasRenderingContext2D,
  countryCode: string,
  screenPoly: Array<{ x: number; y: number }>
) {
  if (screenPoly.length < 3) return;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < screenPoly.length; i++) {
    const pt = screenPoly[i];
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }
  const w = Math.max(8, maxX - minX);
  const h = Math.max(8, maxY - minY);
  const bmp = getCachedFlagBitmap(countryCode);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(screenPoly[0].x, screenPoly[0].y);
  for (let i = 1; i < screenPoly.length; i++) {
    ctx.lineTo(screenPoly[i].x, screenPoly[i].y);
  }
  ctx.closePath();
  ctx.clip();
  ctx.globalAlpha = 0.92;
  ctx.drawImage(bmp, minX, minY, w, h);
  ctx.restore();
}
