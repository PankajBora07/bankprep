import { supabase } from './supabase';
import type { LeaderboardEntry } from './analytics';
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
  SubscriptionAuditLog,
  SubscriptionPlan,
  SubscriptionStatus,
  SubscriptionTier,
  Topic,
  UserEntitlement,
  UserProfile,
  UserSubscription,
  WrongQuestionEntry,
  YouTubeResource,
} from '../types';

export interface DbResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export interface CatalogSnapshot {
  topics: Topic[];
  questions: Question[];
  mockTests: MockTest[];
  youtubeResources: YouTubeResource[];
  currentAffairs: CurrentAffairsItem[];
  libraryPdfs: LibraryPdfResource[];
  examSchedules: ExamScheduleConfig[];
}

export interface UserDataSnapshot {
  profile: UserProfile | null;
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
  unlockedBadges: string[];
  history: LearningHistoryItem[];
  xp: number;
  weeklyXp: number;
  studyStreak: number;
  lastStudyDate: string;
}

/* ============================================================
 * PURE ROW MAPPERS (exported for deterministic unit testing)
 * ============================================================ */

export function mapTopicToRow(topic: Topic) {
  return {
    id: topic.id,
    subject_id: topic.subjectId,
    title: topic.title,
    slug: topic.slug,
    description: topic.description,
    weightage: topic.weightage,
    estimated_hours: topic.estimatedHours,
    exams: topic.exams,
    content_json: {
      levelTag: topic.levelTag,
      englishExplanation: topic.englishExplanation,
      hinglishExplanation: topic.hinglishExplanation,
      beginnerToAdvanced: topic.beginnerToAdvanced,
      formulas: topic.formulas,
      solvedExamples: topic.solvedExamples,
      shortTricks: topic.shortTricks,
      importantPoints: topic.importantPoints,
      pyqGuidance: topic.pyqGuidance,
      lastUpdated: topic.lastUpdated,
    },
    updated_at: new Date().toISOString(),
  };
}

export function mapTopicFromRow(row: Record<string, unknown>): Topic {
  const c = (row.content_json as Record<string, unknown>) ?? {};
  return {
    id: String(row.id),
    subjectId: (row.subject_id as SubjectId) ?? 'quant',
    title: String(row.title ?? ''),
    slug: String(row.slug ?? row.id),
    description: String(row.description ?? ''),
    weightage: (row.weightage as Topic['weightage']) ?? 'Medium',
    estimatedHours: Number(row.estimated_hours ?? 3),
    exams: Array.isArray(row.exams) ? (row.exams as ExamId[]) : [],
    levelTag: String(c.levelTag ?? 'Core'),
    englishExplanation: Array.isArray(c.englishExplanation) ? (c.englishExplanation as string[]) : [],
    hinglishExplanation: Array.isArray(c.hinglishExplanation) ? (c.hinglishExplanation as string[]) : [],
    beginnerToAdvanced: Array.isArray(c.beginnerToAdvanced)
      ? (c.beginnerToAdvanced as Topic['beginnerToAdvanced'])
      : [],
    formulas: Array.isArray(c.formulas) ? (c.formulas as Topic['formulas']) : [],
    solvedExamples: Array.isArray(c.solvedExamples) ? (c.solvedExamples as Topic['solvedExamples']) : [],
    shortTricks: Array.isArray(c.shortTricks) ? (c.shortTricks as string[]) : [],
    importantPoints: Array.isArray(c.importantPoints) ? (c.importantPoints as string[]) : [],
    pyqGuidance: String(c.pyqGuidance ?? ''),
    lastUpdated: typeof row.updated_at === 'string' ? row.updated_at.slice(0, 10) : undefined,
  };
}

export function mapQuestionToRow(q: Question) {
  return {
    id: q.id,
    subject_id: q.subjectId,
    topic_id: q.topicId || null,
    difficulty: q.difficulty,
    source: q.source,
    pyq_label: q.pyqLabel ?? null,
    pyq_year: q.pyqYear ?? null,
    exams: q.exams ?? [],
    question: q.question,
    options: q.options,
    correct_index: q.correctIndex,
    explanation: q.explanation,
    shortcut: q.shortcut ?? null,
    stimulus_id: q.stimulusId ?? null,
    stimulus_title: q.stimulusTitle ?? null,
    stimulus_text: q.stimulusText ?? null,
    last_updated: q.lastUpdated ?? new Date().toISOString().slice(0, 10),
  };
}

export function mapQuestionFromRow(row: Record<string, unknown>, topicTitleMap: Map<string, string>): Question {
  const opts = Array.isArray(row.options) ? row.options.slice(0, 4).map(String) : ['', '', '', ''];
  while (opts.length < 4) opts.push('');
  const topicId = String(row.topic_id ?? '');
  return {
    id: String(row.id),
    subjectId: (row.subject_id as SubjectId) ?? 'quant',
    topicId,
    topicTitle: topicTitleMap.get(topicId) ?? 'General',
    difficulty: (row.difficulty as Question['difficulty']) ?? 'Medium',
    source: (row.source as Question['source']) ?? 'Original Practice',
    pyqLabel: row.pyq_label ? String(row.pyq_label) : undefined,
    pyqYear: typeof row.pyq_year === 'number' ? row.pyq_year : undefined,
    exams: Array.isArray(row.exams) ? (row.exams as ExamId[]) : [],
    question: String(row.question ?? ''),
    options: opts as [string, string, string, string],
    correctIndex: Number(row.correct_index ?? 0),
    explanation: String(row.explanation ?? ''),
    shortcut: row.shortcut ? String(row.shortcut) : undefined,
    stimulusId: row.stimulus_id ? String(row.stimulus_id) : undefined,
    stimulusTitle: row.stimulus_title ? String(row.stimulus_title) : undefined,
    stimulusText: row.stimulus_text ? String(row.stimulus_text) : undefined,
    lastUpdated: row.last_updated ? String(row.last_updated).slice(0, 10) : undefined,
  };
}

export function mapMockAttemptToRow(userId: string, a: MockAttempt) {
  return {
    id: a.id,
    user_id: userId,
    mock_id: a.mockId,
    mock_title: a.mockTitle,
    exam_name: a.examName,
    stage: a.stage,
    score: a.score,
    max_score: a.maxScore,
    correct: a.correct,
    wrong: a.wrong,
    unattempted: a.unattempted,
    accuracy: a.accuracy,
    time_taken_seconds: a.timeTakenSeconds,
    total_duration_seconds: a.totalDurationSeconds,
    avg_time_per_question: a.avgTimePerQuestion ?? null,
    answers: a.answers,
    question_times: a.questionTimes ?? {},
    marked_for_review: a.markedForReview,
    section_breakdown: a.sectionBreakdown,
    completed_at: a.completedAt,
  };
}

export function mapQuizAttemptToRow(userId: string, q: QuizAttempt) {
  return {
    id: q.id,
    user_id: userId,
    mode: q.mode,
    label: q.label,
    subject_id: q.subjectId ?? null,
    topic_id: q.topicId ?? null,
    total: q.total,
    correct: q.correct,
    wrong: q.wrong,
    accuracy: q.accuracy,
    avg_seconds: q.avgSeconds ?? null,
    created_at: q.date,
  };
}

/* ============================================================
 * PUBLIC CATALOG FETCH
 * ============================================================ */

export async function fetchCatalog(): Promise<DbResult<Partial<CatalogSnapshot>>> {
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' };
  try {
    const [topicsRes, qRes, mRes, ytRes, caRes, pdfRes, esRes] = await Promise.all([
      supabase.from('topics').select('*'),
      supabase.from('questions').select('*'),
      supabase.from('mock_tests').select('*'),
      supabase.from('youtube_resources').select('*'),
      supabase.from('current_affairs').select('*').order('updated_at', { ascending: false }),
      supabase.from('pdf_resources').select('*'),
      supabase.from('exam_schedules').select('*'),
    ]);

    const firstErr = [topicsRes, qRes, mRes, ytRes, caRes, pdfRes, esRes].find((r) => r.error)?.error;
    if (firstErr) return { ok: false, error: firstErr.message };

    const topics = (topicsRes.data ?? []).map((r) => mapTopicFromRow(r as Record<string, unknown>));
    const topicTitleMap = new Map(topics.map((t) => [t.id, t.title]));

    const questions = (qRes.data ?? []).map((r) => mapQuestionFromRow(r as Record<string, unknown>, topicTitleMap));

    const mockTests: MockTest[] = (mRes.data ?? []).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      examId: r.exam_id as ExamId,
      examName: String(r.exam_id ?? '').toUpperCase().replace(/-/g, ' '),
      stage: (r.stage as MockTest['stage']) ?? 'Prelims',
      title: String(r.title ?? ''),
      description: String(r.description ?? ''),
      durationMinutes: Number(r.duration_minutes ?? 15),
      sectionalTiming: Boolean(r.sectional_timing),
      marksPerCorrect: Number(r.marks_per_correct ?? 1),
      negativeMark: Number(r.negative_mark ?? 0.25),
      difficulty: (r.difficulty as MockTest['difficulty']) ?? 'Medium',
      sections: Array.isArray(r.sections) ? (r.sections as MockTest['sections']) : [],
      questionIds: Array.isArray(r.question_ids) ? (r.question_ids as string[]) : [],
      instructions: r.instructions ? String(r.instructions) : undefined,
      isArchived: Boolean(r.is_archived),
      lastUpdated: r.last_updated ? String(r.last_updated).slice(0, 10) : undefined,
    }));

    const youtubeResources: YouTubeResource[] = (ytRes.data ?? []).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      title: String(r.title ?? ''),
      channel: String(r.channel ?? ''),
      subjectId: r.subject_id as SubjectId,
      topicSlug: r.topic_slug ? String(r.topic_slug) : undefined,
      resourceType: (r.resource_type as YouTubeResource['resourceType']) ?? 'Admin Added Video',
      url: String(r.url ?? ''),
      description: String(r.description ?? ''),
      language: (r.language as YouTubeResource['language']) ?? 'Bilingual',
      lastUpdated: r.last_updated ? String(r.last_updated).slice(0, 10) : undefined,
    }));

    const currentAffairs: CurrentAffairsItem[] = (caRes.data ?? []).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      title: String(r.title ?? ''),
      category: (r.category as CurrentAffairsItem['category']) ?? 'Banking News',
      editionLabel: String(r.edition_label ?? ''),
      updatedAt: String(r.updated_at ?? '').slice(0, 10),
      summary: String(r.summary ?? ''),
      keyTakeaways: Array.isArray(r.key_takeaways) ? (r.key_takeaways as string[]) : [],
      examRelevance: String(r.exam_relevance ?? ''),
      sourceNote: String(r.source_note ?? ''),
    }));

    const libraryPdfs: LibraryPdfResource[] = (pdfRes.data ?? []).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      title: String(r.title ?? ''),
      subjectId: r.subject_id as SubjectId,
      category: (r.category as LibraryPdfResource['category']) ?? 'Admin Uploaded PDF',
      description: String(r.description ?? ''),
      pagesLabel: String(r.pages_label ?? 'Study Pack'),
      externalUrl: r.external_url ? String(r.external_url) : undefined,
      sections: Array.isArray(r.sections_json) ? (r.sections_json as LibraryPdfResource['sections']) : undefined,
      sourceNote: String(r.source_note ?? ''),
      lastUpdated: String(r.last_updated ?? '').slice(0, 10),
    }));

    const examSchedules: ExamScheduleConfig[] = (esRes.data ?? []).map((r: Record<string, unknown>) => ({
      examId: r.exam_id as ExamId,
      examName: String(r.exam_name ?? ''),
      stageLabel: String(r.stage_label ?? ''),
      targetDate: String(r.target_date ?? '').slice(0, 10),
      applicationStatus: String(r.application_status ?? ''),
      admitCardStatus: String(r.admit_card_status ?? ''),
      notificationUrl: String(r.notification_url ?? ''),
      sourceNote: String(r.source_note ?? ''),
      lastUpdated: String(r.last_updated ?? '').slice(0, 10),
    }));

    return {
      ok: true,
      data: {
        ...(topics.length ? { topics } : {}),
        ...(questions.length ? { questions } : {}),
        ...(mockTests.length ? { mockTests } : {}),
        ...(youtubeResources.length ? { youtubeResources } : {}),
        ...(currentAffairs.length ? { currentAffairs } : {}),
        ...(libraryPdfs.length ? { libraryPdfs } : {}),
        ...(examSchedules.length ? { examSchedules } : {}),
      },
    };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to fetch catalog.' };
  }
}

/* ============================================================
 * PRIVATE STUDENT SNAPSHOT FETCH (RLS scoped to auth.uid())
 * ============================================================ */

export async function fetchUserSnapshot(userId: string): Promise<DbResult<UserDataSnapshot>> {
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' };
  try {
    const [profRes, progRes, compRes, quizRes, mockRes, wrongRes, revRes, badgeRes, histRes] =
      await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).single(),
        supabase.from('user_progress').select('*').eq('user_id', userId).maybeSingle(),
        supabase.from('topic_completions').select('topic_id').eq('user_id', userId),
        supabase.from('quiz_attempts').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(60),
        supabase.from('mock_attempts').select('*').eq('user_id', userId).order('completed_at', { ascending: false }).limit(50),
        supabase.from('wrong_questions').select('*').eq('user_id', userId).order('last_wrong_at', { ascending: false }).limit(100),
        supabase.from('revision_tasks').select('*').eq('user_id', userId).order('due_date', { ascending: true }).limit(80),
        supabase.from('user_badges').select('badge_id').eq('user_id', userId),
        supabase.from('learning_history').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
      ]);

    if (profRes.error) return { ok: false, error: profRes.error.message };
    const p = profRes.data as Record<string, unknown>;
    const prog = (progRes.data as Record<string, unknown>) ?? {};

    const completedFromNorm = (compRes.data ?? []).map((r: { topic_id: string }) => r.topic_id);
    const completedFromJson = Array.isArray(prog.completed_topics) ? (prog.completed_topics as string[]) : [];
    const completedTopics = Array.from(new Set([...completedFromNorm, ...completedFromJson]));

    return {
      ok: true,
      data: {
        profile: {
          id: String(p.id),
          name: String(p.full_name ?? 'Student'),
          email: String(p.email ?? ''),
          role: p.role === 'admin' ? 'admin' : 'student',
          targetExam: (p.target_exam as ExamId) || 'ibps-po',
          joinedAt: String(p.created_at ?? new Date().toISOString()),
          isDemo: false,
        },
        completedTopics,
        bookmarkedQuestions: Array.isArray(prog.bookmarked_questions) ? (prog.bookmarked_questions as string[]) : [],
        roadmapChecks: (prog.roadmap_checks as Record<string, boolean>) ?? {},
        recentTopics: Array.isArray(prog.recent_topics)
          ? (prog.recent_topics as Array<{ topicId: string; visitedAt: string }>)
          : [],
        dailyPlanChecks: (prog.daily_plan_checks as Record<string, boolean>) ?? {},
        reviewedVocabIds: Array.isArray(prog.reviewed_vocab_ids) ? (prog.reviewed_vocab_ids as string[]) : [],
        quizAttempts: (quizRes.data ?? []).map((r: Record<string, unknown>) => ({
          id: String(r.id),
          date: String(r.created_at),
          mode: (r.mode as QuizAttempt['mode']) ?? 'daily',
          label: String(r.label ?? ''),
          subjectId: r.subject_id ? (r.subject_id as SubjectId) : undefined,
          topicId: r.topic_id ? String(r.topic_id) : undefined,
          total: Number(r.total ?? 0),
          correct: Number(r.correct ?? 0),
          wrong: Number(r.wrong ?? 0),
          accuracy: Number(r.accuracy ?? 0),
          avgSeconds: typeof r.avg_seconds === 'number' ? r.avg_seconds : undefined,
        })),
        mockAttempts: (mockRes.data ?? []).map((r: Record<string, unknown>) => ({
          id: String(r.id),
          mockId: String(r.mock_id),
          mockTitle: String(r.mock_title ?? 'Mock Test'),
          examName: String(r.exam_name ?? 'Banking Exam'),
          stage: (r.stage as MockAttempt['stage']) ?? 'Prelims',
          score: Number(r.score ?? 0),
          maxScore: Number(r.max_score ?? 0),
          correct: Number(r.correct ?? 0),
          wrong: Number(r.wrong ?? 0),
          unattempted: Number(r.unattempted ?? 0),
          accuracy: Number(r.accuracy ?? 0),
          timeTakenSeconds: Number(r.time_taken_seconds ?? 0),
          totalDurationSeconds: Number(r.total_duration_seconds ?? 0),
          avgTimePerQuestion: typeof r.avg_time_per_question === 'number' ? r.avg_time_per_question : undefined,
          completedAt: String(r.completed_at),
          answers: (r.answers as Record<string, number | null>) ?? {},
          questionTimes: (r.question_times as Record<string, number>) ?? {},
          markedForReview: Array.isArray(r.marked_for_review) ? (r.marked_for_review as string[]) : [],
          sectionBreakdown: Array.isArray(r.section_breakdown)
            ? (r.section_breakdown as MockAttempt['sectionBreakdown'])
            : [],
        })),
        wrongQuestions: (wrongRes.data ?? []).map((r: Record<string, unknown>) => ({
          questionId: String(r.question_id),
          lastWrongAt: String(r.last_wrong_at),
          wrongCount: Number(r.wrong_count ?? 1),
          resolved: Boolean(r.resolved),
          note: r.note ? String(r.note) : undefined,
        })),
        revisionTasks: (revRes.data ?? []).map((r: Record<string, unknown>) => ({
          id: String(r.id),
          topicId: r.topic_id ? String(r.topic_id) : undefined,
          title: String(r.title ?? ''),
          subjectId: r.subject_id as SubjectId,
          intervalDays: (Number(r.interval_days) as 1 | 3 | 7) || 1,
          dueDate: String(r.due_date).slice(0, 10),
          completed: Boolean(r.completed),
          createdAt: String(r.created_at),
        })),
        unlockedBadges: (badgeRes.data ?? []).map((r: { badge_id: string }) => r.badge_id),
        history: (histRes.data ?? []).map((r: Record<string, unknown>) => ({
          id: String(r.id),
          type: (r.type as LearningHistoryItem['type']) ?? 'topic',
          title: String(r.title ?? ''),
          meta: String(r.meta ?? ''),
          timestamp: String(r.created_at),
        })),
        xp: Number(p.xp ?? 0),
        weeklyXp: Number(p.weekly_xp ?? 0),
        studyStreak: Number(p.study_streak ?? 0),
        lastStudyDate: p.last_study_date ? String(p.last_study_date).slice(0, 10) : new Date().toISOString().slice(0, 10),
      },
    };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to load student data.' };
  }
}

/* ============================================================
 * STUDENT WRITE HELPERS
 * ============================================================ */

export async function dbSaveUserProgress(
  userId: string,
  payload: {
    completedTopics: string[];
    bookmarkedQuestions: string[];
    roadmapChecks: Record<string, boolean>;
    recentTopics: Array<{ topicId: string; visitedAt: string }>;
    dailyPlanChecks: Record<string, boolean>;
    reviewedVocabIds: string[];
  }
): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('user_progress').upsert({
    user_id: userId,
    completed_topics: payload.completedTopics,
    bookmarked_questions: payload.bookmarkedQuestions,
    roadmap_checks: payload.roadmapChecks,
    recent_topics: payload.recentTopics,
    daily_plan_checks: payload.dailyPlanChecks,
    reviewed_vocab_ids: payload.reviewedVocabIds,
    updated_at: new Date().toISOString(),
  });
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbUpdateProfileStats(
  userId: string,
  stats: { xp: number; weeklyXp: number; studyStreak: number; lastStudyDate: string }
): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase
    .from('profiles')
    .update({
      xp: stats.xp,
      weekly_xp: stats.weeklyXp,
      study_streak: stats.studyStreak,
      last_study_date: stats.lastStudyDate,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbUpsertTopicCompletion(
  userId: string,
  topicId: string,
  subjectId: SubjectId
): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('topic_completions').upsert({
    user_id: userId,
    topic_id: topicId,
    subject_id: subjectId,
    completed_at: new Date().toISOString(),
  });
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbDeleteTopicCompletion(userId: string, topicId: string): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('topic_completions').delete().eq('user_id', userId).eq('topic_id', topicId);
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbUpsertQuizAttempt(userId: string, attempt: QuizAttempt): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('quiz_attempts').upsert(mapQuizAttemptToRow(userId, attempt));
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbUpsertMockAttempt(userId: string, attempt: MockAttempt): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('mock_attempts').upsert(mapMockAttemptToRow(userId, attempt));
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbUpsertWrongQuestion(userId: string, entry: WrongQuestionEntry): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('wrong_questions').upsert({
    user_id: userId,
    question_id: entry.questionId,
    wrong_count: entry.wrongCount,
    resolved: entry.resolved,
    note: entry.note ?? null,
    last_wrong_at: entry.lastWrongAt,
  });
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbDeleteWrongQuestion(userId: string, questionId: string): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase
    .from('wrong_questions')
    .delete()
    .eq('user_id', userId)
    .eq('question_id', questionId);
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbUpsertRevisionTask(userId: string, task: RevisionTask): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('revision_tasks').upsert({
    id: task.id,
    user_id: userId,
    topic_id: task.topicId ?? null,
    title: task.title,
    subject_id: task.subjectId,
    interval_days: task.intervalDays,
    due_date: task.dueDate,
    completed: task.completed,
    created_at: task.createdAt,
  });
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbDeleteRevisionTask(userId: string, taskId: string): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('revision_tasks').delete().eq('user_id', userId).eq('id', taskId);
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbUpsertHistoryItem(userId: string, item: LearningHistoryItem): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('learning_history').upsert({
    id: item.id,
    user_id: userId,
    type: item.type,
    title: item.title,
    meta: item.meta,
    created_at: item.timestamp,
  });
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

/* ============================================================
 * ADMIN CMS WRITE HELPERS (Protected server-side by is_admin() RLS)
 * ============================================================ */

export async function dbUpsertTopic(topic: Topic): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('topics').upsert(mapTopicToRow(topic));
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbDeleteTopic(topicId: string): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('topics').delete().eq('id', topicId);
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbUpsertQuestion(q: Question): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('questions').upsert(mapQuestionToRow(q));
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbDeleteQuestion(qId: string): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('questions').delete().eq('id', qId);
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbUpsertMockTest(mock: MockTest): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('mock_tests').upsert({
    id: mock.id,
    exam_id: mock.examId,
    stage: mock.stage,
    title: mock.title,
    description: mock.description,
    duration_minutes: mock.durationMinutes,
    sectional_timing: Boolean(mock.sectionalTiming),
    marks_per_correct: mock.marksPerCorrect,
    negative_mark: mock.negativeMark,
    difficulty: mock.difficulty,
    sections: mock.sections,
    question_ids: mock.questionIds,
    instructions: mock.instructions ?? null,
    is_archived: Boolean(mock.isArchived),
    last_updated: mock.lastUpdated ?? new Date().toISOString().slice(0, 10),
  });
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbArchiveMockTest(mockId: string, archived = true): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase
    .from('mock_tests')
    .update({ is_archived: archived, last_updated: new Date().toISOString().slice(0, 10) })
    .eq('id', mockId);
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbDeleteMockTest(mockId: string): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('mock_tests').delete().eq('id', mockId);
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbUpsertYouTube(item: YouTubeResource): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('youtube_resources').upsert({
    id: item.id,
    title: item.title,
    channel: item.channel,
    subject_id: item.subjectId,
    topic_slug: item.topicSlug ?? null,
    resource_type: item.resourceType,
    url: item.url,
    description: item.description,
    language: item.language,
    last_updated: item.lastUpdated ?? new Date().toISOString().slice(0, 10),
  });
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbDeleteYouTube(id: string): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('youtube_resources').delete().eq('id', id);
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbUpsertCurrentAffairs(item: CurrentAffairsItem): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('current_affairs').upsert({
    id: item.id,
    title: item.title,
    category: item.category,
    edition_label: item.editionLabel,
    summary: item.summary,
    key_takeaways: item.keyTakeaways,
    exam_relevance: item.examRelevance,
    source_note: item.sourceNote,
    updated_at: new Date().toISOString(),
  });
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbDeleteCurrentAffairs(id: string): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('current_affairs').delete().eq('id', id);
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbUpsertPdf(item: LibraryPdfResource): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('pdf_resources').upsert({
    id: item.id,
    title: item.title,
    subject_id: item.subjectId,
    category: item.category,
    description: item.description,
    pages_label: item.pagesLabel,
    external_url: item.externalUrl ?? null,
    sections_json: item.sections ?? [],
    source_note: item.sourceNote,
    last_updated: item.lastUpdated,
  });
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbDeletePdf(id: string): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('pdf_resources').delete().eq('id', id);
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbUpsertExamSchedule(item: ExamScheduleConfig): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('exam_schedules').upsert({
    exam_id: item.examId,
    exam_name: item.examName,
    stage_label: item.stageLabel,
    target_date: item.targetDate,
    application_status: item.applicationStatus,
    admit_card_status: item.admitCardStatus,
    notification_url: item.notificationUrl,
    source_note: item.sourceNote,
    last_updated: new Date().toISOString(),
  });
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbFetchStudents(): Promise<DbResult<UserProfile[]>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, target_exam, created_at')
    .order('created_at', { ascending: false });
  if (error) return { ok: false, error: error.message };
  return {
    ok: true,
    data: (data ?? []).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      name: String(r.full_name ?? 'Student'),
      email: String(r.email ?? ''),
      role: r.role === 'admin' ? 'admin' : 'student',
      targetExam: (r.target_exam as ExamId) || 'ibps-po',
      joinedAt: String(r.created_at ?? ''),
      isDemo: false,
    })),
  };
}

export async function dbFetchLeaderboard(
  period: 'weekly' | 'monthly' = 'weekly',
  limit = 20
): Promise<DbResult<LeaderboardEntry[]>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { data, error } = await supabase.rpc('get_xp_leaderboard', {
    period,
    lim: limit,
  });
  if (error) return { ok: false, error: error.message };
  return {
    ok: true,
    data: ((data ?? []) as Record<string, unknown>[]).map((r) => ({
      rank: Number(r.rank ?? 1),
      userId: String(r.user_id ?? ''),
      displayName: String(r.display_name ?? 'Aspirant'),
      targetExam: String(r.target_exam ?? 'ibps-po'),
      periodXp: Number(r.period_xp ?? 0),
      totalXp: Number(r.total_xp ?? 0),
      studyStreak: Number(r.study_streak ?? 0),
      isCurrentUser: Boolean(r.is_current_user),
    })),
  };
}

export async function dbAwardXpOnce(
  eventId: string,
  eventType: string,
  delta: number,
  meta = ''
): Promise<DbResult<boolean>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { data, error } = await supabase.rpc('award_xp_once', {
    p_event_id: eventId,
    p_event_type: eventType,
    p_delta: delta,
    p_meta: meta,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: Boolean(data) };
}

/* ---------- PHASE 3C: SUBSCRIPTION & ENTITLEMENT QUERIES ---------- */

export async function dbFetchSubscriptionPlans(): Promise<DbResult<SubscriptionPlan[]>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { data, error } = await supabase
    .from('subscription_plans')
    .select('id, slug, name, description, price_inr, price_paise, duration_days, features, is_active, sort_order, updated_at')
    .order('sort_order', { ascending: true });
  if (error) return { ok: false, error: error.message };
  return {
    ok: true,
    data: ((data ?? []) as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      slug: String(r.slug),
      name: String(r.name),
      description: String(r.description ?? ''),
      priceInr: Number(r.price_inr ?? 0),
      pricePaise: Number(r.price_paise ?? 0),
      durationDays: Number(r.duration_days ?? 0),
      features: Array.isArray(r.features) ? r.features.map(String) : [],
      isActive: Boolean(r.is_active),
      sortOrder: Number(r.sort_order ?? 0),
      updatedAt: r.updated_at ? String(r.updated_at) : undefined,
    })),
  };
}

export async function dbUpsertSubscriptionPlan(plan: SubscriptionPlan): Promise<DbResult<null>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { error } = await supabase.from('subscription_plans').upsert({
    id: plan.id,
    slug: plan.slug,
    name: plan.name,
    description: plan.description,
    price_inr: plan.priceInr,
    price_paise: plan.priceInr * 100,
    duration_days: plan.durationDays,
    features: plan.features,
    is_active: plan.isActive,
    sort_order: plan.sortOrder,
    updated_at: new Date().toISOString(),
  });
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}

export async function dbFetchMyEntitlement(): Promise<DbResult<UserEntitlement>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { data, error } = await supabase.rpc('get_my_entitlement');
  if (error) return { ok: false, error: error.message };
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) {
    return {
      ok: true,
      data: {
        tier: 'free',
        planId: 'free',
        planName: 'Free Starter',
        status: 'active',
        expiresAt: null,
        isExpired: false,
        source: 'server',
      },
    };
  }
  const r = row as Record<string, unknown>;
  return {
    ok: true,
    data: {
      tier: r.tier === 'premium' ? 'premium' : 'free',
      planId: String(r.plan_id ?? 'free'),
      planName: String(r.plan_name ?? 'Free Starter'),
      status: (r.status as SubscriptionStatus) || 'active',
      expiresAt: r.expires_at ? String(r.expires_at) : null,
      isExpired: Boolean(r.is_expired),
      source: 'server',
    },
  };
}

export async function dbFetchMySubscriptions(userId: string): Promise<DbResult<UserSubscription[]>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { data, error } = await supabase
    .from('user_subscriptions')
    .select('id, user_id, plan_id, status, starts_at, expires_at, source, notes, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) return { ok: false, error: error.message };
  return {
    ok: true,
    data: ((data ?? []) as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      planId: String(r.plan_id),
      status: (r.status as SubscriptionStatus) || 'active',
      startsAt: String(r.starts_at),
      expiresAt: r.expires_at ? String(r.expires_at) : null,
      source: (r.source as UserSubscription['source']) || 'manual_admin',
      notes: String(r.notes ?? ''),
      createdAt: String(r.created_at),
    })),
  };
}

export async function dbAdminFetchSubscriptions(): Promise<DbResult<UserSubscription[]>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { data, error } = await supabase
    .from('user_subscriptions')
    .select('id, user_id, plan_id, status, starts_at, expires_at, source, notes, created_at')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) return { ok: false, error: error.message };
  return {
    ok: true,
    data: ((data ?? []) as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      planId: String(r.plan_id),
      status: (r.status as SubscriptionStatus) || 'active',
      startsAt: String(r.starts_at),
      expiresAt: r.expires_at ? String(r.expires_at) : null,
      source: (r.source as UserSubscription['source']) || 'manual_admin',
      notes: String(r.notes ?? ''),
      createdAt: String(r.created_at),
    })),
  };
}

export async function dbAdminFetchSubscriptionAuditLogs(): Promise<DbResult<SubscriptionAuditLog[]>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { data, error } = await supabase
    .from('subscription_audit_logs')
    .select('id, target_user_id, actor_user_id, action, plan_id, details, created_at')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) return { ok: false, error: error.message };
  return {
    ok: true,
    data: ((data ?? []) as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      targetUserId: String(r.target_user_id),
      actorUserId: r.actor_user_id ? String(r.actor_user_id) : null,
      action: (r.action as SubscriptionAuditLog['action']) || 'grant',
      planId: r.plan_id ? String(r.plan_id) : null,
      details: String(r.details ?? ''),
      createdAt: String(r.created_at),
    })),
  };
}

export async function dbAdminManageSubscription(params: {
  targetUserId: string;
  planId: string;
  action: 'grant' | 'revoke';
  durationDays?: number | null;
  notes?: string;
}): Promise<DbResult<boolean>> {
  if (!supabase) return { ok: false, error: 'Offline' };
  const { data, error } = await supabase.rpc('admin_manage_subscription', {
    p_target_user_id: params.targetUserId,
    p_plan_id: params.planId,
    p_action: params.action,
    p_duration_days: params.durationDays ?? null,
    p_notes: params.notes ?? '',
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: Boolean(data) };
}
