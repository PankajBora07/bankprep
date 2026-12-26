import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  XCircle,
  Trophy,
  Flame,
  BookOpenCheck,
  Target,
  Clock,
  Star,
  ChevronRight,
  Zap,
  ShieldCheck,
  Bot,
  Archive,
  Repeat,
  Library,
  CalendarClock,
  Play,
  Circle,
  Newspaper,
  AlertTriangle,
  TrendingUp,
  BookOpen,
  PlaySquare,
  Calculator,
  Brain,
  ExternalLink,
  LogIn,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { EXAMS, EXAM_MAP } from '../data/exams';
import { SUBJECTS, SUBJECT_MAP } from '../data/subjects';
import { STUDY_ROADMAPS } from '../data/roadmaps';
import { getLevelInfo, XP_REWARDS } from '../data/gamification';
import { SubjectIcon } from '../components/SubjectIcon';
import { useApp } from '../context/AppContext';
import { SubjectId } from '../types';
import { cn, formatDateShort } from '../lib/utils';

const DAILY_PLAN_ITEMS: Array<{
  id: string;
  subjectId: SubjectId;
  subjectLabel: string;
  task: string;
  duration: string;
  to: string;
}> = [
  {
    id: 'dp-quant',
    subjectId: 'quant',
    subjectLabel: 'Quantitative Aptitude',
    task: 'Speed math warm-up + 10 Arithmetic/DI MCQs',
    duration: '45 min',
    to: '/practice?subject=quant',
  },
  {
    id: 'dp-reasoning',
    subjectId: 'reasoning',
    subjectLabel: 'Reasoning Ability',
    task: 'Solve 2 timed puzzles + Syllogism/Inequality drill',
    duration: '45 min',
    to: '/practice?subject=reasoning',
  },
  {
    id: 'dp-english',
    subjectId: 'english',
    subjectLabel: 'English Language',
    task: '1 editorial reading + 5 daily vocabulary words',
    duration: '30 min',
    to: '/daily',
  },
  {
    id: 'dp-ga',
    subjectId: 'ga',
    subjectLabel: 'General Awareness',
    task: 'Read Banking/RBI briefings & take quick recall quiz',
    duration: '25 min',
    to: '/current-affairs',
  },
];

const QUICK_ACCESS_CARDS = [
  {
    to: '/library',
    title: 'Formula Book',
    subtitle: 'Quant & speed math PDF',
    icon: Calculator,
    grad: 'from-violet-600 to-purple-500',
  },
  {
    to: '/daily',
    title: 'Vocabulary Builder',
    subtitle: 'Daily words + Hinglish',
    icon: BookOpen,
    grad: 'from-blue-600 to-cyan-500',
  },
  {
    to: '/pyq-bank',
    title: 'Previous Year Qs',
    subtitle: 'Verified PYQ archive',
    icon: Archive,
    grad: 'from-cyan-500 to-teal-500',
  },
  {
    to: '/mock-tests',
    title: 'Mock Tests',
    subtitle: 'IBPS/SBI/RRB CBT mode',
    icon: Target,
    grad: 'from-orange-500 to-amber-500',
  },
  {
    to: '/revision',
    title: 'Smart Revision',
    subtitle: '1/3/7-day recall + notes',
    icon: Repeat,
    grad: 'from-emerald-500 to-teal-500',
  },
  {
    to: '/youtube',
    title: 'YouTube Lectures',
    subtitle: 'Official channel links',
    icon: PlaySquare,
    grad: 'from-rose-500 to-pink-500',
  },
];

const TESTIMONIALS = [
  {
    name: 'Ananya Verma',
    role: 'IBPS PO Aspirant • Lucknow',
    quote:
      'Having both English and Hinglish explanations inside every chapter made SI/CI and Syllogism click in half the time. The mock analysis shows exactly where my accuracy drops.',
    accent: 'from-violet-600 to-blue-600',
  },
  {
    name: 'Rohan Deshmukh',
    role: 'RRB PO & Clerk Candidate • Pune',
    quote:
      'Most websites ignore how different RRB exams are (composite timer + no English in Prelims + Computer section in Mains). BANKPREP laid out every difference clearly.',
    accent: 'from-cyan-500 to-teal-500',
  },
  {
    name: 'Sneha Nair',
    role: 'SBI Clerk Aspirant • Kochi',
    quote:
      'The 90-day roadmap kept me accountable alongside my college finals. Daily streak tracking and instant MCQ feedback keep revision fun instead of overwhelming.',
    accent: 'from-orange-500 to-amber-500',
  },
];

function getCountdownSummary(targetDate: string, nowMs: number) {
  const ms = new Date(`${targetDate}T09:00:00`).getTime() - nowMs;
  if (Number.isNaN(ms) || ms <= 0) {
    return { days: 0, hours: 0, mins: 0, expired: true };
  }
  return {
    days: Math.floor(ms / 86400000),
    hours: Math.floor((ms % 86400000) / 3600000),
    mins: Math.floor((ms % 3600000) / 60000),
    expired: false,
  };
}

export const HomePage: React.FC = () => {
  const {
    user,
    topics,
    questions,
    mockTests,
    currentAffairs,
    examSchedules,
    completedTopics,
    recentTopics,
    dailyPlanChecks,
    quizAttempts,
    mockAttempts,
    wrongQuestions,
    studyStreak,
    xp,
    toggleDailyPlanTask,
    recordQuizAttempt,
    recordWrongQuestion,
    notify,
  } = useApp();

  const [nowMs, setNowMs] = useState(Date.now());
  const [challengeTab, setChallengeTab] = useState<'quant' | 'reasoning' | 'english'>('quant');
  const [challengeAnswers, setChallengeAnswers] = useState<Record<string, number>>({});
  const [challengeSubmitted, setChallengeSubmitted] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 60000);
    return () => window.clearInterval(id);
  }, []);

  const todayKey = new Date().toISOString().slice(0, 10);
  const levelInfo = getLevelInfo(xp);

  // ---------- 1. CONTINUE LEARNING (Real visit history) ----------
  const recentTopicObjs = useMemo(() => {
    const mapped = recentTopics
      .map((r) => {
        const topic = topics.find((t) => t.id === r.topicId);
        return topic ? { topic, visitedAt: r.visitedAt } : null;
      })
      .filter((x): x is { topic: (typeof topics)[number]; visitedAt: string } => Boolean(x));
    return mapped;
  }, [recentTopics, topics]);

  const lastVisited = recentTopicObjs[0] ?? null;
  const fallbackNextTopic = useMemo(
    () => topics.find((t) => !completedTopics.includes(t.id)) ?? topics[0],
    [topics, completedTopics]
  );
  const resumeTopic = lastVisited?.topic ?? fallbackNextTopic;
  const overallProgressPct = topics.length ? Math.round((completedTopics.length / topics.length) * 100) : 0;

  // ---------- 2. TODAY'S STUDY PLAN ----------
  const completedPlanCount = DAILY_PLAN_ITEMS.filter(
    (item) => dailyPlanChecks[`${todayKey}:${item.id}`]
  ).length;
  const planPct = Math.round((completedPlanCount / DAILY_PLAN_ITEMS.length) * 100);

  // ---------- 4. MY PERFORMANCE (Strictly real logged data) ----------
  const perfStats = useMemo(() => {
    const qAttempted = quizAttempts.reduce((sum, q) => sum + q.total, 0);
    const qCorrect = quizAttempts.reduce((sum, q) => sum + q.correct, 0);
    const mAttempted = mockAttempts.reduce((sum, m) => sum + m.correct + m.wrong, 0);
    const mCorrect = mockAttempts.reduce((sum, m) => sum + m.correct, 0);
    const totalAttempted = qAttempted + mAttempted;
    const totalCorrect = qCorrect + mCorrect;
    const overallAccuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

    const bySubject = SUBJECTS.map((s) => {
      const qSubj = quizAttempts.filter((q) => q.subjectId === s.id);
      const mSubj = mockAttempts.flatMap((m) => m.sectionBreakdown.filter((b) => b.subjectId === s.id));
      const samples = [...qSubj.map((x) => x.accuracy), ...mSubj.map((x) => x.accuracy)];
      const accuracy = samples.length
        ? Math.round(samples.reduce((a, b) => a + b, 0) / samples.length)
        : null;
      return { id: s.id, name: s.shortName, accuracy, attempts: samples.length };
    });

    const measured = bySubject.filter((s): s is { id: SubjectId; name: string; accuracy: number; attempts: number } => s.accuracy !== null);
    const sortedMeasured = measured.slice().sort((a, b) => b.accuracy - a.accuracy);
    const strongest = sortedMeasured[0] ?? null;
    const weakest = sortedMeasured.length > 1 ? sortedMeasured[sortedMeasured.length - 1] : null;

    const weeklyData = [
      ...quizAttempts.slice(0, 6).map((q) => ({
        label: q.label.slice(0, 10),
        accuracy: q.accuracy,
        ts: new Date(q.date).getTime(),
      })),
      ...mockAttempts.slice(0, 6).map((m) => ({
        label: m.examName,
        accuracy: m.accuracy,
        ts: new Date(m.completedAt).getTime(),
      })),
    ]
      .sort((a, b) => a.ts - b.ts)
      .slice(-7);

    const latestMock = mockAttempts[0] ?? null;
    return { totalAttempted, overallAccuracy, bySubject, strongest, weakest, weeklyData, latestMock };
  }, [quizAttempts, mockAttempts]);

  // ---------- 5. MY WEAK TOPICS (Derived strictly from actual wrong answers & low-accuracy quizzes) ----------
  const weakTopicsList = useMemo(() => {
    const scoreMap: Record<string, { topicId: string; title: string; slug: string; subjectId: SubjectId; wrongCount: number; reason: string }> = {};

    wrongQuestions
      .filter((w) => !w.resolved)
      .forEach((w) => {
        const q = questions.find((item) => item.id === w.questionId);
        if (!q) return;
        const topic = topics.find((t) => t.id === q.topicId);
        if (!topic) return;
        if (!scoreMap[topic.id]) {
          scoreMap[topic.id] = {
            topicId: topic.id,
            title: topic.title,
            slug: topic.slug,
            subjectId: topic.subjectId,
            wrongCount: 0,
            reason: '',
          };
        }
        scoreMap[topic.id].wrongCount += w.wrongCount;
        scoreMap[topic.id].reason = `${scoreMap[topic.id].wrongCount} missed question(s)`;
      });

    quizAttempts
      .filter((q) => q.topicId && q.accuracy < 70)
      .forEach((qa) => {
        const topic = topics.find((t) => t.id === qa.topicId);
        if (!topic) return;
        if (!scoreMap[topic.id]) {
          scoreMap[topic.id] = {
            topicId: topic.id,
            title: topic.title,
            slug: topic.slug,
            subjectId: topic.subjectId,
            wrongCount: Math.max(1, qa.wrong),
            reason: `${qa.accuracy}% accuracy on last quiz`,
          };
        }
      });

    return Object.values(scoreMap)
      .sort((a, b) => b.wrongCount - a.wrongCount)
      .slice(0, 4);
  }, [wrongQuestions, questions, topics, quizAttempts]);

  // ---------- 7. DAILY CHALLENGE (10 Quant / 10 Reasoning / 10 English slots) ----------
  const challengeQuestions = useMemo(() => {
    return {
      quant: questions.filter((q) => q.subjectId === 'quant').slice(0, 10),
      reasoning: questions.filter((q) => q.subjectId === 'reasoning').slice(0, 10),
      english: questions.filter((q) => q.subjectId === 'english').slice(0, 10),
    };
  }, [questions]);

  const activeChallengeSet = challengeQuestions[challengeTab];
  const inlineChallengeSet = activeChallengeSet.slice(0, 3);
  const challengeDone = Boolean(challengeSubmitted[challengeTab]);
  const challengeCorrect = inlineChallengeSet.reduce(
    (sum, q) => sum + (challengeAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const challengeAnswered = inlineChallengeSet.filter((q) => challengeAnswers[q.id] !== undefined).length;

  const submitChallenge = () => {
    if (challengeAnswered === 0) {
      notify('Answer at least one challenge question first!', 'info');
      return;
    }
    setChallengeSubmitted((prev) => ({ ...prev, [challengeTab]: true }));
    inlineChallengeSet.forEach((q) => {
      if (challengeAnswers[q.id] !== undefined && challengeAnswers[q.id] !== q.correctIndex) {
        recordWrongQuestion(q.id, challengeAnswers[q.id]);
      }
    });
    const mode = challengeTab === 'quant' ? 'quant-daily' : challengeTab === 'reasoning' ? 'reas-daily' : 'daily';
    recordQuizAttempt({
      mode,
      label: `Daily Challenge Preview (${challengeTab.toUpperCase()})`,
      subjectId: challengeTab,
      total: inlineChallengeSet.length,
      correct: challengeCorrect,
      wrong: challengeAnswered - challengeCorrect,
      accuracy: Math.round((challengeCorrect / challengeAnswered) * 100),
    });
    notify(`Challenge complete! ${challengeCorrect}/${inlineChallengeSet.length} (+${challengeCorrect * XP_REWARDS.QUIZ_CORRECT} XP)`);
  };

  return (
    <div className="space-y-12 pb-10 animate-fade-in">
      {/* 1. HERO SECTION (Preserved Dark Premium Design & Gradients) */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 sm:p-10 lg:p-12 bg-mesh-light dark:bg-mesh-dark shadow-soft dark:shadow-soft-dark">
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl pointer-events-none animate-float" />
        <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 dark:bg-violet-500/20 border border-violet-500/20 px-4 py-1.5 text-xs font-bold text-violet-700 dark:text-violet-300">
              <Sparkles className="h-3.5 w-3.5 text-orange-500" />
              100% Free Indian Banking Exam Preparation Platform
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-slate-900 dark:text-white">
              Crack Your Dream{' '}
              <span className="gradient-text">Banking Exam</span> with Smart Prep.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Welcome to <strong className="text-slate-900 dark:text-white">BANKPREP by Pankaj Bora</strong> — your all-in-one
              workspace for <span className="font-semibold text-violet-600 dark:text-violet-400">IBPS, RRB &amp; SBI</span>{' '}
              exams. Learn in simple <strong>English &amp; Hinglish</strong>, track real accuracy, revise smartly, and stay exam-ready.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/exams" className="btn-primary px-6 py-3 text-sm sm:text-base">
                Start Preparation <ArrowRight className="h-[18px] w-[18px]" />
              </Link>
              <Link to="/mock-tests" className="btn-orange px-6 py-3 text-sm sm:text-base">
                <Zap className="h-[18px] w-[18px]" /> Take Mock Test
              </Link>
              <Link to="/ai-assistant" className="btn-secondary px-5 py-3 text-sm sm:text-base">
                <Bot className="h-[18px] w-[18px] text-violet-500" /> AI Tutor
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> English + Hinglish Notes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-cyan-500" /> CBT Section-Wise Mocks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-orange-500" /> Zero Fake Stats or Links
              </span>
            </div>
          </div>

          {/* Live Prep Pulse Card (Truthful state for logged-out vs signed-in) */}
          <div className="lg:col-span-5">
            <div className="glass-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
                    {user ? `${user.name.split(' ')[0]}’s Live Status` : 'Welcome Guest • Demo Preview'}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {user ? `Level ${levelInfo.level} • ${levelInfo.title}` : 'Sign in to sync your prep'}
                  </h2>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-glow-orange shrink-0">
                  <Flame className="h-6 w-6 fill-white/90" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-violet-500/10 border border-violet-500/15 p-3.5">
                  <div className="text-2xl font-extrabold text-violet-700 dark:text-violet-300">{topics.length}</div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">Syllabus Topics</div>
                </div>
                <div className="rounded-2xl bg-cyan-500/10 border border-cyan-500/15 p-3.5">
                  <div className="text-2xl font-extrabold text-cyan-700 dark:text-cyan-300">{questions.length}</div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">Practice MCQs</div>
                </div>
                <div className="rounded-2xl bg-blue-500/10 border border-blue-500/15 p-3.5">
                  <div className="text-2xl font-extrabold text-blue-700 dark:text-blue-300">{mockTests.length}</div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">CBT Mock Tests</div>
                </div>
                <div className="rounded-2xl bg-orange-500/10 border border-orange-500/15 p-3.5">
                  <div className="text-2xl font-extrabold text-orange-600 dark:text-orange-300">
                    {user ? `${studyStreak}d` : `${xp} XP`}
                  </div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {user ? 'Study Streak' : 'Demo Progress'}
                  </div>
                </div>
              </div>

              {user ? (
                <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 p-3.5">
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                    <span>Syllabus Completed</span>
                    <span className="text-violet-600 dark:text-cyan-400">{overallProgressPct}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-600 via-blue-500 to-cyan-400 transition-all duration-500"
                      style={{ width: `${overallProgressPct}%` }}
                    />
                  </div>
                </div>
              ) : (
                <Link
                  to="/auth"
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white px-4 py-2.5 text-xs font-bold hover:brightness-110 transition-all"
                >
                  <LogIn className="h-4 w-4" /> Sign In / Create Free Student Account
                </Link>
              )}

              <Link
                to="/dashboard"
                className="flex items-center justify-between rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-3 text-xs sm:text-sm font-bold hover:opacity-90 transition-opacity"
              >
                <span>Open Full Analytics Dashboard</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUICK ACCESS SHORTCUTS */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
              Fast Navigation
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              Quick Access
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
          {QUICK_ACCESS_CARDS.map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className="group card-surface card-hover p-4 flex flex-col items-start gap-3"
            >
              <div className={cn('flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md transition-transform group-hover:scale-105', card.grad)}>
                <card.icon className="h-5 w-5" />
              </div>
              <div>
                <div className="font-extrabold text-sm text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-cyan-400">
                  {card.title}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{card.subtitle}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. CONTINUE LEARNING + TODAY'S STUDY PLAN */}
      <section className="grid lg:grid-cols-12 gap-6 items-stretch">
        {/* Continue Learning */}
        <div className="lg:col-span-6 card-surface p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                  Pick Up Where You Left Off
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  Continue Learning
                </h2>
              </div>
              <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-extrabold text-violet-600 dark:text-cyan-400">
                {overallProgressPct}% Syllabus
              </span>
            </div>

            {resumeTopic && (
              <div className="rounded-2xl bg-gradient-to-br from-violet-600 via-blue-600 to-cyan-500 p-5 text-white shadow-lg space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 font-bold">
                    {lastVisited ? 'Last Visited Topic' : 'Recommended Start Topic'}
                  </span>
                  <span className="font-semibold text-white/85">
                    {SUBJECT_MAP[resumeTopic.subjectId].shortName}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-extrabold">{resumeTopic.title}</h3>
                  <p className="text-xs text-white/85 mt-1 line-clamp-2">{resumeTopic.description}</p>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span>Topic Status</span>
                    <span>{completedTopics.includes(resumeTopic.id) ? '100% Completed' : 'In Progress'}</span>
                  </div>
                  <div className="h-2 rounded-full bg-black/25 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white transition-all"
                      style={{ width: completedTopics.includes(resumeTopic.id) ? '100%' : '35%' }}
                    />
                  </div>
                </div>
                <Link
                  to={`/topic/${resumeTopic.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-white text-slate-900 px-4 py-2 text-xs font-extrabold hover:scale-[1.02] transition-transform"
                >
                  <Play className="h-3.5 w-3.5 fill-slate-900" /> Resume Learning
                </Link>
              </div>
            )}

            {/* Recently Studied List */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Recently Studied Topics
              </div>
              {recentTopicObjs.length > 0 ? (
                <div className="space-y-2">
                  {recentTopicObjs.slice(0, 3).map(({ topic, visitedAt }) => {
                    const done = completedTopics.includes(topic.id);
                    return (
                      <Link
                        key={topic.id}
                        to={`/topic/${topic.slug}`}
                        className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-violet-500/10 px-3.5 py-2.5 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 dark:text-white truncate">{topic.title}</div>
                          <div className="text-[11px] text-slate-500">
                            {SUBJECT_MAP[topic.subjectId].shortName} • Visited {formatDateShort(visitedAt)}
                          </div>
                        </div>
                        <span className={cn('text-[10px] font-bold rounded-full px-2 py-0.5 shrink-0', done ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-blue-500/15 text-blue-600 dark:text-cyan-300')}>
                          {done ? 'Done ✓' : 'Open'}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5 text-xs text-slate-500 dark:text-slate-400">
                  Open any syllabus chapter to start tracking your recently visited topics automatically.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Today's Study Plan */}
        <div className="lg:col-span-6 card-surface p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                  Daily Routine • {todayKey}
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  Today’s Study Plan
                </h2>
              </div>
              <span className="rounded-full bg-orange-500/15 px-3 py-1 text-xs font-extrabold text-orange-600 dark:text-orange-400">
                {completedPlanCount}/{DAILY_PLAN_ITEMS.length} Done
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-300">Daily Completion Progress</span>
                <span className="text-violet-600 dark:text-cyan-400">{planPct}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 via-violet-500 to-cyan-400 transition-all duration-500"
                  style={{ width: `${planPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {DAILY_PLAN_ITEMS.map((item) => {
                const key = `${todayKey}:${item.id}`;
                const done = Boolean(dailyPlanChecks[key]);
                const subj = SUBJECT_MAP[item.subjectId];
                return (
                  <div
                    key={item.id}
                    className={cn(
                      'rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition-all',
                      done
                        ? 'bg-emerald-500/10 border-emerald-500/30'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/70 dark:border-slate-700/70 hover:border-violet-400'
                    )}
                  >
                    <button
                      onClick={() => toggleDailyPlanTask(key, item.subjectLabel)}
                      className="flex items-start gap-3 text-left flex-1 min-w-0"
                    >
                      {done ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={cn('text-sm font-bold', done ? 'line-through text-slate-500' : 'text-slate-900 dark:text-white')}>
                            {item.subjectLabel}
                          </span>
                          <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', subj.badgeColor)}>
                            {item.duration}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{item.task}</p>
                      </div>
                    </button>
                    <Link
                      to={item.to}
                      className="text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline shrink-0"
                    >
                      Go →
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <span className="text-slate-500">Each completed target earns <strong>+15 XP</strong> &amp; keeps your streak alive.</span>
            <Link to="/roadmaps" className="font-bold text-violet-600 dark:text-cyan-400 hover:underline shrink-0">
              Full Roadmaps
            </Link>
          </div>
        </div>
      </section>

      {/* 4. MY PERFORMANCE + MY WEAK TOPICS */}
      <section className="grid lg:grid-cols-12 gap-6 items-stretch">
        {/* My Performance */}
        <div className="lg:col-span-7 card-surface p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
                Real Attempt Analytics
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                My Performance
              </h2>
            </div>
            <Link to="/dashboard" className="text-xs font-bold text-blue-600 dark:text-cyan-400 inline-flex items-center gap-1 hover:underline">
              Full Report <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!user && perfStats.totalAttempted === 0 ? (
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-6 text-center space-y-3">
              <TrendingUp className="h-8 w-8 text-violet-500 mx-auto" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                No personal attempts recorded yet. Sign in or solve a quiz to see real performance insights!
              </p>
              <Link to="/practice" className="btn-primary py-2 text-xs">Start Practicing</Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3.5">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Attempted</div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">{perfStats.totalAttempted}</div>
                </div>
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3.5">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Overall Acc.</div>
                  <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">{perfStats.overallAccuracy}%</div>
                </div>
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3.5">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Strongest</div>
                  <div className="text-sm font-extrabold text-blue-600 dark:text-cyan-400 mt-1 truncate">
                    {perfStats.strongest ? `${perfStats.strongest.name} (${perfStats.strongest.accuracy}%)` : 'Take more quizzes'}
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3.5">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Weakest</div>
                  <div className="text-sm font-extrabold text-orange-600 dark:text-orange-400 mt-1 truncate">
                    {perfStats.weakest ? `${perfStats.weakest.name} (${perfStats.weakest.accuracy}%)` : 'Balanced'}
                  </div>
                </div>
              </div>

              <div className="h-44 w-full">
                {perfStats.weeklyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={perfStats.weeklyData}>
                      <defs>
                        <linearGradient id="homeAcc" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="accuracy" stroke="#7C3AED" strokeWidth={2.5} fill="url(#homeAcc)" name="Accuracy %" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    Complete a quiz or mock test to plot your accuracy curve.
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">
                  {user ? 'Calculated from your saved attempts.' : 'Showing local session demo data (sign in to sync).'}
                </span>
                {perfStats.latestMock && (
                  <span className="font-bold text-violet-600 dark:text-cyan-400">
                    Last Mock: {perfStats.latestMock.examName} ({perfStats.latestMock.score}/{perfStats.latestMock.maxScore})
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* My Weak Topics */}
        <div className="lg:col-span-5 card-surface p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-rose-500">
                  Auto-Detected
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  My Weak Topics
                </h2>
              </div>
              <AlertTriangle className="h-5 w-5 text-orange-500" />
            </div>

            {weakTopicsList.length === 0 ? (
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-5 text-center space-y-2">
                <CheckCircle2 className="h-7 w-7 text-emerald-500 mx-auto" />
                <p className="text-sm font-bold text-slate-800 dark:text-white">No weak topics flagged right now!</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  As you attempt quizzes and mocks, missed topics appear here automatically with direct practice links.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {weakTopicsList.map((wt) => (
                  <div
                    key={wt.topicId}
                    className="rounded-2xl bg-rose-500/5 border border-rose-500/20 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{wt.title}</div>
                      <div className="text-[11px] text-rose-600 dark:text-rose-300 font-semibold mt-0.5">
                        {SUBJECT_MAP[wt.subjectId].shortName} • {wt.reason}
                      </div>
                    </div>
                    <Link
                      to={`/practice?subject=${wt.subjectId}`}
                      className="btn-orange py-1.5 px-3 text-[11px] shrink-0"
                    >
                      Practice Now
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/revision"
            className="text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 pt-2 border-t border-slate-100 dark:border-slate-800"
          >
            Open Wrong Question Notebook &amp; Smart Revision <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* 5. UPCOMING EXAMS COUNTDOWN (Dynamic from Admin-editable examSchedules) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              Admin-Configurable Timers
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              Upcoming Banking Exams
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              No hardcoded official claims — dates below are configurable targets. Verify live schedules on official portals or update in Admin.
            </p>
          </div>
          <Link to="/countdown" className="text-sm font-bold text-blue-600 dark:text-cyan-400 inline-flex items-center gap-1 hover:underline shrink-0">
            Configure Dates <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {examSchedules.map((sched) => {
            const exam = EXAM_MAP[sched.examId];
            const cd = getCountdownSummary(sched.targetDate, nowMs);
            return (
              <div key={sched.examId} className="card-surface overflow-hidden">
                <div className={cn('h-1.5 w-full bg-gradient-to-r', exam?.gradient ?? 'from-violet-600 to-cyan-500')} />
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">{sched.examName}</h3>
                      <div className="text-[11px] font-semibold text-slate-500">{sched.stageLabel}</div>
                    </div>
                    <CalendarClock className="h-5 w-5 text-violet-500 shrink-0" />
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-mono font-extrabold gradient-text">{cd.days}</span>
                    <span className="text-xs font-bold text-slate-500">days</span>
                    <span className="text-sm font-mono font-bold text-slate-600 dark:text-slate-300">
                      {String(cd.hours).padStart(2, '0')}h {String(cd.mins).padStart(2, '0')}m
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">Target: {sched.targetDate}</span>
                    <a
                      href={sched.notificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-blue-600 dark:text-cyan-400 hover:underline"
                    >
                      Official Site <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. DAILY CHALLENGE (10 Quant / 10 Reasoning / 10 English) */}
      <section className="card-surface p-6 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 text-[11px] font-bold text-orange-600 dark:text-orange-400">
              <Zap className="h-3.5 w-3.5" /> Daily Challenge • Earn XP &amp; Keep Streak
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1.5">
              Quant • Reasoning • English Sets
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Designed for 10Q Quant / 10Q Reasoning / 10Q English daily slots (displays all currently available questions per subject).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/10 border border-orange-500/20 px-3 py-1.5 text-xs font-bold text-orange-600 dark:text-orange-400">
              <Flame className="h-3.5 w-3.5 fill-orange-500" /> {studyStreak}d Streak
            </span>
            <Link to="/daily" className="btn-secondary py-1.5 px-3 text-xs">Full 20Q Hub →</Link>
          </div>
        </div>

        {/* Challenge Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'quant' as const, label: `Quant (${challengeQuestions.quant.length}/10)`, icon: Calculator },
            { id: 'reasoning' as const, label: `Reasoning (${challengeQuestions.reasoning.length}/10)`, icon: Brain },
            { id: 'english' as const, label: `English (${challengeQuestions.english.length}/10)`, icon: BookOpen },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setChallengeTab(t.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all',
                challengeTab === t.id
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              )}
            >
              <t.icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          ))}
        </div>

        {/* Preview first 3 inline for clean uncluttered layout; full set via Daily Hub / Practice */}
        <div className="grid md:grid-cols-3 gap-4">
          {inlineChallengeSet.map((q, qi) => {
            const picked = challengeAnswers[q.id];
            return (
              <div key={q.id} className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[10px] font-bold">
                    <span className="text-violet-600 dark:text-cyan-400">Q{qi + 1} • {q.topicTitle}</span>
                    <span className="text-slate-400">{q.difficulty}</span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                    {q.question}
                  </p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, oi) => {
                      const isPicked = picked === oi;
                      const isRight = q.correctIndex === oi;
                      let cls = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700';
                      if (challengeDone) {
                        if (isRight) cls = 'bg-emerald-500/15 border-emerald-500 font-bold';
                        else if (isPicked && !isRight) cls = 'bg-rose-500/15 border-rose-500';
                      } else if (isPicked) {
                        cls = 'bg-violet-600/15 border-violet-600 font-semibold';
                      }
                      return (
                        <button
                          key={oi}
                          disabled={challengeDone}
                          onClick={() => setChallengeAnswers((p) => ({ ...p, [q.id]: oi }))}
                          className={cn('w-full rounded-xl border px-3 py-1.5 text-left text-xs flex items-center justify-between gap-1', cls)}
                        >
                          <span className="truncate">{opt}</span>
                          {challengeDone && isRight && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />}
                          {challengeDone && isPicked && !isRight && <XCircle className="h-3.5 w-3.5 text-rose-500 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {challengeDone && (
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 border-t border-slate-200 dark:border-slate-700 pt-2">
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {!challengeDone ? (
            <button onClick={submitChallenge} className="btn-primary py-2.5 text-xs">
              Submit &amp; Claim XP (+{XP_REWARDS.QUIZ_CORRECT} XP / Correct)
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <span className="rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                Score: {challengeCorrect} / {inlineChallengeSet.length}
              </span>
              <button
                onClick={() => {
                  setChallengeSubmitted((p) => ({ ...p, [challengeTab]: false }));
                  setChallengeAnswers({});
                }}
                className="btn-secondary py-2 text-xs"
              >
                Retry
              </button>
            </div>
          )}
          <Link
            to={`/practice?subject=${challengeTab}`}
            className="text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline"
          >
            Solve all {activeChallengeSet.length} {challengeTab} questions →
          </Link>
        </div>
      </section>

      {/* 7. DAILY CURRENT AFFAIRS */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              Updateable Editorial Briefings
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              Daily Current Affairs
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/current-affairs" className="btn-primary py-2 text-xs">View All</Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {currentAffairs.slice(0, 3).map((item) => (
            <Link key={item.id} to="/current-affairs" className="card-surface card-hover p-5 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2.5 py-0.5 text-[10px] font-bold text-orange-700 dark:text-orange-300">
                  <Newspaper className="h-3 w-3" /> {item.category}
                </span>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                  {item.summary}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                <span className="text-slate-400">{item.editionLabel}</span>
                <span className="font-bold text-violet-600 dark:text-cyan-400">Read + Quiz →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. SIX BANKING EXAM CARDS */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Target Exams
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              6 Major Indian Banking Exams
            </h2>
          </div>
          <Link to="/exams" className="text-sm font-bold text-blue-600 dark:text-cyan-400 inline-flex items-center gap-1">
            Compare all exams <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {EXAMS.map((exam) => (
            <Link key={exam.id} to={`/exams/${exam.id}`} className="group card-surface card-hover overflow-hidden flex flex-col">
              <div className={cn('h-2 w-full bg-gradient-to-r', exam.gradient)} />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                      {exam.level}
                    </span>
                    <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1.5 group-hover:text-violet-600 dark:group-hover:text-cyan-400">
                      {exam.shortName}
                    </h3>
                  </div>
                  <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md shrink-0', exam.gradient)}>
                    <Trophy className="h-5 w-5" />
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 flex-1">{exam.tagline}</p>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Prelims: {exam.prelimsPattern.totalMarks}M • {exam.prelimsPattern.totalDuration}</span>
                  <span className="inline-flex items-center gap-1 text-violet-600 dark:text-cyan-400 font-bold">
                    Dashboard <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 9. SUBJECTS + ROADMAPS PREVIEW */}
      <section className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-end justify-between">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">5 Core Subjects</h2>
            <Link to="/syllabus" className="text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline">Full Syllabus →</Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-3.5">
            {SUBJECTS.map((subj) => {
              const count = topics.filter((t) => t.subjectId === subj.id).length;
              const done = topics.filter((t) => t.subjectId === subj.id && completedTopics.includes(t.id)).length;
              return (
                <Link key={subj.id} to={`/syllabus?subject=${subj.id}`} className="group card-surface card-hover p-4 flex items-center gap-3.5">
                  <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow', subj.gradient)}>
                    <SubjectIcon subjectId={subj.id} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{subj.name}</div>
                    <div className="text-xs text-slate-500">{done} / {count} completed</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                </Link>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Study Roadmaps</h2>
            <Link to="/roadmaps" className="text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline">All Plans</Link>
          </div>
          {STUDY_ROADMAPS.map((rm) => (
            <Link
              key={rm.days}
              to={`/roadmaps?plan=${rm.days}`}
              className="flex items-center gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 p-3 hover:border-violet-400 transition-colors"
            >
              <div className={cn('flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br text-white font-extrabold leading-none', rm.gradient)}>
                <span className="text-sm">{rm.days}</span>
                <span className="text-[8px] uppercase">Days</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-sm truncate">{rm.title}</div>
                <div className="text-[11px] text-slate-500">{rm.dailyHours}</div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
            </Link>
          ))}
        </div>
      </section>

      {/* STATS BANNER */}
      <section className="rounded-3xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 p-8 text-white shadow-glow">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            { icon: BookOpenCheck, val: `${topics.length} Topics`, label: 'Complete 5-Subject Syllabus' },
            { icon: Target, val: '6 Exams', label: 'IBPS, RRB & SBI Dashboards' },
            { icon: ShieldCheck, val: 'Zero Fake Data', label: 'Honest Sources & Official Links' },
            { icon: Clock, val: '4 Roadmaps', label: '30 / 60 / 90 / 120-Day Plans' },
          ].map((stat, idx) => (
            <div key={idx} className="space-y-1">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15">
                <stat.icon className="h-5 w-5" />
              </div>
              <div className="text-2xl font-extrabold">{stat.val}</div>
              <div className="text-xs text-white/85">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="space-y-5">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
            Student Voices (Sample)
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-0.5">
            Built for Serious Banking Aspirants
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, idx) => (
            <div key={idx} className="card-surface p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">“{t.quote}”</p>
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className={cn('h-9 w-9 rounded-full bg-gradient-to-br flex items-center justify-center text-white font-bold text-sm shrink-0', t.accent)}>
                  {t.name.slice(0, 1)}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{t.name}</div>
                  <div className="text-xs text-slate-500">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
