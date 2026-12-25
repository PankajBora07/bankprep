import { BadgeDef } from '../types';

export const XP_REWARDS = {
  TOPIC_COMPLETE: 50,
  QUIZ_CORRECT: 10,
  MOCK_COMPLETE: 100,
  DAILY_20_COMPLETE: 60,
  REVISION_DONE: 25,
  ROADMAP_STEP: 20,
  VOCAB_REVIEW: 10,
};

export function getLevelInfo(xp: number) {
  const level = Math.floor(xp / 250) + 1;
  const currentLevelXp = xp % 250;
  const nextLevelXp = 250;
  const titles = [
    'Aspirant',
    'Foundation Builder',
    'Speed Solver',
    'Puzzle Tactician',
    'Mains Contender',
    'PO Ranker',
    'Banking Scholar',
  ];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  return {
    level,
    title,
    currentLevelXp,
    nextLevelXp,
    pct: Math.round((currentLevelXp / nextLevelXp) * 100),
  };
}

export const BADGE_DEFS: BadgeDef[] = [
  {
    id: 'first-step',
    title: 'First Step',
    description: 'Completed your first syllabus topic.',
    icon: 'book',
    gradient: 'from-violet-600 to-purple-500',
    requirementText: 'Complete ≥ 1 topic',
  },
  {
    id: 'streak-3',
    title: 'Consistent Learner',
    description: 'Maintained a 3-day study streak.',
    icon: 'flame',
    gradient: 'from-orange-500 to-amber-500',
    requirementText: '3+ day study streak',
  },
  {
    id: 'streak-7',
    title: 'Unstoppable 7',
    description: 'Maintained a 7-day study streak.',
    icon: 'zap',
    gradient: 'from-amber-500 to-yellow-400',
    requirementText: '7+ day study streak',
  },
  {
    id: 'mock-starter',
    title: 'CBT Ready',
    description: 'Completed a timed Mock Test simulation.',
    icon: 'target',
    gradient: 'from-blue-600 to-cyan-500',
    requirementText: 'Complete ≥ 1 mock test',
  },
  {
    id: 'sharp-shooter',
    title: 'Sharp Shooter',
    description: 'Scored 80%+ accuracy on a mock or quiz.',
    icon: 'trophy',
    gradient: 'from-emerald-500 to-teal-500',
    requirementText: 'Hit ≥ 80% accuracy',
  },
  {
    id: 'topic-master-10',
    title: 'Syllabus Sprinter',
    description: 'Completed 10 or more syllabus topics.',
    icon: 'star',
    gradient: 'from-fuchsia-600 to-pink-500',
    requirementText: 'Complete ≥ 10 topics',
  },
  {
    id: 'revision-pro',
    title: 'Revision Warrior',
    description: 'Completed 3+ spaced revision tasks.',
    icon: 'brain',
    gradient: 'from-cyan-500 to-blue-500',
    requirementText: 'Finish ≥ 3 revisions',
  },
  {
    id: 'xp-500',
    title: 'XP Champion',
    description: 'Earned 500+ total XP points.',
    icon: 'award',
    gradient: 'from-indigo-600 to-violet-600',
    requirementText: 'Earn ≥ 500 XP',
  },
];

/**
 * Sample Weekly Leaderboard benchmarks (honestly labeled as demo cohort data
 * so the student can see where their live XP ranks locally).
 */
export const SAMPLE_WEEKLY_LEADERBOARD = [
  { id: 'lb-1', name: 'Meera Kulkarni', exam: 'SBI PO', weeklyXp: 680 },
  { id: 'lb-2', name: 'Siddharth Verma', exam: 'IBPS PO', weeklyXp: 540 },
  { id: 'lb-3', name: 'Kavya Nair', exam: 'IBPS RRB PO', weeklyXp: 470 },
  { id: 'lb-4', name: 'Arjun Patel', exam: 'SBI Clerk', weeklyXp: 390 },
  { id: 'lb-5', name: 'Neha Singh', exam: 'IBPS Clerk', weeklyXp: 280 },
];
