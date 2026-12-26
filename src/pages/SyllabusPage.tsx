import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, CheckCircle2, Circle, Clock, ArrowRight, Filter } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { EXAMS } from '../data/exams';
import { SubjectIcon } from '../components/SubjectIcon';
import { useApp } from '../context/AppContext';
import { ExamId, SubjectId } from '../types';
import { cn } from '../lib/utils';

export const SyllabusPage: React.FC = () => {
  const { topics, completedTopics, toggleTopicComplete } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSubject = (searchParams.get('subject') as SubjectId | 'all') || 'all';
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [examFilter, setExamFilter] = useState<ExamId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending'>('all');
  const [query, setQuery] = useState('');

  const handleSubject = (id: SubjectId | 'all') => {
    setSubjectFilter(id);
    if (id === 'all') searchParams.delete('subject');
    else searchParams.set('subject', id);
    setSearchParams(searchParams, { replace: true });
  };

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return topics.filter((t) => {
      if (subjectFilter !== 'all' && t.subjectId !== subjectFilter) return false;
      if (examFilter !== 'all' && !t.exams.includes(examFilter)) return false;
      const done = completedTopics.includes(t.id);
      if (statusFilter === 'completed' && !done) return false;
      if (statusFilter === 'pending' && done) return false;
      if (q && !t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [topics, subjectFilter, examFilter, statusFilter, query, completedTopics]);

  const totalPct = topics.length ? Math.round((completedTopics.length / topics.length) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="card-surface p-6 sm:p-8 bg-mesh-light dark:bg-mesh-dark">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
              Complete 5-Subject Curriculum
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
              Banking Exam Syllabus
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-2xl">
              Every single topic opens a full learning page with English &amp; Hinglish concepts, formulas, solved examples, short tricks, and MCQs.
            </p>
          </div>
          <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 p-4 min-w-[230px]">
            <div className="flex justify-between text-xs font-bold mb-1.5">
              <span>Completed Progress</span>
              <span className="text-violet-600 dark:text-cyan-400">{totalPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 via-blue-500 to-cyan-400 transition-all duration-500"
                style={{ width: `${totalPct}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              {completedTopics.length} of {topics.length} topics finished
            </div>
          </div>
        </div>
      </div>

      {/* Subject Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => handleSubject('all')}
          className={cn(
            'rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all',
            subjectFilter === 'all'
              ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-violet-400'
          )}
        >
          All Subjects ({topics.length})
        </button>
        {SUBJECTS.map((s) => {
          const count = topics.filter((t) => t.subjectId === s.id).length;
          return (
            <button
              key={s.id}
              onClick={() => handleSubject(s.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all',
                subjectFilter === s.id
                  ? cn('bg-gradient-to-r text-white shadow-md', s.gradient)
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-violet-400'
              )}
            >
              <SubjectIcon subjectId={s.id} className="h-4 w-4" />
              {s.shortName} ({count})
            </button>
          );
        })}
      </div>

      {/* Search & Filters */}
      <div className="card-surface p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter topics by keyword..."
            className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/40"
          />
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <Filter className="h-4 w-4 text-slate-400 hidden sm:block" />
          <select
            value={examFilter}
            onChange={(e) => setExamFilter(e.target.value as ExamId | 'all')}
            className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2.5 text-xs sm:text-sm font-semibold outline-none"
          >
            <option value="all">All Exams</option>
            {EXAMS.map((e) => (
              <option key={e.id} value={e.id}>{e.shortName}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'completed' | 'pending')}
            className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2.5 text-xs sm:text-sm font-semibold outline-none"
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      {/* Topic Grid */}
      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        Showing {filteredTopics.length} topic{filteredTopics.length === 1 ? '' : 's'}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTopics.map((topic) => {
          const subj = SUBJECTS.find((s) => s.id === topic.subjectId)!;
          const isDone = completedTopics.includes(topic.id);
          return (
            <div
              key={topic.id}
              className={cn(
                'card-surface card-hover p-5 flex flex-col justify-between gap-4 border',
                isDone && 'border-emerald-400/50 dark:border-emerald-500/40 bg-emerald-50/30 dark:bg-emerald-950/15'
              )}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold', subj.badgeColor)}>
                    <SubjectIcon subjectId={subj.id} className="h-3 w-3" />
                    {subj.shortName}
                  </span>
                  <button
                    onClick={() => toggleTopicComplete(topic.id)}
                    className={cn(
                      'rounded-full p-1 transition-colors',
                      isDone ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600 hover:text-emerald-500'
                    )}
                    title={isDone ? 'Mark as pending' : 'Mark as completed'}
                    aria-label={isDone ? 'Mark as pending' : 'Mark as completed'}
                  >
                    {isDone ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                  </button>
                </div>

                <div>
                  <Link
                    to={`/topic/${topic.slug}`}
                    className="text-lg font-extrabold text-slate-900 dark:text-white hover:text-violet-600 dark:hover:text-cyan-400 transition-colors"
                  >
                    {topic.title}
                  </Link>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {topic.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-slate-600 dark:text-slate-300">
                    {topic.weightage} Priority
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <Clock className="h-3 w-3" /> ~{topic.estimatedHours}h
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 truncate max-w-[160px]">
                  {topic.levelTag}
                </span>
                <Link
                  to={`/topic/${topic.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-violet-600 dark:text-cyan-400 hover:gap-1.5 transition-all"
                >
                  Study <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
