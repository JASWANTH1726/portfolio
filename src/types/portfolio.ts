export type AppPhase = 'loading' | 'intro' | 'exploring';

export type DistrictId =
  | 'central-plaza'
  | 'profile-tower'
  | 'project-district'
  | 'innovation-lab'
  | 'career-centre'
  | 'achievement-museum'
  | 'communication-hub';

export type PortfolioSectionId =
  | 'overview'
  | 'about'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'certifications'
  | 'resume'
  | 'contact';

export type Vector3Tuple = [number, number, number];

export interface EducationEntry {
  readonly id: string;
  readonly institution: string;
  readonly degree: string;
  readonly period: string;
  readonly score: string;
}

export interface ContactInfo {
  readonly email: string;
  readonly phone: string;
  readonly github: string;
  readonly githubHandle: string;
  readonly portfolioUrl: string;
}

export interface AssetLinks {
  readonly favicon: string;
  readonly portrait: string;
  readonly resumePdf: string;
  readonly resumeDownloadName: string;
  readonly resumeSourceNote: string;
}

export interface ProfileData {
  readonly fullName: string;
  readonly monogram: string;
  readonly eyebrow: string;
  readonly headlinePrimary: string;
  readonly headlineSecondary: string;
  readonly intro: string;
  readonly professionalSummary: string;
  readonly aboutLead: string;
  readonly aboutParagraphs: readonly string[];
  readonly universityShort: string;
  readonly degreeShort: string;
  readonly interests: readonly string[];
  readonly softSkills: readonly string[];
  readonly education: readonly EducationEntry[];
  readonly contact: ContactInfo;
  readonly assets: AssetLinks;
}

export interface SkillCategory {
  readonly id: string;
  readonly number: string;
  readonly title: string;
  readonly summary: string;
  readonly items: readonly string[];
}

export interface ExperienceEntry {
  readonly id: string;
  readonly period: string;
  readonly role: string;
  readonly organization: string;
  readonly summary?: string;
  readonly highlights: readonly string[];
}

export interface ProjectLink {
  readonly label: string;
  readonly url: string;
  readonly kind: 'live' | 'github' | 'download';
  readonly downloadFilename?: string;
}

export interface ProjectEntry {
  readonly id: string;
  readonly number: string;
  readonly title: string;
  readonly category: string;
  readonly badge: string;
  readonly techStack: readonly string[];
  readonly detailedStack?: string;
  readonly problem: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly links: readonly ProjectLink[];
  readonly deploymentNote?: string;
}

export interface CertificationEntry {
  readonly id: string;
  readonly issuer: string;
  readonly title: string;
  readonly dateLabel?: string;
  readonly datetimeRange?: string;
}

export interface CityDistrict {
  readonly id: DistrictId;
  readonly code: string;
  readonly name: string;
  readonly subtitle: string;
  readonly mappedSection: PortfolioSectionId;
  readonly position: Vector3Tuple;
  readonly cameraTarget: Vector3Tuple;
  readonly cameraOffset: Vector3Tuple;
  readonly accentColor: string;
  readonly status: 'foundation' | 'planned';
}

export interface PortfolioData {
  readonly profile: ProfileData;
  readonly skills: readonly SkillCategory[];
  readonly experience: readonly ExperienceEntry[];
  readonly projects: readonly ProjectEntry[];
  readonly certifications: readonly CertificationEntry[];
  readonly districts: readonly CityDistrict[];
}
