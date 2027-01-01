export type ProjectDomain =
  | 'UAV & Autonomous'
  | 'Power, Test & Industrial'
  | 'Medical & Wearables'
  | 'Automotive & Fleet'
  | 'Sports & Fitness'
  | 'Smart Home & IoT';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface EngineeringProject {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  roleLabel: string;
  organization?: string;
  period?: string;
  evidenceStatus?: string;
  domain: ProjectDomain;
  scopes: string[];
  summary: string;
  metrics: ProjectMetric[];
  problemFix: {
    problem: string;
    fix: string;
  };
  features: string[];
  technologies: string[];
  hardware: string[];
  firmware: string[];
  primaryMcu: string;
  connectivityLabel: string;
  imageUrl?: string;
  featured?: boolean;
}

export type SealKind = 'sticker' | 'stamp';
export type SealShape = 'circle' | 'hex' | 'rect' | 'badge';
export type SealTone = 'gold' | 'cobalt' | 'teal' | 'crimson';
export type SealMotif =
  | 'drone'
  | 'microchip'
  | 'pcb'
  | 'pulse'
  | 'battery'
  | 'wave'
  | 'rtos'
  | 'cloud'
  | 'actuator'
  | 'academy';

export interface JournalSeal {
  id: string;
  kind: SealKind;
  shape: SealShape;
  tone: SealTone;
  motif: SealMotif;
  title: string;
  code: string;
  period: string;
  subtitle: string;
  story: string;
  rotation: number;
  linkedProjectIds: string[];
}

export interface KeystoneMetric {
  value: string;
  label: string;
  detail: string;
}

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  companyDetail?: string;
  companyUrl?: string;
  period: string;
  highlights: string[];
  story?: string[];
  linkedProjectIds?: string[];
}

export interface SkillGroup {
  id: string;
  title: string;
  items: string[];
}

export interface EducationEntry {
  degree: string;
  institution: string;
  period: string;
}

export interface CertificationEntry {
  title: string;
  issuer: string;
}

export interface JournalProfile {
  name: string;
  shortName: string;
  title: string;
  organization: string;
  location: string;
  phone: string;
  email: string;
  linkedinHandle: string;
  linkedinUrl: string;
  githubHandle: string;
  journalSerial: string;
  issueSpan: string;
  archetypeTitle: string;
  archetypeSubtitle: string;
  archetypeDescription: string;
  objective: string;
  summary: string;
  portraitUrl: string;
  languages: string[];
}

export interface JournalData {
  profile: JournalProfile;
  keystoneMetrics: KeystoneMetric[];
  projects: EngineeringProject[];
  seals: JournalSeal[];
  experience: ExperienceEntry[];
  skillGroups: SkillGroup[];
  education: EducationEntry[];
  certifications: CertificationEntry[];
}
