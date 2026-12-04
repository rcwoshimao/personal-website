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
