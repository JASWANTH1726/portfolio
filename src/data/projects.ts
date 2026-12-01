import type { ProjectEntry } from '@/types/portfolio';

export const STUDENT_LINK_MANAGER_LIVE_URL = 'https://jaswanthjai.pythonanywhere.com/';

export const PROJECTS_DATA: readonly ProjectEntry[] = [
  {
    id: 'student-link-manager',
    number: '01',
    title: 'Student Link Manager & URL Shortener',
    category: 'Backend & Link Infrastructure',
    badge: 'Featured',
    techStack: ['Python', 'Flask', 'Flask-SQLAlchemy', 'SQLite', 'Jinja'],
    problem:
      'Long URLs are cumbersome to share; saved destinations need a compact, reusable identifier.',
    description:
      'Turns long URLs into short, shareable links with unique six-character IDs, then redirects visitors to the saved destination.',
    highlights: [
      'Flask-SQLAlchemy and SQLite store URLs and look up existing links to avoid duplicate records.',
      'Jinja templates render the link form and result; saved URLs resolve through their short codes.',
    ],
    links: [
      {
        label: 'Live Demo',
        url: STUDENT_LINK_MANAGER_LIVE_URL,
        kind: 'live',
      },
      {
        label: 'GitHub Repository',
        url: 'https://github.com/JASWANTH1726/CodeAlpha_projectname',
        kind: 'github',
      },
      {
        label: 'Download Project',
        url: '/assets/CodeAlpha_project',
        kind: 'download',
        downloadFilename: 'CodeAlpha_project.ipynb',
      },
    ],
    deploymentNote:
      'The standalone Flask form is hosted separately; the 3D exhibit is a visual showcase and does not submit links.',
  },
  {
    id: 'newshub',
    number: '02',
    title: 'NewsHub',
    category: 'Full-Stack News Aggregator',
    badge: 'Full-Stack News Aggregator',
    techStack: [
      'React',
      'Vite',
      'Node.js',
      'Express',
      'MongoDB Atlas',
      'JWT',
      'NewsAPI',
      'RSS',
    ],
    detailedStack:
      'React 18, Vite, React Router, Axios, CSS Modules, Node.js, Express.js, MongoDB Atlas, Mongoose, JWT, bcryptjs, NewsAPI, and RSS Parser. Deployed on Vercel and Render.',
    problem:
      'News is distributed across API and RSS sources; NewsHub brings those sources together in one platform.',
    description:
      'A full-stack news platform with a React and Vite frontend, Express REST API, and MongoDB Atlas data layer.',
    highlights: [
      'Combines NewsAPI and RSS sources for personalized multilingual news feeds and keyword-based recommendations.',
      'Uses JWT authentication; frontend deployed on Vercel and backend on Render.',
    ],
    links: [
      {
        label: 'Live Demo',
        url: 'https://newshub-django.vercel.app',
        kind: 'live',
      },
      {
        label: 'GitHub Repository',
        url: 'https://github.com/JASWANTH1726/newshub',
        kind: 'github',
      },
    ],
  },
  {
    id: 'vehicle-management-system',
    number: '03',
    title: 'Vehicle Management System',
    category: 'Browser Fleet & Record Utility',
    badge: 'Vehicle Management',
    techStack: ['HTML', 'CSS', 'JavaScript', 'Local Storage', 'GitHub Pages'],
    problem:
      'Vehicle, maintenance, and fuel records need to stay organized and filterable in one browser-based tool.',
    description:
      "A browser-based app for organizing vehicle details, maintenance history, and fuel records, with records saved locally on the user's device.",
    highlights: [
      'Add and manage vehicles, maintenance entries, and fuel logs; filter records by vehicle.',
      'Import and export records as JSON for backup or transfer between browsers.',
    ],
    links: [
      {
        label: 'Live Demo',
        url: 'https://jaswanth1726.github.io/vehicle-management-system/',
        kind: 'live',
      },
      {
        label: 'GitHub Repository',
        url: 'https://github.com/JASWANTH1726/vehicle-management-system',
        kind: 'github',
      },
    ],
  },
  {
    id: 'skribbl-clone',
    number: '04',
    title: 'Skribbl Clone',
    category: 'Real-Time Multiplayer Game',
    badge: 'Real-Time Multiplayer Game',
    techStack: [
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Node.js',
      'Express',
      'Socket.IO',
      'HTML Canvas',
    ],
    problem:
      'Players need shared rooms where they can draw and guess together in real time.',
    description:
      'A browser-based drawing and guessing game where players create or join rooms and take turns drawing while others guess in real time.',
    highlights: [
      'Supports multiplayer rooms, configurable rounds, timed turns, and word hints.',
      'Socket.IO synchronizes canvas drawings and game state, including round timers and scoring.',
    ],
    links: [
      {
        label: 'Live Demo',
        url: 'https://skribbl-clone-1c9b.onrender.com',
        kind: 'live',
      },
      {
        label: 'GitHub Repository',
        url: 'https://github.com/JASWANTH1726/skribbl-clone',
        kind: 'github',
      },
    ],
  },
];
