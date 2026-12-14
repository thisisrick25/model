import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Bookmark,
  Expand,
  Heart,
  RotateCcw,
} from 'lucide-react';
import { DISCIPLINES } from '../data/portfolio';
import type { Discipline, PortfolioWork, TenantProfile } from '../types/portfolio';

interface TimelineGalleryProps {
  profile: TenantProfile;
  activeEraId: string;
  onSelectEra: (eraId: string) => void;
  activeDiscipline: Discipline;
  onSelectDiscipline: (discipline: Discipline) => void;
  filteredWorks: PortfolioWork[];
  likedWorkKeys: string[];
  savedWorkKeys: string[];
  onToggleLike: (handle: string, workId: string) => void;
  onToggleSave: (handle: string, workId: string) => void;
  onOpenWork: (workId: string) => void;
}

const PIN_ASPECT_CLASSES: Record<PortfolioWork['gridVariant'], string> = {
  lead: 'aspect-[3/4]',
  tall: 'aspect-[2/3]',
  wide: 'aspect-[4/3]',
  square: 'aspect-[4/5]',
};

function getPinAspectClass(work: PortfolioWork, index: number): string {
  if (work.gridVariant && PIN_ASPECT_CLASSES[work.gridVariant]) {
    return PIN_ASPECT_CLASSES[work.gridVariant];
  }
  const cycle = ['aspect-[3/4]', 'aspect-[4/5]', 'aspect-[4/3]', 'aspect-[2/3]'];
  return cycle[index % cycle.length];
}

function PinterestPinCard({
  handle,
  work,
  pinIndex,
  isLiked,
  isSaved,
  onToggleLike,
  onToggleSave,
  onOpen,
}: {
  handle: string;
  work: PortfolioWork;
  pinIndex: number;
  isLiked: boolean;
  isSaved: boolean;
  onToggleLike: (handle: string, workId: string) => void;
  onToggleSave: (handle: string, workId: string) => void;
  onOpen: (id: string) => void;
}) {
  const [imgError, setImgError] = useState(false);
  const [burst, setBurst] = useState(false);
  const likesCount = work.likesCount ?? 120;

  const handleDoubleTap = () => {
    if (!isLiked) {
      onToggleLike(handle, work.id);
    }
    setBurst(true);
    window.setTimeout(() => setBurst(false), 550);
  };

  if (work.isArchivePlate) {
    return (
      <article className="break-inside-avoid mb-5 rounded-2xl p-6 bg-zinc-50 dark:bg-[#101012] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors">
        <button
          type="button"
          onClick={() => onOpen(work.id)}
          className="w-full text-left flex flex-col justify-between gap-6 focus-visible:outline-none"
        >
          <div className="flex items-center justify-between gap-3 w-full">
            <span className="font-mono text-xs text-zinc-500 tabular-nums">
              {work.indexLabel} · {work.year}
            </span>
            <ArrowUpRight className="w-4 h-4 text-zinc-400" aria-hidden="true" />
          </div>

          <div>
            <p className="text-xs text-zinc-500">{work.archiveSubtitle}</p>
            <h3 className="mt-1.5 font-serif text-2xl text-zinc-950 dark:text-zinc-50 leading-snug">
              {work.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {work.note}
            </p>
          </div>

          <div className="w-full pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-1.5">
            {work.archiveLines?.map((line) => (
              <div key={line.label} className="flex justify-between gap-2 text-[11px]">
                <span className="text-zinc-500">{line.label}</span>
                <span className="font-mono text-zinc-800 dark:text-zinc-200 truncate">
                  {line.value}
                </span>
              </div>
            ))}
          </div>
        </button>
      </article>
    );
  }

  const aspectClass = getPinAspectClass(work, pinIndex);

  return (
    <article className="break-inside-avoid mb-5 group">
      {/* Pin Media Surface */}
      <div
        onDoubleClick={handleDoubleTap}
        className={`relative rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 select-none ${aspectClass}`}
      >
        <button
          type="button"
          onClick={() => onOpen(work.id)}
          aria-label={`Inspect ${work.title} (${work.year})`}
          className="block w-full h-full text-left focus-visible:outline-none"
        >
          {work.imageSrc && !imgError ? (
            <img
              src={work.imageSrc}
              alt={work.alt || work.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex flex-col justify-between p-6">
              <span className="font-mono text-xs text-zinc-500">{work.year}</span>
              <p className="font-serif text-2xl">{work.title}</p>
            </div>
          )}
        </button>

        {/* Subtle Hover Gradient Scrim */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

        {burst && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Heart className="w-16 h-16 text-white fill-rose-600 drop-shadow-lg scale-110 opacity-95 transition-transform duration-200" />
          </div>
        )}

        {/* Pinterest-style Top-Right Save Action */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
          <button
            type="button"
            onClick={() => onToggleSave(handle, work.id)}
            aria-pressed={isSaved}
            aria-label={isSaved ? 'Remove saved pin' : 'Save pin'}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors shadow-sm ${
              isSaved
                ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950'
                : 'bg-rose-600 text-white hover:bg-rose-700'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        {/* Bottom Hover Controls (Like + Inspect) */}
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
          <button
            type="button"
            onClick={() => onToggleLike(handle, work.id)}
            aria-pressed={isLiked}
            aria-label={isLiked ? 'Unlike photo' : 'Like photo'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-mono backdrop-blur-xs transition-colors ${
              isLiked
                ? 'bg-rose-600 text-white'
                : 'bg-black/55 text-white hover:bg-black/75'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} aria-hidden="true" />
            <span className="tabular-nums">{likesCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpen(work.id)}
            aria-label={`Expand ${work.title}`}
            className="w-8 h-8 rounded-full bg-black/55 text-white hover:bg-black/75 backdrop-blur-xs flex items-center justify-center transition-colors"
          >
            <Expand className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Pinterest-style Clean Caption Beneath Pin */}
      <div className="pt-2.5 px-1 space-y-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-serif text-lg sm:text-xl text-zinc-950 dark:text-zinc-50 leading-snug truncate">
            {work.title}
          </h3>
          <span className="font-mono text-[11px] text-zinc-500 tabular-nums shrink-0">
            {work.year}
          </span>
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 truncate">
          {work.client} · {work.photographer} ·{' '}
          <span className="capitalize">{work.discipline}</span>
        </p>
      </div>
    </article>
  );
}

export function TimelineGallery({
  profile,
  activeEraId,
  onSelectEra,
  activeDiscipline,
  onSelectDiscipline,
  filteredWorks,
  likedWorkKeys,
  savedWorkKeys,
  onToggleLike,
  onToggleSave,
  onOpenWork,
}: TimelineGalleryProps) {
  const activeEra = profile.eras.find((e) => e.id === activeEraId);
  const isFilteredSubset = activeEraId !== 'all' || activeDiscipline !== 'all';

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [loopCount, setLoopCount] = useState(2);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const filterKey = `${profile.handle}:${activeEraId}:${activeDiscipline}:${filteredWorks
    .map((w) => w.id)
    .join(',')}`;

  useEffect(() => {
    setLoopCount(2);
    setShowBackToTop(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [filterKey]);

  const appendCycle = useCallback(() => {
    setLoopCount((prev) => Math.min(prev + 1, 24));
  }, []);

  useEffect(() => {
    const rootEl = scrollContainerRef.current;
    const sentinelEl = sentinelRef.current;
    if (!rootEl || !sentinelEl || filteredWorks.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          appendCycle();
        }
      },
      {
        root: rootEl,
        rootMargin: '0px 0px 360px 0px',
        threshold: 0.01,
      }
    );

    observer.observe(sentinelEl);
    return () => observer.disconnect();
  }, [appendCycle, filteredWorks.length, loopCount]);

  const handleReset = () => {
    onSelectEra('all');
    onSelectDiscipline('all');
  };

  return (
    <section id="timeline" className="py-10 lg:py-14 border-t border-zinc-200 dark:border-zinc-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header & Jump to Measurements/Booking */}
        <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-zinc-950 dark:text-zinc-50">
              Infinite Vertical Portfolio Feed
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Scroll vertically through the masonry board · Loops continuously
            </p>
          </div>

          <a
            href="#measurements"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors whitespace-nowrap"
          >
            <span>Measurements &amp; Booking</span>
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Interactive Career Timeline Highlights Strip */}
        <div
          role="group"
          aria-label="Career timeline eras"
          className="flex items-stretch gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            onClick={() => onSelectEra('all')}
            aria-pressed={activeEraId === 'all'}
            className={`min-w-[140px] text-left p-3.5 rounded-xl border transition-colors shrink-0 ${
              activeEraId === 'all'
                ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-zinc-50 dark:text-zinc-950 dark:border-zinc-50'
                : 'bg-white dark:bg-[#101012] text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] opacity-75">ALL ERAS</span>
              <span
                className={`h-1.5 w-4 rounded-full ${
                  activeEraId === 'all' ? 'bg-rose-500' : 'bg-zinc-300 dark:bg-zinc-700'
                }`}
              />
            </div>
            <div className="mt-2 font-serif text-base font-medium">Full Board</div>
            <div className="text-[11px] opacity-75">{profile.works.length} pins</div>
          </button>

          {profile.eras.map((era) => {
            const isSelected = activeEraId === era.id;
            return (
              <button
                key={era.id}
                type="button"
                onClick={() => onSelectEra(isSelected ? 'all' : era.id)}
                aria-pressed={isSelected}
                className={`min-w-[168px] text-left p-3.5 rounded-xl border transition-colors shrink-0 ${
                  isSelected
                    ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-zinc-50 dark:text-zinc-950 dark:border-zinc-50'
                    : 'bg-white dark:bg-[#101012] text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] tabular-nums opacity-75">
                    {era.year}
                  </span>
                  <span
                    className={`h-1.5 w-4 rounded-full ${
                      isSelected ? 'bg-rose-500' : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  />
                </div>
                <div className="mt-2 font-serif text-base font-medium truncate">{era.title}</div>
                <div className="text-[11px] opacity-75 truncate">{era.city}</div>
              </button>
            );
          })}
        </div>

        {/* Selected Era Dossier */}
        {activeEra && (
          <div className="mt-5 p-5 rounded-2xl bg-zinc-50 dark:bg-[#101012] border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-rose-600 dark:text-rose-400">
                {activeEra.year} · {activeEra.city} · {activeEra.featuredClient}
              </p>
              <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300 max-w-2xl">
                {activeEra.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectEra('all')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 rounded-md whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All Eras</span>
            </button>
          </div>
        )}

        {/* Discipline Filter Bar */}
        <div id="work" className="mt-7 flex flex-wrap items-center justify-between gap-4 pb-5">
          <div
            role="group"
            aria-label="Filter pins by discipline"
            className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg"
          >
            {DISCIPLINES.map((item) => {
              const active = activeDiscipline === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectDiscipline(item.id)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-mono tabular-nums">
              {filteredWorks.length} of {profile.works.length} pins
            </span>
            {showBackToTop && (
              <button
                type="button"
                onClick={() =>
                  scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
                }
                className="inline-flex items-center gap-1 text-zinc-700 dark:text-zinc-300 hover:text-rose-600 font-medium"
              >
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Top</span>
              </button>
            )}
            {isFilteredSubset && (
              <button
                type="button"
                onClick={handleReset}
                className="text-rose-600 dark:text-rose-400 hover:underline font-medium"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Pinterest-Style Infinite Vertical Masonry Feed */}
        {filteredWorks.length > 0 ? (
          <div className="relative rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#08080a]">
            <div
              ref={scrollContainerRef}
              onScroll={(e) => {
                setShowBackToTop(e.currentTarget.scrollTop > 320);
              }}
              aria-label={`${profile.displayName} infinite vertical Pinterest portfolio feed`}
              className="h-[74vh] min-h-[520px] max-h-[880px] overflow-y-auto p-4 sm:p-6 [scrollbar-width:thin]"
            >
              <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
                {Array.from({ length: loopCount }, (_, cycleIdx) =>
                  filteredWorks.map((work, itemIdx) => {
                    const key = `${profile.handle}:${work.id}`;
                    const pinNumber = cycleIdx * filteredWorks.length + itemIdx;
                    return (
                      <PinterestPinCard
                        key={`${cycleIdx}-${work.id}`}
                        handle={profile.handle}
                        work={work}
                        pinIndex={pinNumber}
                        isLiked={likedWorkKeys.includes(key)}
                        isSaved={savedWorkKeys.includes(key)}
                        onToggleLike={onToggleLike}
                        onToggleSave={onToggleSave}
                        onOpen={onOpenWork}
                      />
                    );
                  })
                )}
              </div>

              {/* Infinite Loop Sentinel */}
              <div
                ref={sentinelRef}
                className="pt-4 pb-6 flex items-center justify-center gap-3 text-xs text-zinc-500 dark:text-zinc-400"
              >
                <span className="font-mono tabular-nums">
                  Cycle {loopCount} · {loopCount * filteredWorks.length} pins loaded
                </span>
                <button
                  type="button"
                  onClick={appendCycle}
                  className="text-rose-600 dark:text-rose-400 hover:underline font-medium"
                >
                  Load more
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-16 px-6 text-center rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50/50 dark:bg-[#101012]">
            <p className="font-serif text-2xl text-zinc-900 dark:text-zinc-100">
              No pins match this era and discipline filter.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-zinc-950 dark:bg-zinc-50 dark:text-zinc-950 rounded-md"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Show Full Board</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
