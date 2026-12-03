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
      'Held weekly office hours for 10+ students, helping them debug Python implementations of A* search, minimax with alpha-beta pruning, Monte Carlo Tree Search, and reinforcement learning agents in game-based projects (i.e. 2048, Blackjack, Gomoku, Sudoku).',
      'Explained core AI concepts, including heuristic, constraint, multi-armed bandits, and propositional/first-order logic inference, to help students reason through algorithm design and efficiency trade-offs.',
      'Proctored midterm and final exams for 200+ students and worked with the instructor and TA team on course logistics and student support.',
    ],
  },
  {
    org: 'CodePath',
    skills: 'Python, Swift, STAROL, Data Structure & Algorithm',
    role: 'Tech Fellow (Teaching Assistant), iOS 101, TIPS 102',
    dates: 'Jun 2023 - Nov 2023, Apr 2025 - Jun 2025',
    points: [
      'Mentored and supported 200+ students in CodePath’s iOS development and Technical Interview Prep (TIPS) courses through live sessions, code reviews, and 1:1 support.',
      'Facilitated mock interviews and taught algorithmic problem-solving using the STAROL framework (Situation, Task, Action, Result, Optimization, Learning) to help students structure interview responses.',
      'Recruited 45+ students through campus outreach and faculty presentations; consistently rated 4.35/5 by student feedback across two cohorts.',
    ],
  },
  {
    org: 'Halıcıoğlu Data Science Institute',
    skills: 'Python, React.js, Data Analysis, Git, LaTeX',
    role: 'Instructional Assistant, DSC 10, DSC 40A',
    dates: 'Sep 2024 - Mar 2025',
    points: [
      'Provided 40+ hours of in-person instruction weekly to support 1000+ students in Python programming, data analysis, and foundational topics including loss functions, linear regression, feature engineering, gradient descent, probability, combinatorics, and Naive Bayes.',
      'Designed and co-created 50+ problem sets in LaTeX to enhance learning and exam preparation.',
      'Assessed and graded weekly assignments, dedicating 6+ hours to providing actionable feedback, tracking student progress, and leveraging course feedback to enhance curriculum effectiveness.',
    ],
  },
  {
    org: '4S Education Foundation',
    skills: 'Empathetic mentorship, Time management, Goal-oriented planning',
    role: 'Mentor',
    dates: 'Sep 2022 - Mar 2025',
    points: [
      'Worked closely with founder Dr. Chase to align mentorship practices with the foundation’s mission to expand access to higher education.',
      'Provided individualized mentorship to rising high school seniors throughout the full college application cycle, including personal statement development, financial aid applications, and platform navigation.',
      'Designed and implemented a structured weekly workshop schedule to streamline essay drafting, deadline management, and school research.',
      'Achieved a 100% success rate with all mentees gaining admission to target universities.',
    ],
  },
];
