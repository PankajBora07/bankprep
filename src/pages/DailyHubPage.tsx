import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Zap,
  CheckCircle2,
  XCircle,
  BookOpen,
  Calculator,
  Brain,
  Newspaper,
  RotateCcw,
  Award,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DAILY_VOCABULARY } from '../data/library';
import { XP_REWARDS } from '../data/gamification';
import { cn } from '../lib/utils';

type DailyTab = 'quiz20' | 'vocab' | 'quant' | 'reasoning' | 'ca';

export const DailyHubPage: React.FC = () => {
  const {
    questions,
    currentAffairs,
    reviewedVocabIds,
    markVocabReviewed,
    recordQuizAttempt,
    recordWrongQuestion,
    studyStreak,
    notify,
  } = useApp();

  const [tab, setTab] = useState<DailyTab>('quiz20');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const quiz20 = useMemo(() => questions.slice(0, Math.min(20, questions.length)), [questions]);
  const quantDaily = useMemo(() => questions.filter((q) => q.subjectId === 'quant').slice(0, 6), [questions]);
  const reasDaily = useMemo(() => questions.filter((q) => q.subjectId === 'reasoning').slice(0, 6), [questions]);

  const activeSet =
    tab === 'quiz20' ? quiz20 : tab === 'quant' ? quantDaily : tab === 'reasoning' ? reasDaily : [];

  const switchTab = (next: DailyTab) => {
    setTab(next);
    setAnswers({});
    setSubmitted(false);
  };

  const correctCount = activeSet.reduce((acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0), 0);
  const attemptedCount = Object.keys(answers).filter((id) => activeSet.some((q) => q.id === id)).length;

  const submitActiveSet = () => {
    if (attemptedCount === 0) {
      notify('Answer at least one question before submitting!', 'info');
      return;
    }
    setSubmitted(true);
    activeSet.forEach((q) => {
      if (answers[q.id] !== undefined && answers[q.id] !== q.correctIndex) {
        recordWrongQuestion(q.id, answers[q.id]);
      }
    });
    const mode = tab === 'quiz20' ? 'daily20' : tab === 'quant' ? 'quant-daily' : 'reas-daily';
    const label =
      tab === 'quiz20'
        ? 'Daily 20-Question Quiz'
        : tab === 'quant'
        ? 'Daily Quant Speed Drill'
        : 'Daily Reasoning Drill';
    recordQuizAttempt({
      mode,
      label,
      subjectId: tab === 'quant' ? 'quant' : tab === 'reasoning' ? 'reasoning' : undefined,
      total: activeSet.length,
      correct: correctCount,
      wrong: attemptedCount - correctCount,
      accuracy: attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0,
    });
    const bonus = tab === 'quiz20' ? XP_REWARDS.DAILY_20_COMPLETE : 0;
    notify(`Saved! ${correctCount}/${activeSet.length} correct (+${correctCount * XP_REWARDS.QUIZ_CORRECT + bonus} XP)`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-orange-500 via-amber-500 to-violet-600 p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
            <Zap className="h-3.5 w-3.5" /> Daily Consistency Engine
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold">Daily Learning Hub</h1>
          <p className="text-sm text-white/90 max-w-xl">
            Complete the Daily 20 Quiz, master editorial vocabulary, drill Quant &amp; Reasoning speed sets, and stay on top of Current Affairs.
          </p>
        </div>
        <div className="rounded-2xl bg-black/20 backdrop-blur border border-white/20 px-6 py-4 text-center shrink-0">
          <Flame className="h-7 w-7 mx-auto fill-amber-300 text-amber-200" />
          <div className="text-3xl font-extrabold mt-1">{studyStreak} Days</div>
          <div className="text-[11px] font-bold text-white/80 uppercase">Active Study Streak</div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'quiz20', label: `Daily ${quiz20.length}-Q Quiz`, icon: Zap },
          { id: 'vocab', label: `Daily Vocabulary (${reviewedVocabIds.length}/${DAILY_VOCABULARY.length})`, icon: BookOpen },
          { id: 'quant', label: 'Daily Quant', icon: Calculator },
          { id: 'reasoning', label: 'Daily Reasoning', icon: Brain },
          { id: 'ca', label: 'Daily Current Affairs', icon: Newspaper },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => switchTab(t.id as DailyTab)}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all',
              tab === t.id
                ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-violet-400'
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Quiz Tabs (Daily 20 / Quant / Reasoning) */}
      {(tab === 'quiz20' || tab === 'quant' || tab === 'reasoning') && (
        <div className="space-y-4">
          <div className="card-surface p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-slate-800 dark:text-white">
              Answered: <span className="text-violet-600 dark:text-cyan-400">{attemptedCount} / {activeSet.length}</span>
              {submitted && (
                <span className="ml-3 rounded-full bg-emerald-500/15 px-3 py-1 text-xs text-emerald-700 dark:text-emerald-300">
                  Score: {correctCount}/{activeSet.length} ({Math.round((correctCount / activeSet.length) * 100)}%)
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {!submitted ? (
                <button onClick={submitActiveSet} className="btn-primary py-2 text-xs">
                  <Award className="h-4 w-4" /> Submit &amp; Earn XP
                </button>
              ) : (
                <button onClick={() => { setAnswers({}); setSubmitted(false); }} className="btn-secondary py-2 text-xs">
                  <RotateCcw className="h-4 w-4" /> Retake Set
                </button>
              )}
            </div>
          </div>

          <div className="space-y-3.5">
            {activeSet.map((q, idx) => {
              const picked = answers[q.id];
              return (
                <div key={q.id} className="card-surface p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase text-violet-600 dark:text-cyan-400">
                      Q{idx + 1} • {q.topicTitle} ({q.difficulty})
                    </span>
                    <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500">
                      {q.source}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">{q.question}</p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oi) => {
                      const chosen = picked === oi;
                      const right = q.correctIndex === oi;
                      let cls = 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-violet-400';
                      if (submitted) {
                        if (right) cls = 'bg-emerald-500/15 border-emerald-500 font-bold';
                        else if (chosen && !right) cls = 'bg-rose-500/15 border-rose-500';
                      } else if (chosen) {
                        cls = 'bg-violet-600/10 border-violet-600 ring-1 ring-violet-500';
                      }
                      return (
                        <button
                          key={oi}
                          disabled={submitted}
                          onClick={() => setAnswers((p) => ({ ...p, [q.id]: oi }))}
                          className={cn('rounded-xl border px-3.5 py-2.5 text-left text-sm flex items-center justify-between gap-2', cls)}
                        >
                          <span>{String.fromCharCode(65 + oi)}. {opt}</span>
                          {submitted && right && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
                          {submitted && chosen && !right && <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && (
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs text-slate-600 dark:text-slate-300">
                      <strong>Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Daily Vocabulary Tab */}
      {tab === 'vocab' && (
        <div className="grid md:grid-cols-2 gap-4">
          {DAILY_VOCABULARY.map((v) => {
            const mastered = reviewedVocabIds.includes(v.id);
            return (
              <div key={v.id} className={cn('card-surface p-5 space-y-3', mastered && 'border-emerald-400/50')}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{v.word}</h3>
                      <span className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] font-bold text-violet-600 dark:text-violet-300">
                        {v.partOfSpeech}
                      </span>
                      <span className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-bold',
                        v.polarity === 'positive'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : v.polarity === 'negative'
                          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      )}>
                        {v.polarity}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mt-1">{v.meaning}</p>
                    <p className="text-xs text-orange-600 dark:text-orange-400 font-semibold mt-0.5">
                      Hinglish: {v.hinglish}
                    </p>
                  </div>
                  <button
                    onClick={() => markVocabReviewed(v.id)}
                    disabled={mastered}
                    className={cn(
                      'shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors',
                      mastered
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90'
                    )}
                  >
                    {mastered ? 'Mastered ✓' : `+${XP_REWARDS.VOCAB_REVIEW} XP`}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/15 p-2.5">
                    <div className="text-[10px] font-bold uppercase text-emerald-600">Synonym</div>
                    <div className="font-semibold text-slate-700 dark:text-slate-200">{v.synonym}</div>
                  </div>
                  <div className="rounded-xl bg-rose-500/5 border border-rose-500/15 p-2.5">
                    <div className="text-[10px] font-bold uppercase text-rose-600">Antonym</div>
                    <div className="font-semibold text-slate-700 dark:text-slate-200">{v.antonym}</div>
                  </div>
                </div>
                <p className="text-xs italic text-slate-500 dark:text-slate-400">“{v.example}”</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Daily Current Affairs Tab */}
      {tab === 'ca' && (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            {currentAffairs.slice(0, 4).map((c) => (
              <div key={c.id} className="card-surface p-5 space-y-2.5">
                <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 text-[10px] font-bold text-orange-700 dark:text-orange-300">
                  {c.category} • {c.editionLabel}
                </span>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">{c.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{c.summary}</p>
              </div>
            ))}
          </div>
          <Link to="/current-affairs" className="btn-primary inline-flex">
            Open Full Current Affairs Hub <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
};
