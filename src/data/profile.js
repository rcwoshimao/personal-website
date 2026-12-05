import {
  SiJavascript, SiCplusplus, SiPython, SiSwift, SiVim,
  SiReact, SiTailwindcss, SiPostman, SiTypescript, SiFirebase, SiNodedotjs, SiVite, SiMui, SiDocusaurus,
  SiStreamlit, SiPytorch, SiScikitlearn, SiTensorflow,
  SiFigma, SiCanva,
} from 'react-icons/si';
import { FaJava } from 'react-icons/fa';
import { VscVscode } from 'react-icons/vsc';

// Content shared by the home dashboard layouts.

// key: value rows, neofetch style
export const INFO = [
  ['name', 'Rebecca (Jiaying) Chen'],
  ['role', 'developer · tutor'],
  ['langs', 'Java, Python, Swift, React'],
  ['focus', 'web, mobile, data analysis'],
];

// One entry per printed line; long lines wrap to fit the screen
export const INTRO = [
  'Hi! This is Rebecca.',
  'I am a passionate developer with hands-on experience in web and mobile development and data analysis ☺️.',
  'I also enjoy teaching, and have tutored for non-profit organizations in a wide range of technical fields.',
];

export const SOCIALS = [
  { label: 'github', href: 'https://github.com/rcwoshimao' },
  { label: 'linkedin', href: 'https://www.linkedin.com/in/jiaying-chen01/' },
  { label: 'resume', href: 'https://docs.google.com/document/d/1jKqHOagtGUorYPROfQFYBBn2FEVM-SUarvrnO8bFrIw/edit?usp=sharing' },
  { label: 'blog', href: 'https://two-grains-of-salt.vercel.app/' },
];

// Teaching experience, most recent first. `skills` print beside the place, `points` as bullets.
export const TEACHING = [
  {
    org: 'UCSD CSE department',
    skills: 'Python',
    role: 'Instructional Assistant, CSE 150B',
    dates: 'Mar 2026 - Jun 2026',
    points: [
      'Intro to AI through games: students build agents for 2048, Blackjack, Gomoku and Sudoku.',
      'Covers A* search, minimax with alpha-beta pruning, Monte Carlo Tree Search, reinforcement learning, multi-armed bandits and logic inference.',
    ],
  },
  {
    org: 'CodePath',
    skills: 'Python, Swift, STAROL, Data Structure & Algorithm',
    role: 'Tech Fellow (Teaching Assistant), iOS 101, TIPS 102',
    dates: 'Jun 2023 - Nov 2023, Apr 2025 - Jun 2025',
    points: [
      'iOS 101: building iOS apps in Swift.',
      'TIPS 102: technical interview prep, with data structures, algorithms and mock interviews using the STAROL framework.',
    ],
  },
  {
    org: 'Halıcıoğlu Data Science Institute',
    skills: 'Python, React.js, Data Analysis, Git, LaTeX',
    role: 'Instructional Assistant, DSC 10, DSC 40A',
    dates: 'Sep 2024 - Mar 2025',
    points: [
      'DSC 10: Python programming and data analysis.',
      'DSC 40A: the math behind ML, including loss functions, linear regression, gradient descent, probability, combinatorics and Naive Bayes.',
    ],
  },
  {
    org: '4S Education Foundation',
    skills: 'Empathetic mentorship, Time management, Goal-oriented planning',
    role: 'Mentor',
    dates: 'Sep 2022 - Mar 2025',
    points: [
      'Guides rising high school seniors through college applications: personal statements, financial aid and school research.',
      'Weekly workshops on essay drafting and deadlines.',
    ],
  },
];

// Tech stack on home, in groups, shown as icons in their brand colors (the label is the icon's name
// for screen readers and shows on hover). Icons come from react-icons, mostly Simple Icons (si).
// Colors are the brands' own, swapped for a lighter color from the same logo where the main one is
// too dark to see on the page's navy (C++, Python, Java, VS Code, Vite).
export const TECH_STACK = [
  {
    group: 'General',
    items: [
      { label: 'JavaScript', icon: SiJavascript, color: '#F7DF1E' },
      { label: 'C++', icon: SiCplusplus, color: '#659AD2' },
      { label: 'Python', icon: SiPython, color: '#4B8BBE' },
      { label: 'Java', icon: FaJava, color: '#E76F00' },
      { label: 'Swift', icon: SiSwift, color: '#F05138' },
      { label: 'Vim', icon: SiVim, color: '#3DAA49' },
      { label: 'VS Code', icon: VscVscode, color: '#23A9F2' },
    ],
  },
  {
    group: 'Web & mobile',
    items: [
      { label: 'React', icon: SiReact, color: '#61DAFB' },
      { label: 'Tailwind CSS', icon: SiTailwindcss, color: '#06B6D4' },
      { label: 'Postman', icon: SiPostman, color: '#FF6C37' },
      { label: 'TypeScript', icon: SiTypescript, color: '#3178C6' },
      { label: 'Firebase', icon: SiFirebase, color: '#FFCA28' },
      { label: 'Node.js', icon: SiNodedotjs, color: '#5FA04E' },
      { label: 'Vite', icon: SiVite, color: '#9499FF' },
      { label: 'MUI', icon: SiMui, color: '#007FFF' },
      { label: 'Docusaurus', icon: SiDocusaurus, color: '#3ECC5F' },
    ],
  },
  {
    group: 'ML',
    items: [
      { label: 'Streamlit', icon: SiStreamlit, color: '#FF4B4B' },
      { label: 'PyTorch', icon: SiPytorch, color: '#EE4C2C' },
      { label: 'scikit-learn', icon: SiScikitlearn, color: '#F7931E' },
      { label: 'TensorFlow', icon: SiTensorflow, color: '#FF6F00' },
    ],
  },
  {
    group: 'Design',
    items: [
      { label: 'Figma', icon: SiFigma, color: '#F24E1E' },
      { label: 'Canva', icon: SiCanva, color: '#00C4CC' },
    ],
  },
];
