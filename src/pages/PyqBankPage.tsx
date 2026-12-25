import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Filter,
  Bookmark,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Archive,
  Zap,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EXAMS } from '../data/exams';
import { SUBJECTS } from '../data/subjects';
import { Difficulty, ExamId, QuestionSource, SubjectId } from '../types';
import { EmptyState } from '../components/EmptyState';
import { cn } from '../lib/utils';

export const PyqBankPage: React.FC = () => {
  const {
    questions,
    topics,
    bookmarkedQuestions,
    toggleBookmark,
    recordWrongQuestion,
    recordQuizAttempt,
    notify,
  } = useApp();

  const [sourceFilter, setSourceFilter] = useState<'all' | QuestionSource>('all');
  const [examFilter, setExamFilter] = useState<'all' | ExamId>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');

  const [picked, setPicked] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const verifiedCount = questions.filter((q) => q.source === 'Verified PYQ').length;
  const availableYears = useMemo(() => {
    const yrs = Array.from(
      new Set(questions.map((q) => q.pyqYear).filter((y): y is number => typeof y === 'number'))
    ).sort((a, b) => b - a);
    return yrs;
  }, [questions]);

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (sourceFilter !== 'all' && q.source !== sourceFilter) return false;
      if (examFilter !== 'all' && !(q.exams ?? []).includes(examFilter)) return false;
      if (yearFilter !== 'all' && String(q.pyqYear ?? '') !== yearFilter) return false;
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (topicFilter !== 'all' && q.topicId !== topicFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [questions, sourceFilter, examFilter, yearFilter, subjectFilter, topicFilter, difficultyFilter]);

  const handleCheck = (qId: string, correctIdx: number, title: string, subjectId: SubjectId, isPyq: boolean) => {
    if (picked[qId] === undefined) {
      notify('Select an option first!', 'info');
      return;
    }
    setChecked((p) => ({ ...p, [qId]: true }));
    const ok = picked[qId] === correctIdx;
    if (!ok) recordWrongQuestion(qId, picked[qId]);
    recordQuizAttempt({
      mode: isPyq ? 'pyq' : 'topic',
      label: `PYQ Bank: ${title}`,
      subjectId,
      total: 1,
      correct: ok ? 1 : 0,
      wrong: ok ? 0 : 1,
      accuracy: ok ? 100 : 0,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
            Transparent Question Archive
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            Previous Year Question Bank
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
            Filter by Exam, Year, Subject, Topic, Difficulty, and Verification Source. Clearly separates Admin-verified PYQs from Original Practice questions.
          </p>
        </div>
        <Link to="/admin" className="btn-primary py-2 text-xs shrink-0">
          <Plus className="h-4 w-4" /> Upload Verified PYQ
        </Link>
      </div>

      {/* Zero Fabrication Notice */}
      <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4 flex items-start gap-3 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
        <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5" />
        <span>
          <strong>Data Integrity Guarantee:</strong> BANKPREP <strong>never invents or fakes official PYQ labels</strong>. Currently:{' '}
          <strong>{verifiedCount} Verified PYQ(s)</strong> uploaded by Admin and{' '}
          <strong>{questions.length - verifiedCount} Original Practice</strong> questions modeled on official exam formats.
        </span>
      </div>

      {/* Filter Bar */}
      <div className="card-surface p-4 grid sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-center">
        <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value as 'all' | QuestionSource)} className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-bold outline-none">
          <option value="all">All Sources</option>
          <option value="Verified PYQ">Verified PYQ Only ({verifiedCount})</option>
          <option value="Original Practice">Original Practice</option>
          <option value="Concept Template">Concept Template</option>
        </select>

        <select value={examFilter} onChange={(e) => setExamFilter(e.target.value as 'all' | ExamId)} className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-bold outline-none">
          <option value="all">All 6 Exams</option>
          {EXAMS.map((e) => <option key={e.id} value={e.id}>{e.shortName}</option>)}
        </select>

        <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-bold outline-none">
          <option value="all">{availableYears.length ? 'All Years' : 'Year (Upload PYQs)'}</option>
          {availableYears.map((y) => <option key={y} value={String(y)}>{y}</option>)}
        </select>

        <select value={subjectFilter} onChange={(e) => { setSubjectFilter(e.target.value as 'all' | SubjectId); setTopicFilter('all'); }} className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-bold outline-none">
          <option value="all">All Subjects</option>
          {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.shortName}</option>)}
        </select>

        <select value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)} className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-bold outline-none">
          <option value="all">All Topics</option>
          {topics
            .filter((t) => subjectFilter === 'all' || t.subjectId === subjectFilter)
            .map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
        </select>

        <select value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value as 'all' | Difficulty)} className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-bold outline-none">
          <option value="all">All Difficulty</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Archive}
          title={sourceFilter === 'Verified PYQ' && verifiedCount === 0 ? 'No Verified PYQs uploaded yet' : 'No matching questions'}
          description={
            sourceFilter === 'Verified PYQ' && verifiedCount === 0
              ? 'We do not invent fake PYQs. Upload genuine memory-based or official PYQs with Exam Name & Year in the Admin Panel, or switch source filter to "All Sources".'
              : 'Try broadening your filters to inspect available questions.'
          }
          action={
            <div className="flex flex-wrap gap-2 justify-center">
              <button onClick={() => { setSourceFilter('all'); setExamFilter('all'); setYearFilter('all'); setSubjectFilter('all'); setTopicFilter('all'); setDifficultyFilter('all'); }} className="btn-secondary">
                <Filter className="h-4 w-4" /> Clear Filters
              </button>
              <Link to="/admin" className="btn-primary">Upload Verified PYQ</Link>
            </div>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="text-xs font-bold text-slate-500">Showing {filtered.length} question(s)</div>
          {filtered.map((q, idx) => {
            const isPyq = q.source === 'Verified PYQ';
            const isChecked = checked[q.id];
            const isBookmarked = bookmarkedQuestions.includes(q.id);
            return (
              <div key={q.id} className={cn('card-surface p-5 sm:p-6 space-y-4', isPyq && 'border-emerald-500/40')}>
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2 items-center">
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                          isPyq
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-blue-500/10 text-blue-700 dark:text-cyan-300'
                        )}
                      >
                        {isPyq ? `✓ Verified PYQ${q.pyqYear ? ` (${q.pyqYear})` : ''}` : q.source}
                      </span>
                      {q.pyqLabel && (
                        <span className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-bold text-violet-700 dark:text-violet-300">
                          {q.pyqLabel}
                        </span>
                      )}
                      <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold">
                        {q.topicTitle} • {q.difficulty}
                      </span>
                      {q.lastUpdated && (
                        <span className="text-[10px] text-slate-400">Updated: {q.lastUpdated}</span>
                      )}
                    </div>
                    <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                      Q{idx + 1}. {q.question}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleBookmark(q.id)}
                    className={cn(
                      'rounded-xl p-2 shrink-0',
                      isBookmarked ? 'bg-orange-500/15 text-orange-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                    )}
                    title="Bookmark"
                  >
                    <Bookmark className={cn('h-4 w-4', isBookmarked && 'fill-orange-500')} />
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, oi) => {
                    const chosen = picked[q.id] === oi;
                    const right = q.correctIndex === oi;
                    let cls = 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700';
                    if (isChecked) {
                      if (right) cls = 'bg-emerald-500/15 border-emerald-500 font-bold';
                      else if (chosen && !right) cls = 'bg-rose-500/15 border-rose-500';
                    } else if (chosen) {
                      cls = 'bg-violet-600/10 border-violet-600 ring-1 ring-violet-500';
                    }
                    return (
                      <button
                        key={oi}
                        disabled={isChecked}
                        onClick={() => setPicked((p) => ({ ...p, [q.id]: oi }))}
                        className={cn('rounded-xl border px-3.5 py-2.5 text-left text-sm flex items-center justify-between gap-2', cls)}
                      >
                        <span>{String.fromCharCode(65 + oi)}. {opt}</span>
                        {isChecked && right && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
                        {isChecked && chosen && !right && <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {!isChecked ? (
                  <button
                    onClick={() => handleCheck(q.id, q.correctIndex, q.topicTitle, q.subjectId, isPyq)}
                    className="btn-primary py-2 text-xs"
                  >
                    Check Solution
                  </button>
                ) : (
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 p-3.5 text-xs sm:text-sm space-y-1">
                    <p className="text-slate-700 dark:text-slate-200">
                      <strong className="text-violet-600 dark:text-cyan-400">Detailed Solution:</strong> {q.explanation}
                    </p>
                    {q.shortcut && (
                      <p className="text-orange-600 dark:text-orange-400 font-semibold flex items-center gap-1">
                        <Zap className="h-3.5 w-3.5" /> {q.shortcut}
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
