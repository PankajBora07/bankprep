import { SubjectId, SubjectInfo } from '../types';

export const SUBJECTS: SubjectInfo[] = [
  {
    id: 'quant',
    name: 'Quantitative Aptitude',
    shortName: 'Quant',
    description:
      'Build rock-solid calculation speed, arithmetic intuition, and Data Interpretation mastery from basics to PO Mains level.',
    gradient: 'from-violet-600 to-purple-500',
    lightBg: 'bg-violet-500/10 dark:bg-violet-500/15',
    textColor: 'text-violet-700 dark:text-violet-300',
    badgeColor: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
    iconName: 'Calculator',
    examRelevance: 'All 6 Exams (Prelims & Mains)',
  },
  {
    id: 'reasoning',
    name: 'Reasoning Ability',
    shortName: 'Reasoning',
    description:
      'Master high-scoring puzzles, seating arrangements, syllogism, inequalities, and critical reasoning logic.',
    gradient: 'from-blue-600 to-cyan-500',
    lightBg: 'bg-blue-500/10 dark:bg-blue-500/15',
    textColor: 'text-blue-700 dark:text-blue-300',
    badgeColor: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
    iconName: 'Brain',
    examRelevance: 'All 6 Exams (Prelims & Mains)',
  },
  {
    id: 'english',
    name: 'English Language',
    shortName: 'English',
    description:
      'Sharpen grammar rules, reading comprehension speed, contextual vocabulary, para jumbles, and error spotting.',
    gradient: 'from-cyan-500 to-teal-500',
    lightBg: 'bg-cyan-500/10 dark:bg-cyan-500/15',
    textColor: 'text-cyan-700 dark:text-cyan-300',
    badgeColor: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300',
    iconName: 'BookOpen',
    examRelevance: 'All Exams (Optional vs Hindi in RRB Mains)',
  },
  {
    id: 'ga',
    name: 'General & Banking Awareness',
    shortName: 'GA / Banking',
    description:
      'The ultimate Mains rank-maker: RBI policies, banking fundamentals, government schemes, budget, and current affairs.',
    gradient: 'from-orange-500 to-amber-500',
    lightBg: 'bg-orange-500/10 dark:bg-orange-500/15',
    textColor: 'text-orange-700 dark:text-orange-300',
    badgeColor: 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300',
    iconName: 'Landmark',
    examRelevance: 'All 6 Exams (Mains — 40 to 60 Marks)',
  },
  {
    id: 'computer',
    name: 'Computer Awareness',
    shortName: 'Computer',
    description:
      'High-accuracy scoring topics covering fundamentals, hardware, OS, MS Office, networking, cyber security, and DBMS.',
    gradient: 'from-fuchsia-600 to-pink-500',
    lightBg: 'bg-fuchsia-500/10 dark:bg-fuchsia-500/15',
    textColor: 'text-fuchsia-700 dark:text-fuchsia-300',
    badgeColor: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/20 dark:text-fuchsia-300',
    iconName: 'Monitor',
    examRelevance: 'Dedicated in RRB Mains; Merged in IBPS/SBI Mains',
  },
];

export const SUBJECT_MAP = Object.fromEntries(SUBJECTS.map((s) => [s.id, s])) as Record<
  SubjectId,
  SubjectInfo
>;
