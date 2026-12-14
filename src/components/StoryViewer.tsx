import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Mail,
  Pause,
  Play,
  X,
} from 'lucide-react';
import type { PortfolioWork, TenantProfile } from '../types/portfolio';

interface StoryViewerProps {
  profiles: TenantProfile[];
  initialHandle: string | null;
  likedWorkKeys: string[];
  onToggleLike: (handle: string, workId: string) => void;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

const STORY_DURATION_MS = 4500;

export function StoryViewer({
  profiles,
  initialHandle,
  likedWorkKeys,
  onToggleLike,
  onClose,
  onNavigate,
}: StoryViewerProps) {
  const storyProfiles = useMemo(
    () =>
      profiles.filter((p) => p.works.some((w) => w.imageSrc && !w.isArchivePlate)),
    [profiles]
  );

  const [profileIndex, setProfileIndex] = useState(0);
  const [frameIndex, setFrameIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!initialHandle) return;
    const idx = storyProfiles.findIndex((p) => p.handle === initialHandle);
    setProfileIndex(idx >= 0 ? idx : 0);
    setFrameIndex(0);
    setProgress(0);
    setPaused(false);
  }, [initialHandle, storyProfiles]);

  const activeProfile = storyProfiles[profileIndex] || null;
  const frames: PortfolioWork[] = useMemo(() => {
    if (!activeProfile) return [];
    return activeProfile.works.filter((w) => w.imageSrc && !w.isArchivePlate);
  }, [activeProfile]);

  const activeFrame = frames[frameIndex] || null;

  const goNext = useCallback(() => {
    if (frameIndex + 1 < frames.length) {
      setFrameIndex((i) => i + 1);
      setProgress(0);
      return;
    }
    if (profileIndex + 1 < storyProfiles.length) {
      setProfileIndex((i) => i + 1);
      setFrameIndex(0);
      setProgress(0);
      return;
    }
    onClose();
  }, [frameIndex, frames.length, profileIndex, storyProfiles.length, onClose]);

  const goPrev = useCallback(() => {
    if (frameIndex > 0) {
      setFrameIndex((i) => i - 1);
      setProgress(0);
      return;
    }
    if (profileIndex > 0) {
      const prevProf = storyProfiles[profileIndex - 1];
      const prevFrames = prevProf.works.filter((w) => w.imageSrc && !w.isArchivePlate);
      setProfileIndex((i) => i - 1);
      setFrameIndex(Math.max(0, prevFrames.length - 1));
      setProgress(0);
    }
  }, [frameIndex, profileIndex, storyProfiles]);

  useEffect(() => {
    if (!initialHandle || !activeProfile || !activeFrame || paused) return;

    const tickMs = 50;
    const step = (tickMs / STORY_DURATION_MS) * 100;
    const timer = window.setInterval(() => {
      setProgress((prev) => Math.min(100, prev + step));
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [initialHandle, activeProfile, activeFrame, paused]);

  useEffect(() => {
    if (progress >= 100) {
      goNext();
    }
  }, [progress, goNext]);

  useEffect(() => {
    if (!initialHandle) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [initialHandle, goNext, goPrev, onClose]);

  if (!initialHandle || !activeProfile || !activeFrame) return null;

  const likeKey = `${activeProfile.handle}:${activeFrame.id}`;
  const isLiked = likedWorkKeys.includes(likeKey);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${activeProfile.displayName} stories`}
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-0 sm:p-6"
    >
      {/* Desktop Prev Story Arrow */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous story"
        className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors mr-4"
      >
        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
      </button>

      {/* Vertical 9:16 Snapchat / Instagram Story Stage */}
      <div className="relative w-full h-full sm:w-[420px] sm:h-[760px] sm:max-h-[90vh] sm:rounded-2xl overflow-hidden bg-zinc-950 border-0 sm:border sm:border-zinc-800 flex flex-col justify-between">
        {/* Background Media */}
        <img
          src={activeFrame.imageSrc}
          alt={activeFrame.alt || activeFrame.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center select-none"
        />

        {/* Top & Bottom Scrims */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/80 via-black/40 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

        {/* Tap Zones (Snapchat-style left/right navigation) */}
        <div className="absolute inset-0 z-10 grid grid-cols-12">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous frame"
            className="col-span-4 h-full focus:outline-none"
          />
          <button
            type="button"
            onClick={goNext}
            aria-label="Next frame"
            className="col-span-8 h-full focus:outline-none"
          />
        </div>

        {/* Top Progress Bars + Author Bar */}
        <div className="relative z-20 p-4 space-y-3">
          <div className="flex items-center gap-1.5">
            {frames.map((frame, idx) => {
              const fill =
                idx < frameIndex ? 100 : idx === frameIndex ? progress : 0;
              return (
                <div
                  key={frame.id}
                  className="flex-1 h-0.5 rounded-full bg-white/30 overflow-hidden"
                >
                  <div
                    className="h-full w-full origin-left bg-white transition-transform duration-75 ease-linear"
                    style={{ transform: `scaleX(${Math.max(0, Math.min(1, fill / 100))})` }}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate(`/@${activeProfile.handle}`);
              }}
              className="flex items-center gap-2.5 min-w-0 text-left"
            >
              <img
                src={activeProfile.heroImageUrl}
                alt={activeProfile.displayName}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover object-top border border-white/40 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-white truncate">
                  {activeProfile.displayName}
                </p>
                <p className="font-mono text-[11px] text-zinc-300 truncate">
                  @{activeProfile.handle} · {activeFrame.year}
                </p>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Resume story' : 'Pause story'}
                className="w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/65 transition-colors"
              >
                {paused ? (
                  <Play className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Pause className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close stories"
                className="w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/65 transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Caption & Quick Actions */}
        <div className="relative z-20 p-5 space-y-4">
          <div>
            <p className="font-mono text-[11px] text-zinc-300 uppercase tracking-wider">
              {activeFrame.discipline} · {activeFrame.location}
            </p>
            <h3 className="mt-0.5 font-serif text-2xl text-white leading-tight">
              {activeFrame.title}
            </h3>
            <p className="mt-1 text-xs text-zinc-300 line-clamp-2">
              {activeFrame.note}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleLike(activeProfile.handle, activeFrame.id)}
                aria-pressed={isLiked}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium backdrop-blur-xs transition-colors ${
                  isLiked
                    ? 'bg-rose-600 text-white'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span className="font-mono tabular-nums">
                  {activeFrame.likesCount ?? 120}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate(`/@${activeProfile.handle}`);
                  window.setTimeout(() => {
                    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
                  }, 120);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white/15 text-white hover:bg-white/25 backdrop-blur-xs transition-colors"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Book</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate(`/@${activeProfile.handle}`);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-white text-zinc-950 hover:bg-zinc-200 transition-colors"
            >
              <span>Profile</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Next Story Arrow */}
      <button
        type="button"
        onClick={goNext}
        aria-label="Next story"
        className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors ml-4"
      >
        <ChevronRight className="w-5 h-5" aria-hidden="true" />
      </button>
    </div>
  );
}
