export type BodyId =
  | 'bimasakti'
  | 'tatasurya'
  | 'matahari'
  | 'merkurius'
  | 'venus'
  | 'bumi'
  | 'mars'
  | 'ceres'
  | 'jupiter'
  | 'saturnus'
  | 'uranus'
  | 'neptunus'
  | 'pluto';

export type PlanetBodyId = Exclude<BodyId, 'bimasakti' | 'tatasurya'>;

export interface StatItem {
  label: string;
  value: string;
}

export interface KnowledgeLesson {
  title: string;
  body: string;
}

export interface NaturalSatellite {
  id: string;
  name: string;
  meta: string;
  fact: string;
  /** Visual orbital distance multiplier relative to parent planet radius (undefined for non-orbiting structural sub-items) */
  orbitDist?: number;
  /** Visual radius multiplier relative to base moon scale */
  size?: number;
  /** Relative angular orbital velocity (negative = retrograde orbit!) */
  speed?: number;
  /** Orbital inclination in radians */
  incl?: number;
  /** Primary display hex color */
  color?: string;
  /** Real diameter in kilometers */
  diameterKm?: number;
  /** Special visual effect */
  effect?: 'titan_haze' | 'enceladus_plume' | 'io_volcanic' | 'europa_ice';
}

export interface CelestialTopic {
  id: BodyId;
  name: string;
  shortName: string;
  icon: string;
  category: string;
  subtitle: string;
  desc: string;
  color: string;
  diameterKm?: number;
  orbitR?: number;
  visualSize?: number;
  orbitSpeed?: number;
  rotationSpeed?: number;
  axialTiltDeg?: number;
  isDwarf?: boolean;
  ringType?: 'saturn' | 'uranus';
  stats: StatItem[];
  satHeading: string;
  satTotal: string;
  noMoonReason?: string;
  moons: NaturalSatellite[];
  funFact: string;
  /** Extra classroom lessons shown in the learning panel */
  lessons?: KnowledgeLesson[];
}

export interface ProjectedLabel {
  key: string;
  targetId: BodyId;
  moonId?: string;
  title: string;
  subtitle?: string;
  color: string;
  x: number;
  y: number;
  highlighted?: boolean;
}

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  target: BodyId;
  moon?: string;
  exp: string;
}

export interface DiscoveryMission {
  prompt: string;
  targetId: BodyId;
  moonId?: string;
}

export interface ExplorerRank {
  /** Minimum number of discovered objects required to reach this rank */
  min: number;
  title: string;
  icon: string;
}
