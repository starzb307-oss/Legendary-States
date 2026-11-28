import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import {
  AdMob,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize,
  InterstitialAdPluginEvents,
  RewardAdPluginEvents,
  type AdLoadInfo,
  type AdMobBannerSize,
  type AdMobError,
  type AdMobRewardItem,
} from '@capacitor-community/admob';

// ============================================================================
// GOOGLE ADMOB CONFIGURATION (PRODUCTION VS DEVELOPMENT TEST IDS)
// ============================================================================
// Production AdMob IDs (Configured in AndroidManifest.xml & production toggle):
export const ADMOB_PRODUCTION_IDS = {
  appId: 'ca-app-pub-1664096688489610~576526928',
  interstitial: 'ca-app-pub-1664096688489610/3994966878',
  banner: 'ca-app-pub-1664096688489610/3015134318',
  rewarded: 'ca-app-pub-1664096688489610/9494707369',
} as const;

// Google's Official Android Test Ad Unit IDs (Used during development/testing):
export const ADMOB_TEST_IDS = {
  banner: 'ca-app-pub-3940256099942544/6300978111',
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
} as const;

// Keep false during development so real devices only receive Google Test Ads.
// Switch VITE_ADMOB_USE_PRODUCTION=true in .env.production (or release build) to enable Production IDs.
export const ADMOB_USE_PRODUCTION_IDS =
  import.meta.env.VITE_ADMOB_USE_PRODUCTION === 'true';

export const ADMOB_APP_ID = ADMOB_PRODUCTION_IDS.appId;
export const ADMOB_INTERSTITIAL_ID = ADMOB_USE_PRODUCTION_IDS
  ? ADMOB_PRODUCTION_IDS.interstitial
  : ADMOB_TEST_IDS.interstitial;
export const ADMOB_BANNER_ID = ADMOB_USE_PRODUCTION_IDS
  ? ADMOB_PRODUCTION_IDS.banner
  : ADMOB_TEST_IDS.banner;
export const ADMOB_REWARDED_ID = ADMOB_USE_PRODUCTION_IDS
  ? ADMOB_PRODUCTION_IDS.rewarded
  : ADMOB_TEST_IDS.rewarded;

export type AdRewardCategory = 'coins' | 'weapons' | 'troops' | 'ad_free';

export interface AdStoreItemDef {
  id: string;
  category: AdRewardCategory;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  adsRequired: number;
  coinsGrant?: number;
  weaponIdGrant?: string;
  tacticalGrant?: { id: 'thunderbolt' | 'triple_missile' | 'blizzard' | 'mega_nuke'; count: number };
  troopBoostPctGrant?: number;
  adFreeHoursGrant?: number;
  accentFrom: string;
  accentTo: string;
}

export const AD_STORE_ITEMS: AdStoreItemDef[] = [
  {
    id: 'ad_coins_500',
    category: 'coins',
    titleEn: '500 Gold Coins Pack',
    titleAr: 'حزمة 500 عملة ذهبية',
    subtitleEn: 'Instant treasury boost',
    subtitleAr: 'رصيد فوري للخزينة',
    adsRequired: 1,
    coinsGrant: 500,
    accentFrom: '#F59E0B',
    accentTo: '#D97706',
  },
  {
    id: 'ad_coins_1000',
    category: 'coins',
    titleEn: '1,000 Gold Coins Chest',
    titleAr: 'صندوق 1,000 عملة ذهبية',
    subtitleEn: 'Mid-tier war chest',
    subtitleAr: 'صندوق حرب متوسط',
    adsRequired: 2,
    coinsGrant: 1000,
    accentFrom: '#F59E0B',
    accentTo: '#EA580C',
  },
  {
    id: 'ad_coins_3000',
    category: 'coins',
    titleEn: '3,000 Gold Coins Vault',
    titleAr: 'خزنة 3,000 عملة ذهبية',
    subtitleEn: 'Grand treasury reserve',
    subtitleAr: 'احتياطي خزينة عملاق',
    adsRequired: 4,
    coinsGrant: 3000,
    accentFrom: '#EAB308',
    accentTo: '#B45309',
  },
  {
    id: 'ad_weapon_200',
    category: 'weapons',
    titleEn: '200-Tier Weapon + Thunderbolt',
    titleAr: 'سلاح فئة 200 + برق صاعق',
    subtitleEn: 'Unlocks #5 Tactical Boots & +1 Thunderbolt',
    subtitleAr: 'يفتح #5 أحذية تكتيكية + 1 برق صاعق',
    adsRequired: 1,
    weaponIdGrant: 'weapon_5',
    tacticalGrant: { id: 'thunderbolt', count: 1 },
    accentFrom: '#0EA5E9',
    accentTo: '#2563EB',
  },
  {
    id: 'ad_weapon_500',
    category: 'weapons',
    titleEn: '500-Tier Weapon + Triple Rocket',
    titleAr: 'سلاح فئة 500 + صاروخ ثلاثي',
    subtitleEn: 'Unlocks #13 Field Medic Pack & +1 Triple Missile',
    subtitleAr: 'يفتح #13 حقيبة إسعاف + 1 صاروخ ثلاثي',
    adsRequired: 2,
    weaponIdGrant: 'weapon_13',
    tacticalGrant: { id: 'triple_missile', count: 1 },
    accentFrom: '#6366F1',
    accentTo: '#4F46E5',
  },
  {
    id: 'ad_weapon_1000',
    category: 'weapons',
    titleEn: '1,000-Tier Epic + Blizzard',
    titleAr: 'سلاح فئة 1,000 + عاصفة جليدية',
    subtitleEn: 'Unlocks #23 Rapid Barracks & +1 Blizzard',
    subtitleAr: 'يفتح #23 ثكنة سريعة + 1 عاصفة جليدية',
    adsRequired: 3,
    weaponIdGrant: 'weapon_23',
    tacticalGrant: { id: 'blizzard', count: 1 },
    accentFrom: '#8B5CF6',
    accentTo: '#6D28D9',
  },
  {
    id: 'ad_weapon_1500',
    category: 'weapons',
    titleEn: '1,500-Tier Epic + Mega Nuke',
    titleAr: 'سلاح فئة 1,500 + قنبلة عملاقة',
    subtitleEn: 'Unlocks #29 Radar Jammer & +1 Mega Nuke',
    subtitleAr: 'يفتح #29 مشوش رادار + 1 قنبلة عملاقة',
    adsRequired: 4,
    weaponIdGrant: 'weapon_29',
    tacticalGrant: { id: 'mega_nuke', count: 1 },
    accentFrom: '#EC4899',
    accentTo: '#BE185D',
  },
  {
    id: 'ad_troops_30',
    category: 'troops',
    titleEn: '+30% Starting Troops',
    titleAr: '+30% جنود بداية المعركة',
    subtitleEn: 'Applied to your next battle deployment',
    subtitleAr: 'يُطبق على انتشار قواتك في المعركة القادمة',
    adsRequired: 1,
    troopBoostPctGrant: 30,
    accentFrom: '#10B981',
    accentTo: '#059669',
  },
  {
    id: 'ad_troops_50',
    category: 'troops',
    titleEn: '+50% Starting Troops',
    titleAr: '+50% جنود بداية المعركة',
    subtitleEn: 'Strong vanguard reinforcement',
    subtitleAr: 'تعزيز طليعي قوي للانطلاق',
    adsRequired: 2,
    troopBoostPctGrant: 50,
    accentFrom: '#14B8A6',
    accentTo: '#0D9488',
  },
  {
    id: 'ad_troops_80',
    category: 'troops',
    titleEn: '+80% Starting Troops',
    titleAr: '+80% جنود بداية المعركة',
    subtitleEn: 'Heavy opening army surge',
    subtitleAr: 'اندفاع جيش افتتاحي ضخم',
    adsRequired: 3,
    troopBoostPctGrant: 80,
    accentFrom: '#06B6D4',
    accentTo: '#0284C7',
  },
  {
    id: 'ad_troops_150',
    category: 'troops',
    titleEn: '+150% Starting Troops',
    titleAr: '+150% جنود بداية المعركة',
    subtitleEn: 'Overwhelming imperial opener',
    subtitleAr: 'تفوق عددي ساحق في بداية المعركة',
    adsRequired: 4,
    troopBoostPctGrant: 150,
    accentFrom: '#3B82F6',
    accentTo: '#1D4ED8',
  },
  {
    id: 'ad_free_24h',
    category: 'ad_free',
    titleEn: '24-Hour Ad-Free Pass',
    titleAr: 'بطاقة 24 ساعة بدون إعلانات',
    subtitleEn: 'Hides all banner & interstitial ads for 24h',
    subtitleAr: 'إخفاء جميع إعلانات البانر والفواصل لمدة 24 ساعة',
    adsRequired: 5,
    adFreeHoursGrant: 24,
    accentFrom: '#F43F5E',
    accentTo: '#9333EA',
  },
];

export function formatAdFreeCountdown(adFreeUntil: number, now = Date.now()): string {
  const rem = Math.max(0, adFreeUntil - now);
  if (rem <= 0) return '00:00:00';
  const totalSec = Math.floor(rem / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// ============================================================================
// REAL CAPACITOR ADMOB NATIVE SDK INTEGRATION
// ============================================================================
export function isNativeAdMobSupported(): boolean {
  return Capacitor.isNativePlatform();
}

let sdkInitialized = false;
let sdkInitPromise: Promise<boolean> | null = null;
let globalListenersAttached = false;
let currentBannerHeightDp = 0;
let bannerShownState: 'none' | 'visible' | 'hidden' = 'none';
let interstitialLoaded = false;
let interstitialLoading = false;
let lastInterstitialShownAt = 0;
let rewardedInFlight = false;

const MIN_INTERSTITIAL_COOLDOWN_MS = 45_000;
const bannerHeightListeners = new Set<(heightDp: number) => void>();

function notifyBannerHeight(heightDp: number): void {
  const safeHeight = Math.max(0, Math.round(heightDp));
  if (currentBannerHeightDp === safeHeight) return;
  currentBannerHeightDp = safeHeight;
  for (const fn of bannerHeightListeners) {
    fn(safeHeight);
  }
}

export function subscribeBannerHeight(cb: (heightDp: number) => void): () => void {
  bannerHeightListeners.add(cb);
  cb(currentBannerHeightDp);
  return () => {
    bannerHeightListeners.delete(cb);
  };
}

function extractAdErrorDetails(err: unknown): { code?: string | number; message: string } {
  if (err && typeof err === 'object') {
    const obj = err as { code?: string | number; message?: string };
    return {
      code: obj.code,
      message: obj.message ? String(obj.message) : JSON.stringify(err),
    };
  }
  return { message: String(err ?? 'Unknown AdMob error') };
}

async function ensureBannerListenersAttached(): Promise<void> {
  if (globalListenersAttached || !isNativeAdMobSupported()) return;
  globalListenersAttached = true;

  await AdMob.addListener(BannerAdPluginEvents.SizeChanged, (info: AdMobBannerSize) => {
    console.info('[AdMob][Banner] SizeChanged:', info);
    notifyBannerHeight(info?.height ?? 0);
  });
  await AdMob.addListener(BannerAdPluginEvents.Loaded, () => {
    console.info('[AdMob][Banner] Loaded successfully:', ADMOB_BANNER_ID);
  });
  await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, (err: AdMobError) => {
    console.error('[AdMob][Banner] FailedToLoad:', { code: err?.code, message: err?.message });
    notifyBannerHeight(0);
  });
}

export async function initializeAdMobSdk(): Promise<boolean> {
  if (!isNativeAdMobSupported()) {
    return false;
  }
  if (sdkInitialized) return true;
  if (sdkInitPromise) return sdkInitPromise;

  sdkInitPromise = (async () => {
    try {
      await AdMob.initialize({
        initializeForTesting: !ADMOB_USE_PRODUCTION_IDS,
      });
      await ensureBannerListenersAttached();
      sdkInitialized = true;
      console.info(
        `[AdMob] Native SDK initialized (${ADMOB_USE_PRODUCTION_IDS ? 'PRODUCTION' : 'GOOGLE TEST'} IDs)`
      );
      return true;
    } catch (err) {
      const info = extractAdErrorDetails(err);
      console.error('[AdMob] SDK initialization failed:', info);
      sdkInitPromise = null;
      return false;
    }
  })();

  return sdkInitPromise;
}

// ============================================================================
// NATIVE BANNER AD LIFECYCLE
// ============================================================================
export async function syncNativeBannerAd(shouldShow: boolean): Promise<void> {
  if (!isNativeAdMobSupported()) {
    notifyBannerHeight(0);
    return;
  }
  const ok = await initializeAdMobSdk();
  if (!ok) {
    notifyBannerHeight(0);
    return;
  }

  try {
    if (!shouldShow) {
      if (bannerShownState === 'visible') {
        await AdMob.hideBanner();
        bannerShownState = 'hidden';
      }
      notifyBannerHeight(0);
      return;
    }

    if (bannerShownState === 'hidden') {
      await AdMob.resumeBanner();
      bannerShownState = 'visible';
      const size = await AdMob.getBannerSize().catch(() => ({ width: 0, height: 60 }));
      notifyBannerHeight(size.height > 0 ? size.height : 60);
      return;
    }

    if (bannerShownState === 'none') {
      await AdMob.showBanner({
        adId: ADMOB_BANNER_ID,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        isTesting: !ADMOB_USE_PRODUCTION_IDS,
      });
      bannerShownState = 'visible';
      const size = await AdMob.getBannerSize().catch(() => ({ width: 0, height: 60 }));
      notifyBannerHeight(size.height > 0 ? size.height : 60);
    }
  } catch (err) {
    const info = extractAdErrorDetails(err);
    console.error('[AdMob][Banner] sync error:', info);
    notifyBannerHeight(0);
  }
}

export async function removeNativeBannerAd(): Promise<void> {
  if (!isNativeAdMobSupported() || bannerShownState === 'none') {
    notifyBannerHeight(0);
    return;
  }
  try {
    await AdMob.removeBanner();
  } catch (err) {
    console.error('[AdMob][Banner] removeBanner error:', extractAdErrorDetails(err));
  } finally {
    bannerShownState = 'none';
    notifyBannerHeight(0);
  }
}

// ============================================================================
// NATIVE INTERSTITIAL AD LIFECYCLE (NATURAL TRANSITIONS ONLY)
// ============================================================================
export async function preloadInterstitialAd(): Promise<boolean> {
  if (!isNativeAdMobSupported()) return false;
  if (interstitialLoaded) return true;
  if (interstitialLoading) return false;

  const ok = await initializeAdMobSdk();
  if (!ok) return false;

  interstitialLoading = true;
  try {
    const info: AdLoadInfo = await AdMob.prepareInterstitial({
      adId: ADMOB_INTERSTITIAL_ID,
      isTesting: !ADMOB_USE_PRODUCTION_IDS,
      immersiveMode: true,
    });
    interstitialLoaded = true;
    console.info('[AdMob][Interstitial] Preloaded:', info?.adUnitId ?? ADMOB_INTERSTITIAL_ID);
    return true;
  } catch (err) {
    interstitialLoaded = false;
    console.error('[AdMob][Interstitial] Failed to load:', extractAdErrorDetails(err));
    return false;
  } finally {
    interstitialLoading = false;
  }
}

export async function showInterstitialAdIfReady(): Promise<{
  shown: boolean;
  errorCode?: string | number;
  errorMessage?: string;
}> {
  if (!isNativeAdMobSupported()) {
    return { shown: false, errorMessage: 'Not running inside native Capacitor container' };
  }

  const now = Date.now();
  if (now - lastInterstitialShownAt < MIN_INTERSTITIAL_COOLDOWN_MS) {
    console.info('[AdMob][Interstitial] Skipped due to frequency cooldown.');
    return { shown: false };
  }

  const ok = await initializeAdMobSdk();
  if (!ok) {
    return { shown: false, errorMessage: 'AdMob SDK failed to initialize' };
  }

  if (!interstitialLoaded) {
    const ready = await preloadInterstitialAd();
    if (!ready) {
      return { shown: false, errorMessage: 'Interstitial failed to load' };
    }
  }

  const handles: PluginListenerHandle[] = [];
  let resolved = false;

  try {
    const dismissalPromise = new Promise<{ shown: boolean; errorCode?: string | number; errorMessage?: string }>(
      (resolve) => {
        const finish = (result: { shown: boolean; errorCode?: string | number; errorMessage?: string }) => {
          if (resolved) return;
          resolved = true;
          resolve(result);
        };

        void AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () => {
          console.info('[AdMob][Interstitial] Dismissed by user');
          finish({ shown: true });
        }).then((h) => handles.push(h));

        void AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, (err: AdMobError) => {
          console.error('[AdMob][Interstitial] FailedToShow:', err);
          finish({ shown: false, errorCode: err?.code, errorMessage: err?.message });
        }).then((h) => handles.push(h));
      }
    );

    interstitialLoaded = false;
    await AdMob.showInterstitial();
    lastInterstitialShownAt = Date.now();

    const result = await Promise.race([
      dismissalPromise,
      new Promise<{ shown: boolean }>((resolve) =>
        window.setTimeout(() => resolve({ shown: true }), 90_000)
      ),
    ]);

    // Preload next interstitial in background for the next natural break
    void preloadInterstitialAd();
    return result;
  } catch (err) {
    const info = extractAdErrorDetails(err);
    console.error('[AdMob][Interstitial] showInterstitial error:', info);
    return { shown: false, errorCode: info.code, errorMessage: info.message };
  } finally {
    await Promise.allSettled(handles.map((h) => h.remove()));
  }
}

// ============================================================================
// NATIVE REWARDED AD LIFECYCLE (OFFICIAL CALLBACK-ONLY REWARD GRANTING)
// ============================================================================
export interface RewardedAdResult {
  status: 'rewarded' | 'dismissed_no_reward' | 'load_failed' | 'show_failed' | 'unavailable' | 'busy';
  rewardEarned: boolean;
  rewardItem?: AdMobRewardItem;
  errorCode?: string | number;
  errorMessage?: string;
}

export async function loadAndShowRewardedAd(
  onLoadStart?: () => void,
  onAdShowing?: () => void
): Promise<RewardedAdResult> {
  if (!isNativeAdMobSupported()) {
    return {
      status: 'unavailable',
      rewardEarned: false,
      errorMessage: 'Rewarded ads require the native Android APK build with Google Mobile Ads SDK.',
    };
  }

  if (rewardedInFlight) {
    return {
      status: 'busy',
      rewardEarned: false,
      errorMessage: 'A rewarded ad request is already in progress.',
    };
  }

  rewardedInFlight = true;
  const handles: PluginListenerHandle[] = [];

  try {
    const ok = await initializeAdMobSdk();
    if (!ok) {
      return {
        status: 'load_failed',
        rewardEarned: false,
        errorMessage: 'Failed to initialize Google Mobile Ads SDK.',
      };
    }

    onLoadStart?.();

    const loadErrorHolder: { current: AdMobError | null } = { current: null };
    handles.push(
      await AdMob.addListener(RewardAdPluginEvents.FailedToLoad, (err: AdMobError) => {
        loadErrorHolder.current = err;
        console.error('[AdMob][Rewarded] FailedToLoad:', { code: err?.code, message: err?.message });
      })
    );

    // Step 1: Load the real rewarded ad from Google Mobile Ads SDK
    try {
      const loadInfo = await AdMob.prepareRewardVideoAd({
        adId: ADMOB_REWARDED_ID,
        isTesting: !ADMOB_USE_PRODUCTION_IDS,
        immersiveMode: true,
      });
      console.info('[AdMob][Rewarded] Loaded:', loadInfo?.adUnitId ?? ADMOB_REWARDED_ID);
    } catch (err) {
      const info = extractAdErrorDetails(err);
      console.error('[AdMob][Rewarded] prepareRewardVideoAd rejected:', info);
      return {
        status: 'load_failed',
        rewardEarned: false,
        errorCode: loadErrorHolder.current?.code ?? info.code,
        errorMessage: loadErrorHolder.current?.message ?? info.message,
      };
    }

    // Step 2: Register official reward & lifecycle listeners BEFORE showing
    let officialRewardEarned = false;
    let earnedItem: AdMobRewardItem | undefined;
    let settled = false;

    const completionPromise = new Promise<RewardedAdResult>((resolve) => {
      const finish = (res: RewardedAdResult) => {
        if (settled) return;
        settled = true;
        resolve(res);
      };

      void AdMob.addListener(RewardAdPluginEvents.Rewarded, (reward: AdMobRewardItem) => {
        // Only mark reward earned when official Google Mobile Ads SDK fires OnUserEarnedReward
        if (!officialRewardEarned && reward && (reward.amount > 0 || Boolean(reward.type))) {
          officialRewardEarned = true;
          earnedItem = reward;
          console.info('[AdMob][Rewarded] Official reward earned callback:', reward);
        }
      }).then((h) => handles.push(h));

      void AdMob.addListener(RewardAdPluginEvents.Showed, () => {
        console.info('[AdMob][Rewarded] Ad showed');
        onAdShowing?.();
      }).then((h) => handles.push(h));

      void AdMob.addListener(RewardAdPluginEvents.FailedToShow, (err: AdMobError) => {
        console.error('[AdMob][Rewarded] FailedToShow:', { code: err?.code, message: err?.message });
        finish({
          status: 'show_failed',
          rewardEarned: false,
          errorCode: err?.code,
          errorMessage: err?.message,
        });
      }).then((h) => handles.push(h));

      void AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
        console.info('[AdMob][Rewarded] Dismissed. Reward earned:', officialRewardEarned);
        finish({
          status: officialRewardEarned ? 'rewarded' : 'dismissed_no_reward',
          rewardEarned: officialRewardEarned,
          rewardItem: earnedItem,
        });
      }).then((h) => handles.push(h));
    });

    // Step 3: Show the loaded rewarded ad
    onAdShowing?.();
    const showResult = await AdMob.showRewardVideoAd();
    if (!officialRewardEarned && showResult && (showResult.amount > 0 || Boolean(showResult.type))) {
      officialRewardEarned = true;
      earnedItem = showResult;
      console.info('[AdMob][Rewarded] Official showRewardVideoAd reward resolved:', showResult);
    }

    const result = await completionPromise;
    return result;
  } catch (err) {
    const info = extractAdErrorDetails(err);
    if (String(info.code) === 'REWARDED_AD_CANCELLED') {
      console.info('[AdMob][Rewarded] Dismissed before earning reward:', info.message);
      return {
        status: 'dismissed_no_reward',
        rewardEarned: false,
        errorCode: info.code,
        errorMessage: info.message,
      };
    }
    console.error('[AdMob][Rewarded] showRewardVideoAd failed:', info);
    return {
      status: 'show_failed',
      rewardEarned: false,
      errorCode: info.code,
      errorMessage: info.message,
    };
  } finally {
    await Promise.allSettled(handles.map((h) => h.remove()));
    rewardedInFlight = false;
  }
}
