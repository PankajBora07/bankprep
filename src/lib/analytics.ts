import { SUBJECTS } from '../data/subjects';
import {
  LearningHistoryItem,
  MockAttempt,
  MockTest,
  Question,
  QuizAttempt,
  RevisionTask,
  SubjectId,
  Topic,
  WrongQuestionEntry,
} from '../types';

export interface OverallMetrics {
  totalAttempted: number;
  overallAccuracy: number | null;
  avgTimePerQuestion: number | null;
  syllabusCoveragePct: number;
}

export interface SubjectPerformance {
  subjectId: SubjectId;
  name: string;
  completedTopics: number;
  totalTopics: number;
  coveragePct: number;
  attemptedQuestions: number;
  accuracy: number | null;
  avgSeconds: number | null;
  unresolvedWrongCount: number;
  isWeak: boolean;
}

export interface TopicPerformance {
  topicId: string;
  slug: string;
  title: string;
  subjectId: SubjectId;
  weightage: Topic['weightage'];
  completed: boolean;
  attempts: number;
  totalQuestions: number;
  correct: number;
  accuracy: number | null;
  avgSeconds: number | null;
  unresolvedWrong: number;
  status: 'weak' | 'moderate' | 'strong' | 'untested';
}

export interface DailyProgressPoint {
  date: string;
  label: string;
  questionsAttempted: number;
  accuracy: number | null;
  activities: number;
}

export interface WeeklyProgressPoint {
  weekLabel: string;
  questionsAttempted: number;
  accuracy: number | null;
  mockCount: number;
}

export interface MockComparisonResult {
  latest: MockAttempt | null;
  previous: MockAttempt | null;
  scorePctDelta: number | null;
  accuracyDelta: number | null;
  avgTimeDelta: number | null;
  trend: {
    id: string;
    name: string;
    date: string;
    scorePct: number;
    accuracy: number;
    avgSeconds: number;
  }[];
}

export interface StudyRecommendation {
  id: string;
  type: 'weak_topic' | 'revision' | 'mock_test' | 'syllabus';
  priority: 'high' | 'medium' | 'low';
  title: string;
  reason: string;
  actionLabel: string;
  route: string;
  topicId?: string;
  subjectId?: SubjectId;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  targetExam: string;
  periodXp: number;
  totalXp: number;
  studyStreak: number;
  isCurrentUser: boolean;
}

export function formatPrivacyDisplayName(fullName?: string | null): string {
  const trimmed = (fullName ?? '').trim();
  if (!trimmed) return 'Aspirant';
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1][0].toUpperCase()}.`;
}

export function computeOverallMetrics(
  quizAttempts: QuizAttempt[],
  mockAttempts: MockAttempt[],
  completedTopicsCount: number,
  totalTopicsCount: number
): OverallMetrics {
  const quizTotal = quizAttempts.reduce((acc, q) => acc + q.total, 0);
  const quizCorrect = quizAttempts.reduce((acc, q) => acc + q.correct, 0);
  const mockAttempted = mockAttempts.reduce((acc, m) => acc + m.correct + m.wrong, 0);
  const mockCorrect = mockAttempts.reduce((acc, m) => acc + m.correct, 0);

  const totalAttempted = quizTotal + mockAttempted;
  const totalCorrect = quizCorrect + mockCorrect;
  const overallAccuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : null;

  const timeSamples = [
    ...quizAttempts.map((q) => q.avgSeconds).filter((n): n is number => typeof n === 'number' && n > 0),
    ...mockAttempts.map((m) => m.avgTimePerQuestion).filter((n): n is number => typeof n === 'number' && n > 0),
  ];
  const avgTimePerQuestion =
    timeSamples.length > 0
      ? Math.round(timeSamples.reduce((a, b) => a + b, 0) / timeSamples.length)
      : null;

  const syllabusCoveragePct =
    totalTopicsCount > 0 ? Math.round((completedTopicsCount / totalTopicsCount) * 100) : 0;

  return {
    totalAttempted,
    overallAccuracy,
    avgTimePerQuestion,
    syllabusCoveragePct,
  };
}

export function computeSubjectPerformance(
  topics: Topic[],
  completedTopics: string[],
  quizAttempts: QuizAttempt[],
  mockAttempts: MockAttempt[],
  wrongQuestions: WrongQuestionEntry[],
  questions: Question[] = []
): SubjectPerformance[] {
  const qMap = new Map(questions.map((q) => [q.id, q]));
  return SUBJECTS.map((subj) => {
    const sTopics = topics.filter((t) => t.subjectId === subj.id);
    const completed = sTopics.filter((t) => completedTopics.includes(t.id)).length;
    const coveragePct = sTopics.length > 0 ? Math.round((completed / sTopics.length) * 100) : 0;

    const qSubj = quizAttempts.filter((q) => q.subjectId === subj.id);
    const mSubj = mockAttempts.flatMap((m) =>
      m.sectionBreakdown.filter((b) => b.subjectId === subj.id)
    );

    const qTotal = qSubj.reduce((acc, q) => acc + q.total, 0);
    const qCorrect = qSubj.reduce((acc, q) => acc + q.correct, 0);
    const mTotal = mSubj.reduce((acc, m) => acc + m.correct + m.wrong, 0);
    const mCorrect = mSubj.reduce((acc, m) => acc + m.correct, 0);

    const attemptedQuestions = qTotal + mTotal;
    const accuracy =
      attemptedQuestions > 0 ? Math.round(((qCorrect + mCorrect) / attemptedQuestions) * 100) : null;

    const secSamples = [
      ...qSubj.map((q) => q.avgSeconds).filter((n): n is number => typeof n === 'number' && n > 0),
      ...mSubj.map((m) => m.avgSeconds).filter((n): n is number => typeof n === 'number' && n > 0),
    ];
    const avgSeconds =
      secSamples.length > 0
        ? Math.round(secSamples.reduce((a, b) => a + b, 0) / secSamples.length)
        : null;

    const unresolvedWrongCount = wrongQuestions.filter((w) => {
      if (w.resolved) return false;
      const q = qMap.get(w.questionId);
      return q?.subjectId === subj.id;
    }).length;

    const isWeak =
      (attemptedQuestions >= 3 && accuracy !== null && accuracy < 65) || unresolvedWrongCount >= 2;

    return {
      subjectId: subj.id,
      name: subj.shortName,
      completedTopics: completed,
      totalTopics: sTopics.length,
      coveragePct,
      attemptedQuestions,
      accuracy,
      avgSeconds,
      unresolvedWrongCount,
      isWeak,
    };
  });
}

export function computeTopicPerformance(
  topics: Topic[],
  completedTopics: string[],
  quizAttempts: QuizAttempt[],
  wrongQuestions: WrongQuestionEntry[],
  questions: Question[] = []
): TopicPerformance[] {
  const qMap = new Map(questions.map((q) => [q.id, q]));
  return topics.map((topic) => {
    const tQuizzes = quizAttempts.filter((q) => q.topicId === topic.id);
    const totalQuestions = tQuizzes.reduce((acc, q) => acc + q.total, 0);
    const correct = tQuizzes.reduce((acc, q) => acc + q.correct, 0);
    const accuracy = totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : null;
    const secSamples = tQuizzes
      .map((q) => q.avgSeconds)
      .filter((n): n is number => typeof n === 'number' && n > 0);
    const avgSeconds =
      secSamples.length > 0
        ? Math.round(secSamples.reduce((a, b) => a + b, 0) / secSamples.length)
        : null;
    const unresolvedWrong = wrongQuestions.filter((w) => {
      if (w.resolved) return false;
      const q = qMap.get(w.questionId);
      return q?.topicId === topic.id;
    }).length;

    let status: TopicPerformance['status'] = 'untested';
    if (accuracy !== null) {
      if (accuracy < 60 || unresolvedWrong >= 2) status = 'weak';
      else if (accuracy < 80 || unresolvedWrong === 1) status = 'moderate';
      else status = 'strong';
    } else if (unresolvedWrong >= 1) {
      status = 'weak';
    }

    return {
      topicId: topic.id,
      slug: topic.slug,
      title: topic.title,
      subjectId: topic.subjectId,
      weightage: topic.weightage,
      completed: completedTopics.includes(topic.id),
      attempts: tQuizzes.length,
      totalQuestions,
      correct,
      accuracy,
      avgSeconds,
      unresolvedWrong,
      status,
    };
  });
}

export function computeDailyAndWeeklyProgress(
  quizAttempts: QuizAttempt[],
  mockAttempts: MockAttempt[],
  history: LearningHistoryItem[],
  now = new Date()
): { daily: DailyProgressPoint[]; weekly: WeeklyProgressPoint[] } {
  const daily: DailyProgressPoint[] = [];

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now);
    d.setDate(d.getDate() - offset);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-IN', { weekday: 'short' });

    const dayQuizzes = quizAttempts.filter((q) => q.date.slice(0, 10) === iso);
    const dayMocks = mockAttempts.filter((m) => m.completedAt.slice(0, 10) === iso);
    const dayActs = history.filter((h) => h.timestamp.slice(0, 10) === iso).length;

    const qCount =
      dayQuizzes.reduce((s, q) => s + q.total, 0) +
      dayMocks.reduce((s, m) => s + m.correct + m.wrong, 0);
    const cCount =
      dayQuizzes.reduce((s, q) => s + q.correct, 0) + dayMocks.reduce((s, m) => s + m.correct, 0);

    daily.push({
      date: iso,
      label,
      questionsAttempted: qCount,
      accuracy: qCount > 0 ? Math.round((cCount / qCount) * 100) : null,
      activities: dayActs,
    });
  }

  const weekly: WeeklyProgressPoint[] = [];
  for (let w = 3; w >= 0; w--) {
    const end = new Date(now);
    end.setDate(end.getDate() - w * 7);
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    const startIso = start.toISOString().slice(0, 10);
    const endIso = end.toISOString().slice(0, 10);

    const wQuizzes = quizAttempts.filter((q) => {
      const d = q.date.slice(0, 10);
      return d >= startIso && d <= endIso;
    });
    const wMocks = mockAttempts.filter((m) => {
      const d = m.completedAt.slice(0, 10);
      return d >= startIso && d <= endIso;
    });

    const qCount =
      wQuizzes.reduce((s, q) => s + q.total, 0) +
      wMocks.reduce((s, m) => s + m.correct + m.wrong, 0);
    const cCount =
      wQuizzes.reduce((s, q) => s + q.correct, 0) + wMocks.reduce((s, m) => s + m.correct, 0);

    weekly.push({
      weekLabel: w === 0 ? 'This Week' : `${w}w ago`,
      questionsAttempted: qCount,
      accuracy: qCount > 0 ? Math.round((cCount / qCount) * 100) : null,
      mockCount: wMocks.length,
    });
  }

  return { daily, weekly };
}

export function compareMockAttempts(mockAttempts: MockAttempt[]): MockComparisonResult {
  const sortedDesc = mockAttempts
    .slice()
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());

  const latest = sortedDesc[0] ?? null;
  const previous = sortedDesc[1] ?? null;

  const toPct = (m: MockAttempt) =>
    m.maxScore > 0 ? Math.round((Math.max(0, m.score) / m.maxScore) * 100) : 0;

  const scorePctDelta = latest && previous ? toPct(latest) - toPct(previous) : null;
  const accuracyDelta = latest && previous ? latest.accuracy - previous.accuracy : null;
  const avgTimeDelta =
    latest && previous && typeof latest.avgTimePerQuestion === 'number' && typeof previous.avgTimePerQuestion === 'number'
      ? latest.avgTimePerQuestion - previous.avgTimePerQuestion
      : null;

  const trend = sortedDesc
    .slice(0, 8)
    .reverse()
    .map((m) => ({
      id: m.id,
      name: `${m.examName} (${m.stage[0]})`,
      date: m.completedAt,
      scorePct: toPct(m),
      accuracy: m.accuracy,
      avgSeconds: m.avgTimePerQuestion ?? 0,
    }));

  return { latest, previous, scorePctDelta, accuracyDelta, avgTimeDelta, trend };
}

export function generatePersonalizedRecommendations(params: {
  topicPerf: TopicPerformance[];
  subjectPerf: SubjectPerformance[];
  mockTests: MockTest[];
  mockAttempts: MockAttempt[];
  revisionTasks: RevisionTask[];
  wrongQuestions: WrongQuestionEntry[];
}): StudyRecommendation[] {
  const recs: StudyRecommendation[] = [];
  const { topicPerf, subjectPerf, mockTests, mockAttempts, revisionTasks, wrongQuestions } = params;

  // 1. Weak topics from real attempts / wrong questions
  const weakTopics = topicPerf
    .filter((t) => t.status === 'weak')
    .sort((a, b) => (a.accuracy ?? 100) - (b.accuracy ?? 100) || b.unresolvedWrong - a.unresolvedWrong)
    .slice(0, 3);

  weakTopics.forEach((t) => {
    recs.push({
      id: `rec-weak-${t.topicId}`,
      type: 'weak_topic',
      priority: 'high',
      title: `Strengthen ${t.title}`,
      reason:
        t.accuracy !== null
          ? `Accuracy is ${t.accuracy}% across ${t.totalQuestions} Qs${t.unresolvedWrong ? ` with ${t.unresolvedWrong} unresolved mistake(s)` : ''}.`
          : `${t.unresolvedWrong} unresolved mistake(s) recorded in Wrong Question Notebook.`,
      actionLabel: 'Practice & Revise',
      route: `/topic/${t.slug}`,
      topicId: t.topicId,
      subjectId: t.subjectId,
    });
  });

  // 2. Due revision tasks
  const todayIso = new Date().toISOString().slice(0, 10);
  const dueCount = revisionTasks.filter((r) => !r.completed && r.dueDate <= todayIso).length;
  const unresolvedCount = wrongQuestions.filter((w) => !w.resolved).length;
  if (dueCount > 0 || unresolvedCount > 0) {
    recs.push({
      id: 'rec-revision-due',
      type: 'revision',
      priority: 'high',
      title: `Clear ${dueCount} Due Revision(s) & ${unresolvedCount} Mistake(s)`,
      reason: 'Spaced repetition prevents forgetting formulas and improves speed on repeat patterns.',
      actionLabel: 'Open Smart Revision',
      route: '/revision',
    });
  }

  // 3. Unattempted mock tests in weakest subject/stage
  const activeMocks = mockTests.filter((m) => !m.isArchived);
  const attemptedMockIds = new Set(mockAttempts.map((a) => a.mockId));
  const nextMock = activeMocks.find((m) => !attemptedMockIds.has(m.id)) ?? activeMocks[0];
  if (nextMock) {
    recs.push({
      id: `rec-mock-${nextMock.id}`,
      type: 'mock_test',
      priority: mockAttempts.length === 0 ? 'high' : 'medium',
      title: `Attempt ${nextMock.title}`,
      reason:
        mockAttempts.length === 0
          ? 'No mock test recorded yet. Take a timed CBT mock to unlock score trends & section benchmarks.'
          : 'Benchmark your sectional speed and accuracy against previous attempts.',
      actionLabel: 'Launch Mock Test',
      route: `/mock-tests/play/${nextMock.id}`,
    });
  }

  // 4. High-weightage untested syllabus topics in weakest subject
  const weakestSubject = subjectPerf.slice().sort((a, b) => a.coveragePct - b.coveragePct)[0];
  const nextHighWeightTopic = topicPerf.find(
    (t) => !t.completed && t.weightage === 'High' && (!weakestSubject || t.subjectId === weakestSubject.subjectId)
  ) ?? topicPerf.find((t) => !t.completed);

  if (nextHighWeightTopic) {
    recs.push({
      id: `rec-syllabus-${nextHighWeightTopic.topicId}`,
      type: 'syllabus',
      priority: 'medium',
      title: `Complete ${nextHighWeightTopic.title}`,
      reason: `${nextHighWeightTopic.weightage}-weightage topic in ${weakestSubject?.name ?? nextHighWeightTopic.subjectId}.`,
      actionLabel: 'Open Topic Lesson',
      route: `/topic/${nextHighWeightTopic.slug}`,
      topicId: nextHighWeightTopic.topicId,
      subjectId: nextHighWeightTopic.subjectId,
    });
  }

  return recs.slice(0, 5);
}

export function buildLocalLeaderboard(params: {
  currentUserId?: string;
  currentUserName?: string | null;
  targetExam?: string;
  weeklyXp: number;
  totalXp: number;
  studyStreak: number;
  period: 'weekly' | 'monthly';
  benchmarks: { id: string; name: string; exam: string; weeklyXp: number }[];
}): LeaderboardEntry[] {
  const {
    currentUserId = 'current-user',
    currentUserName,
    targetExam = 'IBPS PO',
    weeklyXp,
    totalXp,
    studyStreak,
    period,
    benchmarks,
  } = params;

  const multiplier = period === 'monthly' ? 3 : 1;
  const mePeriodXp = period === 'monthly' ? Math.max(weeklyXp, Math.min(totalXp, weeklyXp * 2)) : weeklyXp;

  const combined: Omit<LeaderboardEntry, 'rank'>[] = [
    ...benchmarks.map((b) => ({
      userId: b.id,
      displayName: formatPrivacyDisplayName(b.name),
      targetExam: b.exam,
      periodXp: b.weeklyXp * multiplier,
      totalXp: b.weeklyXp * 4,
      studyStreak: 5,
      isCurrentUser: false,
    })),
    {
      userId: currentUserId,
      displayName: `${formatPrivacyDisplayName(currentUserName ?? 'You')} (You)`,
      targetExam,
      periodXp: mePeriodXp,
      totalXp,
      studyStreak,
      isCurrentUser: true,
    },
  ];

  return combined
    .sort((a, b) => b.periodXp - a.periodXp || b.totalXp - a.totalXp)
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
}
