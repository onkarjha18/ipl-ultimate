export type FranchiseCode =
  | 'CSK'
  | 'MI'
  | 'RCB'
  | 'KKR'
  | 'SRH'
  | 'RR'
  | 'DC'
  | 'PBKS'
  | 'GT'
  | 'LSG';

export interface Franchise {
  id: number;
  code: FranchiseCode;
  name: string;
  shortName: string;
  homeCity: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  tagline: string;
  /** Original placeholder artwork unless officially licensed branding is provided. */
  isOfficialAsset: false;
}

export const TOTAL_FRANCHISES = 10 as const;

export const FRANCHISES: readonly Franchise[] = [
  {
    id: 1,
    code: 'CSK',
    name: 'Chennai Super Kings',
    shortName: 'Chennai',
    homeCity: 'Chennai',
    primaryColor: '#F9CD05',
    secondaryColor: '#004B8D',
    accentColor: '#FFF3B0',
    tagline: 'Calm leadership, smart spin, and clutch playoff poise.',
    isOfficialAsset: false,
  },
  {
    id: 2,
    code: 'MI',
    name: 'Mumbai Indians',
    shortName: 'Mumbai',
    homeCity: 'Mumbai',
    primaryColor: '#004BA0',
    secondaryColor: '#D1AB3E',
    accentColor: '#60A5FA',
    tagline: 'Power-hitting depth backed by lethal pace bowling.',
    isOfficialAsset: false,
  },
  {
    id: 3,
    code: 'RCB',
    name: 'Royal Challengers Bengaluru',
    shortName: 'Bengaluru',
    homeCity: 'Bengaluru',
    primaryColor: '#C8102E',
    secondaryColor: '#111827',
    accentColor: '#D4AF37',
    tagline: 'Fearless strokeplay and relentless high-octane energy.',
    isOfficialAsset: false,
  },
  {
    id: 4,
    code: 'KKR',
    name: 'Kolkata Knight Riders',
    shortName: 'Kolkata',
    homeCity: 'Kolkata',
    primaryColor: '#3A225D',
    secondaryColor: '#F2C94C',
    accentColor: '#A78BFA',
    tagline: 'Mystery spin, explosive all-rounders, and bold matchups.',
    isOfficialAsset: false,
  },
  {
    id: 5,
    code: 'SRH',
    name: 'Sunrisers Hyderabad',
    shortName: 'Hyderabad',
    homeCity: 'Hyderabad',
    primaryColor: '#F26522',
    secondaryColor: '#171717',
    accentColor: '#FDBA74',
    tagline: 'Blistering starts and fearless modern T20 tempo.',
    isOfficialAsset: false,
  },
  {
    id: 6,
    code: 'RR',
    name: 'Rajasthan Royals',
    shortName: 'Rajasthan',
    homeCity: 'Jaipur',
    primaryColor: '#EA1A85',
    secondaryColor: '#1B2E6B',
    accentColor: '#F9A8D4',
    tagline: 'Smart scouting, emerging youth, and tactical balance.',
    isOfficialAsset: false,
  },
  {
    id: 7,
    code: 'DC',
    name: 'Delhi Capitals',
    shortName: 'Delhi',
    homeCity: 'New Delhi',
    primaryColor: '#004C93',
    secondaryColor: '#EF1B23',
    accentColor: '#60A5FA',
    tagline: 'Sharp Indian core blended with dynamic wicket-takers.',
    isOfficialAsset: false,
  },
  {
    id: 8,
    code: 'PBKS',
    name: 'Punjab Kings',
    shortName: 'Punjab',
    homeCity: 'New Chandigarh',
    primaryColor: '#D71920',
    secondaryColor: '#C0C0C0',
    accentColor: '#FCA5A5',
    tagline: 'Aggressive intent with big-hitting match-winners.',
    isOfficialAsset: false,
  },
  {
    id: 9,
    code: 'GT',
    name: 'Gujarat Titans',
    shortName: 'Gujarat',
    homeCity: 'Ahmedabad',
    primaryColor: '#1B2133',
    secondaryColor: '#C7A96B',
    accentColor: '#E2C98A',
    tagline: 'Disciplined bowling units and composed chase mastery.',
    isOfficialAsset: false,
  },
  {
    id: 10,
    code: 'LSG',
    name: 'Lucknow Super Giants',
    shortName: 'Lucknow',
    homeCity: 'Lucknow',
    primaryColor: '#00A9E0',
    secondaryColor: '#F26522',
    accentColor: '#7DD3FC',
    tagline: 'Adaptable lineups built for big tactical moments.',
    isOfficialAsset: false,
  },
] as const;

export function getAiTeamCount(humanCount: number): number {
  const clamped = Math.max(1, Math.min(TOTAL_FRANCHISES, Math.floor(humanCount)));
  return TOTAL_FRANCHISES - clamped;
}
