import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Bookmark,
  RotateCcw,
  Award,
  Filter,
  Zap,
  Target,
} from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { useApp } from '../context/AppContext';
import { Difficulty, SubjectId } from '../types';
import { cn } from '../lib/utils';
import { EmptyState } from '../components/EmptyState';

export const PracticePage: React.FC = () => {
  const {
    questions,
    topics,
    bookmarkedQuestions,
    toggleBookmark,
    recordQuizAttempt,
    recordWrongQuestion,
    notify,
  } = useApp();
  const [searchParams] = useSearchParams();
  const initialSubject = (searchParams.get('subject') as SubjectId | 'all') || 'all';

  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});

  const availableTopics = useMemo(
    () =>
      topics.filter((t) => (subjectFilter === 'all' ? true : t.subjectId === subjectFilter)),
    [topics, subjectFilter]
  );

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (topicFilter !== 'all' && q.topicId !== topicFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (onlyBookmarked && !bookmarkedQuestions.includes(q.id)) return false;
      return true;
    });
  }, [questions, subjectFilter, topicFilter, difficultyFilter, onlyBookmarked, bookmarkedQuestions]);

  const stats = useMemo(() => {
    const checkedIds = filteredQuestions.filter((q) => submitted[q.id]);
    const correct = checkedIds.filter((q) => selected[q.id] === q.correctIndex).length;
    const wrong = checkedIds.length - correct;
    const accuracy = checkedIds.length ? Math.round((correct / checkedIds.length) * 100) : 0;
    return { attempted: checkedIds.length, correct, wrong, accuracy };
  }, [filteredQuestions, submitted, selected]);

  const handleSubmitOne = (qId: string, correctIdx: number, label: string, subjId: SubjectId) => {
    if (selected[qId] === undefined) {
      notify('Please pick one of the 4 options first!', 'info');
      return;
    }
    setSubmitted((p) => ({ ...p, [qId]: true }));
    const isCorrect = selected[qId] === correctIdx;
    if (!isCorrect) {
      recordWrongQuestion(qId, selected[qId]);
    }
    recordQuizAttempt({
      mode: 'subject',
      label: `Practice: ${label}`,
      subjectId: subjId,
      total: 1,
      correct: isCorrect ? 1 : 0,
      wrong: isCorrect ? 0 : 1,
      accuracy: isCorrect ? 100 : 0,
    });
  };

  const handleSaveSession = () => {
    if (stats.attempted === 0) {
      notify('Submit at least one question to record your session!', 'info');
      return;
    }
    recordQuizAttempt({
      mode: topicFilter !== 'all' ? 'topic' : 'subject',
      label: `${subjectFilter === 'all' ? 'Mixed' : subjectFilter.toUpperCase()} Practice Session`,
      subjectId: subjectFilter === 'all' ? undefined : subjectFilter,
      topicId: topicFilter === 'all' ? undefined : topicFilter,
      total: stats.attempted,
      correct: stats.correct,
      wrong: stats.wrong,
      accuracy: stats.accuracy,
    });
    notify(`Session saved: ${stats.correct}/${stats.attempted} (${stats.accuracy}% accuracy)!`);
  };

  const resetAll = () => {
    setSelected({});
    setSubmitted({});
    notify('Practice session reset', 'info');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
            Interactive MCQ Engine
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            Practice Question Bank
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Instant right/wrong feedback, step-by-step explanations, shortcuts, bookmarks, and live accuracy tracking.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button onClick={handleSaveSession} className="btn-primary py-2">
            <Award className="h-4 w-4" /> Log Score
          </button>
          <button onClick={resetAll} className="btn-secondary py-2">
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
        </div>
      </div>

      {/* Live Scoreboard */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Attempted', value: `${stats.attempted} / ${filteredQuestions.length}`, cls: 'text-violet-600 dark:text-violet-400' },
          { label: 'Correct', value: String(stats.correct), cls: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Wrong', value: String(stats.wrong), cls: 'text-rose-600 dark:text-rose-400' },
          { label: 'Live Accuracy', value: `${stats.accuracy}%`, cls: 'text-blue-600 dark:text-cyan-400' },
        ].map((card, i) => (
          <div key={i} className="card-surface p-4 text-center">
            <div className={cn('text-2xl sm:text-3xl font-extrabold', card.cls)}>{card.value}</div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card-surface p-4 flex flex-wrap items-center gap-3">
        <Filter className="h-4 w-4 text-slate-400" />
        <select
          value={subjectFilter}
          onChange={(e) => {
            setSubjectFilter(e.target.value as SubjectId | 'all');
            setTopicFilter('all');
          }}
          className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs sm:text-sm font-semibold outline-none"
        >
          <option value="all">All Subjects</option>
          {SUBJECTS.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs sm:text-sm font-semibold outline-none max-w-[220px]"
        >
          <option value="all">All Topics</option>
          {availableTopics.map((t) => (
            <option key={t.id} value={t.id}>{t.title}</option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value as Difficulty | 'all')}
          className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs sm:text-sm font-semibold outline-none"
        >
          <option value="all">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <button
          onClick={() => setOnlyBookmarked((v) => !v)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors border',
            onlyBookmarked
              ? 'bg-orange-500/15 border-orange-500 text-orange-600 dark:text-orange-300'
              : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-600 dark:text-slate-300'
          )}
        >
          <Bookmark className={cn('h-3.5 w-3.5', onlyBookmarked && 'fill-orange-500')} />
          Bookmarked ({bookmarkedQuestions.length})
        </button>
      </div>

      {/* Question Cards */}
      {filteredQuestions.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No questions match these filters"
          description="Try widening your subject, topic, or difficulty filter — or add new questions from the Admin Panel."
        />
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((q, idx) => {
            const picked = selected[q.id];
            const isChecked = submitted[q.id];
            const isBookmarked = bookmarkedQuestions.includes(q.id);
            const subj = SUBJECTS.find((s) => s.id === q.subjectId);
            return (
              <div key={q.id} className="card-surface p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {subj && (
                        <span className={cn('rounded-full px-2.5 py-0.5 text-[10px] font-bold', subj.badgeColor)}>
                          {subj.shortName} • {q.topicTitle}
                        </span>
                      )}
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                          q.difficulty === 'Easy'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : q.difficulty === 'Medium'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        )}
                      >
                        {q.difficulty}
                      </span>
                      <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        {q.pyqLabel ? `${q.source}: ${q.pyqLabel}` : q.source}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                      <span className="text-violet-600 dark:text-cyan-400 mr-1.5">Q{idx + 1}.</span>
                      {q.question}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleBookmark(q.id)}
                    className={cn(
                      'rounded-xl p-2 shrink-0 transition-colors',
                      isBookmarked
                        ? 'bg-orange-500/15 text-orange-500'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-orange-500'
                    )}
                    title="Bookmark for revision"
                  >
                    <Bookmark className={cn('h-4 w-4', isBookmarked && 'fill-orange-500')} />
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, oi) => {
                    const isPicked = picked === oi;
                    const isRight = q.correctIndex === oi;
                    let cls =
                      'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-violet-400';
                    if (isChecked) {
                      if (isRight) cls = 'bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                      else if (isPicked && !isRight) cls = 'bg-rose-500/15 border-rose-500 text-rose-800 dark:text-rose-200';
                    } else if (isPicked) {
                      cls = 'bg-violet-600/10 border-violet-600 ring-1 ring-violet-500';
                    }
                    return (
                      <button
                        key={oi}
                        disabled={isChecked}
                        onClick={() => setSelected((prev) => ({ ...prev, [q.id]: oi }))}
                        className={cn('rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium flex items-center justify-between gap-2 transition-all', cls)}
                      >
                        <span>
                          <span className="font-bold mr-1.5">{String.fromCharCode(65 + oi)}.</span>
                          {opt}
                        </span>
                        {isChecked && isRight && <CheckCircle2 className="h-[18px] w-[18px] text-emerald-500 shrink-0" />}
                        {isChecked && isPicked && !isRight && <XCircle className="h-[18px] w-[18px] text-rose-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {!isChecked ? (
                  <button
                    onClick={() => handleSubmitOne(q.id, q.correctIndex, q.topicTitle, q.subjectId)}
                    className="btn-primary py-2 px-4 text-xs"
                  >
                    Submit Answer
                  </button>
                ) : (
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4 text-xs sm:text-sm space-y-1.5">
                    <div className="font-bold">
                      {picked === q.correctIndex ? (
                        <span className="text-emerald-600 dark:text-emerald-400">Correct Answer! Well done.</span>
                      ) : (
                        <span className="text-rose-600 dark:text-rose-400">
                          Incorrect — Correct option is {String.fromCharCode(65 + q.correctIndex)}.
                        </span>
                      )}
                    </div>
                    <p className="text-slate-700 dark:text-slate-200">{q.explanation}</p>
                    {q.shortcut && (
                      <p className="text-orange-600 dark:text-orange-400 font-semibold flex items-center gap-1">
                        <Zap className="h-3.5 w-3.5" /> Shortcut: {q.shortcut}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
