import type { SkillCategory } from '@/types/portfolio';

export const SKILLS_DATA: readonly SkillCategory[] = [
  {
    id: 'programming',
    number: '01',
    title: 'Programming',
    summary: 'Python, Java, JavaScript, C++, and SQL.',
    items: ['Python', 'Java', 'JavaScript', 'C++', 'SQL'],
  },
  {
    id: 'frontend',
    number: '02',
    title: 'Frontend Development',
    summary: 'HTML5, CSS3, JavaScript, React, Vite, and responsive interfaces.',
    items: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Vite', 'Responsive Interfaces'],
  },
  {
    id: 'backend',
    number: '03',
    title: 'Backend Development',
    summary: 'Node.js, Express.js, Flask, and REST API development.',
    items: ['Node.js', 'Express.js', 'Flask', 'REST APIs'],
  },
  {
    id: 'databases',
    number: '04',
    title: 'Databases',
    summary: 'MongoDB, MySQL, and SQLite.',
    items: ['MongoDB', 'MySQL', 'SQLite'],
  },
  {
    id: 'ai-ml',
    number: '05',
    title: 'AI & Machine Learning',
    summary:
      'Data preprocessing, exploratory data analysis, data visualization, model training, and predictive analytics.',
    items: [
      'Data Preprocessing',
      'Exploratory Data Analysis',
      'Data Visualization',
      'Model Training',
      'Predictive Analytics',
    ],
  },
  {
    id: 'tools-platforms',
    number: '06',
    title: 'Tools & Platforms',
    summary:
      'Git, GitHub, VS Code, Google Colab, Jupyter Notebook, Vercel, Render, and GitHub Pages.',
    items: [
      'Git',
      'GitHub',
      'VS Code',
      'Google Colab',
      'Jupyter Notebook',
      'Vercel',
      'Render',
      'GitHub Pages',
    ],
  },
  {
    id: 'core-concepts',
    number: '07',
    title: 'Core Concepts',
    summary:
      'Data structures and algorithms, OOP, DBMS, computer networks, and operating systems.',
    items: [
      'Data Structures & Algorithms',
      'OOP',
      'DBMS',
      'Computer Networks',
      'Operating Systems',
    ],
  },
];
