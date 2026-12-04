export type ProjectDomain =
  | 'UAV & Autonomous'
  | 'Medical & Wearables'
  | 'Automotive & Fleet'
  | 'Power, Test & Industrial'
  | 'Sports & Fitness'
  | 'Smart Home & IoT';

export type ProjectScope =
  | 'Firmware'
  | 'Hardware & PCB'
  | 'Product Design'
  | 'Cloud & Mobile'
  | 'Audit & Research';

export type SortOption = 'index' | 'title' | 'complexity';

export interface ProjectImage {
  src: string;
  caption: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectProblemFix {
  problem: string;
  fix: string;
}

export interface Project {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  roleLabel: string;
  organization?: string;
  period?: string;
  evidenceStatus?: string;
  domain: ProjectDomain;
  scopes: ProjectScope[];
  summary: string;
  metrics?: ProjectMetric[];
  problemFix?: ProjectProblemFix;
  features: string[];
  technologies: string[];
  filterTags: string[];
  hardware: string[];
  firmware: string[];
  cloud?: string[];
  mobileApp?: string[];
  designTools?: string[];
  externalUrl?: string;
  primaryMcu: string;
  connectivityLabel: string;
  images?: ProjectImage[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  companyDetail?: string;
  companyUrl?: string;
  period: string;
  location?: string;
  highlights: string[];
}

export interface SkillGroup {
  id: string;
  title: string;
  items: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
}

export interface ProfileData {
  name: string;
  title: string;
  location: string;
  phone: string;
  email: string;
  linkedinHandle: string;
  linkedinUrl: string;
  objective: string;
  summary: string;
  languages: string[];
  experience: ExperienceItem[];
  skillGroups: SkillGroup[];
  education: EducationItem[];
  certifications: CertificationItem[];
}

export interface FilterState {
  search: string;
  domain: ProjectDomain | 'All';
  scope: ProjectScope | 'All';
  technology: string | 'All';
  sort: SortOption;
}

export interface ContactFormValues {
  name: string;
  email: string;
  inquiryType: string;
  message: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  message?: string;
}
