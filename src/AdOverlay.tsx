import React from 'react';
import { Loader2 } from 'lucide-react';

interface AdMobLoadingOverlayProps {
  visible: boolean;
  rewardLabel?: string;
  isAr: boolean;
}

/**
 * Displays ONLY a non-rewarding native SDK loading spinner while Google Mobile Ads
 * prepares a real rewarded ad. Contains zero countdown timers and zero reward logic;
 * rewards are granted exclusively by the official native RewardAdPluginEvents.Rewarded callback.
 */
export const AdMobLoadingOverlay: React.FC<AdMobLoadingOverlayProps> = ({
  visible,
  rewardLabel,
  isAr,
}) => {
  if (!visible) return null;

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-xs rounded-3xl bg-white border border-slate-200 p-5 text-center shadow-2xl space-y-3 animate-modal-pop">
        <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center mx-auto text-[#38A3FF]">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <div className="font-display font-bold text-sm text-slate-900">
          {isAr ? 'جاري تحميل الإعلان...' : 'Loading AdMob Ad...'}
        </div>
        {rewardLabel && (
          <div className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
            {rewardLabel}
          </div>
        )}
      </div>
    </div>
  );
};
