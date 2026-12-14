import { useEffect, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ImagePlus,
  Inbox,
  LogOut,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  addStudioEra,
  addStudioWork,
  deleteStudioInquiry,
  fetchStudioInquiries,
  googlePreviewLogin,
  loginUser,
  registerUser,
  removeStudioEra,
  removeStudioWork,
  reorderStudioWorks,
  updateStudioInquiryStatus,
  updateStudioProfile,
  uploadDeviceImage,
} from '../lib/api';
import type {
  AuthUser,
  BookingInquiry,
  PortfolioWork,
  TenantProfile,
} from '../types/portfolio';

interface StudioPageProps {
  currentUser: AuthUser | null;
  authToken: string | null;
  ownerProfile: TenantProfile | null;
  onAuthSuccess: (payload: {
    token: string;
    user: AuthUser;
    profile: TenantProfile;
  }) => void;
  onProfileUpdated: (profile: TenantProfile) => void;
  onSignOut: () => void;
  onNavigate: (path: string) => void;
}

type StudioTab = 'profile' | 'works' | 'eras' | 'inbox';

export function StudioPage({
  currentUser,
  authToken,
  ownerProfile,
  onAuthSuccess,
  onProfileUpdated,
  onSignOut,
  onNavigate,
}: StudioPageProps) {
  // Auth state
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authHandle, setAuthHandle] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [showGooglePreview, setShowGooglePreview] = useState(false);
  const [googleName, setGoogleName] = useState('Camille Laurent');
  const [googleEmail, setGoogleEmail] = useState('camille.laurent@gmail.com');

  // Studio tabs & feedback
  const [activeTab, setActiveTab] = useState<StudioTab>('works');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Profile Editor state
  const [displayName, setDisplayName] = useState('');
  const [tagline, setTagline] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [citiesText, setCitiesText] = useState('');
  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [heroCaption, setHeroCaption] = useState('');
  const [published, setPublished] = useState(true);
  const [themeDefault, setThemeDefault] = useState<'light' | 'dark'>('light');
  const [measurements, setMeasurements] = useState<TenantProfile['measurements']>([]);
  const [socialLinks, setSocialLinks] = useState<TenantProfile['socialLinks']>([]);
  const [agencies, setAgencies] = useState<TenantProfile['agencies']>([]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);

  // New Work + Device Upload state
  const [workTitle, setWorkTitle] = useState('');
  const [workYear, setWorkYear] = useState('2026');
  const [workEraId, setWorkEraId] = useState('');
  const [workDiscipline, setWorkDiscipline] = useState<PortfolioWork['discipline']>('editorial');
  const [workGridVariant, setWorkGridVariant] = useState<PortfolioWork['gridVariant']>('square');
  const [workClient, setWorkClient] = useState('');
  const [workPhotographer, setWorkPhotographer] = useState('');
  const [workLocation, setWorkLocation] = useState('');
  const [workNote, setWorkNote] = useState('');
  const [workImageSrc, setWorkImageSrc] = useState('');
  const [uploadingWorkImg, setUploadingWorkImg] = useState(false);
  const [addingWork, setAddingWork] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // New Era state
  const [eraYear, setEraYear] = useState('2026');
  const [eraTitle, setEraTitle] = useState('');
  const [eraCity, setEraCity] = useState('');
  const [eraClient, setEraClient] = useState('');
  const [eraRole, setEraRole] = useState('');
  const [eraSummary, setEraSummary] = useState('');
  const [addingEra, setAddingEra] = useState(false);

  // Inbox state
  const [inquiries, setInquiries] = useState<BookingInquiry[]>([]);
  const [inboxFilter, setInboxFilter] = useState<'all' | BookingInquiry['status']>('all');
  const [loadingInbox, setLoadingInbox] = useState(false);

  useEffect(() => {
    if (!ownerProfile) return;
    setDisplayName(ownerProfile.displayName);
    setTagline(ownerProfile.tagline);
    setHeadline(ownerProfile.headline);
    setBio(ownerProfile.bio);
    setCitiesText(ownerProfile.cities.join(', '));
    setHeroImageUrl(ownerProfile.heroImageUrl);
    setHeroCaption(ownerProfile.heroCaption);
    setPublished(ownerProfile.published);
    setThemeDefault(ownerProfile.themeDefault);
    setMeasurements(ownerProfile.measurements);
    setSocialLinks(ownerProfile.socialLinks);
    setAgencies(ownerProfile.agencies);
    if (!workEraId && ownerProfile.eras[0]) {
      setWorkEraId(ownerProfile.eras[0].id);
    }
  }, [ownerProfile, workEraId]);

  useEffect(() => {
    if (!authToken || !currentUser) return;
    setLoadingInbox(true);
    fetchStudioInquiries(authToken)
      .then((list) => setInquiries(list))
      .catch(() => {})
      .finally(() => setLoadingInbox(false));
  }, [authToken, currentUser]);

  const showToast = (msg: string) => {
    setActionError(null);
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      if (authMode === 'register') {
        const res = await registerUser({
          email: authEmail,
          password: authPassword,
          displayName: authName,
          handle: authHandle,
        });
        onAuthSuccess(res);
      } else {
        const res = await loginUser({
          email: authEmail,
          password: authPassword,
        });
        onAuthSuccess(res);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGooglePreviewSubmit = async (emailVal: string, nameVal: string) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await googlePreviewLogin({
        email: emailVal,
        displayName: nameVal,
      });
      setShowGooglePreview(false);
      onAuthSuccess(res);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google preview sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUploadHeroFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !authToken) return;
    setActionError(null);
    setUploadingHero(true);
    try {
      const url = await uploadDeviceImage(file, authToken);
      setHeroImageUrl(url);
      showToast('Lead portrait uploaded. Click Save Profile to publish.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingHero(false);
    }
  };

  const handleWorkFile = async (file: File) => {
    if (!authToken) return;
    setActionError(null);
    setUploadingWorkImg(true);
    try {
      const url = await uploadDeviceImage(file, authToken);
      setWorkImageSrc(url);
      showToast('Photo uploaded from device and ready to add to your grid.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingWorkImg(false);
    }
  };

  const handleDropWork = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleWorkFile(file);
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setActionError(null);
    setSavingProfile(true);
    try {
      const updated = await updateStudioProfile(
        {
          displayName,
          tagline,
          headline,
          bio,
          cities: citiesText
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean),
          heroImageUrl,
          heroCaption,
          published,
          themeDefault,
          measurements,
          socialLinks,
          agencies,
        },
        authToken
      );
      onProfileUpdated(updated);
      showToast('Portfolio profile saved.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddWork = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    if (!workImageSrc.trim()) {
      setActionError('Please upload a photograph from your device or paste an image URL first.');
      return;
    }
    setActionError(null);
    setAddingWork(true);
    try {
      const updated = await addStudioWork(
        {
          title: workTitle || 'Untitled Plate',
          eraId: workEraId || ownerProfile?.eras[0]?.id || '2026',
          year: workYear || '2026',
          discipline: workDiscipline,
          client: workClient || 'Editorial',
          photographer: workPhotographer || 'Studio Sitting',
          location: workLocation || ownerProfile?.cities[0] || 'Paris',
          credits: `${workClient || 'Editorial'} · ${workPhotographer || 'Studio'}`,
          note: workNote || 'Uploaded via Monograph Studio.',
          gridVariant: workGridVariant,
          imageSrc: workImageSrc,
        },
        authToken
      );
      onProfileUpdated(updated);
      setWorkTitle('');
      setWorkClient('');
      setWorkPhotographer('');
      setWorkLocation('');
      setWorkNote('');
      setWorkImageSrc('');
      showToast('Photograph added to your portfolio grid.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not add photograph.');
    } finally {
      setAddingWork(false);
    }
  };

  const handleRemoveWork = async (workId: string) => {
    if (!authToken) return;
    try {
      const updated = await removeStudioWork(workId, authToken);
      onProfileUpdated(updated);
      showToast('Frame removed from carousel.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to remove frame.');
    }
  };

  const handleMoveWork = async (index: number, direction: -1 | 1) => {
    if (!authToken || !ownerProfile) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= ownerProfile.works.length) return;
    const nextIds = ownerProfile.works.map((w) => w.id);
    const [moved] = nextIds.splice(index, 1);
    nextIds.splice(targetIndex, 0, moved);
    try {
      const updated = await reorderStudioWorks(nextIds, authToken);
      onProfileUpdated(updated);
      showToast('Carousel order updated.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to reorder carousel.');
    }
  };

  const handleAddEra = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setActionError(null);
    setAddingEra(true);
    try {
      const updated = await addStudioEra(
        {
          year: eraYear,
          title: eraTitle,
          city: eraCity,
          featuredClient: eraClient,
          role: eraRole,
          summary: eraSummary,
        },
        authToken
      );
      onProfileUpdated(updated);
      setEraTitle('');
      setEraCity('');
      setEraClient('');
      setEraRole('');
      setEraSummary('');
      showToast('Timeline milestone added.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not add milestone.');
    } finally {
      setAddingEra(false);
    }
  };

  const handleRemoveEra = async (eraId: string) => {
    if (!authToken) return;
    try {
      const updated = await removeStudioEra(eraId, authToken);
      onProfileUpdated(updated);
      showToast('Timeline milestone removed.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to remove milestone.');
    }
  };

  const handleInquiryStatus = async (id: string, status: BookingInquiry['status']) => {
    if (!authToken) return;
    try {
      const updated = await updateStudioInquiryStatus(id, status, authToken);
      setInquiries((prev) => prev.map((item) => (item.id === id ? updated : item)));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update inquiry.');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!authToken) return;
    try {
      await deleteStudioInquiry(id, authToken);
      setInquiries((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete inquiry.');
    }
  };

  // Unauthenticated Auth Gate
  if (!currentUser || !authToken || !ownerProfile) {
    return (
      <section className="py-14 lg:py-20">
        <div className="max-w-xl mx-auto px-6">
          <div className="p-8 sm:p-10 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012]">
            <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
              CREATOR STUDIO · MULTI-TENANT ACCESS
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-zinc-950 dark:text-zinc-50">
              {authMode === 'register' ? 'Claim your @handle' : 'Sign in to Studio'}
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {authMode === 'register'
                ? 'Launch your own minimalist model monograph, upload photos from any device, and receive booking inquiries.'
                : 'Manage your portfolio photography, career timeline, comp card, and booking inbox.'}
            </p>

            {/* Continue with Google (Placeholder Preview Flow) */}
            <div className="mt-6 space-y-3">
              <button
                type="button"
                disabled={authLoading}
                onClick={() => {
                  setAuthError(null);
                  setShowGooglePreview((prev) => !prev);
                }}
                className="w-full py-2.5 px-4 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#17171a] text-zinc-950 dark:text-zinc-50 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 transition-colors flex items-center justify-center gap-3 text-xs sm:text-sm font-medium"
              >
                <svg viewBox="0 0 48 48" className="w-4 h-4 shrink-0" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              {showGooglePreview && (
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-[#08080a] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] text-rose-600 dark:text-rose-400">
                      GOOGLE SIGN-IN PREVIEW · PLACEHOLDER
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowGooglePreview(false)}
                      className="text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                    >
                      Close
                    </button>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Choose a sample Google account or enter your own to test claiming and maintaining
                    an infinite carousel portfolio.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() =>
                        void handleGooglePreviewSubmit('camille.laurent@gmail.com', 'Camille Laurent')
                      }
                      className="p-2.5 text-left rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012] hover:border-zinc-400 transition-colors"
                    >
                      <p className="text-xs font-medium text-zinc-950 dark:text-zinc-50 truncate">
                        Camille Laurent
                      </p>
                      <p className="font-mono text-[11px] text-zinc-500 truncate">
                        camille.laurent@gmail.com
                      </p>
                    </button>
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() =>
                        void handleGooglePreviewSubmit('matteo.rossi@gmail.com', 'Matteo Rossi')
                      }
                      className="p-2.5 text-left rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012] hover:border-zinc-400 transition-colors"
                    >
                      <p className="text-xs font-medium text-zinc-950 dark:text-zinc-50 truncate">
                        Matteo Rossi
                      </p>
                      <p className="font-mono text-[11px] text-zinc-500 truncate">
                        matteo.rossi@gmail.com
                      </p>
                    </button>
                  </div>

                  <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={googleName}
                      onChange={(e) => setGoogleName(e.target.value)}
                      placeholder="Full name"
                      aria-label="Google preview name"
                      className="px-3 py-2 text-xs bg-white dark:bg-[#101012] border border-zinc-300 dark:border-zinc-700 rounded-md"
                    />
                    <input
                      type="email"
                      value={googleEmail}
                      onChange={(e) => setGoogleEmail(e.target.value)}
                      placeholder="name@gmail.com"
                      aria-label="Google preview email"
                      className="px-3 py-2 text-xs bg-white dark:bg-[#101012] border border-zinc-300 dark:border-zinc-700 rounded-md"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => void handleGooglePreviewSubmit(googleEmail, googleName)}
                    className="w-full py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-md transition-colors disabled:opacity-60"
                  >
                    {authLoading ? 'Signing in...' : 'Sign In with Selected Google Preview'}
                  </button>
                </div>
              )}

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
                <span className="mx-3 text-[11px] font-mono text-zinc-400 uppercase">
                  or email &amp; password
                </span>
                <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
              </div>
            </div>

            {/* Auth Mode Tabs */}
            <div className="mt-4 grid grid-cols-2 gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError(null);
                }}
                className={`py-2 text-xs font-medium rounded-md transition-colors ${
                  authMode === 'register'
                    ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError(null);
                }}
                className={`py-2 text-xs font-medium rounded-md transition-colors ${
                  authMode === 'login'
                    ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                Sign In
              </button>
            </div>

            {authError && (
              <div className="mt-5 p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              {authMode === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="studio-name"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Talent Name *
                    </label>
                    <input
                      id="studio-name"
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Camille Morel"
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md focus:outline-none focus:ring-1 focus:ring-rose-600"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="studio-handle"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Unique Handle *
                    </label>
                    <div className="mt-1.5 flex items-center border border-zinc-300 dark:border-zinc-700 rounded-md bg-zinc-50 dark:bg-[#050505] overflow-hidden focus-within:ring-1 focus-within:ring-rose-600">
                      <span className="pl-3.5 pr-1 font-mono text-xs text-zinc-500">/@</span>
                      <input
                        id="studio-handle"
                        type="text"
                        required
                        value={authHandle}
                        onChange={(e) =>
                          setAuthHandle(
                            e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '')
                          )
                        }
                        placeholder="camille"
                        className="w-full py-2.5 pr-3.5 text-sm font-mono bg-transparent text-zinc-950 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="studio-email"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Email *
                </label>
                <input
                  id="studio-email"
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="talent@studio.com"
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md focus:outline-none focus:ring-1 focus:ring-rose-600"
                />
              </div>

              <div>
                <label
                  htmlFor="studio-password"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Password * (min 8 characters)
                </label>
                <input
                  id="studio-password"
                  type="password"
                  required
                  minLength={8}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md focus:outline-none focus:ring-1 focus:ring-rose-600"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full mt-2 py-3 text-sm font-medium text-white bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 rounded-md transition-colors disabled:opacity-60"
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'register'
                    ? 'Create Portfolio Page'
                    : 'Sign In to Studio'}
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;
  const visibleInquiries =
    inboxFilter === 'all' ? inquiries : inquiries.filter((i) => i.status === inboxFilter);

  return (
    <section className="py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Studio Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
              CREATOR STUDIO · @{ownerProfile.handle.toUpperCase()}
            </p>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-normal text-zinc-950 dark:text-zinc-50">
              {ownerProfile.displayName}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate(`/@${ownerProfile.handle}`)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            >
              <span>View /@{ownerProfile.handle}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate(`/@${ownerProfile.handle}/comp-card`)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            >
              <span>Comp Card</span>
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Studio Navigation Tabs */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg">
            {(
              [
                { id: 'works', label: `Masonry Board & Upload (${ownerProfile.works.length})` },
                { id: 'eras', label: `Career Timeline (${ownerProfile.eras.length})` },
                { id: 'profile', label: 'Profile & Specs' },
                {
                  id: 'inbox',
                  label:
                    newInquiriesCount > 0
                      ? `Booking Inbox (${newInquiriesCount} new)`
                      : `Booking Inbox (${inquiries.length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {statusMessage && (
            <div className="inline-flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>

        {actionError && (
          <div className="mt-5 p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{actionError}</span>
          </div>
        )}

        {/* TAB 1: Photo Grid & Device Upload */}
        {activeTab === 'works' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <form
              onSubmit={handleAddWork}
              className="lg:col-span-5 p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012] space-y-5"
            >
              <div>
                <h2 className="font-serif text-2xl text-zinc-950 dark:text-zinc-50">
                  Upload New Photograph
                </h2>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Select a photo from your phone, tablet, or computer (JPEG, PNG, WebP).
                </p>
              </div>

              {/* Device File Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDropWork}
                className={`p-5 rounded-xl border border-dashed text-center transition-colors ${
                  dragActive
                    ? 'border-rose-600 bg-rose-50/40 dark:bg-rose-950/20'
                    : 'border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#050505]'
                }`}
              >
                {workImageSrc ? (
                  <div className="space-y-3">
                    <img
                      src={workImageSrc}
                      alt="Upload preview"
                      className="w-full h-48 object-cover rounded-lg border border-zinc-200 dark:border-zinc-800"
                    />
                    <button
                      type="button"
                      onClick={() => setWorkImageSrc('')}
                      className="text-xs text-rose-600 dark:text-rose-400 hover:underline"
                    >
                      Choose a different photo
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer flex flex-col items-center gap-2 py-4">
                    <Upload className="w-6 h-6 text-zinc-500" aria-hidden="true" />
                    <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                      {uploadingWorkImg
                        ? 'Processing & uploading image...'
                        : 'Click to upload from device or drag & drop'}
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      Automatically optimized for mobile and desktop viewing
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleWorkFile(file);
                      }}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              <div>
                <label
                  htmlFor="work-url"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Or Paste Image URL
                </label>
                <input
                  id="work-url"
                  type="text"
                  value={workImageSrc}
                  onChange={(e) => setWorkImageSrc(e.target.value)}
                  placeholder="https://... or /api/uploads/..."
                  className="mt-1.5 w-full px-3 py-2 text-xs font-mono bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="work-title"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Title *
                  </label>
                  <input
                    id="work-title"
                    type="text"
                    required
                    value={workTitle}
                    onChange={(e) => setWorkTitle(e.target.value)}
                    placeholder="Autumn Atelier Study"
                    className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                  />
                </div>
                <div>
                  <label
                    htmlFor="work-year"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Year
                  </label>
                  <input
                    id="work-year"
                    type="text"
                    value={workYear}
                    onChange={(e) => setWorkYear(e.target.value)}
                    className="mt-1.5 w-full px-3 py-2 text-sm font-mono bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="work-era"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Career Era
                  </label>
                  <select
                    id="work-era"
                    value={workEraId}
                    onChange={(e) => setWorkEraId(e.target.value)}
                    className="mt-1.5 w-full px-2.5 py-2 text-xs bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                  >
                    {ownerProfile.eras.map((era) => (
                      <option key={era.id} value={era.id}>
                        {era.year} · {era.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="work-discipline"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Discipline
                  </label>
                  <select
                    id="work-discipline"
                    value={workDiscipline}
                    onChange={(e) =>
                      setWorkDiscipline(e.target.value as PortfolioWork['discipline'])
                    }
                    className="mt-1.5 w-full px-2.5 py-2 text-xs bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                  >
                    <option value="editorial">Editorial</option>
                    <option value="runway">Runway</option>
                    <option value="beauty">Beauty</option>
                    <option value="movement">Movement</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="work-variant"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Pin Proportion
                  </label>
                  <select
                    id="work-variant"
                    value={workGridVariant}
                    onChange={(e) =>
                      setWorkGridVariant(e.target.value as PortfolioWork['gridVariant'])
                    }
                    className="mt-1.5 w-full px-2.5 py-2 text-xs bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                  >
                    <option value="square">Standard (4:5)</option>
                    <option value="lead">Tall Portrait (3:4)</option>
                    <option value="tall">Long Pin (2:3)</option>
                    <option value="wide">Landscape (4:3)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="work-client"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Client / Publication
                  </label>
                  <input
                    id="work-client"
                    type="text"
                    value={workClient}
                    onChange={(e) => setWorkClient(e.target.value)}
                    placeholder="Maison Valen"
                    className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                  />
                </div>
                <div>
                  <label
                    htmlFor="work-photo"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Photographer
                  </label>
                  <input
                    id="work-photo"
                    type="text"
                    value={workPhotographer}
                    onChange={(e) => setWorkPhotographer(e.target.value)}
                    placeholder="Henri Delacroix"
                    className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="work-note"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Caption / Credits Note
                </label>
                <textarea
                  id="work-note"
                  rows={2}
                  value={workNote}
                  onChange={(e) => setWorkNote(e.target.value)}
                  placeholder="Shot on medium format in Paris..."
                  className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                />
              </div>

              <button
                type="submit"
                disabled={addingWork || uploadingWorkImg}
                className="w-full inline-flex items-center justify-center gap-2 py-3 text-xs font-medium text-white bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 rounded-md transition-colors disabled:opacity-60"
              >
                <ImagePlus className="w-4 h-4" aria-hidden="true" />
                <span>{addingWork ? 'Adding...' : 'Add Pin to Portfolio'}</span>
              </button>
            </form>

            {/* Current Masonry Sequence */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-serif text-2xl text-zinc-950 dark:text-zinc-50">
                  Portfolio Pin Sequence ({ownerProfile.works.length})
                </h2>
                <span className="font-mono text-xs text-zinc-500">
                  Use arrows to reorder pins
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ownerProfile.works.map((work, idx) => (
                  <div
                    key={work.id}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012] overflow-hidden flex flex-col justify-between"
                  >
                    {work.imageSrc ? (
                      <img
                        src={work.imageSrc}
                        alt={work.title}
                        className="w-full h-44 object-cover"
                      />
                    ) : (
                      <div className="h-44 p-5 bg-zinc-50 dark:bg-zinc-900 flex items-end">
                        <span className="font-serif text-xl">{work.title}</span>
                      </div>
                    )}
                    <div className="p-4 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-zinc-950 dark:text-zinc-50 truncate">
                          <span className="font-mono text-xs text-zinc-400 mr-1.5">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {work.title}
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                          {work.year} · {work.discipline} · {work.client}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => void handleMoveWork(idx, -1)}
                          aria-label={`Move ${work.title} earlier`}
                          className="p-1.5 text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-50 disabled:opacity-25 transition-colors"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === ownerProfile.works.length - 1}
                          onClick={() => void handleMoveWork(idx, 1)}
                          aria-label={`Move ${work.title} later`}
                          className="p-1.5 text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-50 disabled:opacity-25 transition-colors"
                        >
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveWork(work.id)}
                          aria-label={`Remove ${work.title}`}
                          className="p-1.5 text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Career Timeline Eras */}
        {activeTab === 'eras' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <form
              onSubmit={handleAddEra}
              className="lg:col-span-5 p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012] space-y-4"
            >
              <h2 className="font-serif text-2xl text-zinc-950 dark:text-zinc-50">
                Add Timeline Chapter
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="era-year"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Year *
                  </label>
                  <input
                    id="era-year"
                    type="text"
                    required
                    value={eraYear}
                    onChange={(e) => setEraYear(e.target.value)}
                    placeholder="2025"
                    className="mt-1.5 w-full px-3 py-2 text-sm font-mono bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                  />
                </div>
                <div>
                  <label
                    htmlFor="era-city"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    City
                  </label>
                  <input
                    id="era-city"
                    type="text"
                    value={eraCity}
                    onChange={(e) => setEraCity(e.target.value)}
                    placeholder="Milan"
                    className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="era-title"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Chapter Title *
                </label>
                <input
                  id="era-title"
                  type="text"
                  required
                  value={eraTitle}
                  onChange={(e) => setEraTitle(e.target.value)}
                  placeholder="Milan Runway Debut"
                  className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="era-client"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Featured Client
                  </label>
                  <input
                    id="era-client"
                    type="text"
                    value={eraClient}
                    onChange={(e) => setEraClient(e.target.value)}
                    placeholder="Sartoria Nord"
                    className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                  />
                </div>
                <div>
                  <label
                    htmlFor="era-role"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Role
                  </label>
                  <input
                    id="era-role"
                    type="text"
                    value={eraRole}
                    onChange={(e) => setEraRole(e.target.value)}
                    placeholder="Opening Walk"
                    className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="era-summary"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Chapter Summary
                </label>
                <textarea
                  id="era-summary"
                  rows={3}
                  value={eraSummary}
                  onChange={(e) => setEraSummary(e.target.value)}
                  placeholder="Highlight milestones and publications from this era..."
                  className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md"
                />
              </div>

              <button
                type="submit"
                disabled={addingEra}
                className="w-full inline-flex items-center justify-center gap-2 py-3 text-xs font-medium text-white bg-zinc-950 dark:bg-zinc-50 dark:text-zinc-950 rounded-md"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{addingEra ? 'Adding...' : 'Add Timeline Milestone'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-serif text-2xl text-zinc-950 dark:text-zinc-50">
                Timeline Milestones ({ownerProfile.eras.length})
              </h2>
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-[#101012]">
                {ownerProfile.eras.map((era) => (
                  <div key={era.id} className="p-6 flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs text-rose-600 dark:text-rose-400">
                        {era.year} · {era.city}
                      </p>
                      <h3 className="mt-1 font-serif text-xl text-zinc-950 dark:text-zinc-50">
                        {era.title}
                      </h3>
                      <p className="mt-1 text-xs text-zinc-500">
                        {era.featuredClient} · {era.role}
                      </p>
                      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{era.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveEra(era.id)}
                      aria-label={`Remove ${era.title}`}
                      className="p-2 text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Profile, Measurements & Social Links */}
        {activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-8 p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012] space-y-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-5">
                <h2 className="font-serif text-2xl text-zinc-950 dark:text-zinc-50">
                  Identity &amp; Editorial Bio
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="prof-name"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Display Name
                    </label>
                    <input
                      id="prof-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] border border-zinc-300 dark:border-zinc-700 rounded-md"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prof-cities"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Cities (comma-separated)
                    </label>
                    <input
                      id="prof-cities"
                      type="text"
                      value={citiesText}
                      onChange={(e) => setCitiesText(e.target.value)}
                      className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] border border-zinc-300 dark:border-zinc-700 rounded-md"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="prof-tagline"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Specialty Tagline
                  </label>
                  <input
                    id="prof-tagline"
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] border border-zinc-300 dark:border-zinc-700 rounded-md"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prof-headline"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Hero Display Headline
                  </label>
                  <input
                    id="prof-headline"
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] border border-zinc-300 dark:border-zinc-700 rounded-md"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prof-bio"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Biography
                  </label>
                  <textarea
                    id="prof-bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] border border-zinc-300 dark:border-zinc-700 rounded-md"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={published}
                      onChange={(e) => setPublished(e.target.checked)}
                      className="rounded border-zinc-300"
                    />
                    <span>Published in Talent Directory</span>
                  </label>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-zinc-500">Default Theme:</span>
                    <select
                      value={themeDefault}
                      onChange={(e) => setThemeDefault(e.target.value as 'light' | 'dark')}
                      className="px-2.5 py-1.5 bg-zinc-50 dark:bg-[#050505] border border-zinc-300 dark:border-zinc-700 rounded-md"
                    >
                      <option value="light">Gallery White</option>
                      <option value="dark">Obsidian Black</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <h3 className="font-serif text-xl text-zinc-950 dark:text-zinc-50">
                  Cover Portrait
                </h3>
                {heroImageUrl && (
                  <img
                    src={heroImageUrl}
                    alt="Cover preview"
                    className="w-full h-64 object-cover object-top rounded-xl border border-zinc-200 dark:border-zinc-800"
                  />
                )}
                <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-zinc-300 dark:border-zinc-700 rounded-md cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-900">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{uploadingHero ? 'Uploading...' : 'Upload New Cover from Device'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadHeroFile}
                    className="sr-only"
                  />
                </label>
                <div>
                  <label
                    htmlFor="prof-hero-caption"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Cover Caption
                  </label>
                  <input
                    id="prof-hero-caption"
                    type="text"
                    value={heroCaption}
                    onChange={(e) => setHeroCaption(e.target.value)}
                    className="mt-1.5 w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] border border-zinc-300 dark:border-zinc-700 rounded-md"
                  />
                </div>
              </div>
            </div>

            {/* Vital Measurements Editor */}
            <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800">
              <h3 className="font-serif text-2xl text-zinc-950 dark:text-zinc-50">
                Vital Measurements
              </h3>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {measurements.map((spec, idx) => (
                  <div key={`${spec.label}-${idx}`} className="space-y-1.5">
                    <label className="block text-xs text-zinc-500">{spec.label}</label>
                    <input
                      type="text"
                      value={spec.primary}
                      onChange={(e) => {
                        const copy = [...measurements];
                        copy[idx] = { ...copy[idx], primary: e.target.value };
                        setMeasurements(copy);
                      }}
                      className="w-full px-3 py-2 text-sm font-mono bg-zinc-50 dark:bg-[#050505] border border-zinc-300 dark:border-zinc-700 rounded-md"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Social Links Editor */}
            <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-2xl text-zinc-950 dark:text-zinc-50">
                  Direct Links (Linktree Channels)
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setSocialLinks([
                      ...socialLinks,
                      {
                        id: `lnk-${Date.now()}`,
                        label: 'Instagram',
                        url: 'https://instagram.com',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 rounded-md"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Link</span>
                </button>
              </div>

              <div className="space-y-3">
                {socialLinks.map((link, idx) => (
                  <div key={link.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <input
                      type="text"
                      value={link.label}
                      onChange={(e) => {
                        const copy = [...socialLinks];
                        copy[idx] = { ...copy[idx], label: e.target.value };
                        setSocialLinks(copy);
                      }}
                      placeholder="Label (e.g. Instagram)"
                      className="sm:col-span-5 px-3 py-2 text-sm bg-zinc-50 dark:bg-[#050505] border border-zinc-300 dark:border-zinc-700 rounded-md"
                    />
                    <input
                      type="url"
                      value={link.url}
                      onChange={(e) => {
                        const copy = [...socialLinks];
                        copy[idx] = { ...copy[idx], url: e.target.value };
                        setSocialLinks(copy);
                      }}
                      placeholder="https://..."
                      className="sm:col-span-6 px-3 py-2 text-sm font-mono bg-zinc-50 dark:bg-[#050505] border border-zinc-300 dark:border-zinc-700 rounded-md"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setSocialLinks(socialLinks.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove link"
                      className="sm:col-span-1 p-2 text-zinc-500 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-3 text-sm font-medium text-white bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 rounded-md transition-colors"
              >
                {savingProfile ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        )}

        {/* TAB 4: Private Booking Inbox */}
        {activeTab === 'inbox' && (
          <div className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif text-2xl text-zinc-950 dark:text-zinc-50">
                Private Booking Inbox
              </h2>

              <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                {(['all', 'new', 'reviewed', 'archived'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setInboxFilter(status)}
                    className={`px-3 py-1.5 text-xs font-medium capitalize rounded-md transition-colors ${
                      inboxFilter === status
                        ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {loadingInbox ? (
              <p className="text-sm text-zinc-500">Loading inquiries...</p>
            ) : visibleInquiries.length === 0 ? (
              <div className="py-14 px-6 text-center rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50/50 dark:bg-[#101012]">
                <Inbox className="w-7 h-7 mx-auto text-zinc-400" aria-hidden="true" />
                <p className="mt-3 font-serif text-2xl text-zinc-900 dark:text-zinc-100">
                  No booking inquiries yet
                </p>
                <p className="mt-1 text-sm text-zinc-500">
                  Share /@{ownerProfile.handle} with casting directors to receive direct briefs here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-[#101012]">
                {visibleInquiries.map((inq) => (
                  <div key={inq.id} className="p-6 flex flex-col lg:flex-row justify-between gap-6">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                        <span
                          className={
                            inq.status === 'new'
                              ? 'text-rose-600 dark:text-rose-400 font-medium'
                              : ''
                          }
                        >
                          {inq.status.toUpperCase()}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{inq.refCode}</span>
                        <span aria-hidden="true">·</span>
                        <span>{inq.discipline}</span>
                      </div>

                      <h3 className="font-serif text-2xl text-zinc-950 dark:text-zinc-50">
                        {inq.senderName}
                      </h3>
                      <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                        {inq.senderEmail}
                        {inq.preferredDates ? ` · ${inq.preferredDates}` : ''}
                        {inq.location ? ` · ${inq.location}` : ''}
                      </p>
                      <p className="pt-1 text-sm text-zinc-700 dark:text-zinc-300 max-w-2xl">
                        {inq.notes}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start lg:self-center shrink-0">
                      {inq.status !== 'reviewed' && (
                        <button
                          type="button"
                          onClick={() => handleInquiryStatus(inq.id, 'reviewed')}
                          className="px-3 py-1.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                          Mark Reviewed
                        </button>
                      )}
                      {inq.status !== 'archived' && (
                        <button
                          type="button"
                          onClick={() => handleInquiryStatus(inq.id, 'archived')}
                          className="px-3 py-1.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                          Archive
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteInquiry(inq.id)}
                        aria-label="Delete inquiry"
                        className="p-2 text-zinc-500 hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
