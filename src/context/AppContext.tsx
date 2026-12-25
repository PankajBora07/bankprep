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
  Topic,
  UserProfile,
  WrongQuestionEntry,
  YouTubeResource,
} from '../types';
import { ALL_TOPICS } from '../data/topics';
import { INITIAL_QUESTIONS } from '../data/questions';
import { INITIAL_MOCK_TESTS } from '../data/mocks';
import { INITIAL_YOUTUBE_RESOURCES } from '../data/youtube';
import { INITIAL_CURRENT_AFFAIRS } from '../data/currentAffairs';
import { INITIAL_LIBRARY_PDFS } from '../data/library';
import { INITIAL_EXAM_SCHEDULES } from '../data/examSchedules';
import { XP_REWARDS } from '../data/gamification';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { uid } from '../lib/utils';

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
  demoUsers: Array<UserProfile & { password: string }>;
  history: LearningHistoryItem[];
}

const DEFAULT_DEMO_USER: UserProfile & { password: string } = {
  id: 'demo-student-1',
  name: 'Aarav Sharma',
  email: 'student@bankprep.in',
  password: 'demo',
  role: 'student',
  targetExam: 'ibps-po',
  joinedAt: new Date().toISOString(),
  isDemo: true,
};

const DEFAULT_DEMO_ADMIN: UserProfile & { password: string } = {
  id: 'demo-admin-1',
  name: 'BANKPREP Educator',
  email: 'admin@bankprep.in',
  password: 'admin',
  role: 'admin',
  targetExam: 'sbi-po',
  joinedAt: new Date().toISOString(),
  isDemo: true,
};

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
      demoUsers: parsed.demoUsers && parsed.demoUsers.length > 0 ? parsed.demoUsers : base.demoUsers,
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
  registeredStudents: UserProfile[];
  history: LearningHistoryItem[];
  isSupabaseMode: boolean;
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

  // Auth Actions
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (name: string, email: string, password: string, targetExam: ExamId) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateTargetExam: (examId: ExamId) => void;
  quickDemoLogin: (role: 'student' | 'admin') => void;

  // Admin CMS Actions
  upsertTopic: (topic: Topic) => void;
  deleteTopic: (topicId: string) => void;
  upsertQuestion: (question: Question) => void;
  deleteQuestion: (questionId: string) => void;
  upsertMockTest: (mock: MockTest) => void;
  deleteMockTest: (mockId: string) => void;
  upsertYouTube: (item: YouTubeResource) => void;
  deleteYouTube: (id: string) => void;
  upsertCurrentAffairs: (item: CurrentAffairsItem) => void;
  deleteCurrentAffairs: (id: string) => void;
  upsertLibraryPdf: (item: LibraryPdfResource) => void;
  deleteLibraryPdf: (id: string) => void;
  upsertExamSchedule: (item: ExamScheduleConfig) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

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
      xp: prev.xp + amount,
      weeklyXp: prev.weeklyXp + amount,
    }));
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
        xp: exists ? prev.xp : prev.xp + XP_REWARDS.TOPIC_COMPLETE,
        weeklyXp: exists ? prev.weeklyXp : prev.weeklyXp + XP_REWARDS.TOPIC_COMPLETE,
        ...streak,
        history,
      };
    });
    notify(
      already
        ? 'Topic marked as pending'
        : `Completed "${topic?.title ?? 'Topic'}" (+${XP_REWARDS.TOPIC_COMPLETE} XP) & scheduled 1/3/7-day revision!`,
      already ? 'info' : 'success'
    );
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
    setState((prev) => {
      const existing = prev.wrongQuestions.find((w) => w.questionId === questionId);
      const next = existing
        ? prev.wrongQuestions.map((w) =>
            w.questionId === questionId
              ? {
                  ...w,
                  lastWrongAt: new Date().toISOString(),
                  wrongCount: w.wrongCount + 1,
                  selectedIndex,
                  resolved: false,
                }
              : w
          )
        : [
            {
              questionId,
              lastWrongAt: new Date().toISOString(),
              wrongCount: 1,
              selectedIndex,
              resolved: false,
            },
            ...prev.wrongQuestions,
          ];
      return { ...prev, wrongQuestions: next.slice(0, 100) };
    });
  };

  const resolveWrongQuestion = (questionId: string) => {
    setState((prev) => ({
      ...prev,
      wrongQuestions: prev.wrongQuestions.map((w) =>
        w.questionId === questionId ? { ...w, resolved: !w.resolved } : w
      ),
      xp: prev.xp + 15,
      weeklyXp: prev.weeklyXp + 15,
    }));
    notify('Wrong question notebook updated!');
  };

  const updateWrongNote = (questionId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      wrongQuestions: prev.wrongQuestions.map((w) =>
        w.questionId === questionId ? { ...w, note } : w
      ),
    }));
    notify('Revision note saved', 'info');
  };

  const removeWrongQuestion = (questionId: string) => {
    setState((prev) => ({
      ...prev,
      wrongQuestions: prev.wrongQuestions.filter((w) => w.questionId !== questionId),
    }));
    notify('Removed from wrong question notebook', 'info');
  };

  const toggleRevisionTask = (taskId: string) => {
    const task = state.revisionTasks.find((r) => r.id === taskId);
    const markingDone = task ? !task.completed : false;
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
    if (markingDone) notify(`Revision complete! +${XP_REWARDS.REVISION_DONE} XP`);
  };

  const addCustomRevisionTask = (title: string, subjectId: SubjectId, intervalDays: 1 | 3 | 7) => {
    setState((prev) => ({
      ...prev,
      revisionTasks: [
        {
          id: uid('rev'),
          title,
          subjectId,
          intervalDays,
          dueDate: getTodayIsoDate(intervalDays),
          completed: false,
          createdAt: new Date().toISOString(),
        },
        ...prev.revisionTasks,
      ],
    }));
    notify(`Scheduled ${intervalDays}-day revision for "${title}"`);
  };

  const deleteRevisionTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      revisionTasks: prev.revisionTasks.filter((r) => r.id !== taskId),
    }));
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
  };

  const login = async (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email: normalized, password });
      if (error || !data.user) return { ok: false, error: error?.message ?? 'Invalid credentials' };
      const profile: UserProfile = {
        id: data.user.id,
        name: (data.user.user_metadata?.full_name as string) || normalized.split('@')[0],
        email: normalized,
        role: (data.user.user_metadata?.role as 'student' | 'admin') || 'student',
        targetExam: ((data.user.user_metadata?.target_exam as ExamId) || 'ibps-po'),
        joinedAt: data.user.created_at,
        isDemo: false,
      };
      setState((prev) => ({ ...prev, user: profile }));
      notify(`Welcome back, ${profile.name}!`);
      return { ok: true };
    }

    const found = state.demoUsers.find(
      (u) => u.email.toLowerCase() === normalized && u.password === password
    );
    if (!found) {
      return {
        ok: false,
        error: 'Invalid demo credentials. Try student@bankprep.in / demo or admin@bankprep.in / admin (or register a new account).',
      };
    }
    const { password: _, ...profile } = found;
    setState((prev) => ({ ...prev, user: profile }));
    notify(`Signed in as ${profile.name} (Local Demo Mode)`);
    return { ok: true };
  };

  const register = async (name: string, email: string, password: string, targetExam: ExamId) => {
    const normalized = email.trim().toLowerCase();
    if (!name.trim() || !normalized.includes('@') || password.length < 4) {
      return { ok: false, error: 'Please enter a valid name, email, and password (min 4 characters).' };
    }
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: normalized,
        password,
        options: { data: { full_name: name.trim(), target_exam: targetExam, role: 'student' } },
      });
      if (error || !data.user) return { ok: false, error: error?.message ?? 'Registration failed' };
      const profile: UserProfile = {
        id: data.user.id,
        name: name.trim(),
        email: normalized,
        role: 'student',
        targetExam,
        joinedAt: data.user.created_at,
        isDemo: false,
      };
      setState((prev) => ({ ...prev, user: profile }));
      notify(`Account created! Welcome, ${profile.name}`);
      return { ok: true };
    }

    if (state.demoUsers.some((u) => u.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'An account with this email already exists in Demo Mode.' };
    }
    const newUser: UserProfile & { password: string } = {
      id: uid('user'),
      name: name.trim(),
      email: normalized,
      password,
      role: 'student',
      targetExam,
      joinedAt: new Date().toISOString(),
      isDemo: true,
    };
    const { password: _, ...profile } = newUser;
    setState((prev) => ({
      ...prev,
      demoUsers: [...prev.demoUsers, newUser],
      user: profile,
    }));
    notify(`Welcome to BANKPREP, ${profile.name}!`);
    return { ok: true };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setState((prev) => ({ ...prev, user: null }));
    notify('Signed out successfully', 'info');
  };

  const updateTargetExam = (examId: ExamId) => {
    setState((prev) => ({
      ...prev,
      user: prev.user ? { ...prev.user, targetExam: examId } : null,
    }));
    notify('Target exam updated!');
  };

  const quickDemoLogin = (role: 'student' | 'admin') => {
    const template = role === 'admin' ? DEFAULT_DEMO_ADMIN : DEFAULT_DEMO_USER;
    const { password: _, ...profile } = template;
    setState((prev) => ({ ...prev, user: profile }));
    notify(`Logged in as ${role === 'admin' ? 'Admin Educator' : 'Student'} (Demo Mode)`);
  };

  // Admin CMS mutations
  const upsertTopic = (topic: Topic) => {
    const withDate = { ...topic, lastUpdated: getTodayIsoDate(0) };
    setState((prev) => {
      const exists = prev.topics.some((t) => t.id === withDate.id);
      return {
        ...prev,
        topics: exists ? prev.topics.map((t) => (t.id === withDate.id ? withDate : t)) : [withDate, ...prev.topics],
      };
    });
    notify(`Saved topic "${topic.title}"`);
  };

  const deleteTopic = (topicId: string) => {
    setState((prev) => ({
      ...prev,
      topics: prev.topics.filter((t) => t.id !== topicId),
      completedTopics: prev.completedTopics.filter((id) => id !== topicId),
    }));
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
    notify(question.source === 'Verified PYQ' ? 'Verified PYQ saved!' : 'Practice question saved');
  };

  const deleteQuestion = (questionId: string) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== questionId),
      bookmarkedQuestions: prev.bookmarkedQuestions.filter((id) => id !== questionId),
      wrongQuestions: prev.wrongQuestions.filter((w) => w.questionId !== questionId),
    }));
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
    notify(`Saved mock test "${mock.title}"`);
  };

  const deleteMockTest = (mockId: string) => {
    setState((prev) => ({
      ...prev,
      mockTests: prev.mockTests.filter((m) => m.id !== mockId),
    }));
    notify('Mock test deleted', 'info');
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
    notify('YouTube resource saved');
  };

  const deleteYouTube = (id: string) => {
    setState((prev) => ({
      ...prev,
      youtubeResources: prev.youtubeResources.filter((y) => y.id !== id),
    }));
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
    notify('Current affairs briefing saved');
  };

  const deleteCurrentAffairs = (id: string) => {
    setState((prev) => ({
      ...prev,
      currentAffairs: prev.currentAffairs.filter((c) => c.id !== id),
    }));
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
    notify(`Saved PDF resource "${item.title}"`);
  };

  const deleteLibraryPdf = (id: string) => {
    setState((prev) => ({
      ...prev,
      libraryPdfs: prev.libraryPdfs.filter((p) => p.id !== id),
    }));
    notify('PDF resource removed', 'info');
  };

  const upsertExamSchedule = (item: ExamScheduleConfig) => {
    setState((prev) => ({
      ...prev,
      examSchedules: prev.examSchedules.map((s) => (s.examId === item.examId ? item : s)),
    }));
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
    () => state.demoUsers.map(({ password: _, ...profile }) => profile),
    [state.demoUsers]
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
      registeredStudents,
      history: state.history,
      isSupabaseMode: isSupabaseConfigured,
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
      deleteMockTest,
      upsertYouTube,
      deleteYouTube,
      upsertCurrentAffairs,
      deleteCurrentAffairs,
      upsertLibraryPdf,
      deleteLibraryPdf,
      upsertExamSchedule,
      resetDemoData,
    }),
    [state, toasts, unlockedBadgeIds, registeredStudents]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
