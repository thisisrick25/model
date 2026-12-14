import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { SHOWCASE_PROFILES } from '../src/data/showcaseProfiles.ts';
import type {
  AgencyHub,
  AuthUser,
  BookingInquiry,
  CareerEra,
  MeasurementSpec,
  PortfolioWork,
  ProofMetric,
  SocialLink,
  TenantProfile,
} from '../src/types/portfolio.ts';

export interface StoredUser extends AuthUser {
  passwordHash: string;
  createdAt: string;
}

interface StoreData {
  users: StoredUser[];
  profiles: TenantProfile[];
  inquiries: BookingInquiry[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function readStore(): StoreData {
  ensureDirectories();
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = {
      users: [],
      profiles: structuredClone(SHOWCASE_PROFILES),
      inquiries: [
        {
          id: 'inq-showcase-1',
          refCode: 'SV-2026-4108',
          handle: 'soraia',
          senderName: 'Elena Conti / Maison Solis',
          senderEmail: 'casting@maisonsolis.example',
          discipline: 'Editorial Shoot',
          preferredDates: 'Nov 18–20',
          location: 'Milan',
          notes: 'Architectural Resort lookbook sitting in Brera daylight studio.',
          status: 'new',
          createdAt: '2026-12-10T09:30:00.000Z',
        },
      ],
    };
    writeStore(initial);
    return initial;
  }

  const raw = fs.readFileSync(STORE_PATH, 'utf8');
  const parsed = JSON.parse(raw) as Partial<StoreData>;
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    profiles:
      Array.isArray(parsed.profiles) && parsed.profiles.length > 0
        ? parsed.profiles
        : structuredClone(SHOWCASE_PROFILES),
    inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
  };
}

function writeStore(data: StoreData) {
  ensureDirectories();
  const tmpPath = `${STORE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function normalizeHandle(raw: string): string {
  return raw.trim().toLowerCase().replace(/^@+/, '');
}

export function isValidHandle(handle: string): boolean {
  return /^[a-z0-9][a-z0-9_-]{1,30}[a-z0-9]$/.test(handle) || /^[a-z0-9]{2,32}$/.test(handle);
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/api/uploads/') || trimmed.startsWith('/src/assets/images/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeExternalUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const expected = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (expected.length !== derived.length) return false;
  return crypto.timingSafeEqual(expected, derived);
}

export function signSessionToken(user: AuthUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      handle: user.handle,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): AuthUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  const a = Buffer.from(sigB64);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as AuthUser & {
      exp: number;
    };
    if (!decoded.id || !decoded.handle || Date.now() > decoded.exp) return null;
    return {
      id: decoded.id,
      email: decoded.email,
      displayName: decoded.displayName,
      handle: decoded.handle,
      authProvider: decoded.authProvider,
    };
  } catch {
    return null;
  }
}

export function listPublicProfiles(search?: string): TenantProfile[] {
  const store = readStore();
  let profiles = store.profiles.filter((p) => p.published);
  if (search && search.trim()) {
    const q = search.trim().toLowerCase().replace(/^@/, '');
    profiles = profiles.filter(
      (p) =>
        p.handle.includes(q) ||
        p.displayName.toLowerCase().includes(q) ||
        p.cities.some((c) => c.toLowerCase().includes(q)) ||
        p.tagline.toLowerCase().includes(q)
    );
  }
  return profiles;
}

export function getProfileByHandle(
  rawHandle: string,
  requesterId?: string
): TenantProfile | null {
  const handle = normalizeHandle(rawHandle);
  const store = readStore();
  const profile = store.profiles.find((p) => p.handle === handle);
  if (!profile) return null;
  if (!profile.published && profile.ownerId !== requesterId) return null;
  return profile;
}

export function registerAccount(input: {
  email: string;
  password: string;
  displayName: string;
  handle: string;
}): { user: AuthUser; profile: TenantProfile } | { error: string; status: number } {
  const email = input.email.trim().toLowerCase();
  const displayName = input.displayName.trim();
  const handle = normalizeHandle(input.handle);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Please provide a valid email address.', status: 400 };
  }
  if (input.password.length < 8) {
    return { error: 'Password must be at least 8 characters.', status: 400 };
  }
  if (!displayName || displayName.length < 2 || displayName.length > 60) {
    return { error: 'Display name must be between 2 and 60 characters.', status: 400 };
  }
  if (!isValidHandle(handle)) {
    return {
      error: 'Handle must be 2–32 characters using lowercase letters, numbers, hyphens, or underscores.',
      status: 400,
    };
  }

  const store = readStore();
  if (store.users.some((u) => u.email === email)) {
    return { error: 'An account with this email already exists.', status: 409 };
  }
  if (store.profiles.some((p) => p.handle === handle)) {
    return { error: `The handle @${handle} is already claimed.`, status: 409 };
  }

  const userId = `usr_${crypto.randomUUID()}`;
  const now = new Date().toISOString();

  const storedUser: StoredUser = {
    id: userId,
    email,
    displayName,
    handle,
    passwordHash: hashPassword(input.password),
    createdAt: now,
  };

  const newProfile: TenantProfile = {
    handle,
    ownerId: userId,
    isShowcase: false,
    published: true,
    displayName,
    tagline: 'Editorial · Runway · Movement',
    headline: `${displayName} — Selected editorial, runway, and movement archive.`,
    bio: 'Independent fashion talent open for editorial shoots, runway presentations, beauty campaigns, and creative movement collaborations.',
    cities: ['New York', 'Paris'],
    primaryDisciplines: ['editorial', 'runway'],
    heroImageUrl: '/src/assets/images/monochrome_atelier_portrait_1797246285495.jpg',
    heroCaption: `${displayName} · Studio Polaroid`,
    themeDefault: 'light',
    metrics: [
      { value: '01', label: 'Active Season' },
      { value: '01', label: 'Selected Works' },
      { value: '02', label: 'Cities Available' },
      { value: '24h', label: 'Booking Turnaround' },
    ],
    measurements: [
      { label: 'Height', primary: '178 cm', secondary: "5'10\"" },
      { label: 'Bust / Chest', primary: '84 cm', secondary: '33"' },
      { label: 'Waist', primary: '62 cm', secondary: '24.5"' },
      { label: 'Hips', primary: '90 cm', secondary: '35.5"' },
      { label: 'Dress / Suit', primary: 'EU 36', secondary: 'US 4' },
      { label: 'Shoe', primary: 'EU 39', secondary: 'US 8.5' },
      { label: 'Eyes / Hair', primary: 'Brown', secondary: 'Dark Brown' },
      { label: 'Languages', primary: 'EN', secondary: 'Passport Ready' },
    ],
    agencies: [
      {
        id: 'direct',
        city: 'Direct Desk',
        agencyName: 'Independent Management',
        agent: displayName,
        email,
        phone: '+1 (212) 555-0140',
        territory: 'Worldwide Bookings',
      },
    ],
    socialLinks: [
      { id: 'ig', label: `Instagram · @${handle}`, url: 'https://instagram.com' },
    ],
    eras: [
      {
        id: '2026',
        year: '2026',
        title: 'Current Season',
        city: 'New York / Paris',
        featuredClient: 'Independent Studio',
        role: 'Editorial & Runway Talent',
        summary: 'Opening chapter available for seasonal editorial sittings, commercial beauty, and runway castings.',
      },
    ],
    works: [
      {
        id: `wrk_${crypto.randomUUID().slice(0, 8)}`,
        indexLabel: '01',
        title: 'Studio Debut Polaroid',
        eraId: '2026',
        year: '2026',
        discipline: 'editorial',
        client: 'Studio Test',
        photographer: 'Natural Light Sitting',
        location: 'New York',
        credits: `Talent: ${displayName}`,
        note: 'Starter monograph frame—replace or add new photography directly from your device in Studio.',
        gridVariant: 'lead',
        imageSrc: '/src/assets/images/monochrome_atelier_portrait_1797246285495.jpg',
        alt: `Studio portrait for ${displayName}`,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };

  store.users.push(storedUser);
  store.profiles.push(newProfile);
  writeStore(store);

  const publicUser: AuthUser = {
    id: storedUser.id,
    email: storedUser.email,
    displayName: storedUser.displayName,
    handle: storedUser.handle,
  };
  return { user: publicUser, profile: newProfile };
}

export function loginAccount(
  emailInput: string,
  password: string
): { user: AuthUser; profile: TenantProfile } | { error: string; status: number } {
  const email = emailInput.trim().toLowerCase();
  const store = readStore();
  const user = store.users.find((u) => u.email === email);
  if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
    return { error: 'Invalid email or password.', status: 401 };
  }
  const profile = store.profiles.find((p) => p.handle === user.handle && p.ownerId === user.id);
  if (!profile) {
    return { error: 'Associated portfolio profile not found.', status: 404 };
  }
  return {
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      handle: user.handle,
      authProvider: user.authProvider || 'password',
    },
    profile,
  };
}

function buildStarterProfile(
  userId: string,
  handle: string,
  displayName: string,
  email: string,
  now: string
): TenantProfile {
  return {
    handle,
    ownerId: userId,
    isShowcase: false,
    published: true,
    displayName,
    tagline: 'Editorial · Runway · Movement',
    headline: `${displayName} — Selected editorial, runway, and movement archive.`,
    bio: 'Independent fashion talent open for editorial shoots, runway presentations, beauty campaigns, and creative movement collaborations.',
    cities: ['New York', 'Paris'],
    primaryDisciplines: ['editorial', 'runway'],
    heroImageUrl: '/src/assets/images/monochrome_atelier_portrait_1797246285495.jpg',
    heroCaption: `${displayName} · Studio Polaroid`,
    themeDefault: 'light',
    followersCount: 1,
    metrics: [
      { value: '01', label: 'Active Season' },
      { value: '02', label: 'Selected Works' },
      { value: '02', label: 'Cities Available' },
      { value: '24h', label: 'Booking Turnaround' },
    ],
    measurements: [
      { label: 'Height', primary: '178 cm', secondary: "5'10\"" },
      { label: 'Bust / Chest', primary: '84 cm', secondary: '33"' },
      { label: 'Waist', primary: '62 cm', secondary: '24.5"' },
      { label: 'Hips', primary: '90 cm', secondary: '35.5"' },
      { label: 'Dress / Suit', primary: 'EU 36', secondary: 'US 4' },
      { label: 'Shoe', primary: 'EU 39', secondary: 'US 8.5' },
      { label: 'Eyes / Hair', primary: 'Brown', secondary: 'Dark Brown' },
      { label: 'Languages', primary: 'EN', secondary: 'Passport Ready' },
    ],
    agencies: [
      {
        id: 'direct',
        city: 'Direct Desk',
        agencyName: 'Independent Management',
        agent: displayName,
        email,
        phone: '+1 (212) 555-0140',
        territory: 'Worldwide Bookings',
      },
    ],
    socialLinks: [{ id: 'ig', label: `Instagram · @${handle}`, url: 'https://instagram.com' }],
    eras: [
      {
        id: '2026',
        year: '2026',
        title: 'Current Season',
        city: 'New York / Paris',
        featuredClient: 'Independent Studio',
        role: 'Editorial & Runway Talent',
        summary:
          'Opening chapter available for seasonal editorial sittings, commercial beauty, and runway castings.',
      },
    ],
    works: [
      {
        id: `wrk_${crypto.randomUUID().slice(0, 8)}`,
        indexLabel: '01',
        title: 'Studio Debut Polaroid',
        eraId: '2026',
        year: '2026',
        discipline: 'editorial',
        client: 'Studio Test',
        photographer: 'Natural Light Sitting',
        location: 'New York',
        credits: `Talent: ${displayName}`,
        note: 'Starter monograph frame—replace or add new photography directly from your device in Studio.',
        gridVariant: 'lead',
        imageSrc: '/src/assets/images/monochrome_atelier_portrait_1797246285495.jpg',
        alt: `Studio portrait for ${displayName}`,
        likesCount: 42,
      },
      {
        id: `wrk_${crypto.randomUUID().slice(0, 8)}`,
        indexLabel: '02',
        title: 'Daylight Silhouette Study',
        eraId: '2026',
        year: '2026',
        discipline: 'movement',
        client: 'Atelier Lookbook',
        photographer: 'Studio Sitting',
        location: 'Paris',
        credits: `Talent: ${displayName}`,
        note: 'Secondary look for testing the infinite horizontal carousel sequence.',
        gridVariant: 'square',
        imageSrc: '/src/assets/images/daylight_resort_campaign_1797246285119.jpg',
        alt: `Daylight editorial look for ${displayName}`,
        likesCount: 31,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

export function googlePreviewSignIn(input: {
  email: string;
  displayName: string;
  handle?: string;
}): { user: AuthUser; profile: TenantProfile } | { error: string; status: number } {
  const email = input.email.trim().toLowerCase();
  const displayName = input.displayName.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Please provide a valid Google email address.', status: 400 };
  }
  if (!displayName || displayName.length < 2 || displayName.length > 60) {
    return { error: 'Display name must be between 2 and 60 characters.', status: 400 };
  }

  const store = readStore();
  const existingUser = store.users.find((u) => u.email === email);
  if (existingUser) {
    const profile = store.profiles.find(
      (p) => p.handle === existingUser.handle && p.ownerId === existingUser.id
    );
    if (profile) {
      return {
        user: {
          id: existingUser.id,
          email: existingUser.email,
          displayName: existingUser.displayName,
          handle: existingUser.handle,
          authProvider: existingUser.authProvider || 'google-preview',
        },
        profile,
      };
    }
  }

  const baseRaw =
    normalizeHandle(input.handle || '') ||
    displayName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 20) ||
    'talent';
  let candidate = isValidHandle(baseRaw) ? baseRaw : 'talent';
  let suffix = 2;
  while (store.profiles.some((p) => p.handle === candidate)) {
    candidate = `${baseRaw.slice(0, 24)}${suffix}`;
    suffix += 1;
  }

  const userId = `usr_${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const storedUser: StoredUser = {
    id: userId,
    email,
    displayName,
    handle: candidate,
    authProvider: 'google-preview',
    passwordHash: '',
    createdAt: now,
  };
  const newProfile = buildStarterProfile(userId, candidate, displayName, email, now);

  store.users.push(storedUser);
  store.profiles.push(newProfile);
  writeStore(store);

  return {
    user: {
      id: storedUser.id,
      email: storedUser.email,
      displayName: storedUser.displayName,
      handle: storedUser.handle,
      authProvider: 'google-preview',
    },
    profile: newProfile,
  };
}

export function getOwnerProfile(userId: string): TenantProfile | null {
  const store = readStore();
  return store.profiles.find((p) => p.ownerId === userId) || null;
}

export function updateOwnerProfile(
  userId: string,
  patch: Partial<{
    displayName: string;
    tagline: string;
    headline: string;
    bio: string;
    cities: string[];
    heroImageUrl: string;
    heroCaption: string;
    themeDefault: 'light' | 'dark';
    published: boolean;
    metrics: ProofMetric[];
    measurements: MeasurementSpec[];
    agencies: AgencyHub[];
    socialLinks: SocialLink[];
  }>
): TenantProfile | null {
  const store = readStore();
  const idx = store.profiles.findIndex((p) => p.ownerId === userId);
  if (idx < 0) return null;

  const current = store.profiles[idx];
  const next: TenantProfile = {
    ...current,
    displayName:
      typeof patch.displayName === 'string' && patch.displayName.trim()
        ? patch.displayName.trim().slice(0, 60)
        : current.displayName,
    tagline:
      typeof patch.tagline === 'string'
        ? patch.tagline.trim().slice(0, 90)
        : current.tagline,
    headline:
      typeof patch.headline === 'string' && patch.headline.trim()
        ? patch.headline.trim().slice(0, 160)
        : current.headline,
    bio:
      typeof patch.bio === 'string'
        ? patch.bio.trim().slice(0, 500)
        : current.bio,
    cities: Array.isArray(patch.cities)
      ? patch.cities
          .map((c) => String(c).trim().slice(0, 32))
          .filter(Boolean)
          .slice(0, 6)
      : current.cities,
    heroImageUrl:
      typeof patch.heroImageUrl === 'string' && isSafeImageUrl(patch.heroImageUrl)
        ? patch.heroImageUrl.trim()
        : current.heroImageUrl,
    heroCaption:
      typeof patch.heroCaption === 'string'
        ? patch.heroCaption.trim().slice(0, 80)
        : current.heroCaption,
    themeDefault:
      patch.themeDefault === 'dark' || patch.themeDefault === 'light'
        ? patch.themeDefault
        : current.themeDefault,
    published:
      typeof patch.published === 'boolean' ? patch.published : current.published,
    metrics: Array.isArray(patch.metrics)
      ? patch.metrics.slice(0, 4).map((m) => ({
          value: String(m.value ?? '').trim().slice(0, 12),
          label: String(m.label ?? '').trim().slice(0, 36),
        }))
      : current.metrics,
    measurements: Array.isArray(patch.measurements)
      ? patch.measurements.slice(0, 12).map((m) => ({
          label: String(m.label ?? '').trim().slice(0, 28),
          primary: String(m.primary ?? '').trim().slice(0, 28),
          secondary: m.secondary ? String(m.secondary).trim().slice(0, 36) : undefined,
        }))
      : current.measurements,
    agencies: Array.isArray(patch.agencies)
      ? patch.agencies.slice(0, 5).map((a) => ({
          id: String(a.id || crypto.randomUUID().slice(0, 8)),
          city: String(a.city ?? '').trim().slice(0, 32),
          agencyName: String(a.agencyName ?? '').trim().slice(0, 60),
          agent: String(a.agent ?? '').trim().slice(0, 60),
          email: String(a.email ?? '').trim().slice(0, 100),
          phone: String(a.phone ?? '').trim().slice(0, 32),
          territory: String(a.territory ?? '').trim().slice(0, 48),
        }))
      : current.agencies,
    socialLinks: Array.isArray(patch.socialLinks)
      ? patch.socialLinks
          .slice(0, 8)
          .filter((s) => isSafeExternalUrl(String(s.url ?? '')))
          .map((s) => ({
            id: String(s.id || crypto.randomUUID().slice(0, 8)),
            label: String(s.label ?? '').trim().slice(0, 60),
            url: String(s.url).trim(),
          }))
      : current.socialLinks,
    updatedAt: new Date().toISOString(),
  };

  store.profiles[idx] = next;
  writeStore(store);
  return next;
}

export function addOwnerEra(
  userId: string,
  eraInput: Omit<CareerEra, 'id'>
): TenantProfile | null {
  const store = readStore();
  const idx = store.profiles.findIndex((p) => p.ownerId === userId);
  if (idx < 0) return null;

  const year = String(eraInput.year || '').trim().slice(0, 12);
  const title = String(eraInput.title || '').trim().slice(0, 60);
  if (!year || !title) return null;

  const newEra: CareerEra = {
    id: `${year.replace(/[^a-zA-Z0-9]/g, '')}-${crypto.randomUUID().slice(0, 4)}`,
    year,
    title,
    city: String(eraInput.city || '').trim().slice(0, 40) || 'International',
    featuredClient: String(eraInput.featuredClient || '').trim().slice(0, 50) || 'Editorial',
    role: String(eraInput.role || '').trim().slice(0, 50) || 'Featured Talent',
    summary: String(eraInput.summary || '').trim().slice(0, 320),
  };

  store.profiles[idx].eras = [...store.profiles[idx].eras, newEra].slice(0, 12);
  store.profiles[idx].updatedAt = new Date().toISOString();
  writeStore(store);
  return store.profiles[idx];
}

export function removeOwnerEra(userId: string, eraId: string): TenantProfile | null {
  const store = readStore();
  const idx = store.profiles.findIndex((p) => p.ownerId === userId);
  if (idx < 0) return null;

  store.profiles[idx].eras = store.profiles[idx].eras.filter((e) => e.id !== eraId);
  store.profiles[idx].updatedAt = new Date().toISOString();
  writeStore(store);
  return store.profiles[idx];
}

export function addOwnerWork(
  userId: string,
  workInput: {
    title: string;
    eraId: string;
    year: string;
    discipline: PortfolioWork['discipline'];
    client: string;
    photographer: string;
    location: string;
    credits: string;
    note: string;
    gridVariant: PortfolioWork['gridVariant'];
    imageSrc: string;
  }
): TenantProfile | { error: string } | null {
  const store = readStore();
  const idx = store.profiles.findIndex((p) => p.ownerId === userId);
  if (idx < 0) return null;

  if (!isSafeImageUrl(workInput.imageSrc)) {
    return { error: 'Please provide a valid uploaded image or HTTPS image URL.' };
  }

  const profile = store.profiles[idx];
  const nextIndex = String(profile.works.length + 1).padStart(2, '0');
  const allowedDisciplines = ['editorial', 'runway', 'beauty', 'movement'];
  const discipline = allowedDisciplines.includes(workInput.discipline)
    ? workInput.discipline
    : 'editorial';
  const allowedVariants = ['lead', 'wide', 'square', 'tall'];
  const gridVariant = allowedVariants.includes(workInput.gridVariant)
    ? workInput.gridVariant
    : 'square';

  const newWork: PortfolioWork = {
    id: `wrk_${crypto.randomUUID().slice(0, 8)}`,
    indexLabel: nextIndex,
    title: String(workInput.title || 'Untitled Plate').trim().slice(0, 80),
    eraId: String(workInput.eraId || profile.eras[0]?.id || '2026').trim(),
    year: String(workInput.year || '2026').trim().slice(0, 12),
    discipline,
    client: String(workInput.client || 'Editorial').trim().slice(0, 60),
    photographer: String(workInput.photographer || 'Studio Sitting').trim().slice(0, 60),
    location: String(workInput.location || profile.cities[0] || 'Paris').trim().slice(0, 50),
    credits: String(workInput.credits || '').trim().slice(0, 160),
    note: String(workInput.note || '').trim().slice(0, 260),
    gridVariant,
    imageSrc: workInput.imageSrc.trim(),
    alt: `${workInput.title || 'Portfolio frame'} — ${profile.displayName}`,
  };

  profile.works = [newWork, ...profile.works].slice(0, 30);
  if (!profile.primaryDisciplines.includes(discipline)) {
    profile.primaryDisciplines = [...profile.primaryDisciplines, discipline];
  }
  profile.updatedAt = new Date().toISOString();
  writeStore(store);
  return profile;
}

export function removeOwnerWork(userId: string, workId: string): TenantProfile | null {
  const store = readStore();
  const idx = store.profiles.findIndex((p) => p.ownerId === userId);
  if (idx < 0) return null;

  store.profiles[idx].works = store.profiles[idx].works.filter((w) => w.id !== workId);
  store.profiles[idx].updatedAt = new Date().toISOString();
  writeStore(store);
  return store.profiles[idx];
}

export function reorderOwnerWorks(
  userId: string,
  orderedWorkIds: string[]
): TenantProfile | null {
  const store = readStore();
  const idx = store.profiles.findIndex((p) => p.ownerId === userId);
  if (idx < 0) return null;

  const existing = store.profiles[idx].works;
  const byId = new Map(existing.map((w) => [w.id, w]));
  const reordered: PortfolioWork[] = [];

  for (const id of orderedWorkIds) {
    const found = byId.get(String(id));
    if (found) {
      reordered.push(found);
      byId.delete(String(id));
    }
  }
  for (const remaining of byId.values()) {
    reordered.push(remaining);
  }

  store.profiles[idx].works = reordered.map((w, i) => ({
    ...w,
    indexLabel: String(i + 1).padStart(2, '0'),
  }));
  store.profiles[idx].updatedAt = new Date().toISOString();
  writeStore(store);
  return store.profiles[idx];
}

export function createBookingInquiry(
  rawHandle: string,
  payload: {
    senderName: string;
    senderEmail: string;
    discipline: string;
    preferredDates: string;
    location: string;
    notes: string;
  }
): { inquiry: BookingInquiry } | { error: string; status: number } {
  const handle = normalizeHandle(rawHandle);
  const store = readStore();
  const profile = store.profiles.find((p) => p.handle === handle && p.published);
  if (!profile) {
    return { error: 'Talent profile not found.', status: 404 };
  }

  const senderName = String(payload.senderName || '').trim();
  const senderEmail = String(payload.senderEmail || '').trim();
  const notes = String(payload.notes || '').trim();

  if (!senderName || senderName.length > 80) {
    return { error: 'Please enter your name or agency.', status: 400 };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
    return { error: 'Please provide a valid contact email.', status: 400 };
  }
  if (notes.length < 10 || notes.length > 1000) {
    return { error: 'Brief notes must be between 10 and 1000 characters.', status: 400 };
  }

  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const inquiry: BookingInquiry = {
    id: `inq_${crypto.randomUUID().slice(0, 10)}`,
    refCode: `MN-${new Date().getFullYear()}-${randomDigits}`,
    handle,
    senderName,
    senderEmail,
    discipline: String(payload.discipline || 'Editorial Shoot').trim().slice(0, 60),
    preferredDates: String(payload.preferredDates || '').trim().slice(0, 60),
    location: String(payload.location || '').trim().slice(0, 60),
    notes,
    status: 'new',
    createdAt: new Date().toISOString(),
  };

  store.inquiries.unshift(inquiry);
  writeStore(store);
  return { inquiry };
}

export function listOwnerInquiries(userId: string): BookingInquiry[] {
  const store = readStore();
  const profile = store.profiles.find((p) => p.ownerId === userId);
  if (!profile) return [];
  return store.inquiries.filter((inq) => inq.handle === profile.handle);
}

export function updateOwnerInquiryStatus(
  userId: string,
  inquiryId: string,
  status: BookingInquiry['status']
): BookingInquiry | null {
  const store = readStore();
  const profile = store.profiles.find((p) => p.ownerId === userId);
  if (!profile) return null;

  const idx = store.inquiries.findIndex(
    (inq) => inq.id === inquiryId && inq.handle === profile.handle
  );
  if (idx < 0) return null;

  if (!['new', 'reviewed', 'archived'].includes(status)) return null;
  store.inquiries[idx].status = status;
  writeStore(store);
  return store.inquiries[idx];
}

export function deleteOwnerInquiry(userId: string, inquiryId: string): boolean {
  const store = readStore();
  const profile = store.profiles.find((p) => p.ownerId === userId);
  if (!profile) return false;

  const before = store.inquiries.length;
  store.inquiries = store.inquiries.filter(
    (inq) => !(inq.id === inquiryId && inq.handle === profile.handle)
  );
  if (store.inquiries.length === before) return false;
  writeStore(store);
  return true;
}

export function saveUploadedImage(input: {
  mimeType: string;
  dataBase64: string;
}): { url: string } | { error: string; status: number } {
  ensureDirectories();
  const mimeMap: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };

  const ext = mimeMap[input.mimeType.toLowerCase()];
  if (!ext) {
    return { error: 'Only JPEG, PNG, and WebP images are supported.', status: 400 };
  }

  const cleanBase64 = input.dataBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
  const buffer = Buffer.from(cleanBase64, 'base64');

  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
    return { error: 'Image file must be between 1 byte and 5 MB.', status: 400 };
  }

  // Verify magic bytes match declared image format
  const isJpeg =
    buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer.length >= 4 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  if (
    (ext === 'jpg' && !isJpeg) ||
    (ext === 'png' && !isPng) ||
    (ext === 'webp' && !isWebp)
  ) {
    return { error: 'File contents do not match a valid JPEG, PNG, or WebP image.', status: 400 };
  }

  const fileName = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, fileName);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    return { error: 'Invalid upload destination.', status: 400 };
  }

  fs.writeFileSync(targetPath, buffer);
  return { url: `/api/uploads/${fileName}` };
}

export function toggleProfileFollow(
  rawHandle: string,
  action: 'follow' | 'unfollow'
): { handle: string; followersCount: number } | null {
  const handle = normalizeHandle(rawHandle);
  const store = readStore();
  const idx = store.profiles.findIndex((p) => p.handle === handle && p.published);
  if (idx < 0) return null;

  const current = store.profiles[idx].followersCount ?? 0;
  const next = action === 'follow' ? current + 1 : Math.max(0, current - 1);
  store.profiles[idx].followersCount = next;
  writeStore(store);
  return { handle, followersCount: next };
}

export function toggleWorkLike(
  rawHandle: string,
  workId: string,
  action: 'like' | 'unlike'
): { handle: string; workId: string; likesCount: number } | null {
  const handle = normalizeHandle(rawHandle);
  const store = readStore();
  const pIdx = store.profiles.findIndex((p) => p.handle === handle && p.published);
  if (pIdx < 0) return null;

  const wIdx = store.profiles[pIdx].works.findIndex((w) => w.id === workId);
  if (wIdx < 0) return null;

  const current = store.profiles[pIdx].works[wIdx].likesCount ?? 120;
  const next = action === 'like' ? current + 1 : Math.max(0, current - 1);
  store.profiles[pIdx].works[wIdx].likesCount = next;
  writeStore(store);
  return { handle, workId, likesCount: next };
}

