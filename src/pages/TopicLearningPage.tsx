import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Bookmark,
  Lightbulb,
  Sparkles,
  BookOpen,
  PlaySquare,
  ExternalLink,
  AlertCircle,
  Languages,
  Zap,
  GraduationCap,
} from 'lucide-react';
import { SUBJECT_MAP } from '../data/subjects';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';

export const TopicLearningPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const {
    topics,
    questions,
    youtubeResources,
    completedTopics,
    bookmarkedQuestions,
    toggleTopicComplete,
    toggleBookmark,
    recordQuizAttempt,
    recordTopicVisit,
    notify,
  } = useApp();

  const [langMode, setLangMode] = useState<'both' | 'english' | 'hinglish'>('both');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const topicIndex = topics.findIndex((t) => t.slug === slug || t.id === slug);
  const topic = topicIndex >= 0 ? topics[topicIndex] : undefined;

  useEffect(() => {
    if (topic) {
      recordTopicVisit(topic.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic?.id]);

  const relatedQuestions = useMemo(() => {
    if (!topic) return [];
    const exact = questions.filter((q) => q.topicId === topic.id);
    if (exact.length >= 2) return exact;
    const sameSubject = questions.filter((q) => q.subjectId === topic.subjectId && q.topicId !== topic.id);
    return [...exact, ...sameSubject].slice(0, 4);
  }, [topic, questions]);

  const relatedVideos = useMemo(() => {
    if (!topic) return [];
    const exact = youtubeResources.filter((y) => y.topicSlug === topic.slug);
    const subj = youtubeResources.filter((y) => y.subjectId === topic.subjectId && y.topicSlug !== topic.slug);
    return [...exact, ...subj].slice(0, 3);
  }, [topic, youtubeResources]);

  if (!topic) {
    return (
      <div className="card-surface p-10 text-center space-y-4">
        <h2 className="text-2xl font-bold">Topic not found</h2>
        <Link to="/syllabus" className="btn-primary">
          Return to Complete Syllabus
        </Link>
      </div>
    );
  }

  const subject = SUBJECT_MAP[topic.subjectId];
  const isCompleted = completedTopics.includes(topic.id);
  const prevTopic = topicIndex > 0 ? topics[topicIndex - 1] : null;
  const nextTopic = topicIndex < topics.length - 1 ? topics[topicIndex + 1] : null;

  const checkAnswer = (qId: string, correctIdx: number) => {
    if (answers[qId] === undefined) {
      notify('Select an option first!', 'info');
      return;
    }
    setCheckedIds((prev) => ({ ...prev, [qId]: true }));
    const isCorrect = answers[qId] === correctIdx;
    recordQuizAttempt({
      mode: 'topic',
      label: `Topic MCQ: ${topic.title}`,
      subjectId: topic.subjectId,
      topicId: topic.id,
      total: 1,
      correct: isCorrect ? 1 : 0,
      wrong: isCorrect ? 0 : 1,
      accuracy: isCorrect ? 100 : 0,
    });
  };

  return (
    <div className="space-y-7 max-w-5xl mx-auto animate-fade-in">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/syllabus?subject=${topic.subjectId}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-violet-600 dark:hover:text-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" /> Back to {subject.name}
        </Link>

        <button
          onClick={() => toggleTopicComplete(topic.id)}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all shadow-sm',
            isCompleted
              ? 'bg-emerald-500 text-white hover:bg-emerald-600'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white hover:border-emerald-500'
          )}
        >
          <CheckCircle2 className="h-[18px] w-[18px]" />
          {isCompleted ? 'Topic Completed ✓' : 'Mark Topic Complete'}
        </button>
      </div>

      {/* Topic Header */}
      <section className={cn('rounded-3xl bg-gradient-to-br p-7 sm:p-9 text-white shadow-xl', subject.gradient)}>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{subject.name}</span>
          <span className="rounded-full bg-black/20 px-3 py-1 text-xs font-semibold">{topic.weightage} Priority</span>
          <span className="rounded-full bg-black/20 px-3 py-1 text-xs font-semibold">{topic.levelTag}</span>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">~{topic.estimatedHours} hrs study</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">{topic.title}</h1>
        <p className="text-sm sm:text-base text-white/90 mt-2 max-w-3xl leading-relaxed">{topic.description}</p>
      </section>

      {/* English + Hinglish Explanation Switcher */}
      <section className="card-surface p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
            <Languages className="h-5 w-5 text-violet-600 dark:text-cyan-400" /> Simple Concept Explanation
          </h2>
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold">
            {(['both', 'english', 'hinglish'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setLangMode(m)}
                className={cn(
                  'rounded-lg px-3 py-1.5 capitalize transition-all',
                  langMode === m
                    ? 'bg-white dark:bg-slate-950 text-violet-600 dark:text-cyan-400 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                )}
              >
                {m === 'both' ? 'Both' : m}
              </button>
            ))}
          </div>
        </div>

        <div className={cn('grid gap-5', langMode === 'both' && 'md:grid-cols-2')}>
          {(langMode === 'both' || langMode === 'english') && (
            <div className="rounded-2xl bg-blue-500/5 border border-blue-500/15 p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Simple English
              </div>
              {topic.englishExplanation.map((para, i) => (
                <p key={i} className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {para}
                </p>
              ))}
            </div>
          )}

          {(langMode === 'both' || langMode === 'hinglish') && (
            <div className="rounded-2xl bg-orange-500/5 border border-orange-500/15 p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                Easy Hinglish (Desi Style)
              </div>
              {topic.hinglishExplanation.map((para, i) => (
                <p key={i} className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {para}
                </p>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Beginner to Advanced Roadmap */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
          <GraduationCap className="h-5 w-5 text-blue-600 dark:text-cyan-400" /> Beginner → Advanced Progression
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          {topic.beginnerToAdvanced.map((lvl, idx) => (
            <div key={idx} className="card-surface p-5 space-y-3">
              <span
                className={cn(
                  'inline-block rounded-full px-3 py-1 text-[11px] font-bold',
                  lvl.level === 'Beginner'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : lvl.level === 'Intermediate'
                    ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                    : 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                )}
              >
                {lvl.level}
              </span>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{lvl.summary}</p>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                {lvl.points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-violet-500 shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Formulas / Core Rules */}
      {topic.formulas.length > 0 && (
        <section className="card-surface p-6 space-y-4">
          <h2 className="text-xl font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
            <BookOpen className="h-5 w-5 text-violet-600 dark:text-violet-400" /> Formulas &amp; Golden Rules
          </h2>
          <div className="grid sm:grid-cols-2 gap-3.5">
            {topic.formulas.map((f, i) => (
              <div key={i} className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
                  {f.label}
                </div>
                <div className="mt-1.5 font-mono text-sm font-bold text-slate-900 dark:text-white break-words">
                  {f.formula}
                </div>
                {f.note && <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{f.note}</div>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Solved Examples */}
      {topic.solvedExamples.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
            <Sparkles className="h-5 w-5 text-orange-500" /> Solved Examples (Step-by-Step)
          </h2>
          <div className="space-y-4">
            {topic.solvedExamples.map((ex, idx) => (
              <div key={idx} className="card-surface p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">{ex.title}</h3>
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                      ex.difficulty === 'Easy'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : ex.difficulty === 'Medium'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    )}
                  >
                    {ex.difficulty}
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-slate-800/70 rounded-xl p-3.5">
                  {ex.question}
                </p>
                <ol className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-decimal list-inside">
                  {ex.steps.map((s, si) => (
                    <li key={si}>{s}</li>
                  ))}
                </ol>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <span className="rounded-lg bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    Answer: {ex.answer}
                  </span>
                  {ex.shortcut && (
                    <span className="rounded-lg bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-700 dark:text-orange-300 inline-flex items-center gap-1">
                      <Zap className="h-3.5 w-3.5" /> {ex.shortcut}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Short Tricks & Important Points */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className="card-surface p-6 space-y-3 border-l-4 border-l-orange-500">
          <h3 className="font-extrabold text-lg flex items-center gap-2 text-slate-900 dark:text-white">
            <Lightbulb className="h-5 w-5 text-orange-500" /> Short Tricks
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
            {topic.shortTricks.map((tr, i) => (
              <li key={i} className="flex items-start gap-2">
                <Zap className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                <span>{tr}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card-surface p-6 space-y-3 border-l-4 border-l-violet-600">
          <h3 className="font-extrabold text-lg flex items-center gap-2 text-slate-900 dark:text-white">
            <AlertCircle className="h-5 w-5 text-violet-600 dark:text-violet-400" /> Important Exam Points
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
            {topic.importantPoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-violet-500 shrink-0 mt-0.5" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Honest PYQ Label Guidance */}
      <div className="rounded-2xl bg-cyan-500/10 border border-cyan-500/25 p-5 text-sm text-slate-700 dark:text-slate-200">
        <div className="text-xs font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 mb-1">
          Previous Year Question (PYQ) Guidance — Transparent Labeling
        </div>
        {topic.pyqGuidance}
      </div>

      {/* Practice MCQs for this Topic */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Practice MCQs (Easy / Medium / Hard)
          </h2>
          <Link to={`/practice?subject=${topic.subjectId}`} className="text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline">
            Open Full {subject.shortName} Quiz →
          </Link>
        </div>

        <div className="space-y-4">
          {relatedQuestions.map((q, idx) => {
            const picked = answers[q.id];
            const isChecked = checkedIds[q.id];
            const isBookmarked = bookmarkedQuestions.includes(q.id);
            return (
              <div key={q.id} className="card-surface p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                        {q.difficulty}
                      </span>
                      <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-bold text-blue-600 dark:text-cyan-400">
                        {q.pyqLabel ? `${q.source}: ${q.pyqLabel}` : q.source}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                      Q{idx + 1}. {q.question}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleBookmark(q.id)}
                    className={cn(
                      'rounded-xl p-2 transition-colors shrink-0',
                      isBookmarked
                        ? 'bg-orange-500/15 text-orange-500'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-orange-500'
                    )}
                    title={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                  >
                    <Bookmark className={cn('h-4 w-4', isBookmarked && 'fill-orange-500')} />
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, oi) => {
                    const chosen = picked === oi;
                    const right = q.correctIndex === oi;
                    let cls =
                      'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-violet-400';
                    if (isChecked) {
                      if (right) cls = 'bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                      else if (chosen && !right) cls = 'bg-rose-500/15 border-rose-500 text-rose-800 dark:text-rose-200';
                    } else if (chosen) {
                      cls = 'bg-violet-600/10 border-violet-600 ring-1 ring-violet-500';
                    }
                    return (
                      <button
                        key={oi}
                        disabled={isChecked}
                        onClick={() => setAnswers((p) => ({ ...p, [q.id]: oi }))}
                        className={cn('rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium flex items-center justify-between gap-2 transition-all', cls)}
                      >
                        <span>
                          <span className="font-bold mr-1.5">{String.fromCharCode(65 + oi)}.</span>
                          {opt}
                        </span>
                        {isChecked && right && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
                        {isChecked && chosen && !right && <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {!isChecked ? (
                  <button
                    onClick={() => checkAnswer(q.id, q.correctIndex)}
                    className="btn-primary py-2 px-4 text-xs"
                  >
                    Submit Answer
                  </button>
                ) : (
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-3.5 text-xs sm:text-sm space-y-1">
                    <div>
                      <span className="font-bold text-violet-600 dark:text-cyan-400">Explanation: </span>
                      <span className="text-slate-700 dark:text-slate-200">{q.explanation}</span>
                    </div>
                    {q.shortcut && (
                      <div className="text-orange-600 dark:text-orange-400 font-semibold">
                        ⚡ Shortcut: {q.shortcut}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Recommended YouTube Learning */}
      {relatedVideos.length > 0 && (
        <section className="card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
              <PlaySquare className="h-5 w-5 text-rose-500" /> Recommended YouTube Lectures
            </h2>
            <Link to="/youtube" className="text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline">
              All Videos →
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {relatedVideos.map((vid) => (
              <a
                key={vid.id}
                href={vid.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-rose-400 transition-all flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="inline-block rounded-full bg-rose-500/10 px-2.5 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                    {vid.resourceType}
                  </span>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-2 group-hover:text-rose-600 dark:group-hover:text-rose-400">
                    {vid.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{vid.channel}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400">
                  Open on YouTube <ExternalLink className="h-3.5 w-3.5" />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Prev / Next Topic Navigation */}
      <div className="grid sm:grid-cols-2 gap-4 pt-2">
        {prevTopic ? (
          <Link to={`/topic/${prevTopic.slug}`} className="card-surface p-4 flex items-center gap-3 hover:border-violet-400 transition-colors">
            <ArrowLeft className="h-5 w-5 text-slate-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-slate-400 uppercase">Previous Topic</div>
              <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{prevTopic.title}</div>
            </div>
          </Link>
        ) : <div />}
        {nextTopic && (
          <Link to={`/topic/${nextTopic.slug}`} className="card-surface p-4 flex items-center justify-end gap-3 text-right hover:border-violet-400 transition-colors">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-slate-400 uppercase">Next Topic</div>
              <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{nextTopic.title}</div>
            </div>
            <ArrowRight className="h-5 w-5 text-slate-400 shrink-0" />
          </Link>
        )}
      </div>
    </div>
  );
};
