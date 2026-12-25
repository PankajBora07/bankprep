import React, { useMemo } from 'react';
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
import { SUBJECTS } from '../data/subjects';
import { EXAMS } from '../data/exams';
import { BADGE_DEFS, getLevelInfo, SAMPLE_WEEKLY_LEADERBOARD } from '../data/gamification';
import { cn, formatDateShort } from '../lib/utils';

const PIE_COLORS = ['#7C3AED', '#2563EB', '#06B6D4', '#F97316', '#EC4899'];

function renderBadgeIcon(icon: string) {
  switch (icon) {
    case 'flame': return Flame;
    case 'trophy': return Trophy;
    case 'book': return BookOpen;
    case 'target': return Target;
    case 'zap': return Zap;
    case 'star': return Star;
    case 'brain': return Brain;
    default: return Award;
  }
}

export const DashboardPage: React.FC = () => {
  const {
    topics,
    questions,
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
  } = useApp();

  const totalTopics = topics.length;
  const doneCount = completedTopics.length;
  const pendingCount = Math.max(0, totalTopics - doneCount);
  const overallPct = totalTopics ? Math.round((doneCount / totalTopics) * 100) : 0;
  const levelInfo = getLevelInfo(xp);

  const totalQuestionsAttempted = useMemo(() => {
    const fromQuizzes = quizAttempts.reduce((acc, q) => acc + q.total, 0);
    const fromMocks = mockAttempts.reduce((acc, m) => acc + m.correct + m.wrong, 0);
    return fromQuizzes + fromMocks;
  }, [quizAttempts, mockAttempts]);

  const avgSolvingSeconds = useMemo(() => {
    const samples = [
      ...mockAttempts.map((m) => m.avgTimePerQuestion).filter((n): n is number => typeof n === 'number' && n > 0),
      ...quizAttempts.map((q) => q.avgSeconds).filter((n): n is number => typeof n === 'number' && n > 0),
    ];
    return samples.length ? Math.round(samples.reduce((a, b) => a + b, 0) / samples.length) : 45;
  }, [mockAttempts, quizAttempts]);

  const accuracySeries = useMemo(() => {
    const items = [
      ...quizAttempts.slice(0, 6).map((q) => ({
        label: q.label.slice(0, 12),
        accuracy: q.accuracy,
        date: q.date,
      })),
      ...mockAttempts.slice(0, 6).map((m) => ({
        label: m.examName,
        accuracy: m.accuracy,
        date: m.completedAt,
      })),
    ]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-8);

    return items.length > 0 ? items : [{ label: 'Start', accuracy: 0, date: '' }];
  }, [quizAttempts, mockAttempts]);

  const mockComparisonData = useMemo(() => {
    return mockAttempts
      .slice(0, 6)
      .reverse()
      .map((m) => ({
        name: `${m.examName} (${m.stage[0]})`,
        scorePct: m.maxScore > 0 ? Math.round((Math.max(0, m.score) / m.maxScore) * 100) : 0,
        accuracy: m.accuracy,
      }));
  }, [mockAttempts]);

  const subjectStats = useMemo(() => {
    return SUBJECTS.map((s) => {
      const sTopics = topics.filter((t) => t.subjectId === s.id);
      const sDone = sTopics.filter((t) => completedTopics.includes(t.id)).length;
      const pct = sTopics.length ? Math.round((sDone / sTopics.length) * 100) : 0;
      const qSubj = quizAttempts.filter((q) => q.subjectId === s.id);
      const mSubj = mockAttempts.flatMap((m) => m.sectionBreakdown.filter((b) => b.subjectId === s.id));
      const accSamples = [...qSubj.map((x) => x.accuracy), ...mSubj.map((x) => x.accuracy)];
      const accuracy = accSamples.length
        ? Math.round(accSamples.reduce((a, b) => a + b, 0) / accSamples.length)
        : 0;
      return { id: s.id, name: s.shortName, completed: sDone, total: sTopics.length, pct, accuracy };
    });
  }, [topics, completedTopics, quizAttempts, mockAttempts]);

  const strongAreas = useMemo(
    () => subjectStats.slice().sort((a, b) => b.pct + b.accuracy - (a.pct + a.accuracy)).slice(0, 2),
    [subjectStats]
  );

  const weakAreas = useMemo(
    () => subjectStats.slice().sort((a, b) => a.pct - b.pct).slice(0, 3),
    [subjectStats]
  );

  const nextTopic = useMemo(
    () => topics.find((t) => !completedTopics.includes(t.id)) ?? topics[0],
    [topics, completedTopics]
  );

  const leaderboard = useMemo(() => {
    const me = {
      id: 'current-user',
      name: user ? `${user.name} (You)` : 'You (Demo)',
      exam: EXAMS.find((e) => e.id === (user?.targetExam ?? 'ibps-po'))?.shortName ?? 'IBPS PO',
      weeklyXp,
      isMe: true,
    };
    return [...SAMPLE_WEEKLY_LEADERBOARD.map((r) => ({ ...r, isMe: false })), me].sort(
      (a, b) => b.weeklyXp - a.weeklyXp
    );
  }, [user, weeklyXp]);

  const savedBookmarked = questions.filter((q) => bookmarkedQuestions.includes(q.id)).slice(0, 4);
  const dueRevisions = revisionTasks.filter((r) => !r.completed).length;
  const pendingWrong = wrongQuestions.filter((w) => !w.resolved).length;

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
            Student Analytics &amp; Gamification Hub
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            {user ? `Welcome back, ${user.name.split(' ')[0]}!` : 'Your Preparation Dashboard'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Live progress, speed/accuracy analytics, XP level, badges, leaderboard &amp; personalized coaching.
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
                <option key={e.id} value={e.id}>Target: {e.shortName}</option>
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
              <span>{levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP</span>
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
            <div className="text-2xl font-extrabold">{unlockedBadgeIds.length}/{BADGE_DEFS.length}</div>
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

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
        {[
          { icon: Target, label: 'Prep Progress', value: `${overallPct}%`, grad: 'from-violet-600 to-purple-500' },
          { icon: CheckCircle2, label: 'Completed', value: `${doneCount}`, grad: 'from-emerald-500 to-teal-500' },
          { icon: Clock, label: 'Pending Topics', value: `${pendingCount}`, grad: 'from-blue-600 to-cyan-500' },
          { icon: Flame, label: 'Study Streak', value: `${studyStreak}d`, grad: 'from-orange-500 to-amber-500' },
          { icon: Award, label: 'Qs Attempted', value: `${totalQuestionsAttempted}`, grad: 'from-fuchsia-600 to-pink-500' },
          { icon: Gauge, label: 'Avg Time / Q', value: `${avgSolvingSeconds}s`, grad: 'from-indigo-600 to-blue-500' },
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

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-surface p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Weekly Accuracy Trend (%)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={accuracySeries}>
                <defs>
                  <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="accuracy" stroke="#7C3AED" strokeWidth={3} fill="url(#accGrad)" name="Accuracy %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 card-surface p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Subject Accuracy vs Coverage</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectStats}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="pct" name="Coverage %" fill="#7C3AED" radius={[5, 5, 0, 0]} />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#06B6D4" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Mock Test Comparison + Subject Coverage Pie */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 card-surface p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Mock Test Comparison (Score % vs Accuracy %)</h2>
          {mockComparisonData.length === 0 ? (
            <p className="text-sm text-slate-500 py-10 text-center">Complete a mock test to unlock comparison graphs.</p>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockComparisonData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="scorePct" name="Score %" fill="#2563EB" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="accuracy" name="Accuracy %" fill="#10B981" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 card-surface p-6 space-y-3">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Syllabus Distribution</h2>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={subjectStats} dataKey="total" nameKey="name" innerRadius={42} outerRadius={68} paddingAngle={4}>
                  {subjectStats.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            {subjectStats.map((s, idx) => (
              <div key={s.id} className="flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                {s.name}: {s.completed}/{s.total}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Achievement Badges + Weekly Leaderboard */}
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
                    <div className="text-[11px] text-slate-500 truncate">{unlocked ? b.description : b.requirementText}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 card-surface p-6 space-y-4">
          <div>
            <h2 className="text-lg font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
              <Trophy className="h-5 w-5 text-orange-500" /> Weekly Leaderboard
            </h2>
            <p className="text-[11px] text-slate-400">Sample peer benchmarks vs your live weekly XP</p>
          </div>
          <div className="space-y-2.5">
            {leaderboard.map((row, idx) => (
              <div
                key={row.id}
                className={cn(
                  'rounded-2xl px-4 py-3 flex items-center justify-between gap-3 border',
                  row.isMe
                    ? 'bg-violet-600/10 border-violet-500 ring-1 ring-violet-500/30'
                    : 'bg-slate-50 dark:bg-slate-800/60 border-transparent'
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold',
                      idx === 0
                        ? 'bg-amber-400 text-slate-900'
                        : idx === 1
                        ? 'bg-slate-300 text-slate-900'
                        : idx === 2
                        ? 'bg-orange-400 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    )}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{row.name}</div>
                    <div className="text-[10px] font-semibold text-slate-500">{row.exam}</div>
                  </div>
                </div>
                <span className="font-extrabold text-sm text-violet-600 dark:text-cyan-400 shrink-0">
                  {row.weeklyXp} XP
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Strong / Weak + Recommended Next Topic */}
      {nextTopic && (
        <section className="rounded-3xl bg-slate-900 dark:bg-slate-950 border border-slate-800 p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <Sparkles className="h-3.5 w-3.5" /> Personalized Next Step
            </div>
            <h3 className="text-xl font-extrabold">{nextTopic.title}</h3>
            <p className="text-xs text-slate-300">
              Strongest: {strongAreas.map((s) => s.name).join(', ')} • Needs attention: {weakAreas[0]?.name}
            </p>
          </div>
          <Link to={`/topic/${nextTopic.slug}`} className="btn-orange shrink-0 py-2.5 text-xs">
            Continue Learning <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      )}

      {/* Weak Areas + Bookmarks + History */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="card-surface p-6 space-y-4">
          <h3 className="font-extrabold text-base flex items-center gap-2 text-slate-900 dark:text-white">
            <AlertTriangle className="h-[18px] w-[18px] text-orange-500" /> Focus / Weak Areas
          </h3>
          <div className="space-y-3">
            {weakAreas.map((area) => (
              <Link key={area.id} to={`/syllabus?subject=${area.id}`} className="block rounded-xl bg-orange-500/5 border border-orange-500/15 p-3.5 hover:border-orange-400">
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span>{area.name}</span>
                  <span className="text-orange-600 dark:text-orange-400">{area.pct}% done</span>
                </div>
                <div className="h-1.5 rounded-full bg-orange-200/50 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-orange-500" style={{ width: `${area.pct}%` }} />
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base flex items-center gap-2 text-slate-900 dark:text-white">
              <Bookmark className="h-[18px] w-[18px] text-violet-600 dark:text-cyan-400" /> Saved Bookmarks
            </h3>
            <Link to="/pyq-bank" className="text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline">PYQ Bank</Link>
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
        </div>
      </div>
    </div>
  );
};
