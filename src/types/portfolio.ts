export type Discipline = 'all' | 'editorial' | 'runway' | 'beauty' | 'movement';

export interface CareerEra {
  id: string;
  year: string;
  title: string;
  city: string;
  featuredClient: string;
  role: string;
  summary: string;
}

export interface PortfolioWork {
  id: string;
  indexLabel: string;
  title: string;
  eraId: string;
  year: string;
  discipline: Exclude<Discipline, 'all'>;
  client: string;
  photographer: string;
  location: string;
  credits: string;
  note: string;
  gridVariant: 'lead' | 'wide' | 'square' | 'tall';
  imageSrc?: string;
  alt?: string;
  isArchivePlate?: boolean;
  archiveSubtitle?: string;
  archiveLines?: { label: string; value: string }[];
  likesCount?: number;
}

export interface MeasurementSpec {
  label: string;
  primary: string;
  secondary?: string;
}

export interface AgencyHub {
  id: string;
  city: string;
  agencyName: string;
  agent: string;
  email: string;
  phone: string;
  territory: string;
}

export interface SocialLink {
  id: string;
  label: string;
  url: string;
}

export interface ProofMetric {
  value: string;
  label: string;
}

export interface TenantProfile {
  handle: string;
  ownerId: string | null;
  isShowcase: boolean;
  published: boolean;
  displayName: string;
  tagline: string;
  headline: string;
  bio: string;
  cities: string[];
  primaryDisciplines: Exclude<Discipline, 'all'>[];
  heroImageUrl: string;
  heroCaption: string;
  themeDefault: 'light' | 'dark';
  followersCount?: number;
  metrics: ProofMetric[];
  measurements: MeasurementSpec[];
  agencies: AgencyHub[];
  socialLinks: SocialLink[];
  eras: CareerEra[];
  works: PortfolioWork[];
  createdAt: string;
  updatedAt: string;
}

export interface BookingInquiry {
  id: string;
  refCode: string;
  handle: string;
  senderName: string;
  senderEmail: string;
  discipline: string;
  preferredDates: string;
  location: string;
  notes: string;
  status: 'new' | 'reviewed' | 'archived';
  createdAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  handle: string;
  authProvider?: 'password' | 'google-preview';
}
