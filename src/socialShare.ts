export type SocialPlatformId = 'whatsapp';

export interface ShareCaptionInput {
  mapLabel: string;
  rank: 'S' | 'A' | 'B';
  territoriesCaptured: number;
  troopsDefeated?: number;
  durationSec: number;
  isAr: boolean;
}

export function buildSocialShareText(input: ShareCaptionInput): string {
  const mins = String(Math.floor(input.durationSec / 60)).padStart(2, '0');
  const secs = String(Math.round(input.durationSec % 60)).padStart(2, '0');
  const defeatedSuffix =
    input.troopsDefeated !== undefined && input.troopsDefeated > 0
      ? ` (${input.troopsDefeated})`
      : '';
  if (input.isAr) {
    return (
      `لقطة نصر • Legendary States\n` +
      `🏆 انتصار ملحمي في خريطة ${input.mapLabel}\n` +
      `⭐ التقييم: ${input.rank} | 🗺️ الأقاليم: ${input.territoriesCaptured} | ⚔️ القوات منتصرة${defeatedSuffix}\n` +
      `⏱️ المدة: ${mins}:${secs}\n` +
      `#Legendary_States #حرب_الدول`
    );
  }
  return (
    `Victory Recap • Legendary States\n` +
    `🏆 Epic Victory on ${input.mapLabel}\n` +
    `⭐ Rank: ${input.rank} | 🗺️ Territories: ${input.territoriesCaptured} | ⚔️ Forces Victorious${defeatedSuffix}\n` +
    `⏱️ Time: ${mins}:${secs}\n` +
    `#Legendary_States #StrategyGame #CountryWars`
  );
}

export function buildPlatformShareUrl(_platform: SocialPlatformId, captionText: string): string {
  const textOnly = captionText.replace(/https?:\/\/\S+/gi, '').trim();
  const encodedText = encodeURIComponent(textOnly);
  return `https://api.whatsapp.com/send?text=${encodedText}`;
}

export async function copyShareHashtagAndCaption(captionText: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(captionText);
      return true;
    }
  } catch {
    // Ignore clipboard error
  }
  return false;
}

export async function triggerNativeShare(params: {
  title: string;
  text: string;
  videoBlob?: Blob | null;
  filename?: string;
}): Promise<'shared' | 'unsupported' | 'cancelled'> {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return 'unsupported';
  }
  try {
    if (params.videoBlob && params.filename) {
      const file = new File([params.videoBlob], params.filename, {
        type: params.videoBlob.type || 'video/webm',
      });
      if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: params.title,
          text: params.text,
          files: [file],
        });
        return 'shared';
      }
    }
    await navigator.share({
      title: params.title,
      text: params.text,
    });
    return 'shared';
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') return 'cancelled';
    return 'unsupported';
  }
}
