import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Video,
  Upload,
  Trash2,
  X,
  Film,
  Clock,
  Swords,
  Trophy,
  Share2,
  Copy,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from 'lucide-react';
import {
  type MatchReplayFile,
  describeReplayEvent,
  estimateReplayByteSize,
  formatReplayDuration,
  formatReplayTimestamp,
  importReplayFromJson,
} from './replay';
import {
  evaluateReplayAtTime,
  exportReplayAsVideo,
  getReplayTotalDuration,
  renderReplayCanvasFrame,
} from './replayVideo';
import { preloadAllBallSkinImages } from './ballRenderer';
import {
  buildPlatformShareUrl,
  buildSocialShareText,
  copyShareHashtagAndCaption,
  triggerNativeShare,
} from './socialShare';

interface ReplayModalProps {
  open: boolean;
  replays: MatchReplayFile[];
  initialReplayId: string | null;
  autoExportVideo?: boolean;
  isAr: boolean;
  isRtl: boolean;
  lang?: import('./i18n').LangCode;
  onClose: () => void;
  onDeleteReplay: (id: string) => void;
  onImportReplay: (replay: MatchReplayFile) => void;
  onToast: (msg: string) => void;
}

const SPEED_OPTIONS = [0.5, 1, 2, 4] as const;

export const ReplayModal: React.FC<ReplayModalProps> = ({
  open,
  replays,
  initialReplayId,
  autoExportVideo = false,
  isAr,
  isRtl,
  lang,
  onClose,
  onDeleteReplay,
  onImportReplay,
  onToast,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(initialReplayId ?? replays[0]?.id ?? null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<(typeof SPEED_OPTIONS)[number]>(1);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [onlyMyMoves, setOnlyMyMoves] = useState<boolean>(false);
  const [focusedStepIdx, setFocusedStepIdx] = useState<number | null>(null);
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const [exportSpeed, setExportSpeed] = useState<1 | 2>(1);
  const [exportedVideo, setExportedVideo] = useState<{ replayId: string; blob: Blob; filename: string } | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stepsListRef = useRef<HTMLDivElement | null>(null);
  const activeStepRowRef = useRef<HTMLButtonElement | null>(null);
  const exportAbortRef = useRef<{ cancelled: boolean } | null>(null);
  const autoExportTriggeredRef = useRef<boolean>(false);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const lastDragPosRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (open) preloadAllBallSkinImages();
    if (!open) {
      autoExportTriggeredRef.current = false;
      if (exportAbortRef.current) {
        exportAbortRef.current.cancelled = true;
      }
      setExportProgress(null);
      activePointersRef.current.clear();
      pinchStartRef.current = null;
      lastDragPosRef.current = null;
      setIsPanning(false);
      return;
    }
    if (initialReplayId && replays.some((r) => r.id === initialReplayId)) {
      setSelectedId(initialReplayId);
      setCurrentTime(0);
      setIsPlaying(true);
      setFocusedStepIdx(null);
      setZoomLevel(1.0);
      setPanOffset({ x: 0, y: 0 });
    } else if (!selectedId || !replays.some((r) => r.id === selectedId)) {
      setSelectedId(replays[0]?.id ?? null);
      setCurrentTime(0);
      setIsPlaying(true);
      setFocusedStepIdx(null);
      setZoomLevel(1.0);
      setPanOffset({ x: 0, y: 0 });
    }
  }, [open, initialReplayId, replays, selectedId]);

  const activeReplay = useMemo(
    () => replays.find((r) => r.id === selectedId) ?? replays[0] ?? null,
    [replays, selectedId]
  );

  const totalDuration = useMemo(
    () => (activeReplay ? getReplayTotalDuration(activeReplay) : 1),
    [activeReplay]
  );

  const describedSteps = useMemo(() => {
    if (!activeReplay) return [];
    return activeReplay.events
      .map((ev, idx) => ({
        idx,
        ev,
        meta: describeReplayEvent(
          ev,
          activeReplay.initialStates,
          activeReplay.paletteId,
          activeReplay.factionCountries,
          isAr
        ),
      }))
      .filter((item) => (!onlyMyMoves ? true : item.meta.isPlayer));
  }, [activeReplay, onlyMyMoves, isAr]);

  const handleExportVideo = async (targetReplay: MatchReplayFile, speedOverride?: 1 | 2) => {
    if (exportProgress !== null) return;
    const abortObj = { cancelled: false };
    exportAbortRef.current = abortObj;
    setExportProgress(1);
    setIsPlaying(false);

    const res = await exportReplayAsVideo(
      targetReplay,
      isAr,
      (pct) => {
        if (!abortObj.cancelled) setExportProgress(pct);
      },
      abortObj,
      { speedMultiplier: speedOverride ?? exportSpeed, autoDownload: true }
    );

    setExportProgress(null);
    exportAbortRef.current = null;
    if (res.ok) {
      setExportedVideo({ replayId: targetReplay.id, blob: res.blob, filename: res.filename });
      onToast(
        isAr
          ? `تم تصدير الفيديو الكامل (${res.durationSec}ث): ${res.filename}`
          : `Full replay video exported (${res.durationSec}s): ${res.filename}`
      );
    } else if (!res.cancelled) {
      onToast(isAr ? 'تعذر تصدير الفيديو.' : res.error);
    }
  };

  useEffect(() => {
    if (open && autoExportVideo && activeReplay && !autoExportTriggeredRef.current) {
      autoExportTriggeredRef.current = true;
      void handleExportVideo(activeReplay);
    }
  }, [open, autoExportVideo, activeReplay]);

  // Playback timer loop
  useEffect(() => {
    if (!open || !activeReplay || !isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      setCurrentTime((prev) => {
        const next = prev + dt * speed;
        if (next >= totalDuration) {
          setIsPlaying(false);
          return totalDuration;
        }
        return next;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [open, activeReplay, isPlaying, speed, totalDuration]);

  const frame = useMemo(() => {
    if (!activeReplay) return null;
    return evaluateReplayAtTime(activeReplay, currentTime);
  }, [activeReplay, currentTime]);

  const highlightedStepIdx = focusedStepIdx !== null ? focusedStepIdx : frame?.activeEventIdx ?? -1;

  useEffect(() => {
    // Scroll ONLY inside the Conquest Steps list container so the replay camera/viewport never drops vertically
    const container = stepsListRef.current;
    const row = activeStepRowRef.current;
    if (!container || !row) return;
    const cRect = container.getBoundingClientRect();
    const rRect = row.getBoundingClientRect();
    if (rRect.top < cRect.top + 8) {
      container.scrollTo({
        top: Math.max(0, container.scrollTop + (rRect.top - cRect.top) - 8),
        behavior: 'smooth',
      });
    } else if (rRect.bottom > cRect.bottom - 8) {
      container.scrollTo({
        top: container.scrollTop + (rRect.bottom - cRect.bottom) + 8,
        behavior: 'smooth',
      });
    }
  }, [highlightedStepIdx]);

  const clampPanOffset = (px: number, py: number, z: number) => {
    const canvas = canvasRef.current;
    const w = canvas?.clientWidth || 400;
    const h = canvas?.clientHeight || 260;
    const maxPx = Math.max(48, w * 0.48 * z);
    const maxPy = Math.max(48, h * 0.48 * z);
    return {
      x: Math.max(-maxPx, Math.min(maxPx, px)),
      y: Math.max(-maxPy, Math.min(maxPy, py)),
    };
  };

  const adjustZoom = (nextRaw: number) => {
    const nextZoom = Math.round(Math.max(0.5, Math.min(3.0, nextRaw)) * 100) / 100;
    setZoomLevel(nextZoom);
    setPanOffset((prev) => clampPanOffset(prev.x, prev.y, nextZoom));
  };

  useEffect(() => {
    if (!open || !activeReplay || !frame) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(260, Math.round(rect.width));
    const h = Math.max(190, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    renderReplayCanvasFrame(ctx, w, h, dpr, activeReplay, frame, highlightedStepIdx, {
      frameTimeSec: currentTime,
      isAr,
      lang: lang ?? (isAr ? 'ar' : 'en'),
      zoomLevel,
      panX: panOffset.x,
      panY: panOffset.y,
    });
  }, [open, activeReplay, frame, highlightedStepIdx, currentTime, isAr, lang, zoomLevel, panOffset]);

  if (!open) return null;

  const jumpToStep = (stepIndexInAll: number) => {
    if (!activeReplay) return;
    const ev = activeReplay.events[stepIndexInAll];
    if (!ev) return;
    setIsPlaying(false);
    setFocusedStepIdx(stepIndexInAll);
    setCurrentTime(Math.min(totalDuration, Math.max(0, ev.t)));
  };

  const stepNavigate = (dir: -1 | 1) => {
    if (describedSteps.length === 0) return;
    const curRefIdx = highlightedStepIdx;
    if (dir === 1) {
      const next = describedSteps.find((s) => s.idx > curRefIdx) ?? describedSteps[describedSteps.length - 1];
      if (next) jumpToStep(next.idx);
    } else {
      const prevList = describedSteps.filter((s) => s.idx < curRefIdx);
      const prev = prevList[prevList.length - 1] ?? describedSteps[0];
      if (prev) jumpToStep(prev.idx);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const res = importReplayFromJson(text);
      if (res.ok === false) {
        onToast(isAr ? 'ملف إعادة غير صالح.' : res.error);
        return;
      }
      onImportReplay(res.replay);
      setSelectedId(res.replay.id);
      setCurrentTime(0);
      setFocusedStepIdx(null);
      setIsPlaying(true);
      onToast(isAr ? `تم استيراد الإعادة: ${res.replay.mapLabel}` : `Imported replay: ${res.replay.mapLabel}`);
    } catch {
      onToast(isAr ? 'تعذر قراءة الملف.' : 'Failed to read JSON file.');
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/75 backdrop-blur-xs p-2 sm:p-4"
    >
      <div className="w-full max-w-6xl h-[94dvh] max-h-[94dvh] bg-white rounded-3xl shadow-2xl border-2 border-white flex flex-col overflow-hidden">
        {/* Studio Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-5 py-2.5 sm:py-3 border-b border-slate-200 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-100 text-[#1B4F72] flex items-center justify-center shrink-0">
              <Film className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-lg font-bold text-slate-900 truncate">
                {isAr ? 'استوديو إعادة ودراسة المعارك' : 'Conquest Replay Studio'}
              </h2>
              <p className="text-[11px] font-semibold text-slate-500 truncate tabular-nums">
                {activeReplay
                  ? `${activeReplay.mapLabel} · ${activeReplay.gameMode.toUpperCase()} · ${activeReplay.events.length} ${isAr ? 'خطوة' : 'steps'} · ${(estimateReplayByteSize(activeReplay) / 1024).toFixed(1)} KB`
                  : isAr
                  ? 'إعادات المعارك المرئية المحفوظة محلياً'
                  : 'Visual match replays saved locally for tactical study'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-display font-bold text-slate-700 cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-[#38A3FF]" />
              <span>{isAr ? 'استيراد' : 'Import'}</span>
            </button>
            {activeReplay && (
              <>
                <div className="hidden sm:flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200">
                  {([1, 2] as const).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      disabled={exportProgress !== null}
                      onClick={() => setExportSpeed(sp)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-display font-bold cursor-pointer ${
                        exportSpeed === sp ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                      title={sp === 1 ? (isAr ? 'تصدير بالمدة الكاملة 1x' : 'Full Duration 1x') : isAr ? 'تصدير سريع 2x' : 'Fast 2x'}
                    >
                      {sp === 1 ? (isAr ? 'كامل 1x' : '1x Full') : '2x'}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={exportProgress !== null}
                  onClick={() => handleExportVideo(activeReplay)}
                  className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#38A3FF] hover:bg-[#1D8FE8] disabled:bg-sky-400 text-white text-xs font-display font-bold cursor-pointer whitespace-nowrap shadow-[0_2px_0_#1B4F72]"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>
                    {exportProgress !== null
                      ? isAr
                        ? `جاري التصدير ${exportProgress}%`
                        : `Exporting ${exportProgress}%`
                      : isAr
                      ? `تصدير فيديو (${formatReplayDuration(totalDuration)})`
                      : `Export Video (${formatReplayDuration(totalDuration)})`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteReplay(activeReplay.id);
                    setCurrentTime(0);
                    setFocusedStepIdx(null);
                  }}
                  aria-label={isAr ? 'حذف الإعادة' : 'Delete replay'}
                  className="p-2 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={isAr ? 'إغلاق' : 'Close'}
              className="p-2 rounded-xl bg-slate-200/80 hover:bg-slate-300 text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Video Rendering Progress Bar */}
        {exportProgress !== null && (
          <div className="px-4 py-2 bg-sky-50 border-b border-sky-200 flex items-center justify-between gap-3 shrink-0">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-xs font-display font-bold text-[#1B4F72] mb-1">
                <span>
                  {isAr ? 'جاري تسجيل وتجهيز ملف الفيديو المرئي...' : 'Rendering visual match replay video...'}
                </span>
                <span className="tabular-nums">{exportProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-sky-200 overflow-hidden">
                <div
                  style={{ width: `${exportProgress}%` }}
                  className="h-full bg-[#38A3FF] transition-all duration-150"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (exportAbortRef.current) exportAbortRef.current.cancelled = true;
              }}
              className="px-2.5 py-1 rounded-lg bg-white border border-sky-300 text-xs font-display font-bold text-slate-700 cursor-pointer shrink-0"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        )}

        {/* Body */}
        {!activeReplay ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
              <Film className="w-7 h-7" />
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              {isAr ? 'لا توجد إعادات محفوظة بعد' : 'No Saved Conquest Replays Yet'}
            </h3>
            <p className="text-xs sm:text-sm font-medium text-slate-500 max-w-md">
              {isAr
                ? 'فُز بأي معركة ليتم حفظ تسلسل خطواتك تلقائياً لمشاهدتها وتصديرها كفيديو.'
                : 'Win any match to automatically save your battle sequence here for tactical review and video export.'}
            </p>
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 overflow-hidden">
            {/* Left/Main: Switcher + Canvas Viewport (Zoom & Pan Locked) + Playback Controls */}
            <div className="lg:col-span-8 flex flex-col shrink-0 lg:shrink lg:min-h-0 p-2.5 sm:p-4 gap-2 bg-slate-50/50 border-b lg:border-b-0 lg:border-e border-slate-200">
              {/* Saved Matches Switcher Strip */}
              {replays.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 shrink-0">
                  {replays.map((rep) => {
                    const active = rep.id === activeReplay.id;
                    return (
                      <button
                        key={rep.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(rep.id);
                          setCurrentTime(0);
                          setFocusedStepIdx(null);
                          setIsPlaying(true);
                          setZoomLevel(1.0);
                          setPanOffset({ x: 0, y: 0 });
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-display font-bold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {rep.mapLabel} · {rep.rank} · {formatReplayDuration(rep.durationSec)}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Canvas Replay Screen with Smooth Zoom, Pan & Pinch Support */}
              <div
                onWheel={(e) => {
                  e.preventDefault();
                  const delta = e.deltaY < 0 ? 0.15 : -0.15;
                  adjustZoom(zoomLevel + delta);
                }}
                onPointerDown={(e) => {
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
                  if (activePointersRef.current.size === 2) {
                    const pts = Array.from(activePointersRef.current.values());
                    pinchStartRef.current = {
                      dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y),
                      zoom: zoomLevel,
                    };
                    lastDragPosRef.current = null;
                    setIsPanning(false);
                  } else {
                    lastDragPosRef.current = { x: e.clientX, y: e.clientY };
                    setIsPanning(true);
                  }
                }}
                onPointerMove={(e) => {
                  if (!activePointersRef.current.has(e.pointerId)) return;
                  activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
                  if (activePointersRef.current.size === 2 && pinchStartRef.current) {
                    const pts = Array.from(activePointersRef.current.values());
                    const curDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
                    if (pinchStartRef.current.dist > 8) {
                      adjustZoom(pinchStartRef.current.zoom * (curDist / pinchStartRef.current.dist));
                    }
                  } else if (activePointersRef.current.size === 1 && lastDragPosRef.current) {
                    const dx = e.clientX - lastDragPosRef.current.x;
                    const dy = e.clientY - lastDragPosRef.current.y;
                    lastDragPosRef.current = { x: e.clientX, y: e.clientY };
                    setPanOffset((prev) => clampPanOffset(prev.x + dx, prev.y + dy, zoomLevel));
                  }
                }}
                onPointerUp={(e) => {
                  activePointersRef.current.delete(e.pointerId);
                  if (activePointersRef.current.size < 2) pinchStartRef.current = null;
                  if (activePointersRef.current.size === 1) {
                    const remaining = Array.from(activePointersRef.current.values())[0];
                    lastDragPosRef.current = { ...remaining };
                    setIsPanning(true);
                  } else {
                    lastDragPosRef.current = null;
                    setIsPanning(false);
                  }
                }}
                onPointerCancel={(e) => {
                  activePointersRef.current.delete(e.pointerId);
                  pinchStartRef.current = null;
                  lastDragPosRef.current = null;
                  setIsPanning(false);
                }}
                className={`relative w-full h-[210px] sm:h-[280px] lg:h-auto lg:flex-1 lg:min-h-[280px] shrink-0 lg:shrink rounded-2xl overflow-hidden border border-slate-200 bg-[#DCEAF5] touch-none select-none ${
                  isPanning ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                <canvas ref={canvasRef} className="w-full h-full block" />
                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
                  <div className="px-2.5 py-1 rounded-lg bg-slate-900/80 text-white text-[11px] font-display font-bold flex items-center gap-1.5 tabular-nums">
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      {isAr ? `التقييم ${activeReplay.rank}` : `Rank ${activeReplay.rank}`} ·{' '}
                      {activeReplay.territoriesCaptured} {isAr ? 'إقليم' : 'states'}
                    </span>
                  </div>
                  <div className="px-2.5 py-1 rounded-lg bg-white/90 text-slate-800 text-[11px] font-mono font-bold tabular-nums shadow-xs">
                    {formatReplayTimestamp(currentTime)} / {formatReplayTimestamp(totalDuration)}
                  </div>
                </div>

                {/* Zoom & Camera Reset Controls */}
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="absolute bottom-2.5 right-2.5 flex items-center gap-1 bg-white/90 backdrop-blur-xs p-1 rounded-xl border border-slate-200 shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => adjustZoom(zoomLevel - 0.25)}
                    disabled={zoomLevel <= 0.5}
                    aria-label={isAr ? 'تصغير' : 'Zoom out'}
                    className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40 text-slate-700 cursor-pointer"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-1.5 text-[11px] font-mono font-bold text-slate-800 tabular-nums">
                    {zoomLevel.toFixed(1)}x
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustZoom(zoomLevel + 0.25)}
                    disabled={zoomLevel >= 3.0}
                    aria-label={isAr ? 'تكبير' : 'Zoom in'}
                    className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40 text-slate-700 cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  {(zoomLevel !== 1.0 || panOffset.x !== 0 || panOffset.y !== 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        setZoomLevel(1.0);
                        setPanOffset({ x: 0, y: 0 });
                      }}
                      title={isAr ? 'إعادة ضبط الكاميرا' : 'Reset camera'}
                      className="p-1.5 rounded-lg hover:bg-sky-50 text-[#1B4F72] cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Scrubber & Playback Transport (always visible on mobile & desktop) */}
              <div className="shrink-0 space-y-2 bg-white p-2.5 sm:p-3 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-mono font-bold text-slate-600 tabular-nums w-11">
                    {formatReplayDuration(currentTime)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={totalDuration}
                    step={0.1}
                    value={Math.min(totalDuration, currentTime)}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setFocusedStepIdx(null);
                      setCurrentTime(Number(e.target.value));
                    }}
                    className="flex-1 accent-[#38A3FF] cursor-pointer"
                  />
                  <span className="text-xs font-mono font-bold text-slate-500 tabular-nums w-11 text-end">
                    {formatReplayDuration(totalDuration)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentTime(0);
                        setFocusedStepIdx(null);
                        setIsPlaying(true);
                      }}
                      title={isAr ? 'إعادة من البداية' : 'Restart'}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepNavigate(-1)}
                      title={isAr ? 'الخطوة السابقة' : 'Previous step'}
                      className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-display font-bold cursor-pointer"
                    >
                      <SkipBack className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{isAr ? 'السابق' : 'Prev'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFocusedStepIdx(null);
                        if (currentTime >= totalDuration - 0.05) {
                          setCurrentTime(0);
                        }
                        setIsPlaying((p) => !p);
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white text-xs font-display font-bold shadow-[0_2px_0_#15803D] cursor-pointer whitespace-nowrap"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      <span>{isPlaying ? (isAr ? 'إيقاف' : 'Pause') : (isAr ? 'تشغيل' : 'Play')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => stepNavigate(1)}
                      title={isAr ? 'الخطوة التالية' : 'Next step'}
                      className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-display font-bold cursor-pointer"
                    >
                      <span className="hidden sm:inline">{isAr ? 'التالي' : 'Next'}</span>
                      <SkipForward className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Playback Speed */}
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                    {SPEED_OPTIONS.map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => setSpeed(sp)}
                        className={`px-2 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors ${
                          speed === sp ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {sp}x
                      </button>
                    ))}
                  </div>
                </div>

                {/* Direct Social Share Engine (#Legendary_States · WhatsApp Only) */}
                {(() => {
                  const shareText = buildSocialShareText({
                    mapLabel: activeReplay.mapLabel,
                    rank: activeReplay.rank,
                    territoriesCaptured: activeReplay.territoriesCaptured,
                    troopsDefeated: activeReplay.troopsDefeated,
                    durationSec: totalDuration,
                    isAr,
                  });
                  const readyBlob = exportedVideo?.replayId === activeReplay.id ? exportedVideo : null;
                  return (
                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await triggerNativeShare({
                              title: `Legendary States · ${activeReplay.mapLabel} #Legendary_States`,
                              text: shareText,
                              videoBlob: readyBlob?.blob ?? null,
                              filename: readyBlob?.filename,
                            });
                            if (res === 'unsupported') {
                              await copyShareHashtagAndCaption(shareText);
                              onToast(isAr ? 'تم نسخ النص مع هاشتاج #Legendary_States!' : 'Caption & #Legendary_States copied!');
                            }
                          }}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-display font-bold text-[11px] cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>
                            {readyBlob
                              ? isAr ? 'مشاركة الفيديو' : 'Share Video'
                              : isAr ? 'مشاركة مباشرة' : 'Quick Share'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await copyShareHashtagAndCaption(shareText);
                            onToast(isAr ? 'تم نسخ #Legendary_States والوصف!' : 'Copied #Legendary_States caption!');
                          }}
                          className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-bold text-[11px] cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>#Legendary_States</span>
                        </button>
                      </div>
                      <a
                        href={buildPlatformShareUrl('whatsapp', shareText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          void copyShareHashtagAndCaption(shareText);
                          onToast(
                            isAr
                              ? 'تم نسخ #Legendary_States — جاهز للنشر على WhatsApp'
                              : 'Copied #Legendary_States — ready for WhatsApp'
                          );
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-[11px] whitespace-nowrap transition-opacity hover:opacity-95"
                      >
                        WhatsApp
                      </a>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Right: Independently Scrollable Conquest Steps Study Log */}
            <div className="lg:col-span-4 flex-1 min-h-0 flex flex-col bg-white overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 shrink-0">
                <div className="flex items-center gap-1.5 text-xs font-display font-bold text-slate-800">
                  <Swords className="w-4 h-4 text-[#38A3FF]" />
                  <span>{isAr ? 'تسلسل خطوات الفتح' : 'Conquest Steps'}</span>
                  <span className="text-slate-400 font-mono tabular-nums">({describedSteps.length})</span>
                </div>
                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setOnlyMyMoves(false)}
                    className={`px-2 py-1 rounded-md text-[11px] font-display font-bold cursor-pointer ${
                      !onlyMyMoves ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {isAr ? 'الكل' : 'All'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlyMyMoves(true)}
                    className={`px-2 py-1 rounded-md text-[11px] font-display font-bold cursor-pointer ${
                      onlyMyMoves ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {isAr ? 'خطواتي' : 'Mine'}
                  </button>
                </div>
              </div>

              <div ref={stepsListRef} className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100 p-2">
                {describedSteps.length === 0 ? (
                  <div className="p-6 text-center text-xs font-medium text-slate-500">
                    {isAr ? 'لم تُسجّل تحركات في هذه المباراة.' : 'No move events recorded for this filter.'}
                  </div>
                ) : (
                  describedSteps.map(({ idx, ev, meta }) => {
                    const isActive = idx === highlightedStepIdx;
                    return (
                      <button
                        key={`${idx}-${ev.t}`}
                        ref={isActive ? activeStepRowRef : null}
                        type="button"
                        onClick={() => jumpToStep(idx)}
                        className={`w-full text-start px-3 py-2 rounded-xl flex items-start gap-2.5 cursor-pointer transition-colors ${
                          isActive ? 'bg-sky-50 border border-sky-200' : 'hover:bg-slate-50 border border-transparent'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                          style={{ backgroundColor: meta.color }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
                            <span className="truncate">{meta.detail}</span>
                            <span className="font-mono tabular-nums shrink-0 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatReplayTimestamp(ev.t)}
                            </span>
                          </div>
                          <div className="font-display font-bold text-xs text-slate-900 truncate mt-0.5">
                            #{idx + 1} · {meta.title}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
