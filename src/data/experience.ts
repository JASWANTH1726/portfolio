import type { ExperienceEntry } from '@/types/portfolio';

export const EXPERIENCE_DATA: readonly ExperienceEntry[] = [
  {
    id: 'bluestock-fintech',
    period: '24 Jul – 24 Sep 2026',
    role: 'Data Analyst Intern',
    organization: 'Bluestock Fintech',
    summary:
      'Completed a fintech-focused internship applying data analysis and interpreting business data.',
    highlights: [
      'Applied data analysis to interpret business data in a fintech context.',
    ],
  },
  {
    id: 'codealpha',
    period: 'Jun – Jul 2025',
    role: 'Backend Development Intern',
    organization: 'CodeAlpha',
    highlights: [
      'Built backend services and REST APIs with Node.js and Express.js.',
      'Connected MongoDB to support CRUD operations and server-side application logic.',
    ],
  },
  {
    id: 'aicte-shell-edunet',
    period: 'Apr 2025',
    role: 'AI & Data Analytics Intern',
    organization: 'AICTE · Shell India · Edunet Foundation',
    highlights: [
      'Used Python for data analysis, exploratory analysis, and data visualization.',
      'Explored AI-driven solutions and data-informed decision-making.',
    ],
  },
];
