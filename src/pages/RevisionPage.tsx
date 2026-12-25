import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Repeat,
  CheckCircle2,
  Circle,
  BookMarked,
  Calculator,
  Languages,
  Plus,
  Trash2,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECTS, SUBJECT_MAP } from '../data/subjects';
import { DAILY_VOCABULARY } from '../data/library';
import { SubjectId } from '../types';
import { EmptyState } from '../components/EmptyState';
import { cn, formatDateShort } from '../lib/utils';

type RevTab = 'schedule' | 'wrong' | 'formulas' | 'vocab';

export const RevisionPage: React.FC = () => {
  const {
    revisionTasks,
    toggleRevisionTask,
    addCustomRevisionTask,
    deleteRevisionTask,
    wrongQuestions,
    questions,
    topics,
    resolveWrongQuestion,
    updateWrongNote,
    removeWrongQuestion,
    reviewedVocabIds,
    markVocabReviewed,
  } = useApp();

  const [tab, setTab] = useState<RevTab>('schedule');
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState<SubjectId>('quant');
  const [newInterval, setNewInterval] = useState<1 | 3 | 7>(1);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const todayIso = new Date().toISOString().slice(0, 10);
  const dueTodayCount = revisionTasks.filter((t) => !t.completed && t.dueDate <= todayIso).length;
  const unresolvedWrong = wrongQuestions.filter((w) => !w.resolved).length;

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addCustomRevisionTask(newTitle.trim(), newSubject, newInterval);
    setNewTitle('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="card-surface p-6 sm:p-7 bg-mesh-light dark:bg-mesh-dark flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
            <Repeat className="h-3.5 w-3.5" /> Spaced Repetition Engine
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            Smart Revision System
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
            Every completed topic automatically schedules 1-day, 3-day, and 7-day recall tasks. Every wrong quiz/mock answer automatically lands in your Wrong Question Notebook!
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center shrink-0">
          <div className="rounded-2xl bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 py-3">
            <div className="text-2xl font-extrabold text-orange-500">{dueTodayCount}</div>
            <div className="text-[10px] font-bold uppercase text-slate-500">Due Today</div>
          </div>
          <div className="rounded-2xl bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 py-3">
            <div className="text-2xl font-extrabold text-rose-500">{unresolvedWrong}</div>
            <div className="text-[10px] font-bold uppercase text-slate-500">Wrong Qs</div>
          </div>
          <div className="rounded-2xl bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 py-3">
            <div className="text-2xl font-extrabold text-emerald-500">{reviewedVocabIds.length}</div>
            <div className="text-[10px] font-bold uppercase text-slate-500">Vocab Done</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'schedule', label: `1 / 3 / 7-Day Queue (${revisionTasks.length})`, icon: Repeat },
          { id: 'wrong', label: `Wrong Question Notebook (${wrongQuestions.length})`, icon: BookMarked },
          { id: 'formulas', label: 'Formula Revision', icon: Calculator },
          { id: 'vocab', label: 'Vocabulary Revision', icon: Languages },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as RevTab)}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all',
              tab === t.id
                ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* 1/3/7-Day Revision Schedule */}
      {tab === 'schedule' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddTask} className="lg:col-span-4 card-surface p-5 space-y-3 h-fit">
            <h2 className="font-extrabold text-base flex items-center gap-2">
              <Plus className="h-4 w-4 text-violet-600" /> Schedule Revision Target
            </h2>
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Boat & Stream shortcuts"
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm outline-none"
            />
            <select
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value as SubjectId)}
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs font-bold"
            >
              {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <div className="grid grid-cols-3 gap-2">
              {([1, 3, 7] as const).map((d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => setNewInterval(d)}
                  className={cn(
                    'rounded-xl py-2 text-xs font-bold border',
                    newInterval === d
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  )}
                >
                  {d}-Day
                </button>
              ))}
            </div>
            <button type="submit" className="btn-primary w-full py-2.5 text-xs">Add to Queue (+25 XP on done)</button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {revisionTasks.length === 0 ? (
              <EmptyState
                icon={Repeat}
                title="Revision queue is clear!"
                description="Mark any syllabus topic complete to automatically generate 1-day, 3-day, and 7-day recall reminders."
              />
            ) : (
              revisionTasks.map((task) => {
                const isDue = !task.completed && task.dueDate <= todayIso;
                const subj = SUBJECT_MAP[task.subjectId];
                const linkedTopic = task.topicId ? topics.find((t) => t.id === task.topicId) : null;
                return (
                  <div
                    key={task.id}
                    className={cn(
                      'card-surface p-4 flex flex-wrap items-center justify-between gap-3',
                      task.completed && 'opacity-70 bg-emerald-50/30 dark:bg-emerald-950/15',
                      isDue && 'border-orange-400/70'
                    )}
                  >
                    <button
                      onClick={() => toggleRevisionTask(task.id)}
                      className="flex items-center gap-3 text-left flex-1 min-w-0"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-300 dark:text-slate-600 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className={cn('font-bold text-sm truncate', task.completed && 'line-through text-slate-500')}>
                          {task.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] mt-0.5">
                          <span className={cn('rounded-full px-2 py-0.5 font-bold', subj.badgeColor)}>{subj.shortName}</span>
                          <span className="font-semibold text-slate-500">{task.intervalDays}-day cycle • Due {task.dueDate}</span>
                          {isDue && (
                            <span className="rounded-full bg-orange-500/15 px-2 py-0.5 font-bold text-orange-600 dark:text-orange-400">
                              Due Now
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                    <div className="flex items-center gap-2">
                      {linkedTopic && (
                        <Link to={`/topic/${linkedTopic.slug}`} className="text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1">
                          Study <ArrowRight className="h-3 w-3" />
                        </Link>
                      )}
                      <button onClick={() => deleteRevisionTask(task.id)} className="rounded-lg p-1.5 text-slate-400 hover:text-rose-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Wrong Question Notebook */}
      {tab === 'wrong' && (
        <div className="space-y-4">
          {wrongQuestions.length === 0 ? (
            <EmptyState
              icon={AlertCircle}
              title="Zero wrong questions logged!"
              description="Any question you miss in Mock Tests, Daily Hub, or PYQ Bank will appear here automatically for targeted revision."
            />
          ) : (
            wrongQuestions.map((entry) => {
              const q = questions.find((item) => item.id === entry.questionId);
              if (!q) return null;
              const draft = noteDrafts[entry.questionId] ?? entry.note ?? '';
              return (
                <div key={entry.questionId} className={cn('card-surface p-5 space-y-3', entry.resolved && 'opacity-75 border-emerald-400/40')}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-rose-700 dark:text-rose-300">
                        Missed {entry.wrongCount}×
                      </span>
                      <span className="text-violet-600 dark:text-cyan-400">{q.topicTitle} • {q.difficulty}</span>
                      <span className="text-slate-400">Last: {formatDateShort(entry.lastWrongAt)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => resolveWrongQuestion(entry.questionId)}
                        className={cn(
                          'rounded-xl px-3 py-1 text-xs font-bold',
                          entry.resolved
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                        )}
                      >
                        {entry.resolved ? 'Mastered ✓' : 'Mark Resolved (+15 XP)'}
                      </button>
                      <button onClick={() => removeWrongQuestion(entry.questionId)} className="rounded-lg p-1.5 text-slate-400 hover:text-rose-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.question}</p>
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-slate-700 dark:text-slate-200">
                    <strong>Correct ({String.fromCharCode(65 + q.correctIndex)}):</strong> {q.options[q.correctIndex]} — {q.explanation}
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={draft}
                      onChange={(e) => setNoteDrafts((p) => ({ ...p, [entry.questionId]: e.target.value }))}
                      placeholder="Write your takeaway note (why you missed it)..."
                      className="flex-1 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs outline-none"
                    />
                    <button
                      onClick={() => updateWrongNote(entry.questionId, draft)}
                      className="btn-secondary py-2 px-3 text-xs"
                    >
                      Save Note
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Formula Revision */}
      {tab === 'formulas' && (
        <div className="grid md:grid-cols-2 gap-4">
          {topics
            .filter((t) => t.formulas.length > 0)
            .slice(0, 14)
            .map((t) => (
              <div key={t.id} className="card-surface p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Link to={`/topic/${t.slug}`} className="font-extrabold text-base text-slate-900 dark:text-white hover:text-violet-600">
                    {t.title}
                  </Link>
                  <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', SUBJECT_MAP[t.subjectId].badgeColor)}>
                    {SUBJECT_MAP[t.subjectId].shortName}
                  </span>
                </div>
                <div className="space-y-2">
                  {t.formulas.map((f, i) => (
                    <div key={i} className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs">
                      <div className="font-bold text-violet-600 dark:text-cyan-400">{f.label}</div>
                      <div className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">{f.formula}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Vocabulary Revision */}
      {tab === 'vocab' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DAILY_VOCABULARY.map((v) => {
            const done = reviewedVocabIds.includes(v.id);
            return (
              <div key={v.id} className="card-surface p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-base text-slate-900 dark:text-white">{v.word}</span>
                  <button
                    onClick={() => markVocabReviewed(v.id)}
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                      done ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                    )}
                  >
                    {done ? 'Reviewed ✓' : 'Mark Done'}
                  </button>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{v.meaning}</p>
                <p className="text-[11px] font-semibold text-orange-600 dark:text-orange-400">{v.hinglish}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
