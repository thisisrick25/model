import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Edit3,
  FileText,
  Mail,
  Moon,
  Share2,
  Sun,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import type { TenantProfile } from '../types/portfolio';

interface HeroProps {
  profile: TenantProfile;
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
  onOpenHeroWork: () => void;
  isOwner: boolean;
  isFollowing: boolean;
  onToggleFollow: (handle: string) => void;
  onNavigate: (path: string) => void;
}

function formatCompact(n: number): string {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(n);
}

export function Hero({
  profile,
  theme,
  onToggleTheme,
  onOpenHeroWork,
  isOwner,
  isFollowing,
  onToggleFollow,
  onNavigate,
}: HeroProps) {
  const [imgError, setImgError] = useState(false);
  const [copiedProfile, setCopiedProfile] = useState(false);

  const handleCopyProfile = async () => {
    const url = `${window.location.origin}/@${profile.handle}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedProfile(true);
    window.setTimeout(() => setCopiedProfile(false), 2000);
  };

  return (
    <section id="top" className="pt-8 pb-10 lg:pt-10 lg:pb-12">
      <div className="max-w-5xl mx-auto px-6 lg:px-10">
        {/* Top Social Utility Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Feed</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {isOwner && (
              <button
                type="button"
                onClick={() => onNavigate('/studio')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors whitespace-nowrap shrink-0"
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Profile</span>
              </button>
            )}

            <div
              role="group"
              aria-label="Color theme"
              className="inline-flex items-center p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shrink-0"
            >
              <button
                type="button"
                onClick={() => onToggleTheme('light')}
                aria-pressed={theme === 'light'}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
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
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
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
        </div>

        {/* Social Media Profile Header */}
        <div className="pt-8 lg:pt-10 flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
          {/* Circular Profile Avatar (tap to open Story Viewer) */}
          <button
            type="button"
            onClick={onOpenHeroWork}
            aria-label={`Watch ${profile.displayName} story highlights`}
            className="group relative shrink-0 p-1 rounded-full bg-gradient-to-tr from-rose-600 via-amber-400 to-zinc-950 dark:to-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
          >
            <div className="p-1 rounded-full bg-white dark:bg-[#050505]">
              {!imgError && profile.heroImageUrl ? (
                <img
                  src={profile.heroImageUrl}
                  alt={`${profile.displayName} portrait`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center font-serif text-3xl">
                  {profile.displayName.slice(0, 1)}
                </div>
              )}
            </div>
          </button>

          {/* Identity, Stats, Bio & Social Action Buttons */}
          <div className="flex-1 min-w-0 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-zinc-950 dark:text-zinc-50">
                    {profile.displayName}
                  </h1>
                  <span className="font-mono text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                    @{profile.handle}
                  </span>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                  {profile.cities.join(' · ')} <span aria-hidden="true">/</span> {profile.tagline}
                </p>
              </div>
            </div>

            {/* Social Counters Row */}
            <div className="flex flex-wrap items-center gap-6 sm:gap-10 py-3 border-y border-zinc-200 dark:border-zinc-800">
              <div>
                <span className="font-mono text-lg sm:text-xl text-zinc-950 dark:text-zinc-50 tabular-nums">
                  {profile.works.length}
                </span>
                <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-400">posts</span>
              </div>

              <div>
                <span className="font-mono text-lg sm:text-xl text-zinc-950 dark:text-zinc-50 tabular-nums">
                  {formatCompact(profile.followersCount ?? 0)}
                </span>
                <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-400">followers</span>
              </div>

              <div>
                <span className="font-mono text-lg sm:text-xl text-zinc-950 dark:text-zinc-50 tabular-nums">
                  {profile.eras.length}
                </span>
                <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-400">eras</span>
              </div>

              {profile.metrics[1] && (
                <div>
                  <span className="font-mono text-lg sm:text-xl text-zinc-950 dark:text-zinc-50 tabular-nums">
                    {profile.metrics[1].value}
                  </span>
                  <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-400">
                    {profile.metrics[1].label.toLowerCase()}
                  </span>
                </div>
              )}
            </div>

            {/* Bio */}
            <p className="text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300 max-w-2xl">
              {profile.bio}
            </p>

            {/* Primary Social Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onToggleFollow(profile.handle)}
                aria-pressed={isFollowing}
                className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isFollowing
                    ? 'border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                    : 'bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200'
                }`}
              >
                {isFollowing ? (
                  <>
                    <UserCheck className="w-4 h-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                    <span>Following</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" aria-hidden="true" />
                    <span>Follow</span>
                  </>
                )}
              </button>

              <a
                href="#booking"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-zinc-50 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Book / Message</span>
              </a>

              <button
                type="button"
                onClick={() => onNavigate(`/@${profile.handle}/comp-card`)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-zinc-50 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>Comp Card</span>
              </button>

              <button
                type="button"
                onClick={handleCopyProfile}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
              >
                {copiedProfile ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" aria-hidden="true" />
                    <span>Share</span>
                  </>
                )}
              </button>
            </div>

            {/* Linktree-style External Channels */}
            {profile.socialLinks.length > 0 && (
              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                {profile.socialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-zinc-700 dark:text-zinc-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
