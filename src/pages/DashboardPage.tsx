import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  CheckCircle2,
  Clock,
  Target,
  Bookmark,
  ArrowRight,
  AlertTriangle,
  Award,
  Sparkles,
  History,
  Trophy,
  Zap,
  Star,
  Brain,
  BookOpen,
  Gauge,
  Bot,
  TrendingUp,
  TrendingDown,
  Minus,
  CalendarPlus,
  Shield,
  BarChart2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { CloudSyncBanner } from '../components/CloudSyncBanner';
import { EmptyState } from '../components/EmptyState';
import { SUBJECTS, SUBJECT_MAP } from '../data/subjects';
import { EXAMS } from '../data/exams';
import { BADGE_DEFS, getLevelInfo } from '../data/gamification';
import {
  compareMockAttempts,
  computeDailyAndWeeklyProgress,
  computeOverallMetrics,
  computeSubjectPerformance,
  computeTopicPerformance,
  generatePersonalizedRecommendations,
  LeaderboardEntry,
} from '../lib/analytics';
import { cn, formatDateShort } from '../lib/utils';

const PIE_COLORS = ['#7C3AED', '#2563EB', '#06B6D4', '#F97316', '#EC4899'];

function renderBadgeIcon(icon: string) {
  switch (icon) {
    case 'flame':
      return Flame;
    case 'trophy':
      return Trophy;
    case 'book':
      return BookOpen;
    case 'target':
      return Target;
    case 'zap':
      return Zap;
    case 'star':
      return Star;
    case 'brain':
      return Brain;
    default:
      return Award;
  }
}

export const DashboardPage: React.FC = () => {
  const {
    topics,
    questions,
    mockTests,
    completedTopics,
    bookmarkedQuestions,
    wrongQuestions,
    revisionTasks,
    mockAttempts,
    quizAttempts,
    studyStreak,
    xp,
    weeklyXp,
    unlockedBadgeIds,
    user,
    history,
    updateTargetExam,
    addCustomRevisionTask,
    fetchLeaderboard,
    notify,
  } = useApp();

  const [progressView, setProgressView] = useState<'daily' | 'weekly'>('daily');
  const [topicFilter, setTopicFilter] = useState<'attempted' | 'weak' | 'all'>('attempted');
  const [lbPeriod, setLbPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [lbEntries, setLbEntries] = useState<LeaderboardEntry[]>([]);
  const [lbLive, setLbLive] = useState<boolean>(false);
  const [lbLoading, setLbLoading] = useState<boolean>(true);
  const [lbError, setLbError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLbLoading(true);
    setLbError(null);
    fetchLeaderboard(lbPeriod)
      .then((res) => {
        if (!active) return;
        setLbEntries(res.entries);
        setLbLive(res.isLive);
        if (res.error) setLbError(res.error);
      })
      .catch((err) => {
        if (!active) return;
        setLbError(err instanceof Error ? err.message : 'Unable to load leaderboard');
      })
      .finally(() => {
        if (active) setLbLoading(false);
      });
    return () => {
      active = false;
    };
  }, [lbPeriod, xp, weeklyXp, user?.id, fetchLeaderboard]);

  const totalTopics = topics.length;
  const doneCount = completedTopics.length;
  const pendingCount = Math.max(0, totalTopics - doneCount);
  const levelInfo = getLevelInfo(xp);

  const overall = useMemo(
    () => computeOverallMetrics(quizAttempts, mockAttempts, doneCount, totalTopics),
    [quizAttempts, mockAttempts, doneCount, totalTopics]
  );

  const subjectStats = useMemo(
    () => computeSubjectPerformance(topics, completedTopics, quizAttempts, mockAttempts, wrongQuestions, questions),
    [topics, completedTopics, quizAttempts, mockAttempts, wrongQuestions, questions]
  );

  const topicStats = useMemo(
    () => computeTopicPerformance(topics, completedTopics, quizAttempts, wrongQuestions, questions),
    [topics, completedTopics, quizAttempts, wrongQuestions, questions]
  );

  const { daily: dailyProgress, weekly: weeklyProgress } = useMemo(
    () => computeDailyAndWeeklyProgress(quizAttempts, mockAttempts, history),
    [quizAttempts, mockAttempts, history]
  );

  const mockComparison = useMemo(() => compareMockAttempts(mockAttempts), [mockAttempts]);

  const recommendations = useMemo(
    () =>
      generatePersonalizedRecommendations({
        topicPerf: topicStats,
        subjectPerf: subjectStats,
        mockTests,
        mockAttempts,
        revisionTasks,
        wrongQuestions,
      }),
    [topicStats, subjectStats, mockTests, mockAttempts, revisionTasks, wrongQuestions]
  );

  const visibleTopicRows = useMemo(() => {
    const base =
      topicFilter === 'weak'
        ? topicStats.filter((t) => t.status === 'weak')
        : topicFilter === 'attempted'
        ? topicStats.filter((t) => t.attempts > 0 || t.unresolvedWrong > 0)
        : topicStats;
    return base.slice(0, 12);
  }, [topicStats, topicFilter]);

  const weakSubjects = useMemo(
    () => subjectStats.filter((s) => s.isWeak),
    [subjectStats]
  );

  const subjectChartData = useMemo(
    () =>
      subjectStats.map((s) => ({
        id: s.subjectId,
        name: s.name,
        coverage: s.coveragePct,
        accuracy: s.accuracy ?? 0,
        total: s.totalTopics,
        completed: s.completedTopics,
      })),
    [subjectStats]
  );

  const savedBookmarked = questions.filter((q) => bookmarkedQuestions.includes(q.id)).slice(0, 4);
  const dueRevisions = revisionTasks.filter((r) => !r.completed).length;
  const pendingWrong = wrongQuestions.filter((w) => !w.resolved).length;

  const hasProgressData = quizAttempts.length > 0 || mockAttempts.length > 0;

  return (
    <div className="space-y-7 animate-fade-in">
      <CloudSyncBanner />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
            Student Analytics &amp; Leaderboard Hub
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            {user ? `Welcome back, ${user.name.split(' ')[0]}!` : 'Your Preparation Dashboard'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Real-time accuracy, topic weakness detection, attempt comparisons, XP rankings &amp; study recommendations.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {user && (
            <select
              value={user.targetExam}
              onChange={(e) => updateTargetExam(e.target.value as typeof user.targetExam)}
              className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-bold outline-none"
            >
              {EXAMS.map((e) => (
                <option key={e.id} value={e.id}>
                  Target: {e.shortName}
                </option>
              ))}
            </select>
          )}
          <Link to="/ai-assistant" className="btn-secondary py-2 text-xs">
            <Bot className="h-4 w-4 text-violet-600" /> AI Coach
          </Link>
          <Link to="/mock-tests" className="btn-primary py-2 text-xs">
            Take Mock Test
          </Link>
        </div>
      </div>

      {/* XP Level & Gamification Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 p-6 sm:p-7 text-white shadow-glow grid lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
            <Trophy className="h-3.5 w-3.5 text-amber-300" /> Level {levelInfo.level} • {levelInfo.title}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold">
            {xp} Total XP <span className="text-base font-semibold text-white/80">({weeklyXp} XP this week)</span>
          </h2>
          <div className="space-y-1.5 max-w-lg">
            <div className="flex justify-between text-xs font-semibold text-white/85">
              <span>Progress to Level {levelInfo.level + 1}</span>
              <span>
                {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
              </span>
            </div>
            <div className="h-3 rounded-full bg-black/25 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 to-orange-400 transition-all duration-500"
                style={{ width: `${levelInfo.pct}%` }}
              />
            </div>
          </div>
        </div>
        <div className="lg:col-span-5 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-black/20 backdrop-blur border border-white/15 p-3">
            <div className="text-2xl font-extrabold">
              {unlockedBadgeIds.length}/{BADGE_DEFS.length}
            </div>
            <div className="text-[10px] font-bold uppercase text-white/80">Badges</div>
          </div>
          <div className="rounded-2xl bg-black/20 backdrop-blur border border-white/15 p-3">
            <div className="text-2xl font-extrabold">{dueRevisions}</div>
            <div className="text-[10px] font-bold uppercase text-white/80">Revisions</div>
          </div>
          <div className="rounded-2xl bg-black/20 backdrop-blur border border-white/15 p-3">
            <div className="text-2xl font-extrabold">{pendingWrong}</div>
            <div className="text-[10px] font-bold uppercase text-white/80">Wrong Qs</div>
          </div>
        </div>
      </section>

      {/* KPI Row — Never fabricates metrics when no attempts exist */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
        {[
          { icon: Target, label: 'Syllabus Done', value: `${overall.syllabusCoveragePct}%`, grad: 'from-violet-600 to-purple-500' },
          { icon: CheckCircle2, label: 'Overall Accuracy', value: overall.overallAccuracy !== null ? `${overall.overallAccuracy}%` : '—', grad: 'from-emerald-500 to-teal-500' },
          { icon: Clock, label: 'Pending Topics', value: `${pendingCount}`, grad: 'from-blue-600 to-cyan-500' },
          { icon: Flame, label: 'Study Streak', value: `${studyStreak}d`, grad: 'from-orange-500 to-amber-500' },
          { icon: Award, label: 'Qs Attempted', value: `${overall.totalAttempted}`, grad: 'from-fuchsia-600 to-pink-500' },
          { icon: Gauge, label: 'Avg Time / Q', value: overall.avgTimePerQuestion !== null ? `${overall.avgTimePerQuestion}s` : '—', grad: 'from-indigo-600 to-blue-500' },
        ].map((kpi, i) => (
          <div key={i} className="card-surface p-4 flex items-center gap-3">
            <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow', kpi.grad)}>
              <kpi.icon className="h-[18px] w-[18px]" />
            </div>
            <div className="min-w-0">
              <div className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight">{kpi.value}</div>
              <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">{kpi.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Personalized Study Recommendations (from real performance data) */}
      <section className="card-surface p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
              <Sparkles className="h-3.5 w-3.5" /> Personalized Study Recommendations
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Prioritized Actions Based on Your Actual Performance
            </h2>
          </div>
          <Link to="/revision" className="text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline">
            Open Study Planner &amp; Revision →
          </Link>
        </div>

        {recommendations.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="All caught up!"
            description="Complete more quizzes or mock tests to receive targeted study recommendations."
          />
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {recommendations.map((rec) => (
              <div
                key={rec.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase',
                        rec.priority === 'high'
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      )}
                    >
                      {rec.priority} priority • {rec.type.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white">{rec.title}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{rec.reason}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                  <Link
                    to={rec.route}
                    className="inline-flex items-center gap-1 text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline"
                  >
                    {rec.actionLabel} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  {rec.topicId && rec.subjectId && (
                    <button
                      type="button"
                      onClick={() => {
                        addCustomRevisionTask(rec.title, rec.subjectId!, 1);
                        notify('Added 1-day revision task to Study Planner!', 'success');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-violet-400"
                    >
                      <CalendarPlus className="h-3 w-3 text-violet-500" /> Schedule
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Daily / Weekly Progress Chart + Subject Accuracy vs Coverage */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {progressView === 'daily' ? 'Daily Progress (Last 7 Days)' : 'Weekly Progress (Last 4 Weeks)'}
              </h2>
              <p className="text-xs text-slate-500">Questions attempted and accuracy % from your recorded sessions</p>
            </div>
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              {(['daily', 'weekly'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setProgressView(v)}
                  className={cn(
                    'rounded-lg px-3 py-1 text-xs font-bold capitalize transition-all',
                    progressView === v
                      ? 'bg-white dark:bg-slate-900 text-violet-600 dark:text-cyan-400 shadow-sm'
                      : 'text-slate-500'
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {!hasProgressData ? (
            <EmptyState
              icon={BarChart2}
              title="No Quiz or Mock Activity Yet"
              description="Attempt any Practice MCQ set, Daily Hub 20Q quiz, or Mock Test to populate your daily and weekly charts."
              action={
                <Link to="/practice" className="btn-primary py-2 text-xs">
                  Start Practicing
                </Link>
              }
            />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={
                    progressView === 'daily'
                      ? dailyProgress.map((d) => ({
                          label: d.label,
                          questionsAttempted: d.questionsAttempted,
                          accuracy: d.accuracy ?? 0,
                        }))
                      : weeklyProgress.map((w) => ({
                          label: w.weekLabel,
                          questionsAttempted: w.questionsAttempted,
                          accuracy: w.accuracy ?? 0,
                        }))
                  }
                >
                  <defs>
                    <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="accuracy"
                    stroke="#7C3AED"
                    strokeWidth={3}
                    fill="url(#accGrad)"
                    name="Accuracy %"
                  />
                  <Area
                    type="monotone"
                    dataKey="questionsAttempted"
                    stroke="#06B6D4"
                    strokeWidth={2}
                    fillOpacity={0}
                    name="Qs Attempted"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 card-surface p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Subject Accuracy vs Coverage</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="coverage" name="Coverage %" fill="#7C3AED" radius={[5, 5, 0, 0]} />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#06B6D4" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Mock Test Score Trends + Attempt Comparison */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 card-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Mock Test Score Trends &amp; Attempt Comparison
              </h2>
              <p className="text-xs text-slate-500">Compare your latest CBT attempt against your previous attempt</p>
            </div>
            {mockComparison.latest && mockComparison.previous && (
              <div className="flex items-center gap-2 flex-wrap text-xs font-bold">
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-1',
                    (mockComparison.scorePctDelta ?? 0) >= 0
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  )}
                >
                  {(mockComparison.scorePctDelta ?? 0) > 0 ? (
                    <TrendingUp className="h-3.5 w-3.5" />
                  ) : (mockComparison.scorePctDelta ?? 0) < 0 ? (
                    <TrendingDown className="h-3.5 w-3.5" />
                  ) : (
                    <Minus className="h-3.5 w-3.5" />
                  )}
                  Score {mockComparison.scorePctDelta! >= 0 ? '+' : ''}
                  {mockComparison.scorePctDelta}%
                </span>
                <span className="rounded-full bg-blue-500/15 text-blue-700 dark:text-blue-300 px-2.5 py-1">
                  Accuracy {mockComparison.accuracyDelta! >= 0 ? '+' : ''}
                  {mockComparison.accuracyDelta}%
                </span>
              </div>
            )}
          </div>

          {mockComparison.trend.length === 0 ? (
            <EmptyState
              icon={History}
              title="No Mock Attempts Recorded"
              description="Complete a Prelims or Mains mock test to unlock score trend graphs and attempt-over-attempt comparisons."
              action={
                <Link to="/mock-tests" className="btn-primary py-2 text-xs">
                  Browse Mock Tests
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              {mockComparison.latest && (
                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-2xl bg-violet-500/5 border border-violet-500/20 p-3.5">
                    <div className="text-[10px] font-extrabold uppercase text-violet-600 dark:text-cyan-400">
                      Latest Attempt
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                      {mockComparison.latest.mockTitle}
                    </div>
                    <div className="text-slate-500 mt-1">
                      Score: <b>{mockComparison.latest.score}/{mockComparison.latest.maxScore}</b> • Accuracy:{' '}
                      <b>{mockComparison.latest.accuracy}%</b>
                    </div>
                  </div>
                  {mockComparison.previous ? (
                    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3.5">
                      <div className="text-[10px] font-extrabold uppercase text-slate-500">Previous Attempt</div>
                      <div className="font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                        {mockComparison.previous.mockTitle}
                      </div>
                      <div className="text-slate-500 mt-1">
                        Score: <b>{mockComparison.previous.score}/{mockComparison.previous.maxScore}</b> • Accuracy:{' '}
                        <b>{mockComparison.previous.accuracy}%</b>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-300 dark:border-slate-700 p-3.5 flex items-center text-slate-500">
                      Take one more mock test to unlock side-by-side comparison.
                    </div>
                  )}
                </div>
              )}

              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockComparison.trend}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="scorePct" name="Score %" fill="#2563EB" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="accuracy" name="Accuracy %" fill="#10B981" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 card-surface p-6 space-y-3">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Syllabus Distribution</h2>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={subjectChartData} dataKey="total" nameKey="name" innerRadius={42} outerRadius={68} paddingAngle={4}>
                  {subjectChartData.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            {subjectChartData.map((s, idx) => (
              <div key={s.id} className="flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                {s.name}: {s.completed}/{s.total}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Topic-Wise Performance Table & Weakness Detection */}
      <section className="card-surface overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Topic-Wise Performance &amp; Weakness Detection
            </h2>
            <p className="text-xs text-slate-500">
              Computed strictly from your recorded topic quizzes and unresolved mistakes
            </p>
          </div>
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {([
              { id: 'attempted', label: 'Attempted' },
              { id: 'weak', label: 'Weak Topics' },
              { id: 'all', label: 'All Topics' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTopicFilter(tab.id)}
                className={cn(
                  'rounded-lg px-3 py-1 text-xs font-bold transition-all',
                  topicFilter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-violet-600 dark:text-cyan-400 shadow-sm'
                    : 'text-slate-500'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {visibleTopicRows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Target}
              title={topicFilter === 'weak' ? 'No Weak Topics Detected Yet' : 'No Topic Quiz Data Yet'}
              description="Complete topic-wise practice quizzes to see per-topic accuracy, solving speed, and weakness alerts."
              action={
                <Link to="/practice" className="btn-primary py-2 text-xs">
                  Go to Practice MCQs
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[640px]">
              <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Topic</th>
                  <th className="px-4 py-3 text-center">Subject</th>
                  <th className="px-4 py-3 text-center">Qs</th>
                  <th className="px-4 py-3 text-center">Accuracy</th>
                  <th className="px-4 py-3 text-center">Avg Time</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visibleTopicRows.map((t) => (
                  <tr key={t.topicId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3 font-bold text-slate-900 dark:text-white">{t.title}</td>
                    <td className="px-4 py-3 text-center text-xs text-slate-500">
                      {SUBJECT_MAP[t.subjectId]?.shortName ?? t.subjectId}
                    </td>
                    <td className="px-4 py-3 text-center text-xs font-semibold">{t.totalQuestions}</td>
                    <td className="px-4 py-3 text-center font-bold">
                      {t.accuracy !== null ? `${t.accuracy}%` : '—'}
                    </td>
                    <td className="px-4 py-3 text-center text-xs text-slate-500">
                      {t.avgSeconds !== null ? `${t.avgSeconds}s` : '—'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase',
                          t.status === 'weak'
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                            : t.status === 'moderate'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : t.status === 'strong'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500'
                        )}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        to={`/topic/${t.slug}`}
                        className="text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline"
                      >
                        Revise →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Achievement Badges + Privacy-Safe Weekly/Monthly Leaderboard */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
              <Award className="h-5 w-5 text-amber-500" /> Achievement Badges
            </h2>
            <span className="text-xs font-bold text-violet-600 dark:text-cyan-400">
              {unlockedBadgeIds.length} / {BADGE_DEFS.length} Unlocked
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {BADGE_DEFS.map((b) => {
              const unlocked = unlockedBadgeIds.includes(b.id);
              const Icon = renderBadgeIcon(b.icon);
              return (
                <div
                  key={b.id}
                  className={cn(
                    'rounded-2xl border p-3.5 flex items-center gap-3 transition-all',
                    unlocked
                      ? 'bg-white dark:bg-slate-900 border-violet-400/50 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60 grayscale'
                  )}
                >
                  <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow', b.gradient)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{b.title}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {unlocked ? b.description : b.requirementText}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 card-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
                <Trophy className="h-5 w-5 text-orange-500" /> XP Leaderboard
              </h2>
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <Shield className="h-3 w-3 text-emerald-500" />
                {lbLive ? 'Server-ranked • Privacy protected' : 'Demo / Offline peer benchmark'}
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              {(['weekly', 'monthly'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setLbPeriod(p)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-xs font-bold capitalize transition-all',
                    lbPeriod === p
                      ? 'bg-white dark:bg-slate-900 text-violet-600 dark:text-cyan-400 shadow-sm'
                      : 'text-slate-500'
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {lbError && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-300">
              Showing local benchmark ({lbError})
            </div>
          )}

          {lbLoading ? (
            <div className="space-y-2.5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/60 animate-pulse" />
              ))}
            </div>
          ) : lbEntries.length === 0 ? (
            <EmptyState
              icon={Trophy}
              title="No Rankings Yet"
              description="Earn XP by completing topics, daily quizzes, and mock tests to appear on the leaderboard."
            />
          ) : (
            <div className="space-y-2.5">
              {lbEntries.slice(0, 8).map((row) => (
                <div
                  key={`${row.userId}-${row.rank}`}
                  className={cn(
                    'rounded-2xl px-4 py-3 flex items-center justify-between gap-3 border',
                    row.isCurrentUser
                      ? 'bg-violet-600/10 border-violet-500 ring-1 ring-violet-500/30'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-transparent'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold',
                        row.rank === 1
                          ? 'bg-amber-400 text-slate-900'
                          : row.rank === 2
                          ? 'bg-slate-300 text-slate-900'
                          : row.rank === 3
                          ? 'bg-orange-400 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                      )}
                    >
                      {row.rank}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {row.displayName}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500">
                        {row.targetExam} • {row.studyStreak}d streak
                      </div>
                    </div>
                  </div>
                  <span className="font-extrabold text-sm text-violet-600 dark:text-cyan-400 shrink-0">
                    {row.periodXp} XP
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Weak Subjects + Bookmarks + History */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="card-surface p-6 space-y-4">
          <h3 className="font-extrabold text-base flex items-center gap-2 text-slate-900 dark:text-white">
            <AlertTriangle className="h-[18px] w-[18px] text-orange-500" /> Low-Performing Subjects
          </h3>
          {weakSubjects.length === 0 ? (
            <p className="text-xs text-slate-500">
              No low-performing subjects flagged yet. Subjects with accuracy &lt; 65% or 2+ unresolved mistakes appear here.
            </p>
          ) : (
            <div className="space-y-3">
              {weakSubjects.map((area) => (
                <Link
                  key={area.subjectId}
                  to={`/syllabus?subject=${area.subjectId}`}
                  className="block rounded-xl bg-orange-500/5 border border-orange-500/15 p-3.5 hover:border-orange-400"
                >
                  <div className="flex justify-between text-xs font-bold mb-1.5">
                    <span>{area.name}</span>
                    <span className="text-orange-600 dark:text-orange-400">
                      {area.accuracy !== null ? `${area.accuracy}% acc` : `${area.unresolvedWrongCount} mistakes`}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-orange-200/50 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-orange-500" style={{ width: `${area.accuracy ?? area.coveragePct}%` }} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base flex items-center gap-2 text-slate-900 dark:text-white">
              <Bookmark className="h-[18px] w-[18px] text-violet-600 dark:text-cyan-400" /> Saved Bookmarks
            </h3>
            <Link to="/pyq-bank" className="text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline">
              PYQ Bank
            </Link>
          </div>
          {savedBookmarked.length === 0 ? (
            <p className="text-xs text-slate-500">Bookmark tricky MCQs during practice or PYQ review!</p>
          ) : (
            <div className="space-y-2.5">
              {savedBookmarked.map((q) => (
                <div key={q.id} className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs">
                  <div className="font-bold text-violet-600 dark:text-cyan-400 mb-0.5">{q.topicTitle}</div>
                  <p className="text-slate-700 dark:text-slate-200 line-clamp-2">{q.question}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface p-6 space-y-4">
          <h3 className="font-extrabold text-base flex items-center gap-2 text-slate-900 dark:text-white">
            <History className="h-[18px] w-[18px] text-blue-600 dark:text-cyan-400" /> Learning History
          </h3>
          {history.length === 0 ? (
            <p className="text-xs text-slate-500">Your recent topics, quizzes, and mock completions appear here.</p>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {history.slice(0, 7).map((h) => (
                <div key={h.id} className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 flex items-start justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-800 dark:text-slate-100 truncate">{h.title}</div>
                    <div className="text-slate-500 truncate">{h.meta}</div>
                  </div>
                  <span className="text-[10px] text-slate-400 shrink-0">{formatDateShort(h.timestamp)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
