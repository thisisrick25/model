import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { PortfolioWork } from '../types/portfolio';

interface LightboxProps {
  work: PortfolioWork | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  currentIndex: number;
  totalCount: number;
}

export function Lightbox({
  work,
  onClose,
  onPrev,
  onNext,
  currentIndex,
  totalCount,
}: LightboxProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [work?.id]);

  useEffect(() => {
    if (!work) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onPrev();
      if (event.key === 'ArrowRight') onNext();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [work, onClose, onPrev, onNext]);

  if (!work) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={work.title}
      className="fixed inset-0 z-50 bg-white/95 dark:bg-[#050505]/95 backdrop-blur-md flex flex-col"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 px-6 lg:px-10 h-16 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
        <div className="flex items-center gap-3 text-xs font-mono text-zinc-600 dark:text-zinc-400 tabular-nums">
          <span>
            {String(currentIndex + 1).padStart(2, '0')} / {String(totalCount).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span className="capitalize">{work.discipline}</span>
          <span aria-hidden="true">·</span>
          <span>{work.year}</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close fullscreen viewer"
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] text-xs font-medium text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
        >
          <span>Close</span>
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Main Viewer */}
      <div className="flex-1 overflow-y-auto px-6 lg:px-10 py-8 flex items-center justify-center">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Media Stage */}
          <div className="lg:col-span-8 flex items-center justify-center">
            {work.isArchivePlate ? (
              <div className="w-full max-w-2xl p-8 sm:p-12 rounded-2xl bg-zinc-50 dark:bg-[#101012] border border-zinc-200 dark:border-zinc-800">
                <p className="font-mono text-xs text-rose-600 dark:text-rose-400 tabular-nums">
                  {work.indexLabel} · {work.archiveSubtitle}
                </p>
                <h2 className="mt-4 font-serif text-4xl sm:text-5xl font-normal text-zinc-950 dark:text-zinc-50">
                  {work.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {work.note}
                </p>
                <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                  {work.archiveLines?.map((line) => (
                    <div
                      key={line.label}
                      className="flex items-center justify-between gap-4 text-sm"
                    >
                      <span className="text-zinc-500 dark:text-zinc-400">{line.label}</span>
                      <span className="font-mono text-zinc-950 dark:text-zinc-100 tabular-nums">
                        {line.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : work.imageSrc && !imgError ? (
              <div className="relative w-full max-h-[72vh] flex items-center justify-center overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                <img
                  src={work.imageSrc}
                  alt={work.alt || work.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="max-h-[72vh] w-auto max-w-full object-contain"
                />
              </div>
            ) : (
              <div className="w-full aspect-[4/3] rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center p-10">
                <p className="font-serif text-2xl text-zinc-700 dark:text-zinc-300">{work.title}</p>
              </div>
            )}
          </div>

          {/* Credits & Controls */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-8">
            <div>
              <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                {work.client} · {work.location}
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-zinc-950 dark:text-zinc-50">
                {work.title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {work.note}
              </p>

              <dl className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500 dark:text-zinc-400">Client</dt>
                  <dd className="font-medium text-zinc-950 dark:text-zinc-100 text-right">
                    {work.client}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500 dark:text-zinc-400">Photography</dt>
                  <dd className="font-medium text-zinc-950 dark:text-zinc-100 text-right">
                    {work.photographer}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500 dark:text-zinc-400">Location</dt>
                  <dd className="font-medium text-zinc-950 dark:text-zinc-100 text-right">
                    {work.location}
                  </dd>
                </div>
                <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <dt className="text-xs text-zinc-500 dark:text-zinc-400">Production Credits</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {work.credits}
                  </dd>
                </div>
              </dl>
            </div>

            {totalCount > 1 && (
              <div className="flex items-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={onPrev}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] text-xs font-medium text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] text-xs font-medium text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
