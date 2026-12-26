import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CurrentAffairsItem,
  ExamId,
  ExamScheduleConfig,
  LearningHistoryItem,
  LibraryPdfResource,
  MockAttempt,
  MockTest,
  Question,
  QuizAttempt,
  RevisionTask,
  SubjectId,
  SubscriptionPlan,
  Topic,
  UserEntitlement,
  UserProfile,
  UserSubscription,
  WrongQuestionEntry,
  YouTubeResource,
} from '../types';
import { DEFAULT_SUBSCRIPTION_PLANS } from '../data/plans';
import { ALL_TOPICS } from '../data/topics';
import { INITIAL_QUESTIONS } from '../data/questions';
import { INITIAL_MOCK_TESTS } from '../data/mocks';
import { INITIAL_YOUTUBE_RESOURCES } from '../data/youtube';
import { INITIAL_CURRENT_AFFAIRS } from '../data/currentAffairs';
import { INITIAL_LIBRARY_PDFS } from '../data/library';
import { INITIAL_EXAM_SCHEDULES } from '../data/examSchedules';
import { XP_REWARDS, SAMPLE_WEEKLY_LEADERBOARD } from '../data/gamification';
import { buildLocalLeaderboard, LeaderboardEntry } from '../lib/analytics';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  dbAwardXpOnce,
  dbDeleteCurrentAffairs,
  dbArchiveMockTest,
  dbDeletePdf,
  dbDeleteQuestion,
  dbDeleteRevisionTask,
  dbDeleteTopic,
  dbDeleteTopicCompletion,
  dbDeleteWrongQuestion,
  dbDeleteYouTube,
  dbFetchLeaderboard,
  dbFetchMyEntitlement,
  dbFetchMySubscriptions,
  dbFetchStudents,
  dbFetchSubscriptionPlans,
  dbSaveUserProgress,
  dbUpdateProfileStats,
  dbUpsertCurrentAffairs,
  dbUpsertExamSchedule,
  dbUpsertHistoryItem,
  dbUpsertMockAttempt,
  dbUpsertMockTest,
  dbUpsertPdf,
  dbUpsertQuestion,
  dbUpsertQuizAttempt,
  dbUpsertRevisionTask,
  dbUpsertSubscriptionPlan,
  dbUpsertTopic,
  dbUpsertTopicCompletion,
  dbUpsertWrongQuestion,
  dbUpsertYouTube,
  fetchCatalog,
  fetchUserSnapshot,
} from '../lib/db';
import {
  enqueueSyncOp,
  isLocalMigratedForUser,
  loadSyncQueue,
  migrateLocalProgressToSupabase,
  QueuedSyncOp,
  saveSyncQueue,
} from '../lib/migration';
import { uid } from '../lib/utils';

export type SyncStatus = 'local' | 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

const STORAGE_KEY = 'bankprep_state_v1';

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface PersistedState {
  topics: Topic[];
  questions: Question[];
  mockTests: MockTest[];
  youtubeResources: YouTubeResource[];
  currentAffairs: CurrentAffairsItem[];
  libraryPdfs: LibraryPdfResource[];
  examSchedules: ExamScheduleConfig[];
  completedTopics: string[];
  bookmarkedQuestions: string[];
  roadmapChecks: Record<string, boolean>;
  recentTopics: Array<{ topicId: string; visitedAt: string }>;
  dailyPlanChecks: Record<string, boolean>;
  mockAttempts: MockAttempt[];
  quizAttempts: QuizAttempt[];
  wrongQuestions: WrongQuestionEntry[];
  revisionTasks: RevisionTask[];
  reviewedVocabIds: string[];
  xp: number;
  weeklyXp: number;
  studyStreak: number;
  lastStudyDate: string;
  user: UserProfile | null;
  demoUsers: UserProfile[];
  history: LearningHistoryItem[];
}

const DEFAULT_DEMO_USER: UserProfile = {
  id: 'demo-student-1',
  name: 'Aarav Sharma',
  email: 'student@bankprep.in',
  role: 'student',
  targetExam: 'ibps-po',
  joinedAt: new Date().toISOString(),
  isDemo: true,
};

const DEFAULT_DEMO_ADMIN: UserProfile = {
  id: 'demo-admin-1',
  name: 'BANKPREP Educator',
  email: 'admin@bankprep.in',
  role: 'admin',
  targetExam: 'sbi-po',
  joinedAt: new Date().toISOString(),
  isDemo: true,
};

/**
 * Strips any legacy plaintext password fields persisted in older demo builds
 * while keeping 100% of student progress, bookmarks, attempts, and history intact.
 */
function sanitizeProfiles(rawUsers: unknown, fallback: UserProfile[]): UserProfile[] {
  if (!Array.isArray(rawUsers) || rawUsers.length === 0) return fallback;
  return rawUsers
    .filter((u): u is Record<string, unknown> => Boolean(u && typeof u === 'object'))
    .map((u) => ({
      id: String(u.id ?? uid('user')),
      name: String(u.name ?? 'Student'),
      email: String(u.email ?? '').toLowerCase(),
      role: u.role === 'admin' ? 'admin' : 'student',
      targetExam: (u.targetExam as ExamId) || 'ibps-po',
      joinedAt: String(u.joinedAt ?? new Date().toISOString()),
      isDemo: true,
    }));
}

function getTodayIsoDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function createInitialState(): PersistedState {
  return {
    topics: ALL_TOPICS,
    questions: INITIAL_QUESTIONS,
    mockTests: INITIAL_MOCK_TESTS,
    youtubeResources: INITIAL_YOUTUBE_RESOURCES,
    currentAffairs: INITIAL_CURRENT_AFFAIRS,
    libraryPdfs: INITIAL_LIBRARY_PDFS,
    examSchedules: INITIAL_EXAM_SCHEDULES,
    completedTopics: ['quant-percentage', 'reas-inequality', 'eng-grammar'],
    bookmarkedQuestions: ['q-quant-4', 'q-reas-3'],
    roadmapChecks: { 'r30-1': true, 'r90-1': true },
    mockAttempts: [
      {
        id: 'seed-attempt-1',
        mockId: 'mock-ibps-clerk-prelims-1',
        mockTitle: 'IBPS Clerk Prelims — Accuracy Booster 01',
        examName: 'IBPS Clerk',
        stage: 'Prelims',
        score: 8.25,
        maxScore: 12,
        correct: 9,
        wrong: 3,
        unattempted: 0,
        accuracy: 75,
        timeTakenSeconds: 560,
        totalDurationSeconds: 720,
        avgTimePerQuestion: 47,
        completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        answers: {},
        markedForReview: [],
        sectionBreakdown: [
          { subjectId: 'english', label: 'English Language', correct: 3, wrong: 1, unattempted: 0, accuracy: 75, avgSeconds: 42 },
          { subjectId: 'quant', label: 'Numerical Ability', correct: 3, wrong: 1, unattempted: 0, accuracy: 75, avgSeconds: 56 },
          { subjectId: 'reasoning', label: 'Reasoning Ability', correct: 3, wrong: 1, unattempted: 0, accuracy: 75, avgSeconds: 43 },
        ],
      },
    ],
    quizAttempts: [
      {
        id: 'seed-q-1',
        date: new Date(Date.now() - 86400000 * 3).toISOString(),
        mode: 'topic',
        label: 'Percentage Speed Drill',
        subjectId: 'quant',
        topicId: 'quant-percentage',
        total: 5,
        correct: 4,
        wrong: 1,
        accuracy: 80,
        avgSeconds: 38,
      },
      {
        id: 'seed-q-2',
        date: new Date(Date.now() - 86400000 * 2).toISOString(),
        mode: 'subject',
        label: 'Reasoning Daily Drill',
        subjectId: 'reasoning',
        total: 6,
        correct: 5,
        wrong: 1,
        accuracy: 83,
        avgSeconds: 44,
      },
      {
        id: 'seed-q-3',
        date: new Date(Date.now() - 86400000).toISOString(),
        mode: 'daily',
        label: 'Daily Mixed Quiz',
        total: 5,
        correct: 3,
        wrong: 2,
        accuracy: 60,
        avgSeconds: 49,
      },
    ],
    wrongQuestions: [
      {
        questionId: 'q-quant-11',
        lastWrongAt: new Date(Date.now() - 86400000).toISOString(),
        wrongCount: 1,
        resolved: false,
        note: 'Remember to divide favorable 4C2 by total 12C2 (not 12×12).',
      },
      {
        questionId: 'q-reas-3',
        lastWrongAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        wrongCount: 1,
        resolved: false,
        note: 'Only a few A are B blocks ALL A from going inside B!',
      },
    ],
    revisionTasks: [
      {
        id: 'rev-seed-1',
        topicId: 'quant-percentage',
        title: 'Percentage (1-Day Recall)',
        subjectId: 'quant',
        intervalDays: 1,
        dueDate: getTodayIsoDate(0),
        completed: false,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 'rev-seed-2',
        topicId: 'reas-inequality',
        title: 'Inequality (3-Day Recall)',
        subjectId: 'reasoning',
        intervalDays: 3,
        dueDate: getTodayIsoDate(0),
        completed: false,
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      },
      {
        id: 'rev-seed-3',
        topicId: 'eng-grammar',
        title: 'Grammar (7-Day Recall)',
        subjectId: 'english',
        intervalDays: 7,
        dueDate: getTodayIsoDate(2),
        completed: false,
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      },
    ],
    reviewedVocabIds: ['voc-1', 'voc-2'],
    recentTopics: [],
    dailyPlanChecks: {},
    xp: 310,
    weeklyXp: 210,
    studyStreak: 4,
    lastStudyDate: getTodayIsoDate(0),
    user: null,
    demoUsers: [DEFAULT_DEMO_USER, DEFAULT_DEMO_ADMIN],
    history: [
      {
        id: 'h-1',
        type: 'topic',
        title: 'Completed Percentage',
        meta: 'Quantitative Aptitude',
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'h-2',
        type: 'mock',
        title: 'Attempted IBPS Clerk Prelims Booster 01',
        meta: 'Score 8.25 / 12 (75% accuracy)',
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'h-3',
        type: 'topic',
        title: 'Completed Inequality',
        meta: 'Reasoning Ability',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
  };
}

/**
 * Seamlessly migrates existing v1 localStorage state so zero student data is lost.
 */
function loadState(): PersistedState {
  const base = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...base,
      ...parsed,
      topics: parsed.topics && parsed.topics.length > 0 ? parsed.topics : base.topics,
      questions: parsed.questions && parsed.questions.length > 0 ? parsed.questions : base.questions,
      mockTests: parsed.mockTests && parsed.mockTests.length > 0 ? parsed.mockTests : base.mockTests,
      youtubeResources:
        parsed.youtubeResources && parsed.youtubeResources.length > 0
          ? parsed.youtubeResources
          : base.youtubeResources,
      currentAffairs:
        parsed.currentAffairs && parsed.currentAffairs.length > 0
          ? parsed.currentAffairs
          : base.currentAffairs,
      libraryPdfs:
        parsed.libraryPdfs && parsed.libraryPdfs.length > 0
          ? parsed.libraryPdfs
          : base.libraryPdfs,
      examSchedules:
        parsed.examSchedules && parsed.examSchedules.length > 0
          ? parsed.examSchedules
          : base.examSchedules,
      wrongQuestions: Array.isArray(parsed.wrongQuestions) ? parsed.wrongQuestions : base.wrongQuestions,
      revisionTasks: Array.isArray(parsed.revisionTasks) ? parsed.revisionTasks : base.revisionTasks,
      reviewedVocabIds: Array.isArray(parsed.reviewedVocabIds) ? parsed.reviewedVocabIds : base.reviewedVocabIds,
      recentTopics: Array.isArray(parsed.recentTopics) ? parsed.recentTopics : base.recentTopics,
      dailyPlanChecks: parsed.dailyPlanChecks && typeof parsed.dailyPlanChecks === 'object' ? parsed.dailyPlanChecks : base.dailyPlanChecks,
      xp: typeof parsed.xp === 'number' ? parsed.xp : base.xp,
      weeklyXp: typeof parsed.weeklyXp === 'number' ? parsed.weeklyXp : base.weeklyXp,
      demoUsers: sanitizeProfiles(parsed.demoUsers, base.demoUsers),
    };
  } catch {
    return base;
  }
}

interface AppContextValue {
  topics: Topic[];
  questions: Question[];
  mockTests: MockTest[];
  youtubeResources: YouTubeResource[];
  currentAffairs: CurrentAffairsItem[];
  libraryPdfs: LibraryPdfResource[];
  examSchedules: ExamScheduleConfig[];
  completedTopics: string[];
  bookmarkedQuestions: string[];
  roadmapChecks: Record<string, boolean>;
  recentTopics: Array<{ topicId: string; visitedAt: string }>;
  dailyPlanChecks: Record<string, boolean>;
  mockAttempts: MockAttempt[];
  quizAttempts: QuizAttempt[];
  wrongQuestions: WrongQuestionEntry[];
  revisionTasks: RevisionTask[];
  reviewedVocabIds: string[];
  xp: number;
  weeklyXp: number;
  unlockedBadgeIds: string[];
  studyStreak: number;
  user: UserProfile | null;
  authLoading: boolean;
  syncStatus: SyncStatus;
  pendingSyncCount: number;
  hasUnmigratedLocalData: boolean;
  registeredStudents: UserProfile[];
  history: LearningHistoryItem[];
  isSupabaseMode: boolean;
  migrateLocalDataNow: () => Promise<void>;
  syncNow: () => Promise<void>;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (message: string, type?: ToastMessage['type']) => void;

  // Student Actions
  toggleTopicComplete: (topicId: string) => void;
  toggleBookmark: (questionId: string) => void;
  toggleRoadmapCheck: (checkId: string, label?: string) => void;
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id' | 'date'>) => void;
  recordMockAttempt: (attempt: MockAttempt) => void;
  recordWrongQuestion: (questionId: string, selectedIndex?: number | null) => void;
  resolveWrongQuestion: (questionId: string) => void;
  updateWrongNote: (questionId: string, note: string) => void;
  removeWrongQuestion: (questionId: string) => void;
  toggleRevisionTask: (taskId: string) => void;
  addCustomRevisionTask: (title: string, subjectId: SubjectId, intervalDays: 1 | 3 | 7) => void;
  deleteRevisionTask: (taskId: string) => void;
  markVocabReviewed: (vocabId: string) => void;
  recordTopicVisit: (topicId: string) => void;
  toggleDailyPlanTask: (taskKey: string, label?: string) => void;
  awardXp: (amount: number) => void;
  awardXpOnce: (eventKey: string, amount: number, eventType?: string, meta?: string) => boolean;
  fetchLeaderboard: (period: 'weekly' | 'monthly') => Promise<{ entries: LeaderboardEntry[]; isLive: boolean; error?: string }>;

  // Auth Actions
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (name: string, email: string, password: string, targetExam: ExamId) => Promise<{ ok: boolean; error?: string; needsVerification?: boolean }>;
  logout: () => Promise<void>;
  updateTargetExam: (examId: ExamId) => void;
  quickDemoLogin: (role: 'student' | 'admin') => void;

  // Admin CMS Actions
  upsertTopic: (topic: Topic) => void;
  deleteTopic: (topicId: string) => void;
  upsertQuestion: (question: Question) => void;
  deleteQuestion: (questionId: string) => void;
  upsertMockTest: (mock: MockTest) => void;
  archiveMockTest: (mockId: string, archived?: boolean) => void;
  deleteMockTest: (mockId: string) => void;
  upsertYouTube: (item: YouTubeResource) => void;
  deleteYouTube: (id: string) => void;
  upsertCurrentAffairs: (item: CurrentAffairsItem) => void;
  deleteCurrentAffairs: (id: string) => void;
  upsertLibraryPdf: (item: LibraryPdfResource) => void;
  deleteLibraryPdf: (id: string) => void;
  upsertExamSchedule: (item: ExamScheduleConfig) => void;
  resetDemoData: () => void;

  // Phase 3C: Subscription & Entitlements (Server-backed)
  subscriptionPlans: SubscriptionPlan[];
  entitlement: UserEntitlement;
  entitlementLoading: boolean;
  entitlementError: string | null;
  userSubscriptions: UserSubscription[];
  refreshEntitlement: () => Promise<void>;
  upsertSubscriptionPlan: (plan: SubscriptionPlan) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(isSupabaseConfigured ? 'idle' : 'local');
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(() => loadSyncQueue().length);
  const [hasUnmigratedLocalData, setHasUnmigratedLocalData] = useState<boolean>(false);
  const [cloudStudents, setCloudStudents] = useState<UserProfile[] | null>(null);

  const FREE_DEFAULT_ENTITLEMENT: UserEntitlement = {
    tier: 'free',
    planId: 'free',
    planName: 'Free Starter',
    status: 'active',
    expiresAt: null,
    isExpired: false,
    source: 'demo_default',
  };
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>(DEFAULT_SUBSCRIPTION_PLANS);
  const [entitlement, setEntitlement] = useState<UserEntitlement>(FREE_DEFAULT_ENTITLEMENT);
  const [entitlementLoading, setEntitlementLoading] = useState<boolean>(false);
  const [entitlementError, setEntitlementError] = useState<string | null>(null);
  const [userSubscriptions, setUserSubscriptions] = useState<UserSubscription[]>([]);

  const canSyncCloud = Boolean(isSupabaseConfigured && supabase && state.user && !state.user.isDemo);

  // Flush queued offline operations when back online or triggered manually
  const flushSyncQueue = async (userId: string) => {
    const queue = loadSyncQueue();
    if (queue.length === 0) {
      setPendingSyncCount(0);
      return;
    }
    setSyncStatus('syncing');
    const remaining: QueuedSyncOp[] = [];
    for (const op of queue) {
      let ok = false;
      try {
        switch (op.kind) {
          case 'progress':
            ok = (await dbSaveUserProgress(userId, op.payload as Parameters<typeof dbSaveUserProgress>[1])).ok;
            break;
          case 'stats':
            ok = (await dbUpdateProfileStats(userId, op.payload as Parameters<typeof dbUpdateProfileStats>[1])).ok;
            break;
          case 'topic_complete': {
            const p = op.payload as { topicId: string; subjectId: SubjectId };
            ok = (await dbUpsertTopicCompletion(userId, p.topicId, p.subjectId)).ok;
            break;
          }
          case 'topic_uncomplete': {
            const p = op.payload as { topicId: string };
            ok = (await dbDeleteTopicCompletion(userId, p.topicId)).ok;
            break;
          }
          case 'quiz':
            ok = (await dbUpsertQuizAttempt(userId, op.payload as QuizAttempt)).ok;
            break;
          case 'mock':
            ok = (await dbUpsertMockAttempt(userId, op.payload as MockAttempt)).ok;
            break;
          case 'wrong':
            ok = (await dbUpsertWrongQuestion(userId, op.payload as WrongQuestionEntry)).ok;
            break;
          case 'revision':
            ok = (await dbUpsertRevisionTask(userId, op.payload as RevisionTask)).ok;
            break;
          case 'history':
            ok = (await dbUpsertHistoryItem(userId, op.payload as LearningHistoryItem)).ok;
            break;
          default:
            ok = true;
        }
      } catch {
        ok = false;
      }
      if (!ok) remaining.push(op);
    }
    saveSyncQueue(remaining);
    setPendingSyncCount(remaining.length);
    setSyncStatus(remaining.length === 0 ? 'synced' : navigator.onLine ? 'error' : 'offline');
  };

  // Helper: execute a cloud write with automatic offline queuing on failure
  const runCloudSync = (op: Omit<QueuedSyncOp, 'id' | 'createdAt'>, fn: () => Promise<{ ok: boolean }>) => {
    if (!canSyncCloud) return;
    setSyncStatus('syncing');
    void fn()
      .then((res) => {
        if (res.ok) {
          setSyncStatus('synced');
        } else {
          const q = enqueueSyncOp(op);
          setPendingSyncCount(q.length);
          setSyncStatus(navigator.onLine ? 'error' : 'offline');
        }
      })
      .catch(() => {
        const q = enqueueSyncOp(op);
        setPendingSyncCount(q.length);
        setSyncStatus('offline');
      });
  };

  // Hydrate catalog + user snapshot from Supabase after verified auth
  const hydrateCloudAccount = async (userId: string, role: 'student' | 'admin') => {
    if (!isSupabaseConfigured || !supabase) return;
    setSyncStatus('syncing');
    const [catalogRes, snapRes] = await Promise.all([fetchCatalog(), fetchUserSnapshot(userId)]);
    if (catalogRes.ok && catalogRes.data) {
      setState((prev) => ({
        ...prev,
        ...(catalogRes.data!.topics ? { topics: catalogRes.data!.topics } : {}),
        ...(catalogRes.data!.questions ? { questions: catalogRes.data!.questions } : {}),
        ...(catalogRes.data!.mockTests ? { mockTests: catalogRes.data!.mockTests } : {}),
        ...(catalogRes.data!.youtubeResources ? { youtubeResources: catalogRes.data!.youtubeResources } : {}),
        ...(catalogRes.data!.currentAffairs ? { currentAffairs: catalogRes.data!.currentAffairs } : {}),
        ...(catalogRes.data!.libraryPdfs ? { libraryPdfs: catalogRes.data!.libraryPdfs } : {}),
        ...(catalogRes.data!.examSchedules ? { examSchedules: catalogRes.data!.examSchedules } : {}),
      }));
    }
    if (snapRes.ok && snapRes.data) {
      const d = snapRes.data;
      setState((prev) => {
        const hasRealLocal =
          !isLocalMigratedForUser(userId) &&
          (prev.quizAttempts.some((q) => !q.id.startsWith('seed-')) ||
            prev.mockAttempts.some((m) => !m.id.startsWith('seed-')) ||
            prev.completedTopics.length > 0);
        setHasUnmigratedLocalData(hasRealLocal);
        return {
          ...prev,
          user: d.profile ?? prev.user,
          completedTopics: d.completedTopics,
          bookmarkedQuestions: d.bookmarkedQuestions,
          roadmapChecks: d.roadmapChecks,
          recentTopics: d.recentTopics,
          dailyPlanChecks: d.dailyPlanChecks,
          reviewedVocabIds: d.reviewedVocabIds,
          mockAttempts: d.mockAttempts,
          quizAttempts: d.quizAttempts,
          wrongQuestions: d.wrongQuestions,
          revisionTasks: d.revisionTasks,
          history: d.history,
          xp: d.xp,
          weeklyXp: d.weeklyXp,
          studyStreak: d.studyStreak,
          lastStudyDate: d.lastStudyDate,
        };
      });
      await flushSyncQueue(userId);
      setSyncStatus('synced');
    } else {
      setSyncStatus('error');
    }
    if (role === 'admin') {
      const stRes = await dbFetchStudents();
      if (stRes.ok && stRes.data) setCloudStudents(stRes.data);
    }
    await refreshEntitlementForUser(userId);
  };

  const refreshEntitlementForUser = async (userId?: string) => {
    if (!isSupabaseConfigured || !supabase) {
      setEntitlement(FREE_DEFAULT_ENTITLEMENT);
      setUserSubscriptions([]);
      return;
    }
    setEntitlementLoading(true);
    setEntitlementError(null);
    try {
      const [plansRes, entRes, subsRes] = await Promise.all([
        dbFetchSubscriptionPlans(),
        userId ? dbFetchMyEntitlement() : Promise.resolve({ ok: true, data: FREE_DEFAULT_ENTITLEMENT }),
        userId ? dbFetchMySubscriptions(userId) : Promise.resolve({ ok: true, data: [] as UserSubscription[] }),
      ]);
      if (plansRes.ok && plansRes.data && plansRes.data.length > 0) {
        setSubscriptionPlans(plansRes.data);
      }
      if (entRes.ok && entRes.data) {
        setEntitlement(entRes.data);
      } else if (!entRes.ok) {
        setEntitlementError(('error' in entRes ? entRes.error : undefined) ?? 'Failed to verify entitlement');
      }
      if (subsRes.ok && subsRes.data) {
        setUserSubscriptions(subsRes.data);
      }
    } catch (err) {
      setEntitlementError(err instanceof Error ? err.message : 'Entitlement check failed');
    } finally {
      setEntitlementLoading(false);
    }
  };

  const refreshEntitlement = async () => {
    const uidTarget = state.user && !state.user.isDemo ? state.user.id : undefined;
    await refreshEntitlementForUser(uidTarget);
  };

  const upsertSubscriptionPlan = async (plan: SubscriptionPlan) => {
    setSubscriptionPlans((prev) => {
      const exists = prev.some((p) => p.id === plan.id);
      const next = exists ? prev.map((p) => (p.id === plan.id ? plan : p)) : [...prev, plan];
      return next.sort((a, b) => a.sortOrder - b.sortOrder);
    });
    if (canSyncCloud) {
      const res = await dbUpsertSubscriptionPlan(plan);
      if (!res.ok) {
        notify(`Plan update failed: ${res.error}`, 'error');
        return;
      }
    }
    notify(`Plan "${plan.name}" updated`, 'success');
  };

  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      void dbFetchSubscriptionPlans().then((res) => {
        if (res.ok && res.data && res.data.length > 0) {
          setSubscriptionPlans(res.data);
        }
      });
    }
  }, []);

  // Auto-flush offline queue on reconnect
  useEffect(() => {
    const handleOnline = () => {
      if (isSupabaseConfigured && state.user && !state.user.isDemo) {
        void flushSyncQueue(state.user.id);
      }
    };
    const handleOffline = () => {
      if (isSupabaseConfigured) setSyncStatus('offline');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.user?.id]);

  const migrateLocalDataNow = async () => {
    if (!isSupabaseConfigured || !state.user || state.user.isDemo) return;
    setSyncStatus('syncing');
    // Read raw preserved localStorage snapshot safely (never deletes it!)
    const localSnapshot = loadState();
    const result = await migrateLocalProgressToSupabase(state.user.id, localSnapshot);
    if (result.ok) {
      setHasUnmigratedLocalData(false);
      await hydrateCloudAccount(state.user.id, state.user.role);
      notify(
        `Migrated ${result.migratedCounts.completedTopics} topics, ${result.migratedCounts.quizAttempts} quizzes & ${result.migratedCounts.mockAttempts} mocks safely!`
      );
    } else {
      setSyncStatus('error');
      notify(`Migration had ${result.errors.length} error(s). Your local data is still intact.`, 'error');
    }
  };

  const syncNow = async () => {
    if (!isSupabaseConfigured || !state.user || state.user.isDemo) return;
    await flushSyncQueue(state.user.id);
    await hydrateCloudAccount(state.user.id, state.user.role);
    notify('Cloud sync refreshed!');
  };

  useEffect(() => {
    try {
      // Never write passwords into browser storage
      const safeDemoUsers = sanitizeProfiles(state.demoUsers, [DEFAULT_DEMO_USER, DEFAULT_DEMO_ADMIN]);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, demoUsers: safeDemoUsers }));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Fetch verified role & profile strictly from public.profiles (NEVER user_metadata.role)
  const fetchVerifiedProfile = async (
    authUserId: string,
    email: string,
    createdAt: string,
    fallbackName?: string
  ): Promise<UserProfile> => {
    if (!supabase) {
      return {
        id: authUserId,
        name: fallbackName || email.split('@')[0],
        email,
        role: 'student',
        targetExam: 'ibps-po',
        joinedAt: createdAt,
        isDemo: false,
      };
    }
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, role, target_exam, created_at')
        .eq('id', authUserId)
        .single();

      if (error || !data) {
        // Fail closed: always default to 'student' if profile row isn't present or query fails
        return {
          id: authUserId,
          name: fallbackName || email.split('@')[0],
          email,
          role: 'student',
          targetExam: 'ibps-po',
          joinedAt: createdAt,
          isDemo: false,
        };
      }

      return {
        id: String(data.id),
        name: String(data.full_name || fallbackName || email.split('@')[0]),
        email: String(data.email || email),
        role: data.role === 'admin' ? 'admin' : 'student',
        targetExam: (data.target_exam as ExamId) || 'ibps-po',
        joinedAt: String(data.created_at || createdAt),
        isDemo: false,
      };
    } catch {
      return {
        id: authUserId,
        name: fallbackName || email.split('@')[0],
        email,
        role: 'student',
        targetExam: 'ibps-po',
        joinedAt: createdAt,
        isDemo: false,
      };
    }
  };

  // Restore Supabase session on mount & react to login/logout/token-expiry events
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    const client = supabase;

    const restoreSession = async () => {
      try {
        const { data, error } = await client.auth.getSession();
        if (!mounted) return;
        if (error || !data.session?.user) {
          setState((prev) => ({ ...prev, user: null }));
          return;
        }
        const authUser = data.session.user;
        const verified = await fetchVerifiedProfile(
          authUser.id,
          authUser.email ?? '',
          authUser.created_at,
          typeof authUser.user_metadata?.full_name === 'string' ? authUser.user_metadata.full_name : undefined
        );
        if (mounted) {
          setState((prev) => ({ ...prev, user: verified }));
          await hydrateCloudAccount(verified.id, verified.role);
        }
      } finally {
        if (mounted) setAuthLoading(false);
      }
    };

    void restoreSession();

    const { data: listener } = client.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'SIGNED_OUT' || !session?.user) {
        setState((prev) => ({ ...prev, user: null }));
        if (event === 'SIGNED_OUT') {
          notify('Session ended. Please sign in again if needed.', 'info');
        }
        return;
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        const authUser = session.user;
        void fetchVerifiedProfile(
          authUser.id,
          authUser.email ?? '',
          authUser.created_at,
          typeof authUser.user_metadata?.full_name === 'string' ? authUser.user_metadata.full_name : undefined
        ).then((verified) => {
          if (mounted) {
            setState((prev) => ({ ...prev, user: verified }));
            if (event === 'SIGNED_IN') {
              void hydrateCloudAccount(verified.id, verified.role);
            }
          }
        });
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const notify = (message: string, type: ToastMessage['type'] = 'success') => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const touchStreak = (prev: PersistedState) => {
    const today = getTodayIsoDate(0);
    if (prev.lastStudyDate === today) {
      return { studyStreak: Math.max(1, prev.studyStreak), lastStudyDate: today };
    }
    const yesterday = getTodayIsoDate(-1);
    return {
      studyStreak: prev.lastStudyDate === yesterday ? prev.studyStreak + 1 : 1,
      lastStudyDate: today,
    };
  };

  const awardXp = (amount: number) => {
    setState((prev) => ({
      ...prev,
      xp: Math.max(0, prev.xp + amount),
      weeklyXp: Math.max(0, prev.weeklyXp + amount),
    }));
  };

  const awardXpOnce = (
    eventKey: string,
    amount: number,
    eventType = 'reward',
    meta = ''
  ): boolean => {
    const storageKey = `bankprep_xp_events_v1_${state.user?.id ?? 'demo'}`;
    let seen: string[] = [];
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) seen = JSON.parse(raw);
    } catch {
      seen = [];
    }
    if (seen.includes(eventKey)) {
      return false;
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify([eventKey, ...seen].slice(0, 300)));
    } catch {
      // ignore storage quota
    }
    awardXp(amount);
    if (canSyncCloud && state.user) {
      void dbAwardXpOnce(eventKey, eventType, amount, meta);
    }
    return true;
  };

  const fetchLeaderboard = async (
    period: 'weekly' | 'monthly'
  ): Promise<{ entries: LeaderboardEntry[]; isLive: boolean; error?: string }> => {
    const targetShort = state.user?.targetExam?.toUpperCase().replace('-', ' ') ?? 'IBPS PO';
    if (canSyncCloud) {
      const res = await dbFetchLeaderboard(period, 20);
      if (res.ok && res.data && res.data.length > 0) {
        return { entries: res.data, isLive: true };
      }
      const fallback = buildLocalLeaderboard({
        currentUserId: state.user?.id,
        currentUserName: state.user?.name,
        targetExam: targetShort,
        weeklyXp: state.weeklyXp,
        totalXp: state.xp,
        studyStreak: state.studyStreak,
        period,
        benchmarks: SAMPLE_WEEKLY_LEADERBOARD,
      });
      return { entries: fallback, isLive: false, error: res.error };
    }
    return {
      entries: buildLocalLeaderboard({
        currentUserId: state.user?.id ?? 'demo-user',
        currentUserName: state.user?.name ?? 'You (Demo)',
        targetExam: targetShort,
        weeklyXp: state.weeklyXp,
        totalXp: state.xp,
        studyStreak: state.studyStreak,
        period,
        benchmarks: SAMPLE_WEEKLY_LEADERBOARD,
      }),
      isLive: false,
    };
  };

  const toggleTopicComplete = (topicId: string) => {
    const topic = state.topics.find((t) => t.id === topicId);
    const already = state.completedTopics.includes(topicId);
    setState((prev) => {
      const exists = prev.completedTopics.includes(topicId);
      const completedTopics = exists
        ? prev.completedTopics.filter((id) => id !== topicId)
        : [...prev.completedTopics, topicId];
      const streak = touchStreak(prev);

      // Auto-schedule 1-day, 3-day, and 7-day spaced revision tasks on completion!
      let revisionTasks = prev.revisionTasks;
      if (!exists && topic) {
        const hasExisting = prev.revisionTasks.some((r) => r.topicId === topic.id);
        if (!hasExisting) {
          const newTasks: RevisionTask[] = ([1, 3, 7] as const).map((days) => ({
            id: uid(`rev${days}`),
            topicId: topic.id,
            title: `${topic.title} (${days}-Day Recall)`,
            subjectId: topic.subjectId,
            intervalDays: days,
            dueDate: getTodayIsoDate(days),
            completed: false,
            createdAt: new Date().toISOString(),
          }));
          revisionTasks = [...newTasks, ...prev.revisionTasks].slice(0, 60);
        }
      }

      const history: LearningHistoryItem[] = exists
        ? prev.history
        : [
            {
              id: uid('hist'),
              type: 'topic' as const,
              title: `Completed ${topic?.title ?? topicId}`,
              meta: `${topic?.subjectId.toUpperCase() ?? 'Syllabus'} • +${XP_REWARDS.TOPIC_COMPLETE} XP`,
              timestamp: new Date().toISOString(),
            },
            ...prev.history,
          ].slice(0, 50);

      return {
        ...prev,
        completedTopics,
        revisionTasks,
        xp: exists ? Math.max(0, prev.xp - XP_REWARDS.TOPIC_COMPLETE) : prev.xp + XP_REWARDS.TOPIC_COMPLETE,
        weeklyXp: exists ? Math.max(0, prev.weeklyXp - XP_REWARDS.TOPIC_COMPLETE) : prev.weeklyXp + XP_REWARDS.TOPIC_COMPLETE,
        ...streak,
        history,
      };
    });
    notify(
      already
        ? `Topic marked as pending (−${XP_REWARDS.TOPIC_COMPLETE} XP)`
        : `Completed "${topic?.title ?? 'Topic'}" (+${XP_REWARDS.TOPIC_COMPLETE} XP) & scheduled 1/3/7-day revision!`,
      already ? 'info' : 'success'
    );
    if (state.user && !state.user.isDemo && topic) {
      const uId = state.user.id;
      if (already) {
        runCloudSync({ kind: 'topic_uncomplete', payload: { topicId } }, () => dbDeleteTopicCompletion(uId, topicId));
      } else {
        runCloudSync(
          { kind: 'topic_complete', payload: { topicId, subjectId: topic.subjectId } },
          () => dbUpsertTopicCompletion(uId, topicId, topic.subjectId)
        );
      }
    }
  };

  const toggleBookmark = (questionId: string) => {
    const exists = state.bookmarkedQuestions.includes(questionId);
    setState((prev) => ({
      ...prev,
      bookmarkedQuestions: exists
        ? prev.bookmarkedQuestions.filter((id) => id !== questionId)
        : [...prev.bookmarkedQuestions, questionId],
    }));
    notify(exists ? 'Removed from bookmarks' : 'Question bookmarked for revision', 'info');
  };

  const toggleRoadmapCheck = (checkId: string, label?: string) => {
    const nextVal = !state.roadmapChecks[checkId];
    setState((prev) => ({
      ...prev,
      roadmapChecks: { ...prev.roadmapChecks, [checkId]: nextVal },
      xp: nextVal ? prev.xp + XP_REWARDS.ROADMAP_STEP : prev.xp,
      weeklyXp: nextVal ? prev.weeklyXp + XP_REWARDS.ROADMAP_STEP : prev.weeklyXp,
      ...touchStreak(prev),
      history:
        nextVal && label
          ? [
              {
                id: uid('hist'),
                type: 'roadmap' as const,
                title: `Roadmap target done`,
                meta: `${label} • +${XP_REWARDS.ROADMAP_STEP} XP`,
                timestamp: new Date().toISOString(),
              },
              ...prev.history,
            ].slice(0, 50)
          : prev.history,
    }));
  };

  const recordWrongQuestion = (questionId: string, selectedIndex?: number | null) => {
    const existing = state.wrongQuestions.find((w) => w.questionId === questionId);
    const updatedEntry: WrongQuestionEntry = existing
      ? {
          ...existing,
          lastWrongAt: new Date().toISOString(),
          wrongCount: existing.wrongCount + 1,
          selectedIndex,
          resolved: false,
        }
      : {
          questionId,
          lastWrongAt: new Date().toISOString(),
          wrongCount: 1,
          selectedIndex,
          resolved: false,
        };
    setState((prev) => {
      const next = prev.wrongQuestions.some((w) => w.questionId === questionId)
        ? prev.wrongQuestions.map((w) => (w.questionId === questionId ? updatedEntry : w))
        : [updatedEntry, ...prev.wrongQuestions];
      return { ...prev, wrongQuestions: next.slice(0, 100) };
    });
    if (state.user && !state.user.isDemo) {
      const uId = state.user.id;
      runCloudSync({ kind: 'wrong', payload: updatedEntry }, () => dbUpsertWrongQuestion(uId, updatedEntry));
    }
  };

  const resolveWrongQuestion = (questionId: string) => {
    const existing = state.wrongQuestions.find((w) => w.questionId === questionId);
    if (!existing) return;
    const nextResolved = !existing.resolved;
    const updatedEntry: WrongQuestionEntry = { ...existing, resolved: nextResolved };
    const xpDelta = nextResolved ? 15 : 0; // Award XP strictly on false -> true transition
    setState((prev) => ({
      ...prev,
      wrongQuestions: prev.wrongQuestions.map((w) =>
        w.questionId === questionId ? updatedEntry : w
      ),
      xp: prev.xp + xpDelta,
      weeklyXp: prev.weeklyXp + xpDelta,
    }));
    if (state.user && !state.user.isDemo) {
      const uId = state.user.id;
      runCloudSync({ kind: 'wrong', payload: updatedEntry }, () => dbUpsertWrongQuestion(uId, updatedEntry));
    }
    notify(nextResolved ? 'Marked resolved (+15 XP)!' : 'Moved back to review queue');
  };

  const updateWrongNote = (questionId: string, note: string) => {
    const existing = state.wrongQuestions.find((w) => w.questionId === questionId);
    setState((prev) => ({
      ...prev,
      wrongQuestions: prev.wrongQuestions.map((w) =>
        w.questionId === questionId ? { ...w, note } : w
      ),
    }));
    if (state.user && !state.user.isDemo && existing) {
      const uId = state.user.id;
      const updatedEntry = { ...existing, note };
      runCloudSync({ kind: 'wrong', payload: updatedEntry }, () => dbUpsertWrongQuestion(uId, updatedEntry));
    }
    notify('Revision note saved', 'info');
  };

  const removeWrongQuestion = (questionId: string) => {
    setState((prev) => ({
      ...prev,
      wrongQuestions: prev.wrongQuestions.filter((w) => w.questionId !== questionId),
    }));
    if (state.user && !state.user.isDemo) {
      void dbDeleteWrongQuestion(state.user.id, questionId);
    }
    notify('Removed from wrong question notebook', 'info');
  };

  const toggleRevisionTask = (taskId: string) => {
    const task = state.revisionTasks.find((r) => r.id === taskId);
    const markingDone = task ? !task.completed : false;
    const updatedTask = task ? { ...task, completed: markingDone } : null;
    setState((prev) => ({
      ...prev,
      revisionTasks: prev.revisionTasks.map((r) =>
        r.id === taskId ? { ...r, completed: !r.completed } : r
      ),
      xp: markingDone ? prev.xp + XP_REWARDS.REVISION_DONE : prev.xp,
      weeklyXp: markingDone ? prev.weeklyXp + XP_REWARDS.REVISION_DONE : prev.weeklyXp,
      ...touchStreak(prev),
      history: markingDone && task
        ? [
            {
              id: uid('hist'),
              type: 'revision' as const,
              title: `Revised ${task.title}`,
              meta: `+${XP_REWARDS.REVISION_DONE} XP`,
              timestamp: new Date().toISOString(),
            },
            ...prev.history,
          ].slice(0, 50)
        : prev.history,
    }));
    if (state.user && !state.user.isDemo && updatedTask) {
      const uId = state.user.id;
      runCloudSync({ kind: 'revision', payload: updatedTask }, () => dbUpsertRevisionTask(uId, updatedTask));
    }
    if (markingDone) notify(`Revision complete! +${XP_REWARDS.REVISION_DONE} XP`);
  };

  const addCustomRevisionTask = (title: string, subjectId: SubjectId, intervalDays: 1 | 3 | 7) => {
    const newTask: RevisionTask = {
      id: uid('rev'),
      title,
      subjectId,
      intervalDays,
      dueDate: getTodayIsoDate(intervalDays),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      revisionTasks: [newTask, ...prev.revisionTasks],
    }));
    if (state.user && !state.user.isDemo) {
      const uId = state.user.id;
      runCloudSync({ kind: 'revision', payload: newTask }, () => dbUpsertRevisionTask(uId, newTask));
    }
    notify(`Scheduled ${intervalDays}-day revision for "${title}"`);
  };

  const deleteRevisionTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      revisionTasks: prev.revisionTasks.filter((r) => r.id !== taskId),
    }));
    if (state.user && !state.user.isDemo) {
      void dbDeleteRevisionTask(state.user.id, taskId);
    }
  };

  const markVocabReviewed = (vocabId: string) => {
    if (state.reviewedVocabIds.includes(vocabId)) return;
    setState((prev) => ({
      ...prev,
      reviewedVocabIds: [...prev.reviewedVocabIds, vocabId],
      xp: prev.xp + XP_REWARDS.VOCAB_REVIEW,
      weeklyXp: prev.weeklyXp + XP_REWARDS.VOCAB_REVIEW,
      ...touchStreak(prev),
    }));
    notify(`Word mastered! +${XP_REWARDS.VOCAB_REVIEW} XP`);
  };

  const recordTopicVisit = (topicId: string) => {
    setState((prev) => {
      if (prev.recentTopics[0]?.topicId === topicId) return prev;
      const filtered = prev.recentTopics.filter((r) => r.topicId !== topicId);
      return {
        ...prev,
        recentTopics: [{ topicId, visitedAt: new Date().toISOString() }, ...filtered].slice(0, 8),
      };
    });
  };

  const toggleDailyPlanTask = (taskKey: string, label?: string) => {
    const nextVal = !state.dailyPlanChecks[taskKey];
    setState((prev) => ({
      ...prev,
      dailyPlanChecks: { ...prev.dailyPlanChecks, [taskKey]: nextVal },
      xp: nextVal ? prev.xp + 15 : Math.max(0, prev.xp - 15),
      weeklyXp: nextVal ? prev.weeklyXp + 15 : Math.max(0, prev.weeklyXp - 15),
      ...(nextVal ? touchStreak(prev) : {}),
      history:
        nextVal && label
          ? [
              {
                id: uid('hist'),
                type: 'roadmap' as const,
                title: `Daily target completed`,
                meta: `${label} • +15 XP`,
                timestamp: new Date().toISOString(),
              },
              ...prev.history,
            ].slice(0, 50)
          : prev.history,
    }));
    if (nextVal) notify(`Target done! +15 XP`);
  };

  const recordQuizAttempt = (attempt: Omit<QuizAttempt, 'id' | 'date'>) => {
    const fullAttempt: QuizAttempt = {
      ...attempt,
      id: uid('quiz'),
      date: new Date().toISOString(),
    };
    const earned =
      attempt.correct * XP_REWARDS.QUIZ_CORRECT +
      (attempt.mode === 'daily20' ? XP_REWARDS.DAILY_20_COMPLETE : 0);

    setState((prev) => ({
      ...prev,
      quizAttempts: [fullAttempt, ...prev.quizAttempts].slice(0, 60),
      xp: prev.xp + earned,
      weeklyXp: prev.weeklyXp + earned,
      ...touchStreak(prev),
      history: [
        {
          id: uid('hist'),
          type: 'quiz' as const,
          title: attempt.label,
          meta: `${attempt.correct}/${attempt.total} correct (${attempt.accuracy}%) • +${earned} XP`,
          timestamp: fullAttempt.date,
        },
        ...prev.history,
      ].slice(0, 50),
    }));
    if (state.user && !state.user.isDemo) {
      const uId = state.user.id;
      runCloudSync({ kind: 'quiz', payload: fullAttempt }, () => dbUpsertQuizAttempt(uId, fullAttempt));
      const histItem: LearningHistoryItem = {
        id: uid('hist'),
        type: 'quiz',
        title: attempt.label,
        meta: `${attempt.correct}/${attempt.total} correct (${attempt.accuracy}%) • +${earned} XP`,
        timestamp: fullAttempt.date,
      };
      runCloudSync({ kind: 'history', payload: histItem }, () => dbUpsertHistoryItem(uId, histItem));
    }
  };

  const recordMockAttempt = (attempt: MockAttempt) => {
    const earned = XP_REWARDS.MOCK_COMPLETE + attempt.correct * 5;
    setState((prev) => {
      // Auto-add every wrong answer from the mock into the Wrong Question Notebook
      let nextWrong = [...prev.wrongQuestions];
      Object.entries(attempt.answers).forEach(([qId, picked]) => {
        if (picked === null || picked === undefined) return;
        const q = prev.questions.find((item) => item.id === qId);
        if (!q || picked === q.correctIndex) return;
        const existing = nextWrong.find((w) => w.questionId === qId);
        if (existing) {
          nextWrong = nextWrong.map((w) =>
            w.questionId === qId
              ? { ...w, wrongCount: w.wrongCount + 1, lastWrongAt: attempt.completedAt, selectedIndex: picked, resolved: false }
              : w
          );
        } else {
          nextWrong.unshift({
            questionId: qId,
            lastWrongAt: attempt.completedAt,
            wrongCount: 1,
            selectedIndex: picked,
            resolved: false,
          });
        }
      });

      return {
        ...prev,
        mockAttempts: [attempt, ...prev.mockAttempts].slice(0, 50),
        wrongQuestions: nextWrong.slice(0, 100),
        xp: prev.xp + earned,
        weeklyXp: prev.weeklyXp + earned,
        ...touchStreak(prev),
        history: [
          {
            id: uid('hist'),
            type: 'mock' as const,
            title: `Attempted ${attempt.mockTitle}`,
            meta: `Score ${attempt.score}/${attempt.maxScore} (${attempt.accuracy}% acc.) • +${earned} XP`,
            timestamp: attempt.completedAt,
          },
          ...prev.history,
        ].slice(0, 50),
      };
    });
    notify(`Mock submitted! Earned +${earned} XP & wrong answers saved to Revision Notebook.`);
    if (state.user && !state.user.isDemo) {
      const uId = state.user.id;
      runCloudSync({ kind: 'mock', payload: attempt }, () => dbUpsertMockAttempt(uId, attempt));
    }
  };

  const login = async (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized.includes('@') || !password) {
      return { ok: false, error: 'Please enter a valid email and password.' };
    }
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email: normalized, password });
      if (error || !data.user) return { ok: false, error: error?.message ?? 'Invalid credentials' };
      const profile = await fetchVerifiedProfile(
        data.user.id,
        normalized,
        data.user.created_at,
        typeof data.user.user_metadata?.full_name === 'string' ? data.user.user_metadata.full_name : undefined
      );
      setState((prev) => ({ ...prev, user: profile }));
      await hydrateCloudAccount(profile.id, profile.role);
      notify(`Welcome back, ${profile.name}!`);
      return { ok: true };
    }

    return {
      ok: false,
      error:
        'Password login requires Supabase Auth (.env). No passwords are stored in localStorage. Use the passwordless Demo Preview buttons below when running offline.',
    };
  };

  const register = async (name: string, email: string, password: string, targetExam: ExamId) => {
    const normalized = email.trim().toLowerCase();
    if (!name.trim() || !normalized.includes('@') || password.length < 8) {
      return { ok: false, error: 'Please enter a valid name, email, and password (minimum 8 characters).' };
    }
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: normalized,
        password,
        options: { data: { full_name: name.trim(), target_exam: targetExam } },
      });
      if (error || !data.user) return { ok: false, error: error?.message ?? 'Registration failed' };

      // Handle email confirmation required (no session returned yet)
      if (!data.session) {
        notify('Account created! Please check your email to verify your account before signing in.', 'info');
        return { ok: true, needsVerification: true };
      }

      const profile = await fetchVerifiedProfile(
        data.user.id,
        normalized,
        data.user.created_at,
        name.trim()
      );
      setState((prev) => ({ ...prev, user: profile }));
      notify(`Account created! Welcome, ${profile.name}`);
      return { ok: true };
    }

    if (state.demoUsers.some((u) => u.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'A demo profile with this email already exists.' };
    }
    // Never store passwords in browser storage!
    const profile: UserProfile = {
      id: uid('user'),
      name: name.trim(),
      email: normalized,
      role: 'student',
      targetExam,
      joinedAt: new Date().toISOString(),
      isDemo: true,
    };
    setState((prev) => ({
      ...prev,
      demoUsers: [...prev.demoUsers, profile],
      user: profile,
    }));
    notify(`Welcome to BANKPREP, ${profile.name}! (Passwordless Local Demo Profile)`);
    return { ok: true };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setEntitlement(FREE_DEFAULT_ENTITLEMENT);
    setUserSubscriptions([]);
    setState((prev) => ({ ...prev, user: null }));
    notify('Signed out successfully', 'info');
  };

  const updateTargetExam = (examId: ExamId) => {
    setState((prev) => ({
      ...prev,
      user: prev.user ? { ...prev.user, targetExam: examId } : null,
    }));
    if (isSupabaseConfigured && supabase && state.user && !state.user.isDemo) {
      void supabase
        .from('profiles')
        .update({ target_exam: examId, updated_at: new Date().toISOString() })
        .eq('id', state.user.id);
    }
    notify('Target exam updated!');
  };

  const quickDemoLogin = (role: 'student' | 'admin') => {
    if (isSupabaseConfigured) {
      notify('Demo login is disabled when Supabase Auth is active.', 'error');
      return;
    }
    const profile = role === 'admin' ? { ...DEFAULT_DEMO_ADMIN } : { ...DEFAULT_DEMO_USER };
    setState((prev) => ({ ...prev, user: profile }));
    notify(`Previewing as ${role === 'admin' ? 'Admin Educator Sandbox' : 'Student'} (Local Demo Mode)`);
  };

  // Debounced automatic cloud sync for student progress snapshot when authenticated
  useEffect(() => {
    if (!canSyncCloud || !state.user) return;
    const uidVal = state.user.id;
    const timer = window.setTimeout(() => {
      runCloudSync(
        {
          kind: 'progress',
          payload: {
            completedTopics: state.completedTopics,
            bookmarkedQuestions: state.bookmarkedQuestions,
            roadmapChecks: state.roadmapChecks,
            recentTopics: state.recentTopics,
            dailyPlanChecks: state.dailyPlanChecks,
            reviewedVocabIds: state.reviewedVocabIds,
          },
        },
        () =>
          dbSaveUserProgress(uidVal, {
            completedTopics: state.completedTopics,
            bookmarkedQuestions: state.bookmarkedQuestions,
            roadmapChecks: state.roadmapChecks,
            recentTopics: state.recentTopics,
            dailyPlanChecks: state.dailyPlanChecks,
            reviewedVocabIds: state.reviewedVocabIds,
          })
      );
      runCloudSync(
        {
          kind: 'stats',
          payload: {
            xp: state.xp,
            weeklyXp: state.weeklyXp,
            studyStreak: state.studyStreak,
            lastStudyDate: state.lastStudyDate,
          },
        },
        () =>
          dbUpdateProfileStats(uidVal, {
            xp: state.xp,
            weeklyXp: state.weeklyXp,
            studyStreak: state.studyStreak,
            lastStudyDate: state.lastStudyDate,
          })
      );
    }, 600);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    canSyncCloud,
    state.completedTopics,
    state.bookmarkedQuestions,
    state.roadmapChecks,
    state.recentTopics,
    state.dailyPlanChecks,
    state.reviewedVocabIds,
    state.xp,
    state.weeklyXp,
    state.studyStreak,
  ]);

  // Admin CMS mutations (sync to Supabase when signed in as verified admin; RLS enforced server-side)
  const handleAdminSyncResult = (label: string, promise: Promise<{ ok: boolean; error?: string }>) => {
    if (!canSyncCloud) return;
    setSyncStatus('syncing');
    void promise.then((res) => {
      if (res.ok) setSyncStatus('synced');
      else {
        setSyncStatus('error');
        notify(`Cloud save failed (${label}): ${res.error ?? 'Permission denied'}`, 'error');
      }
    });
  };

  const upsertTopic = (topic: Topic) => {
    const withDate = { ...topic, lastUpdated: getTodayIsoDate(0) };
    setState((prev) => {
      const exists = prev.topics.some((t) => t.id === withDate.id);
      return {
        ...prev,
        topics: exists ? prev.topics.map((t) => (t.id === withDate.id ? withDate : t)) : [withDate, ...prev.topics],
      };
    });
    handleAdminSyncResult('topic', dbUpsertTopic(withDate));
    notify(`Saved topic "${topic.title}"`);
  };

  const deleteTopic = (topicId: string) => {
    setState((prev) => ({
      ...prev,
      topics: prev.topics.filter((t) => t.id !== topicId),
      completedTopics: prev.completedTopics.filter((id) => id !== topicId),
    }));
    handleAdminSyncResult('delete topic', dbDeleteTopic(topicId));
    notify('Topic deleted', 'info');
  };

  const upsertQuestion = (question: Question) => {
    const withDate = { ...question, lastUpdated: getTodayIsoDate(0) };
    setState((prev) => {
      const exists = prev.questions.some((q) => q.id === withDate.id);
      return {
        ...prev,
        questions: exists
          ? prev.questions.map((q) => (q.id === withDate.id ? withDate : q))
          : [withDate, ...prev.questions],
      };
    });
    handleAdminSyncResult('question', dbUpsertQuestion(withDate));
    notify(question.source === 'Verified PYQ' ? 'Verified PYQ saved!' : 'Practice question saved');
  };

  const deleteQuestion = (questionId: string) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== questionId),
      bookmarkedQuestions: prev.bookmarkedQuestions.filter((id) => id !== questionId),
      wrongQuestions: prev.wrongQuestions.filter((w) => w.questionId !== questionId),
    }));
    handleAdminSyncResult('delete question', dbDeleteQuestion(questionId));
    notify('Question deleted', 'info');
  };

  const upsertMockTest = (mock: MockTest) => {
    const withDate = { ...mock, lastUpdated: getTodayIsoDate(0) };
    setState((prev) => {
      const exists = prev.mockTests.some((m) => m.id === withDate.id);
      return {
        ...prev,
        mockTests: exists
          ? prev.mockTests.map((m) => (m.id === withDate.id ? withDate : m))
          : [withDate, ...prev.mockTests],
      };
    });
    handleAdminSyncResult('mock test', dbUpsertMockTest(withDate));
    notify(`Saved mock test "${mock.title}"`);
  };

  const archiveMockTest = (mockId: string, archived = true) => {
    setState((prev) => ({
      ...prev,
      mockTests: prev.mockTests.map((m) =>
        m.id === mockId ? { ...m, isArchived: archived, lastUpdated: getTodayIsoDate(0) } : m
      ),
    }));
    handleAdminSyncResult('archive mock', dbArchiveMockTest(mockId, archived));
    notify(archived ? 'Mock test archived (attempt history preserved)' : 'Mock test restored', 'info');
  };

  // Preserved as soft-archive alias so historical mockAttempts are never lost
  const deleteMockTest = (mockId: string) => {
    archiveMockTest(mockId, true);
  };

  const upsertYouTube = (item: YouTubeResource) => {
    const withDate = { ...item, lastUpdated: getTodayIsoDate(0) };
    setState((prev) => {
      const exists = prev.youtubeResources.some((y) => y.id === withDate.id);
      return {
        ...prev,
        youtubeResources: exists
          ? prev.youtubeResources.map((y) => (y.id === withDate.id ? withDate : y))
          : [withDate, ...prev.youtubeResources],
      };
    });
    handleAdminSyncResult('youtube', dbUpsertYouTube(withDate));
    notify('YouTube resource saved');
  };

  const deleteYouTube = (id: string) => {
    setState((prev) => ({
      ...prev,
      youtubeResources: prev.youtubeResources.filter((y) => y.id !== id),
    }));
    handleAdminSyncResult('delete youtube', dbDeleteYouTube(id));
    notify('YouTube resource removed', 'info');
  };

  const upsertCurrentAffairs = (item: CurrentAffairsItem) => {
    setState((prev) => {
      const exists = prev.currentAffairs.some((c) => c.id === item.id);
      return {
        ...prev,
        currentAffairs: exists
          ? prev.currentAffairs.map((c) => (c.id === item.id ? item : c))
          : [item, ...prev.currentAffairs],
      };
    });
    handleAdminSyncResult('current affairs', dbUpsertCurrentAffairs(item));
    notify('Current affairs briefing saved');
  };

  const deleteCurrentAffairs = (id: string) => {
    setState((prev) => ({
      ...prev,
      currentAffairs: prev.currentAffairs.filter((c) => c.id !== id),
    }));
    handleAdminSyncResult('delete current affairs', dbDeleteCurrentAffairs(id));
    notify('Briefing deleted', 'info');
  };

  const upsertLibraryPdf = (item: LibraryPdfResource) => {
    setState((prev) => {
      const exists = prev.libraryPdfs.some((p) => p.id === item.id);
      return {
        ...prev,
        libraryPdfs: exists
          ? prev.libraryPdfs.map((p) => (p.id === item.id ? item : p))
          : [item, ...prev.libraryPdfs],
      };
    });
    handleAdminSyncResult('pdf resource', dbUpsertPdf(item));
    notify(`Saved PDF resource "${item.title}"`);
  };

  const deleteLibraryPdf = (id: string) => {
    setState((prev) => ({
      ...prev,
      libraryPdfs: prev.libraryPdfs.filter((p) => p.id !== id),
    }));
    handleAdminSyncResult('delete pdf', dbDeletePdf(id));
    notify('PDF resource removed', 'info');
  };

  const upsertExamSchedule = (item: ExamScheduleConfig) => {
    setState((prev) => ({
      ...prev,
      examSchedules: prev.examSchedules.map((s) => (s.examId === item.examId ? item : s)),
    }));
    handleAdminSyncResult('exam schedule', dbUpsertExamSchedule(item));
    notify(`Updated ${item.examName} exam schedule!`);
  };

  const resetDemoData = () => {
    setState(createInitialState());
    notify('Demo data restored to defaults', 'info');
  };

  const unlockedBadgeIds = useMemo(() => {
    const ids: string[] = [];
    if (state.completedTopics.length >= 1) ids.push('first-step');
    if (state.completedTopics.length >= 10) ids.push('topic-master-10');
    if (state.studyStreak >= 3) ids.push('streak-3');
    if (state.studyStreak >= 7) ids.push('streak-7');
    if (state.mockAttempts.length >= 1) ids.push('mock-starter');
    const hit80 =
      state.mockAttempts.some((m) => m.accuracy >= 80) ||
      state.quizAttempts.some((q) => q.total >= 3 && q.accuracy >= 80);
    if (hit80) ids.push('sharp-shooter');
    if (state.revisionTasks.filter((r) => r.completed).length >= 3) ids.push('revision-pro');
    if (state.xp >= 500) ids.push('xp-500');
    return ids;
  }, [state.completedTopics.length, state.studyStreak, state.mockAttempts, state.quizAttempts, state.revisionTasks, state.xp]);

  const registeredStudents = useMemo<UserProfile[]>(
    () => (isSupabaseConfigured && cloudStudents ? cloudStudents : state.demoUsers),
    [cloudStudents, state.demoUsers]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      topics: state.topics,
      questions: state.questions,
      mockTests: state.mockTests,
      youtubeResources: state.youtubeResources,
      currentAffairs: state.currentAffairs,
      libraryPdfs: state.libraryPdfs,
      examSchedules: state.examSchedules,
      completedTopics: state.completedTopics,
      bookmarkedQuestions: state.bookmarkedQuestions,
      roadmapChecks: state.roadmapChecks,
      recentTopics: state.recentTopics,
      dailyPlanChecks: state.dailyPlanChecks,
      mockAttempts: state.mockAttempts,
      quizAttempts: state.quizAttempts,
      wrongQuestions: state.wrongQuestions,
      revisionTasks: state.revisionTasks,
      reviewedVocabIds: state.reviewedVocabIds,
      xp: state.xp,
      weeklyXp: state.weeklyXp,
      unlockedBadgeIds,
      studyStreak: state.studyStreak,
      user: state.user,
      authLoading,
      syncStatus,
      pendingSyncCount,
      hasUnmigratedLocalData,
      registeredStudents,
      history: state.history,
      isSupabaseMode: isSupabaseConfigured,
      migrateLocalDataNow,
      syncNow,
      toasts,
      dismissToast,
      notify,
      toggleTopicComplete,
      toggleBookmark,
      toggleRoadmapCheck,
      recordQuizAttempt,
      recordMockAttempt,
      recordWrongQuestion,
      resolveWrongQuestion,
      updateWrongNote,
      removeWrongQuestion,
      toggleRevisionTask,
      addCustomRevisionTask,
      deleteRevisionTask,
      markVocabReviewed,
      recordTopicVisit,
      toggleDailyPlanTask,
      awardXp,
      awardXpOnce,
      fetchLeaderboard,
      login,
      register,
      logout,
      updateTargetExam,
      quickDemoLogin,
      upsertTopic,
      deleteTopic,
      upsertQuestion,
      deleteQuestion,
      upsertMockTest,
      archiveMockTest,
      deleteMockTest,
      upsertYouTube,
      deleteYouTube,
      upsertCurrentAffairs,
      deleteCurrentAffairs,
      upsertLibraryPdf,
      deleteLibraryPdf,
      upsertExamSchedule,
      resetDemoData,
      subscriptionPlans,
      entitlement,
      entitlementLoading,
      entitlementError,
      userSubscriptions,
      refreshEntitlement,
      upsertSubscriptionPlan,
    }),
    [
      state,
      toasts,
      authLoading,
      syncStatus,
      pendingSyncCount,
      hasUnmigratedLocalData,
      unlockedBadgeIds,
      registeredStudents,
      subscriptionPlans,
      entitlement,
      entitlementLoading,
      entitlementError,
      userSubscriptions,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
