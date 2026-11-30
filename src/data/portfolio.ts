import type { PortfolioData } from '@/types/portfolio';
import { CERTIFICATIONS_DATA } from '@/data/certifications';
import { CITY_DISTRICTS } from '@/data/districts';
import { EXPERIENCE_DATA } from '@/data/experience';
import { PROFILE_DATA } from '@/data/profile';
import { PROJECTS_DATA } from '@/data/projects';
import { SKILLS_DATA } from '@/data/skills';

export const PORTFOLIO_DATA: PortfolioData = {
  profile: PROFILE_DATA,
  skills: SKILLS_DATA,
  experience: EXPERIENCE_DATA,
  projects: PROJECTS_DATA,
  certifications: CERTIFICATIONS_DATA,
  districts: CITY_DISTRICTS,
};
