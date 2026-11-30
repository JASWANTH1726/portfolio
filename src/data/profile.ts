import type { ProfileData } from '@/types/portfolio';

export const PROFILE_DATA: ProfileData = {
  fullName: 'Buddha Jaswanth Jai',
  monogram: 'BJJ',
  eyebrow: 'Computer Science Engineering · AI & Machine Learning',
  headlinePrimary: 'CREATIVE',
  headlineSecondary: 'DEVELOPER',
  intro:
    'I’m a Computer Science Engineering student focused on AI and machine learning, with hands-on experience building web applications. I enjoy turning practical problems into clear, useful software and am seeking software development and internship opportunities.',
  professionalSummary:
    'Computer Science Engineering student specializing in AI and Machine Learning, with internship experience in backend development and data analytics. Built web applications using Python, Flask, React, Node.js, and Express. Interested in applying software and data skills to practical problems.',
  aboutLead:
    'I’m pursuing a B.Tech in Computer Science Engineering, specializing in AI and Machine Learning, at Teerthanker Mahaveer University.',
  aboutParagraphs: [
    'I work with Python, Java, JavaScript, C++, and SQL. Through practical projects, I’ve built full-stack applications with React, Flask, Node.js, and Express.',
    'My projects include a Flask URL shortener, a React and Node.js news platform, and a browser-based vehicle management app. I enjoy working across interfaces, APIs, and data storage, and applying data analysis or AI/ML concepts when they help address a practical problem.',
  ],
  universityShort: 'Teerthanker Mahaveer University',
  degreeShort: 'B.Tech CSE (AI & ML)',
  interests: [
    'Full-stack and backend development',
    'AI & Machine Learning',
    'Data analytics',
  ],
  softSkills: [
    'Team Collaboration',
    'Problem Solving',
    'Strong Communication',
    'Fast Learner',
  ],
  education: [
    {
      id: 'tmu',
      institution: 'Teerthanker Mahaveer University',
      degree:
        'B.Tech in Computer Science Engineering (Artificial Intelligence & Machine Learning)',
      period: '2023–2027',
      score: 'CGPA: 7.9/10',
    },
    {
      id: 'tirumala',
      institution: 'Tirumala Junior College',
      degree: 'Intermediate (Class XII)',
      period: '2023',
      score: 'Percentage: 97%',
    },
  ],
  contact: {
    email: 'jaswanthjai1726@gmail.com',
    phone: '+91 8977334162',
    github: 'https://github.com/JASWANTH1726',
    githubHandle: 'github.com/JASWANTH1726',
    portfolioUrl: 'https://charming-stardust-a081e4.netlify.app/',
  },
  assets: {
    favicon: '/assets/favicon.svg',
    portrait: '/assets/profile.jpg',
    resumePdf: '/assets/resume.pdf',
    resumeDownloadName: 'Buddha-Jaswanth-Jai-Resume.pdf',
    resumeSourceNote: 'Editable resume source preserved in resume-source.html',
  },
};
