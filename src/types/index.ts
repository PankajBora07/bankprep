export type ExamId =
  | 'ibps-po'
  | 'ibps-clerk'
  | 'ibps-rrb-po'
  | 'ibps-rrb-clerk'
  | 'sbi-po'
  | 'sbi-clerk';

export type SubjectId =
  | 'quant'
  | 'reasoning'
  | 'english'
  | 'ga'
  | 'computer';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type QuestionSource = 'Original Practice' | 'Verified PYQ' | 'Concept Template';

export interface ExamPatternRow {
  section: string;
  questions: number | string;
  marks: number | string;
  duration: string;
  language?: string;
}

export interface ExamInfo {
  id: ExamId;
  shortName: string;
  fullName: string;
  conductingBody: string;
  level: 'Officer (Scale I)' | 'Clerical' | 'Officer (PO)';
  tagline: string;
  gradient: string;
  accentColor: string;
  iconBg: string;
  introduction: string;
  keyDifferences: string[];
  eligibility: {
    ageLimit: string;
    education: string;
    nationality: string;
    languageRequirement: string;
  };
  selectionProcess: {
    stage: string;
    description: string;
    isQualifying?: boolean;
  }[];
  prelimsPattern: {
    totalQuestions: number;
    totalMarks: number;
    totalDuration: string;
    sectionalTiming: boolean;
    negativeMarking: string;
    rows: ExamPatternRow[];
  };
  mainsPattern: {
    totalQuestions: number | string;
    totalMarks: number;
    totalDuration: string;
    sectionalTiming: boolean;
    negativeMarking: string;
    descriptiveNote?: string;
    rows: ExamPatternRow[];
  };
  subjectSyllabus: Record<SubjectId, { focus: string; highWeightage: string[] }>;
  importantTopics: string[];
  typicalSalaryBand: string;
  examCycle: string;
  officialUrl?: string;
  lastUpdated?: string;
}

export interface SubjectInfo {
  id: SubjectId;
  name: string;
  shortName: string;
  description: string;
  gradient: string;
  lightBg: string;
  textColor: string;
  badgeColor: string;
  iconName: string;
  examRelevance: string;
}

export interface SolvedExample {
  title: string;
  difficulty: Difficulty;
  question: string;
  steps: string[];
  answer: string;
  shortcut?: string;
}

export interface FormulaItem {
  label: string;
  formula: string;
  note?: string;
}

export interface Topic {
  id: string;
  subjectId: SubjectId;
  title: string;
  slug: string;
  description: string;
  weightage: 'High' | 'Medium' | 'Foundational';
  estimatedHours: number;
  exams: ExamId[];
  levelTag: string;
  englishExplanation: string[];
  hinglishExplanation: string[];
  beginnerToAdvanced: {
    level: 'Beginner' | 'Intermediate' | 'Advanced';
    summary: string;
    points: string[];
  }[];
  formulas: FormulaItem[];
  solvedExamples: SolvedExample[];
  shortTricks: string[];
  importantPoints: string[];
  pyqGuidance: string;
  lastUpdated?: string;
}

export interface Question {
  id: string;
  subjectId: SubjectId;
  topicId: string;
  topicTitle: string;
  difficulty: Difficulty;
  source: QuestionSource;
  pyqLabel?: string;
  pyqYear?: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  shortcut?: string;
  exams?: ExamId[];
  stimulusId?: string;
  stimulusTitle?: string;
  stimulusText?: string;
  lastUpdated?: string;
}

export interface MockTestSection {
  name: string;
  subjectId: SubjectId;
  questionCount: number;
  durationMinutes?: number;
}

export interface MockTest {
  id: string;
  examId: ExamId;
  examName: string;
  stage: 'Prelims' | 'Mains';
  title: string;
  description: string;
  durationMinutes: number;
  sectionalTiming?: boolean;
  marksPerCorrect: number;
  negativeMark: number;
  difficulty: Difficulty;
  sections: MockTestSection[];
  questionIds: string[];
  instructions?: string;
  isArchived?: boolean;
  sourceNote?: string;
  lastUpdated?: string;
}

export interface MockAttempt {
  id: string;
  mockId: string;
  mockTitle: string;
  examName: string;
  stage: 'Prelims' | 'Mains';
  score: number;
  maxScore: number;
  correct: number;
  wrong: number;
  unattempted: number;
  accuracy: number;
  timeTakenSeconds: number;
  totalDurationSeconds: number;
  avgTimePerQuestion?: number;
  completedAt: string;
  answers: Record<string, number | null>;
  questionTimes?: Record<string, number>;
  markedForReview: string[];
  sectionBreakdown: {
    subjectId: SubjectId;
    label: string;
    correct: number;
    wrong: number;
    unattempted: number;
    accuracy: number;
    avgSeconds?: number;
  }[];
}

export interface QuizAttempt {
  id: string;
  date: string;
  mode: 'daily' | 'daily20' | 'topic' | 'subject' | 'ca' | 'pyq' | 'quant-daily' | 'reas-daily';
  label: string;
  subjectId?: SubjectId;
  topicId?: string;
  total: number;
  correct: number;
  wrong: number;
  accuracy: number;
  avgSeconds?: number;
}

export interface YouTubeResource {
  id: string;
  title: string;
  channel: string;
  subjectId: SubjectId;
  topicSlug?: string;
  resourceType: 'Official Channel' | 'Topic Search Playlist' | 'Admin Added Video';
  url: string;
  description: string;
  language: 'Hindi / Hinglish' | 'English' | 'Bilingual';
  lastUpdated?: string;
}

export interface CurrentAffairsItem {
  id: string;
  title: string;
  category:
    | 'Banking News'
    | 'RBI Updates'
    | 'Government Schemes'
    | 'Daily Digest'
    | 'Monthly Capsule'
    | 'Budget & Economy';
  editionLabel: string;
  updatedAt: string;
  summary: string;
  keyTakeaways: string[];
  examRelevance: string;
  sourceNote: string;
}

export interface StudyRoadmap {
  days: 30 | 60 | 90 | 120;
  title: string;
  subtitle: string;
  idealFor: string;
  dailyHours: string;
  gradient: string;
  dailyTimetable: {
    slot: string;
    duration: string;
    activity: string;
    subject: string;
  }[];
  phases: {
    phaseTitle: string;
    dayRange: string;
    focus: string;
    subjectTargets: string[];
    weeklyRevision: string;
    mockSchedule: string;
    caSchedule: string;
    checklist: {
      id: string;
      label: string;
      topicId?: string;
    }[];
  }[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  targetExam: ExamId;
  joinedAt: string;
  isDemo: boolean;
}

export interface LearningHistoryItem {
  id: string;
  type: 'topic' | 'quiz' | 'mock' | 'bookmark' | 'roadmap' | 'revision' | 'library' | 'ai';
  title: string;
  meta: string;
  timestamp: string;
}

/* ---------- UPGRADE TYPES ---------- */

export interface WrongQuestionEntry {
  questionId: string;
  lastWrongAt: string;
  wrongCount: number;
  selectedIndex?: number | null;
  resolved: boolean;
  note?: string;
}

export interface RevisionTask {
  id: string;
  topicId?: string;
  title: string;
  subjectId: SubjectId;
  intervalDays: 1 | 3 | 7;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  createdAt: string;
}

export interface VocabCard {
  id: string;
  word: string;
  partOfSpeech: string;
  meaning: string;
  hinglish: string;
  synonym: string;
  antonym: string;
  example: string;
  polarity: 'positive' | 'negative' | 'neutral';
}

export interface FlashcardItem {
  id: string;
  subjectId: SubjectId;
  category: 'Formula' | 'Grammar' | 'Banking' | 'Computer' | 'Shortcut';
  front: string;
  back: string;
  hint?: string;
}

export interface LibraryPdfResource {
  id: string;
  title: string;
  subjectId: SubjectId;
  category:
    | 'Quant Formula Book'
    | 'English Grammar Notes'
    | 'Banking Awareness Notes'
    | 'Computer Awareness Notes'
    | 'Important Shortcuts'
    | 'Admin Uploaded PDF';
  description: string;
  pagesLabel: string;
  externalUrl?: string; // Admin can attach a verified HTTPS PDF URL
  sections?: { heading: string; bullets: string[] }[];
  sourceNote: string;
  lastUpdated: string;
}

export interface ExamScheduleConfig {
  examId: ExamId;
  examName: string;
  stageLabel: string;
  targetDate: string; // YYYY-MM-DD (configurable placeholder, never claimed official unless updated)
  applicationStatus: string;
  admitCardStatus: string;
  notificationUrl: string;
  sourceNote: string;
  lastUpdated: string;
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  icon: 'flame' | 'trophy' | 'book' | 'target' | 'zap' | 'star' | 'brain' | 'award';
  gradient: string;
  requirementText: string;
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode?: 'explain' | 'puzzle' | 'grammar' | 'generate' | 'weak';
  sourceBadge?: string;
  timestamp: string;
  generatedQuestions?: Question[];
}

export interface ExamOverride {
  examId: ExamId;
  tagline?: string;
  typicalSalaryBand?: string;
  examCycle?: string;
  lastUpdated?: string;
}


/* ---------- PHASE 3C: SUBSCRIPTION & ENTITLEMENT TYPES ---------- */

export type SubscriptionTier = 'free' | 'premium';
export type SubscriptionStatus = 'active' | 'expired' | 'cancelled' | 'pending';

export interface SubscriptionPlan {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceInr: number;
  pricePaise: number;
  durationDays: number;
  features: string[];
  isActive: boolean;
  sortOrder: number;
  updatedAt?: string;
}

export interface UserSubscription {
  id: string;
  userId: string;
  planId: string;
  planName?: string;
  status: SubscriptionStatus;
  startsAt: string;
  expiresAt?: string | null;
  source: 'free' | 'manual_admin' | 'razorpay';
  notes?: string;
  createdAt: string;
}

export interface UserEntitlement {
  tier: SubscriptionTier;
  planId: string;
  planName: string;
  status: SubscriptionStatus;
  expiresAt?: string | null;
  isExpired: boolean;
  source: 'server' | 'demo_default';
}

export interface SubscriptionAuditLog {
  id: string;
  targetUserId: string;
  actorUserId?: string | null;
  action: 'grant' | 'revoke' | 'expire' | 'plan_update';
  planId?: string | null;
  details: string;
  createdAt: string;
}
