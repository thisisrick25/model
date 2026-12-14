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

export const HERO_PORTRAIT = {
  id: 'work-silver-gelatin',
  imageSrc: '/src/assets/images/monochrome_atelier_portrait_1797246285495.jpg',
  alt: 'Black and white studio portrait of Soraia Vance seated on a timber stool in structured black knitwear with sculpted rim lighting',
  caption: 'Silver Gelatin Study No. 04 · Paris',
};

export const PROOF_METRICS = [
  { value: '08+', label: 'Years Active' },
  { value: '42', label: 'Runway Seasons' },
  { value: '18', label: 'Editorial Covers' },
  { value: '03', label: 'Representation Hubs' },
];

export const CAREER_ERAS: CareerEra[] = [
  {
    id: '2019',
    year: '2019',
    title: 'Paris Debut',
    city: 'Paris',
    featuredClient: 'Atelier Marais',
    role: 'Studio Test & Emerging Faces',
    summary:
      'Signed first European representation in Le Marais and completed a 35mm silver-gelatin portrait series focused on architectural posture and stillness.',
  },
  {
    id: '2021',
    year: '2021',
    title: 'Milan & Paris Couture',
    city: 'Milan / Paris',
    featuredClient: 'Maison Valen',
    role: 'Exclusive Runway Opening',
    summary:
      'Walked fourteen consecutive Autumn/Winter couture and ready-to-wear presentations across Palais de Tokyo and Via Savona, opening two flagship shows.',
  },
  {
    id: '2023',
    year: '2023',
    title: 'Beauty & Skin Monograph',
    city: 'Tokyo / Paris',
    featuredClient: 'Lumière Botanique',
    role: 'Global Skincare Lead',
    summary:
      'Headlined a natural-light global skincare campaign photographed on medium-format film with minimal retouching and raw skin texture.',
  },
  {
    id: '2024',
    year: '2024',
    title: 'Movement Direction',
    city: 'New York',
    featuredClient: 'Studio Kinetik',
    role: 'Talent & Choreography',
    summary:
      'Expanded from still modeling into choreographed fabric and spatial movement direction for architectural apparel films in Manhattan loft studios.',
  },
  {
    id: '2026',
    year: '2026',
    title: 'Resort & Creative Direction',
    city: 'Mallorca / Milan',
    featuredClient: 'Villa Solis',
    role: 'Principal Campaign Face',
    summary:
      'Current season editorial and tailoring residencies blending daylight Mediterranean architecture with stripped-back modern tailoring.',
  },
];

export const DISCIPLINES: { id: Discipline; label: string }[] = [
  { id: 'all', label: 'All Work' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'runway', label: 'Runway' },
  { id: 'beauty', label: 'Beauty' },
  { id: 'movement', label: 'Movement' },
];

export const PORTFOLIO_WORKS: PortfolioWork[] = [
  {
    id: 'work-palais-runway',
    indexLabel: '01',
    title: 'Palais de Tokyo — Look 14',
    eraId: '2021',
    year: '2021',
    discipline: 'runway',
    client: 'Maison Valen',
    photographer: 'Henri Delacroix',
    location: 'Paris',
    credits: 'Styling by Claire Beaumont · Hair by Kenji Sato · Casting by Studio Noir',
    note: 'Structured wool trench presentation under single-point overhead theatre spotlight.',
    gridVariant: 'lead',
    imageSrc: '/src/assets/images/runway_paris_couture_1797246283518.jpg',
    alt: 'Soraia Vance walking a dimly lit Paris runway in a tailored black wool coat under a sharp spotlight',
  },
  {
    id: 'work-luminous-skin',
    indexLabel: '02',
    title: 'Luminous Skin Study',
    eraId: '2023',
    year: '2023',
    discipline: 'beauty',
    client: 'Lumière Botanique',
    photographer: 'Mika Takahashi',
    location: 'Tokyo',
    credits: 'Makeup by Nadia Ferreira · Natural Daylight Studio · Medium Format Film',
    note: 'Unretouched close-up beauty frame celebrating natural freckles and quiet poise.',
    gridVariant: 'square',
    imageSrc: '/src/assets/images/beauty_skincare_closeup_1797246284711.jpg',
    alt: 'Close-up beauty portrait of Soraia Vance with natural skin texture against a pale stone backdrop',
  },
  {
    id: 'work-silver-gelatin',
    indexLabel: '03',
    title: 'Silver Gelatin Study No. 04',
    eraId: '2019',
    year: '2019',
    discipline: 'editorial',
    client: 'Atelier Marais',
    photographer: 'Luc Moreau',
    location: 'Paris',
    credits: 'Hand-printed on fiber-base paper · Styling by Studio Marais',
    note: 'Debut studio monochrome sitting establishing sculpted profile and quiet hand placement.',
    gridVariant: 'tall',
    imageSrc: '/src/assets/images/monochrome_atelier_portrait_1797246285495.jpg',
    alt: 'Monochrome side-profile portrait of Soraia Vance seated on a timber stool wearing black knitwear',
  },
  {
    id: 'work-gravity-silk',
    indexLabel: '04',
    title: 'Gravity & Silk — Loft Study',
    eraId: '2024',
    year: '2024',
    discipline: 'movement',
    client: 'Studio Kinetik',
    photographer: 'Devon Alvarez',
    location: 'New York',
    credits: 'Movement Choreography by Soraia Vance · Silk Drape by Atelier Rive',
    note: 'Single-take aerial extension studying textile weight across afternoon loft shadows.',
    gridVariant: 'wide',
    imageSrc: '/src/assets/images/movement_studio_study_1797246285221.jpg',
    alt: 'Model mid-leap in flowing slate silk garments inside a concrete sunlit industrial loft',
  },
  {
    id: 'work-limestone-linen',
    indexLabel: '05',
    title: 'Limestone & Linen — Resort 26',
    eraId: '2026',
    year: '2026',
    discipline: 'editorial',
    client: 'Villa Solis',
    photographer: 'Matteo Bellini',
    location: 'Mallorca',
    credits: 'Tailoring by Casa Solis · Styling by Elena Conti · Late Afternoon Daylight',
    note: 'Architectural travertine colonnade series pairing relaxed cream suiting with coastal light.',
    gridVariant: 'wide',
    imageSrc: '/src/assets/images/daylight_resort_campaign_1797246285119.jpg',
    alt: 'Model standing beside a travertine column in cream linen tailoring overlooking the Mediterranean coast',
  },
  {
    id: 'work-callsheet-2019',
    indexLabel: '06',
    title: 'Monograph Call Sheet',
    eraId: '2019',
    year: '2019',
    discipline: 'editorial',
    client: 'Revue Forme',
    photographer: 'Paris Archive',
    location: 'Paris',
    credits: '12-Page Print Portfolio · 35mm Tri-X · First European Placement',
    note: 'Archival call sheet documenting initial Paris studio castings and editorial debut prints.',
    gridVariant: 'square',
    isArchivePlate: true,
    archiveSubtitle: 'Editorial Index · Autumn 2019',
    archiveLines: [
      { label: 'Format', value: '35mm Silver Gelatin' },
      { label: 'Publication', value: 'Revue Forme Issue 08' },
      { label: 'Sitting', value: 'Rue de Turenne Studio' },
    ],
  },
  {
    id: 'work-tearsheet-2023',
    indexLabel: '07',
    title: 'Campaign Tearsheet No. 11',
    eraId: '2023',
    year: '2023',
    discipline: 'beauty',
    client: 'Lumière Global',
    photographer: 'Mika Takahashi',
    location: 'Tokyo / Seoul',
    credits: 'Print & Outdoor Monograph · 14 Markets · Clean Formulation Launch',
    note: 'Selected print tearsheet credits from the global skincare flagship campaign.',
    gridVariant: 'square',
    isArchivePlate: true,
    archiveSubtitle: 'Beauty Print Monograph · 2023',
    archiveLines: [
      { label: 'Territories', value: 'Japan · France · UK' },
      { label: 'Medium', value: 'Hasselblad 6x6 Film' },
      { label: 'Usage', value: 'Global Print & Flagship' },
    ],
  },
  {
    id: 'work-season-2026',
    indexLabel: '08',
    title: 'Season 26 Show Index',
    eraId: '2026',
    year: '2026',
    discipline: 'runway',
    client: 'Milan / Paris Calendar',
    photographer: 'Backstage Dossier',
    location: 'Milan / Paris',
    credits: '4 Runway Appearances · 2 Open / Close Credits · Private Client Salon',
    note: 'Complete runway calendar index and private couture salon appearances for 2026.',
    gridVariant: 'square',
    isArchivePlate: true,
    archiveSubtitle: 'Runway Calendar · 2026',
    archiveLines: [
      { label: 'Paris', value: 'Maison Valen · Look 01' },
      { label: 'Milan', value: 'Atelier Brera · Close' },
      { label: 'Status', value: 'Available for Bookings' },
    ],
  },
];

export const MEASUREMENTS: MeasurementSpec[] = [
  { label: 'Height', primary: '179 cm', secondary: "5'10.5\"" },
  { label: 'Bust', primary: '81 cm', secondary: '32"' },
  { label: 'Waist', primary: '60 cm', secondary: '23.5"' },
  { label: 'Hips', primary: '89 cm', secondary: '35"' },
  { label: 'Dress', primary: 'EU 34', secondary: 'US 2 / UK 6' },
  { label: 'Shoe', primary: 'EU 39', secondary: 'US 8.5' },
  { label: 'Eyes / Hair', primary: 'Dark Hazel', secondary: 'Espresso Brown' },
  { label: 'Languages', primary: 'EN · FR · IT', secondary: 'EU & US Work Visas' },
];

export const AGENCY_HUBS: AgencyHub[] = [
  {
    id: 'paris',
    city: 'Paris',
    agencyName: 'Maison Atelier Models',
    agent: 'Camille Laurent',
    email: 'paris@soraiavance.studio',
    phone: '+33 1 42 68 55 19',
    territory: 'France & Benelux',
  },
  {
    id: 'milan',
    city: 'Milan',
    agencyName: 'Studio Brera Management',
    agent: 'Lorenzo Conti',
    email: 'milan@soraiavance.studio',
    phone: '+39 02 8941 2204',
    territory: 'Italy & DACH',
  },
  {
    id: 'new-york',
    city: 'New York',
    agencyName: 'Mercer Talent Board',
    agent: 'Hannah Sterling',
    email: 'ny@soraiavance.studio',
    phone: '+1 (212) 555-0194',
    territory: 'North America & APAC',
  },
];
