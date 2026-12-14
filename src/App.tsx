/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Home, PlayCircle, PlusSquare, User } from 'lucide-react';
import { CompCardPage } from './components/CompCardPage';
import { DirectoryPage } from './components/DirectoryPage';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Lightbox } from './components/Lightbox';
import { MeasurementsAndBooking } from './components/MeasurementsAndBooking';
import { Navbar } from './components/Navbar';
import { StoryViewer } from './components/StoryViewer';
import { StudioPage } from './components/StudioPage';
import { TimelineGallery } from './components/TimelineGallery';
import { SHOWCASE_PROFILES } from './data/showcaseProfiles';
import {
  fetchProfileByHandle,
  fetchProfiles,
  toggleFollow,
  toggleLike,
} from './lib/api';
import type { AuthUser, Discipline, PortfolioWork, TenantProfile } from './types/portfolio';

type ParsedRoute =
  | { kind: 'directory' }
  | { kind: 'studio' }
  | { kind: 'profile'; handle: string }
  | { kind: 'comp-card'; handle: string };

function parsePath(pathname: string): ParsedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '') {
    return { kind: 'directory' };
  }
  if (clean === '/studio') {
    return { kind: 'studio' };
  }
  const compMatch = clean.match(/^\/@([a-zA-Z0-9_-]+)\/comp-card$/);
  if (compMatch) {
    return { kind: 'comp-card', handle: compMatch[1].toLowerCase() };
  }
  const profileMatch = clean.match(/^\/@([a-zA-Z0-9_-]+)$/);
  if (profileMatch) {
    return { kind: 'profile', handle: profileMatch[1].toLowerCase() };
  }
  return { kind: 'directory' };
}

function readLocalStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    }
    return 'light';
  });

  const [routePath, setRoutePath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const route = useMemo(() => parsePath(routePath), [routePath]);

  const [profiles, setProfiles] = useState<TenantProfile[]>(SHOWCASE_PROFILES);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [activeProfile, setActiveProfile] = useState<TenantProfile | null>(null);
  const [profileNotFound, setProfileNotFound] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Authenticated session held strictly in React memory (never localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [ownerProfile, setOwnerProfile] = useState<TenantProfile | null>(null);

  // Social interaction preferences
  const [followedHandles, setFollowedHandles] = useState<string[]>(() =>
    readLocalStringArray('mn-follows')
  );
  const [likedWorkKeys, setLikedWorkKeys] = useState<string[]>(() =>
    readLocalStringArray('mn-likes')
  );
  const [savedWorkKeys, setSavedWorkKeys] = useState<string[]>(() =>
    readLocalStringArray('mn-saves')
  );

  // Gallery, Stories & Lightbox state
  const [activeEraId, setActiveEraId] = useState<string>('all');
  const [activeDiscipline, setActiveDiscipline] = useState<Discipline>('all');
  const [selectedWorkId, setSelectedWorkId] = useState<string | null>(null);
  const [feedLightboxWork, setFeedLightboxWork] = useState<PortfolioWork | null>(null);
  const [storyHandle, setStoryHandle] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('sv-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const onPopState = () => {
      setRoutePath(window.location.pathname);
      setActiveEraId('all');
      setActiveDiscipline('all');
      setSelectedWorkId(null);
      setFeedLightboxWork(null);
      setStoryHandle(null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    window.history.pushState({}, '', nextPath);
    setRoutePath(nextPath);
    setActiveEraId('all');
    setActiveDiscipline('all');
    setSelectedWorkId(null);
    setFeedLightboxWork(null);
    setStoryHandle(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const refreshDirectory = useCallback(async () => {
    try {
      const list = await fetchProfiles();
      if (list.length > 0) {
        setProfiles(list);
      }
    } catch {
      // Retain showcase fallback if network unavailable
    } finally {
      setLoadingProfiles(false);
    }
  }, []);

  useEffect(() => {
    void refreshDirectory();
  }, [refreshDirectory]);

  useEffect(() => {
    if (route.kind !== 'profile' && route.kind !== 'comp-card') {
      setActiveProfile(null);
      setProfileNotFound(false);
      return;
    }

    const handle = route.handle;
    const localMatch =
      (ownerProfile?.handle === handle ? ownerProfile : null) ||
      profiles.find((p) => p.handle === handle) ||
      null;
    if (localMatch) {
      setActiveProfile(localMatch);
      setProfileNotFound(false);
    }

    let cancelled = false;
    fetchProfileByHandle(handle, authToken)
      .then((fetched) => {
        if (!cancelled) {
          setActiveProfile(fetched);
          setProfileNotFound(false);
        }
      })
      .catch(() => {
        if (!cancelled && !localMatch) {
          setActiveProfile(null);
          setProfileNotFound(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [route, profiles, ownerProfile, authToken]);

  const handleToggleFollow = useCallback(
    async (handle: string) => {
      const currentlyFollowing = followedHandles.includes(handle);
      const nextList = currentlyFollowing
        ? followedHandles.filter((h) => h !== handle)
        : [...followedHandles, handle];
      setFollowedHandles(nextList);
      try {
        localStorage.setItem('mn-follows', JSON.stringify(nextList));
      } catch {
        // Ignore storage error
      }

      const delta = currentlyFollowing ? -1 : 1;
      setProfiles((prev) =>
        prev.map((p) =>
          p.handle === handle
            ? { ...p, followersCount: Math.max(0, (p.followersCount ?? 0) + delta) }
            : p
        )
      );
      setActiveProfile((prev) =>
        prev && prev.handle === handle
          ? { ...prev, followersCount: Math.max(0, (prev.followersCount ?? 0) + delta) }
          : prev
      );

      try {
        const res = await toggleFollow(handle, currentlyFollowing ? 'unfollow' : 'follow');
        setProfiles((prev) =>
          prev.map((p) =>
            p.handle === handle ? { ...p, followersCount: res.followersCount } : p
          )
        );
        setActiveProfile((prev) =>
          prev && prev.handle === handle
            ? { ...prev, followersCount: res.followersCount }
            : prev
        );
      } catch {
        // Optimistic state kept
      }
    },
    [followedHandles]
  );

  const handleToggleLike = useCallback(
    async (handle: string, workId: string) => {
      const key = `${handle}:${workId}`;
      const currentlyLiked = likedWorkKeys.includes(key);
      const nextList = currentlyLiked
        ? likedWorkKeys.filter((k) => k !== key)
        : [...likedWorkKeys, key];
      setLikedWorkKeys(nextList);
      try {
        localStorage.setItem('mn-likes', JSON.stringify(nextList));
      } catch {
        // Ignore storage error
      }

      const delta = currentlyLiked ? -1 : 1;
      const applyDelta = (p: TenantProfile): TenantProfile =>
        p.handle !== handle
          ? p
          : {
              ...p,
              works: p.works.map((w) =>
                w.id === workId
                  ? { ...w, likesCount: Math.max(0, (w.likesCount ?? 120) + delta) }
                  : w
              ),
            };

      setProfiles((prev) => prev.map(applyDelta));
      setActiveProfile((prev) => (prev ? applyDelta(prev) : null));

      try {
        const res = await toggleLike(handle, workId, currentlyLiked ? 'unlike' : 'like');
        const applyExact = (p: TenantProfile): TenantProfile =>
          p.handle !== handle
            ? p
            : {
                ...p,
                works: p.works.map((w) =>
                  w.id === workId ? { ...w, likesCount: res.likesCount } : w
                ),
              };
        setProfiles((prev) => prev.map(applyExact));
        setActiveProfile((prev) => (prev ? applyExact(prev) : null));
      } catch {
        // Optimistic count retained
      }
    },
    [likedWorkKeys]
  );

  const handleToggleSave = useCallback(
    (handle: string, workId: string) => {
      const key = `${handle}:${workId}`;
      const nextList = savedWorkKeys.includes(key)
        ? savedWorkKeys.filter((k) => k !== key)
        : [...savedWorkKeys, key];
      setSavedWorkKeys(nextList);
      try {
        localStorage.setItem('mn-saves', JSON.stringify(nextList));
      } catch {
        // Ignore storage error
      }
    },
    [savedWorkKeys]
  );

  const filteredWorks = useMemo(() => {
    if (!activeProfile) return [];
    return activeProfile.works.filter((work) => {
      const matchesEra = activeEraId === 'all' || work.eraId === activeEraId;
      const matchesDiscipline =
        activeDiscipline === 'all' || work.discipline === activeDiscipline;
      return matchesEra && matchesDiscipline;
    });
  }, [activeProfile, activeEraId, activeDiscipline]);

  const lightboxList = useMemo(() => {
    if (!activeProfile) return [];
    return filteredWorks.some((w) => w.id === selectedWorkId)
      ? filteredWorks
      : activeProfile.works;
  }, [activeProfile, filteredWorks, selectedWorkId]);

  const currentIndex = selectedWorkId
    ? lightboxList.findIndex((w) => w.id === selectedWorkId)
    : -1;
  const activeWork =
    feedLightboxWork || (currentIndex >= 0 ? lightboxList[currentIndex] : null);

  const handlePrevWork = () => {
    if (feedLightboxWork || lightboxList.length === 0 || currentIndex < 0) return;
    const prevIdx = (currentIndex - 1 + lightboxList.length) % lightboxList.length;
    setSelectedWorkId(lightboxList[prevIdx].id);
  };

  const handleNextWork = () => {
    if (feedLightboxWork || lightboxList.length === 0 || currentIndex < 0) return;
    const nextIdx = (currentIndex + 1) % lightboxList.length;
    setSelectedWorkId(lightboxList[nextIdx].id);
  };

  const storyProfilesList = useMemo(() => {
    if (activeProfile) return [activeProfile];
    return profiles;
  }, [activeProfile, profiles]);

  return (
    <div className="min-h-screen flex flex-col pb-16 lg:pb-0 bg-zinc-50/40 text-zinc-950 dark:bg-[#050505] dark:text-zinc-50 transition-colors duration-200">
      <Navbar
        currentUser={currentUser}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (route.kind !== 'directory' && q.trim()) {
            navigate('/');
          }
        }}
        onSubmitSearch={() => {
          if (route.kind !== 'directory') {
            navigate('/');
          }
        }}
        onNavigate={navigate}
      />

      <main className="flex-1">
        {route.kind === 'directory' && (
          <DirectoryPage
            profiles={profiles}
            loading={loadingProfiles}
            theme={theme}
            onToggleTheme={setTheme}
            currentUser={currentUser}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            followedHandles={followedHandles}
            likedWorkKeys={likedWorkKeys}
            savedWorkKeys={savedWorkKeys}
            onToggleFollow={handleToggleFollow}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            onOpenStory={(h) => setStoryHandle(h)}
            onOpenFeedWork={(_prof, work) => setFeedLightboxWork(work)}
            onNavigate={navigate}
          />
        )}

        {route.kind === 'studio' && (
          <StudioPage
            currentUser={currentUser}
            authToken={authToken}
            ownerProfile={ownerProfile}
            onAuthSuccess={({ token, user, profile }) => {
              setAuthToken(token);
              setCurrentUser(user);
              setOwnerProfile(profile);
              void refreshDirectory();
            }}
            onProfileUpdated={(updated) => {
              setOwnerProfile(updated);
              setProfiles((prev) => {
                const exists = prev.some((p) => p.handle === updated.handle);
                return exists
                  ? prev.map((p) => (p.handle === updated.handle ? updated : p))
                  : [updated, ...prev];
              });
            }}
            onSignOut={() => {
              setAuthToken(null);
              setCurrentUser(null);
              setOwnerProfile(null);
            }}
            onNavigate={navigate}
          />
        )}

        {(route.kind === 'profile' || route.kind === 'comp-card') && profileNotFound && (
          <section className="py-24 px-6 text-center">
            <div className="max-w-lg mx-auto">
              <p className="font-mono text-xs text-zinc-500">404 · HANDLE AVAILABLE</p>
              <h1 className="mt-3 font-serif text-4xl text-zinc-950 dark:text-zinc-50">
                @{route.handle} is not claimed yet
              </h1>
              <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                This portfolio address is available. Claim it in Studio or return to the social
                feed.
              </p>
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/studio')}
                  className="px-5 py-2.5 text-xs font-medium bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950 rounded-md"
                >
                  Claim @{route.handle}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="px-5 py-2.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 rounded-md"
                >
                  Back to Feed
                </button>
              </div>
            </div>
          </section>
        )}

        {route.kind === 'profile' && activeProfile && !profileNotFound && (
          <>
            <Hero
              profile={activeProfile}
              theme={theme}
              onToggleTheme={setTheme}
              onOpenHeroWork={() => setStoryHandle(activeProfile.handle)}
              isOwner={Boolean(currentUser && currentUser.id === activeProfile.ownerId)}
              isFollowing={followedHandles.includes(activeProfile.handle)}
              onToggleFollow={handleToggleFollow}
              onNavigate={navigate}
            />

            <TimelineGallery
              profile={activeProfile}
              activeEraId={activeEraId}
              onSelectEra={setActiveEraId}
              activeDiscipline={activeDiscipline}
              onSelectDiscipline={setActiveDiscipline}
              filteredWorks={filteredWorks}
              likedWorkKeys={likedWorkKeys}
              savedWorkKeys={savedWorkKeys}
              onToggleLike={handleToggleLike}
              onToggleSave={handleToggleSave}
              onOpenWork={setSelectedWorkId}
            />

            <MeasurementsAndBooking profile={activeProfile} onNavigate={navigate} />
          </>
        )}

        {route.kind === 'comp-card' && activeProfile && !profileNotFound && (
          <CompCardPage profile={activeProfile} onNavigate={navigate} />
        )}
      </main>

      <Footer onNavigate={navigate} />

      {/* Meta / Snapchat / X Mobile Bottom App Dock (h-14 = 56px, < 8% mobile viewport height) */}
      <nav
        aria-label="Mobile app navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white/95 dark:bg-[#050505]/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-4 print:hidden"
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            route.kind === 'directory'
              ? 'text-zinc-950 dark:text-zinc-50'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <Home className="w-5 h-5" aria-hidden="true" />
          <span>Feed</span>
        </button>

        <button
          type="button"
          onClick={() => setStoryHandle(profiles[0]?.handle || null)}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400"
        >
          <PlayCircle className="w-5 h-5" aria-hidden="true" />
          <span>Stories</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/studio')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            route.kind === 'studio'
              ? 'text-zinc-950 dark:text-zinc-50'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <PlusSquare className="w-5 h-5" aria-hidden="true" />
          <span>Post</span>
        </button>

        <button
          type="button"
          onClick={() =>
            navigate(currentUser ? `/@${currentUser.handle}` : '/@soraia')
          }
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            route.kind === 'profile'
              ? 'text-zinc-950 dark:text-zinc-50'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <User className="w-5 h-5" aria-hidden="true" />
          <span>Profile</span>
        </button>
      </nav>

      <StoryViewer
        profiles={storyProfilesList}
        initialHandle={storyHandle}
        likedWorkKeys={likedWorkKeys}
        onToggleLike={handleToggleLike}
        onClose={() => setStoryHandle(null)}
        onNavigate={navigate}
      />

      <Lightbox
        work={activeWork}
        onClose={() => {
          setSelectedWorkId(null);
          setFeedLightboxWork(null);
        }}
        onPrev={handlePrevWork}
        onNext={handleNextWork}
        currentIndex={feedLightboxWork ? 0 : currentIndex}
        totalCount={feedLightboxWork ? 1 : lightboxList.length}
      />
    </div>
  );
}
