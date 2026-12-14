import { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Compass,
  FileText,
  Heart,
  Home,
  MessageCircle,
  Moon,
  Plus,
  Search,
  Share2,
  Sun,
  UserPlus,
  Users,
} from 'lucide-react';
import { DISCIPLINES } from '../data/portfolio';
import type { AuthUser, Discipline, PortfolioWork, TenantProfile } from '../types/portfolio';

interface DirectoryPageProps {
  profiles: TenantProfile[];
  loading: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
  currentUser: AuthUser | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  followedHandles: string[];
  likedWorkKeys: string[];
  savedWorkKeys: string[];
  onToggleFollow: (handle: string) => void;
  onToggleLike: (handle: string, workId: string) => void;
  onToggleSave: (handle: string, workId: string) => void;
  onOpenStory: (handle: string) => void;
  onOpenFeedWork: (profile: TenantProfile, work: PortfolioWork) => void;
  onNavigate: (path: string) => void;
}

type FeedTab = 'for-you' | 'following' | 'saved';

interface FeedPost {
  key: string;
  profile: TenantProfile;
  work: PortfolioWork;
}

const TRENDING_TOPICS = [
  { label: 'Resort 26 · Mallorca', query: 'Mallorca', count: '18.4k views' },
  { label: 'Paris Couture Runway', query: 'Paris', count: '14.2k views' },
  { label: 'Movement Direction', query: 'Movement', count: '9.8k views' },
  { label: 'Tokyo Skincare Monograph', query: 'Tokyo', count: '7.6k views' },
];

function formatCount(n: number): string {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(n);
}

export function DirectoryPage({
  profiles,
  loading,
  theme,
  onToggleTheme,
  currentUser,
  searchQuery,
  onSearchChange,
  followedHandles,
  likedWorkKeys,
  savedWorkKeys,
  onToggleFollow,
  onToggleLike,
  onToggleSave,
  onOpenStory,
  onOpenFeedWork,
  onNavigate,
}: DirectoryPageProps) {
  const [feedTab, setFeedTab] = useState<FeedTab>('for-you');
  const [discipline, setDiscipline] = useState<Discipline>('all');
  const [copiedPostKey, setCopiedPostKey] = useState<string | null>(null);
  const [burstPostKey, setBurstPostKey] = useState<string | null>(null);

  const allPosts = useMemo<FeedPost[]>(() => {
    const maxWorks = Math.max(0, ...profiles.map((p) => p.works.length));
    const interleaved: FeedPost[] = [];

    for (let i = 0; i < maxWorks; i++) {
      for (const profile of profiles) {
        const work = profile.works[i];
        if (work && work.imageSrc && !work.isArchivePlate) {
          interleaved.push({
            key: `${profile.handle}:${work.id}`,
            profile,
            work,
          });
        }
      }
    }
    return interleaved;
  }, [profiles]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase().replace(/^@/, '');
    return allPosts.filter(({ key, profile, work }) => {
      if (feedTab === 'following' && !followedHandles.includes(profile.handle)) {
        return false;
      }
      if (feedTab === 'saved' && !savedWorkKeys.includes(key)) {
        return false;
      }
      if (discipline !== 'all' && work.discipline !== discipline) {
        return false;
      }
      if (!q) return true;
      return (
        profile.handle.includes(q) ||
        profile.displayName.toLowerCase().includes(q) ||
        profile.cities.some((c) => c.toLowerCase().includes(q)) ||
        work.title.toLowerCase().includes(q) ||
        work.client.toLowerCase().includes(q) ||
        work.location.toLowerCase().includes(q) ||
        work.discipline.toLowerCase().includes(q)
      );
    });
  }, [allPosts, feedTab, followedHandles, savedWorkKeys, discipline, searchQuery]);

  const filteredTalent = useMemo(() => {
    const q = searchQuery.trim().toLowerCase().replace(/^@/, '');
    if (!q) return profiles;
    return profiles.filter(
      (p) =>
        p.handle.includes(q) ||
        p.displayName.toLowerCase().includes(q) ||
        p.cities.some((c) => c.toLowerCase().includes(q))
    );
  }, [profiles, searchQuery]);

  const handleSharePost = async (postKey: string, handle: string) => {
    const shareUrl = `${window.location.origin}/@${handle}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedPostKey(postKey);
    window.setTimeout(() => {
      setCopiedPostKey((curr) => (curr === postKey ? null : curr));
    }, 2000);
  };

  const handleDoubleTapLike = (postKey: string, handle: string, workId: string) => {
    if (!likedWorkKeys.includes(postKey)) {
      onToggleLike(handle, workId);
    }
    setBurstPostKey(postKey);
    window.setTimeout(() => {
      setBurstPostKey((curr) => (curr === postKey ? null : curr));
    }, 550);
  };

  return (
    <div id="top" className="py-5 lg:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT RAIL (X / Meta Desktop Navigation) */}
          <aside className="hidden lg:flex lg:col-span-3 flex-col gap-5 sticky top-24">
            <nav
              aria-label="Social feed navigation"
              className="p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012] space-y-1"
            >
              <button
                type="button"
                onClick={() => setFeedTab('for-you')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                  feedTab === 'for-you'
                    ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                }`}
              >
                <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>For You</span>
              </button>

              <button
                type="button"
                onClick={() => setFeedTab('following')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                  feedTab === 'following'
                    ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Following</span>
                </span>
                <span className="font-mono text-xs tabular-nums opacity-75">
                  {followedHandles.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFeedTab('saved')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                  feedTab === 'saved'
                    ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Bookmarks</span>
                </span>
                <span className="font-mono text-xs tabular-nums opacity-75">
                  {savedWorkKeys.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/studio')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors"
              >
                <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{currentUser ? 'Studio' : 'Create Profile'}</span>
              </button>
            </nav>

            {/* Primary X-style Post CTA */}
            <button
              type="button"
              onClick={() => onNavigate('/studio')}
              className="w-full py-3 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-full transition-colors"
            >
              {currentUser ? 'Post New Frame' : 'Claim Your @handle'}
            </button>

            {/* Theme Mode Switcher */}
            <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012] flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Theme
              </span>
              <div
                role="group"
                aria-label="Color theme"
                className="inline-flex items-center p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg"
              >
                <button
                  type="button"
                  onClick={() => onToggleTheme('light')}
                  aria-pressed={theme === 'light'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    theme === 'light'
                      ? 'bg-white text-zinc-950 shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleTheme('dark')}
                  aria-pressed={theme === 'dark'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    theme === 'dark'
                      ? 'bg-zinc-800 text-zinc-50 shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dark</span>
                </button>
              </div>
            </div>

            {currentUser && (
              <button
                type="button"
                onClick={() => onNavigate(`/@${currentUser.handle}`)}
                className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012] text-left hover:border-zinc-400 transition-colors"
              >
                <p className="font-mono text-[11px] text-rose-600 dark:text-rose-400">
                  ACTIVE ACCOUNT
                </p>
                <p className="mt-1 text-sm font-medium text-zinc-950 dark:text-zinc-50 truncate">
                  {currentUser.displayName}
                </p>
                <p className="font-mono text-xs text-zinc-500 truncate">@{currentUser.handle}</p>
              </button>
            )}
          </aside>

          {/* CENTER FEED (Snapchat Stories + X Tabs + Instagram Feed) */}
          <div className="lg:col-span-6 space-y-5">
            {/* Mobile Compact Search + Theme Switch */}
            <div className="flex sm:hidden items-center gap-2">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search @handles or cities..."
                  aria-label="Search Monograph"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-[#101012] border border-zinc-200 dark:border-zinc-800 rounded-full"
                />
              </div>
              <button
                type="button"
                onClick={() => onToggleTheme(theme === 'light' ? 'dark' : 'light')}
                aria-label="Toggle color theme"
                className="p-2 border border-zinc-200 dark:border-zinc-800 rounded-full bg-white dark:bg-[#101012]"
              >
                {theme === 'light' ? (
                  <Moon className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Sun className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {/* X / Threads Pinned Feed Tabs */}
            <div className="flex items-center border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012] rounded-t-2xl px-2">
              {(
                [
                  { id: 'for-you', label: 'For You' },
                  { id: 'following', label: `Following (${followedHandles.length})` },
                  { id: 'saved', label: `Saved (${savedWorkKeys.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFeedTab(tab.id)}
                  className={`flex-1 py-3.5 text-xs sm:text-sm font-medium relative transition-colors whitespace-nowrap ${
                    feedTab === tab.id
                      ? 'text-zinc-950 dark:text-zinc-50'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  {feedTab === tab.id && (
                    <span className="absolute inset-x-6 bottom-0 h-0.5 bg-rose-600 rounded-full" />
                  )}
                </button>
              ))}
            </div>

            {/* Snapchat / Instagram Stories Ring Strip */}
            <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012]">
              <div className="flex items-center gap-4 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/studio')}
                  className="flex flex-col items-center gap-1.5 shrink-0 group focus-visible:outline-none"
                >
                  <div className="w-16 h-16 rounded-full border border-dashed border-zinc-400 dark:border-zinc-600 flex items-center justify-center bg-zinc-50 dark:bg-zinc-900 group-hover:border-rose-600 transition-colors">
                    <Plus className="w-5 h-5 text-zinc-700 dark:text-zinc-300" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                    {currentUser ? 'Post' : 'Join'}
                  </span>
                </button>

                {profiles.map((profile) => (
                  <button
                    key={profile.handle}
                    type="button"
                    onClick={() => onOpenStory(profile.handle)}
                    aria-label={`Watch ${profile.displayName} story`}
                    className="flex flex-col items-center gap-1.5 shrink-0 group focus-visible:outline-none"
                  >
                    <div className="p-0.5 rounded-full bg-gradient-to-tr from-rose-600 via-amber-400 to-zinc-900 dark:to-zinc-100">
                      <div className="p-0.5 rounded-full bg-white dark:bg-[#101012]">
                        <img
                          src={profile.heroImageUrl}
                          alt={profile.displayName}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-full object-cover object-top transition-transform duration-200 group-hover:scale-105"
                        />
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300 group-hover:text-rose-600 dark:group-hover:text-rose-400 max-w-[72px] truncate">
                      @{profile.handle}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Discipline Filter Chips */}
            <div className="flex items-center justify-between gap-3">
              <div
                role="group"
                aria-label="Filter feed by discipline"
                className="flex items-center gap-1.5 overflow-x-auto pb-1"
              >
                {DISCIPLINES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDiscipline(item.id)}
                    aria-pressed={discipline === item.id}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 ${
                      discipline === item.id
                        ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-zinc-50 dark:text-zinc-950 dark:border-zinc-50'
                        : 'bg-white dark:bg-[#101012] text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="text-xs text-rose-600 dark:text-rose-400 hover:underline whitespace-nowrap shrink-0"
                >
                  Clear search
                </button>
              )}
            </div>

            {/* Social Feed Stream */}
            {loading ? (
              <div className="space-y-6">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className="h-[520px] rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#101012] animate-pulse"
                  />
                ))}
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="py-16 px-6 text-center rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#101012]">
                <p className="font-serif text-2xl text-zinc-950 dark:text-zinc-50">
                  {feedTab === 'following'
                    ? 'Follow models to fill your Following stream'
                    : feedTab === 'saved'
                      ? 'No bookmarked frames yet'
                      : 'No posts match this filter'}
                </p>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {feedTab === 'following'
                    ? 'Tap Follow on any creator in the feed or Who to Follow rail.'
                    : 'Switch back to For You or clear your search filter.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFeedTab('for-you');
                    setDiscipline('all');
                    onSearchChange('');
                  }}
                  className="mt-5 px-5 py-2.5 text-xs font-medium bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950 rounded-full"
                >
                  Back to For You
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredPosts.map(({ key, profile, work }) => {
                  const isFollowed = followedHandles.includes(profile.handle);
                  const isLiked = likedWorkKeys.includes(key);
                  const isSaved = savedWorkKeys.includes(key);
                  const isBurst = burstPostKey === key;
                  const likesDisplay = work.likesCount ?? 120;

                  return (
                    <article
                      key={key}
                      className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012] overflow-hidden"
                    >
                      {/* Post Header */}
                      <div className="px-5 py-3.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => onOpenStory(profile.handle)}
                            aria-label={`Watch ${profile.displayName} story`}
                            className="p-0.5 rounded-full bg-gradient-to-tr from-rose-600 to-zinc-900 dark:to-zinc-100 shrink-0"
                          >
                            <img
                              src={profile.heroImageUrl}
                              alt={profile.displayName}
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-full object-cover object-top border border-white dark:border-[#101012]"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => onNavigate(`/@${profile.handle}`)}
                            className="min-w-0 text-left group focus-visible:outline-none"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-medium text-zinc-950 dark:text-zinc-50 group-hover:underline truncate">
                                {profile.displayName}
                              </span>
                              <span className="font-mono text-xs text-zinc-500 truncate">
                                @{profile.handle}
                              </span>
                            </div>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                              {work.location} · {work.year} ·{' '}
                              <span className="capitalize">{work.discipline}</span>
                            </p>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleFollow(profile.handle)}
                          className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 ${
                            isFollowed
                              ? 'border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                              : 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950 hover:opacity-90'
                          }`}
                        >
                          {isFollowed ? 'Following' : 'Follow'}
                        </button>
                      </div>

                      {/* Double-Tapable Post Media */}
                      <div
                        onDoubleClick={() => handleDoubleTapLike(key, profile.handle, work.id)}
                        className="relative bg-zinc-100 dark:bg-zinc-900 overflow-hidden select-none"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenFeedWork(profile, work)}
                          aria-label={`Open ${work.title}`}
                          className="block w-full focus-visible:outline-none"
                        >
                          <img
                            src={work.imageSrc}
                            alt={work.alt || work.title}
                            referrerPolicy="no-referrer"
                            className="w-full max-h-[580px] object-cover object-center transition-transform duration-300 hover:scale-[1.01]"
                          />
                        </button>

                        {isBurst && (
                          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <Heart className="w-20 h-20 text-white fill-rose-600 drop-shadow-lg scale-110 opacity-95 transition-transform duration-200" />
                          </div>
                        )}
                      </div>

                      {/* X / Meta Engagement Row */}
                      <div className="px-5 pt-3.5 pb-5 space-y-2.5">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-5">
                            <button
                              type="button"
                              onClick={() => onToggleLike(profile.handle, work.id)}
                              aria-pressed={isLiked}
                              aria-label={isLiked ? 'Unlike post' : 'Like post'}
                              className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                                isLiked
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-zinc-700 dark:text-zinc-300 hover:text-rose-600'
                              }`}
                            >
                              <Heart
                                className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`}
                                aria-hidden="true"
                              />
                              <span className="font-mono tabular-nums">{likesDisplay}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                onNavigate(`/@${profile.handle}`);
                                window.setTimeout(() => {
                                  document
                                    .getElementById('booking')
                                    ?.scrollIntoView({ behavior: 'smooth' });
                                }, 140);
                              }}
                              className="inline-flex items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
                            >
                              <MessageCircle className="w-4 h-4" aria-hidden="true" />
                              <span>Book</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSharePost(key, profile.handle)}
                              aria-label="Copy profile link"
                              className="inline-flex items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
                            >
                              {copiedPostKey === key ? (
                                <>
                                  <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Share2 className="w-4 h-4" aria-hidden="true" />
                                  <span>Share</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => onNavigate(`/@${profile.handle}/comp-card`)}
                              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
                            >
                              <FileText className="w-4 h-4" aria-hidden="true" />
                              <span>Comp Card</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onToggleSave(profile.handle, work.id)}
                            aria-pressed={isSaved}
                            aria-label={isSaved ? 'Remove bookmark' : 'Bookmark post'}
                            className={`p-1.5 transition-colors ${
                              isSaved
                                ? 'text-zinc-950 dark:text-zinc-50'
                                : 'text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-100'
                            }`}
                          >
                            <Bookmark
                              className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>

                        <div>
                          <p className="text-sm text-zinc-950 dark:text-zinc-50">
                            <button
                              type="button"
                              onClick={() => onNavigate(`/@${profile.handle}`)}
                              className="font-medium mr-2 hover:underline"
                            >
                              @{profile.handle}
                            </button>
                            <span className="font-serif text-lg">{work.title}</span>
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {work.note} · {work.client} ({work.photographer})
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT RAIL (X Trending Topics + Who to Follow) */}
          <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-24">
            {/* Trending Eras & Cities (X-style) */}
            <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012] space-y-3">
              <h2 className="font-serif text-xl text-zinc-950 dark:text-zinc-50">
                Trending Seasons
              </h2>
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {TRENDING_TOPICS.map((topic) => (
                  <button
                    key={topic.label}
                    type="button"
                    onClick={() => onSearchChange(topic.query)}
                    className="w-full py-2.5 first:pt-1 last:pb-1 text-left group"
                  >
                    <p className="text-xs font-medium text-zinc-950 dark:text-zinc-50 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                      {topic.label}
                    </p>
                    <p className="font-mono text-[11px] text-zinc-500 tabular-nums">
                      {topic.count}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Who to Follow */}
            <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl text-zinc-950 dark:text-zinc-50">
                  Who to Follow
                </h2>
                <span className="font-mono text-xs text-zinc-500 tabular-nums">
                  {filteredTalent.length}
                </span>
              </div>

              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filteredTalent.map((profile) => {
                  const isFollowed = followedHandles.includes(profile.handle);
                  return (
                    <div
                      key={profile.handle}
                      className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => onNavigate(`/@${profile.handle}`)}
                        className="flex items-center gap-3 min-w-0 text-left group focus-visible:outline-none"
                      >
                        <img
                          src={profile.heroImageUrl}
                          alt={profile.displayName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover object-top border border-zinc-200 dark:border-zinc-800 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-zinc-950 dark:text-zinc-50 group-hover:underline truncate">
                            {profile.displayName}
                          </p>
                          <p className="font-mono text-[11px] text-zinc-500 truncate">
                            @{profile.handle} · {formatCount(profile.followersCount ?? 0)}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleFollow(profile.handle)}
                        aria-label={
                          isFollowed
                            ? `Unfollow ${profile.displayName}`
                            : `Follow ${profile.displayName}`
                        }
                        className={`inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-medium rounded-full transition-colors whitespace-nowrap shrink-0 ${
                          isFollowed
                            ? 'border border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300'
                            : 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950'
                        }`}
                      >
                        {!isFollowed && <UserPlus className="w-3 h-3" aria-hidden="true" />}
                        <span>{isFollowed ? 'Following' : 'Follow'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
