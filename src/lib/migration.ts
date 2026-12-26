import {
  LearningHistoryItem,
  MockAttempt,
  QuizAttempt,
  RevisionTask,
  SubjectId,
  Topic,
  WrongQuestionEntry,
} from '../types';
import {
  dbSaveUserProgress,
  dbUpdateProfileStats,
  dbUpsertHistoryItem,
  dbUpsertMockAttempt,
  dbUpsertQuizAttempt,
  dbUpsertRevisionTask,
  dbUpsertTopicCompletion,
  dbUpsertWrongQuestion,
} from './db';

const MIGRATION_KEY_PREFIX = 'bankprep_migrated_for_';
const SYNC_QUEUE_KEY = 'bankprep_sync_queue_v1';

export interface LocalProgressPayload {
  completedTopics: string[];
  bookmarkedQuestions: string[];
  roadmapChecks: Record<string, boolean>;
  recentTopics: Array<{ topicId: string; visitedAt: string }>;
  dailyPlanChecks: Record<string, boolean>;
  reviewedVocabIds: string[];
  mockAttempts: MockAttempt[];
  quizAttempts: QuizAttempt[];
  wrongQuestions: WrongQuestionEntry[];
  revisionTasks: RevisionTask[];
  history: LearningHistoryItem[];
  xp: number;
  weeklyXp: number;
  studyStreak: number;
  lastStudyDate: string;
  topics: Topic[];
}

export interface MigrationSummary {
  ok: boolean;
  migratedCounts: {
    completedTopics: number;
    quizAttempts: number;
    mockAttempts: number;
    wrongQuestions: number;
    revisionTasks: number;
    historyItems: number;
  };
  errors: string[];
}

export function isLocalMigratedForUser(userId: string): boolean {
  try {
    return Boolean(localStorage.getItem(`${MIGRATION_KEY_PREFIX}${userId}`));
  } catch {
    return false;
  }
}

export function markLocalMigratedForUser(userId: string): void {
  try {
    localStorage.setItem(`${MIGRATION_KEY_PREFIX}${userId}`, new Date().toISOString());
  } catch {
    // ignore storage errors
  }
}

/**
 * Pure deduplication helper (exported for automated unit tests).
 * Guarantees zero duplicate IDs when merging local & cloud arrays.
 */
export function mergeUniqueById<T extends { id: string }>(cloud: T[], local: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of cloud) map.set(item.id, item);
  for (const item of local) {
    if (!map.has(item.id)) map.set(item.id, item);
  }
  return Array.from(map.values());
}

/**
 * Non-destructive, idempotent migration from localStorage into Supabase.
 * - Never deletes localStorage data.
 * - Uses UPSERT to prevent duplicate records.
 * - Records completion marker per userId only after zero fatal errors.
 */
export async function migrateLocalProgressToSupabase(
  userId: string,
  localData: LocalProgressPayload
): Promise<MigrationSummary> {
  const errors: string[] = [];

  // 1. User progress JSON/arrays
  const progRes = await dbSaveUserProgress(userId, {
    completedTopics: Array.from(new Set(localData.completedTopics)),
    bookmarkedQuestions: Array.from(new Set(localData.bookmarkedQuestions)),
    roadmapChecks: localData.roadmapChecks,
    recentTopics: localData.recentTopics,
    dailyPlanChecks: localData.dailyPlanChecks,
    reviewedVocabIds: Array.from(new Set(localData.reviewedVocabIds)),
  });
  if (!progRes.ok && progRes.error) errors.push(`progress: ${progRes.error}`);

  // 2. Profile XP & streak stats
  const profRes = await dbUpdateProfileStats(userId, {
    xp: localData.xp,
    weeklyXp: localData.weeklyXp,
    studyStreak: localData.studyStreak,
    lastStudyDate: localData.lastStudyDate,
  });
  if (!profRes.ok && profRes.error) errors.push(`profile stats: ${profRes.error}`);

  // 3. Normalized topic completions
  let completedTopicsCount = 0;
  for (const topicId of Array.from(new Set(localData.completedTopics))) {
    const topic = localData.topics.find((t) => t.id === topicId);
    const subjectId: SubjectId = topic?.subjectId ?? 'quant';
    const res = await dbUpsertTopicCompletion(userId, topicId, subjectId);
    if (res.ok) completedTopicsCount++;
    else if (res.error) errors.push(`topic(${topicId}): ${res.error}`);
  }

  // 4. Quiz attempts (skip synthetic seed-* rows so demo samples don't pollute real cloud history)
  const realQuizzes = localData.quizAttempts.filter((q) => !q.id.startsWith('seed-'));
  let quizCount = 0;
  for (const q of realQuizzes) {
    const res = await dbUpsertQuizAttempt(userId, q);
    if (res.ok) quizCount++;
    else if (res.error) errors.push(`quiz(${q.id}): ${res.error}`);
  }

  // 5. Mock attempts (skip synthetic seed-* rows)
  const realMocks = localData.mockAttempts.filter((m) => !m.id.startsWith('seed-'));
  let mockCount = 0;
  for (const m of realMocks) {
    const res = await dbUpsertMockAttempt(userId, m);
    if (res.ok) mockCount++;
    else if (res.error) errors.push(`mock(${m.id}): ${res.error}`);
  }

  // 6. Wrong question notebook
  let wrongCount = 0;
  for (const w of localData.wrongQuestions) {
    const res = await dbUpsertWrongQuestion(userId, w);
    if (res.ok) wrongCount++;
    else if (res.error) errors.push(`wrong(${w.questionId}): ${res.error}`);
  }

  // 7. Revision tasks
  let revCount = 0;
  for (const r of localData.revisionTasks.filter((t) => !t.id.startsWith('rev-seed-'))) {
    const res = await dbUpsertRevisionTask(userId, r);
    if (res.ok) revCount++;
    else if (res.error) errors.push(`revision(${r.id}): ${res.error}`);
  }

  // 8. History items
  let histCount = 0;
  for (const h of localData.history.filter((item) => !item.id.startsWith('h-'))) {
    const res = await dbUpsertHistoryItem(userId, h);
    if (res.ok) histCount++;
    else if (res.error) errors.push(`history(${h.id}): ${res.error}`);
  }

  const ok = errors.length === 0;
  if (ok) markLocalMigratedForUser(userId);

  return {
    ok,
    migratedCounts: {
      completedTopics: completedTopicsCount,
      quizAttempts: quizCount,
      mockAttempts: mockCount,
      wrongQuestions: wrongCount,
      revisionTasks: revCount,
      historyItems: histCount,
    },
    errors,
  };
}

/* ============================================================
 * OFFLINE RETRY QUEUE (survives page refresh & reconnects)
 * ============================================================ */

export interface QueuedSyncOp {
  id: string;
  kind:
    | 'progress'
    | 'stats'
    | 'topic_complete'
    | 'topic_uncomplete'
    | 'quiz'
    | 'mock'
    | 'wrong'
    | 'revision'
    | 'history';
  payload: unknown;
  createdAt: string;
}

export function loadSyncQueue(): QueuedSyncOp[] {
  try {
    const raw = localStorage.getItem(SYNC_QUEUE_KEY);
    return raw ? (JSON.parse(raw) as QueuedSyncOp[]) : [];
  } catch {
    return [];
  }
}

export function saveSyncQueue(ops: QueuedSyncOp[]): void {
  try {
    localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(ops.slice(-50)));
  } catch {
    // ignore storage errors
  }
}

export function enqueueSyncOp(op: Omit<QueuedSyncOp, 'id' | 'createdAt'>): QueuedSyncOp[] {
  const existing = loadSyncQueue();
  const next: QueuedSyncOp[] = [
    ...existing,
    {
      ...op,
      id: `sync_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    },
  ];
  saveSyncQueue(next);
  return next;
}
