import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, CheckCircle2, XCircle, Info, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CurrentAffairsItem } from '../types';
import { cn } from '../lib/utils';

const CATEGORIES: Array<CurrentAffairsItem['category'] | 'All'> = [
  'All',
  'Daily Digest',
  'Monthly Capsule',
  'Banking News',
  'RBI Updates',
  'Government Schemes',
  'Budget & Economy',
];

export const CurrentAffairsPage: React.FC = () => {
  const { currentAffairs, questions, recordQuizAttempt, notify } = useApp();
  const [category, setCategory] = useState<CurrentAffairsItem['category'] | 'All'>('All');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizDone, setQuizDone] = useState(false);

  const filtered =
    category === 'All' ? currentAffairs : currentAffairs.filter((c) => c.category === category);

  const gaQuiz = questions.filter((q) => q.subjectId === 'ga').slice(0, 4);
  const score = gaQuiz.reduce((acc, q) => acc + (quizAnswers[q.id] === q.correctIndex ? 1 : 0), 0);

  const submitGaQuiz = () => {
    if (Object.keys(quizAnswers).length < gaQuiz.length) {
      notify('Answer all Current/Banking Awareness questions first!', 'info');
      return;
    }
    setQuizDone(true);
    recordQuizAttempt({
      mode: 'ca',
      label: 'Current & Banking Awareness Quiz',
      subjectId: 'ga',
      total: gaQuiz.length,
      correct: score,
      wrong: gaQuiz.length - score,
      accuracy: Math.round((score / gaQuiz.length) * 100),
    });
    notify(`GA Quiz scored ${score}/${gaQuiz.length}!`);
  };

  return (
    <div className="space-y-7 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
            Mains Rank-Maker Feed
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            Current Affairs &amp; Banking Briefings
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
            Structured updateable briefings covering RBI updates, Banking news, Government schemes, Budget/Economy, and daily/monthly capsules.
          </p>
        </div>
        <Link to="/admin" className="btn-secondary py-2 text-xs shrink-0">
          Update News in Admin Panel
        </Link>
      </div>

      {/* Honest Transparency Note */}
      <div className="rounded-2xl bg-cyan-500/10 border border-cyan-500/25 p-4 flex items-start gap-3 text-xs sm:text-sm text-cyan-900 dark:text-cyan-200">
        <Info className="h-5 w-5 shrink-0 mt-0.5" />
        <span>
          <strong>Updateable Editorial Content:</strong> To avoid fabricating fake live headlines, entries below serve as verified core study briefings &amp; templates. Add fresh daily news directly in the <strong>Admin Panel</strong> (or connect Supabase for live team publishing).
        </span>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={cn(
              'rounded-xl px-4 py-2 text-xs font-bold transition-all',
              category === cat
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Briefings Grid */}
      <div className="grid md:grid-cols-2 gap-5">
        {filtered.map((item) => (
          <article key={item.id} className="card-surface p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-0.5 text-[11px] font-bold text-orange-700 dark:text-orange-300">
                  <Newspaper className="h-3 w-3" /> {item.category}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">{item.editionLabel}</span>
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
                {item.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.summary}</p>
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
                  Key Revision Takeaways
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  {item.keyTakeaways.map((kt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{kt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-slate-600 dark:text-slate-300">{item.examRelevance}</span>
              <span className="text-slate-400">{item.sourceNote}</span>
            </div>
          </article>
        ))}
      </div>

      {/* Current Affairs & Banking Awareness Quiz */}
      <section className="card-surface p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 text-[11px] font-bold text-violet-600 dark:text-violet-300">
              <Sparkles className="h-3.5 w-3.5" /> Quick Awareness Quiz
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1.5">
              Banking &amp; RBI Recall Check
            </h2>
          </div>
          {quizDone && (
            <span className="rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-4 py-2 text-sm font-bold">
              Score: {score} / {gaQuiz.length}
            </span>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {gaQuiz.map((q, qi) => (
            <div key={q.id} className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-4 space-y-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Q{qi + 1}. {q.question}
              </p>
              <div className="space-y-2">
                {q.options.map((opt, oi) => {
                  const picked = quizAnswers[q.id] === oi;
                  const right = q.correctIndex === oi;
                  let cls = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700';
                  if (quizDone) {
                    if (right) cls = 'bg-emerald-500/15 border-emerald-500';
                    else if (picked && !right) cls = 'bg-rose-500/15 border-rose-500';
                  } else if (picked) {
                    cls = 'bg-violet-600/10 border-violet-600';
                  }
                  return (
                    <button
                      key={oi}
                      disabled={quizDone}
                      onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: oi }))}
                      className={cn('w-full rounded-xl border px-3 py-2 text-left text-xs font-medium flex items-center justify-between', cls)}
                    >
                      <span>{opt}</span>
                      {quizDone && right && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
                      {quizDone && picked && !right && <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {quizDone && (
                <p className="text-xs text-slate-600 dark:text-slate-300">{q.explanation}</p>
              )}
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          {!quizDone ? (
            <button onClick={submitGaQuiz} className="btn-primary">Submit Quiz</button>
          ) : (
            <button
              onClick={() => {
                setQuizAnswers({});
                setQuizDone(false);
              }}
              className="btn-secondary"
            >
              Retry Quiz
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
