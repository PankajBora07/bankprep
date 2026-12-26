import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Timer, Award, Play, History, FileCheck2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EXAMS } from '../data/exams';
import { loadMockSession } from '../lib/mockSession';
import { ExamId } from '../types';
import { cn, formatDateShort, formatTime } from '../lib/utils';

export const MockTestsPage: React.FC = () => {
  const { mockTests, mockAttempts } = useApp();
  const [stageFilter, setStageFilter] = useState<'all' | 'Prelims' | 'Mains'>('all');
  const [examFilter, setExamFilter] = useState<ExamId | 'all'>('all');

  const filtered = mockTests.filter((m) => {
    if (m.isArchived) return false;
    if (stageFilter !== 'all' && m.stage !== stageFilter) return false;
    if (examFilter !== 'all' && m.examId !== examFilter) return false;
    return true;
  });

  return (
    <div className="space-y-7 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
            CBT Exam Simulator
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            Prelims &amp; Mains Mock Tests
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
            Features live countdown timer, question palette navigation, mark-for-review, auto-submit on expiry, +1/−0.25 negative marking, and instant result analytics.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        {(['all', 'Prelims', 'Mains'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setStageFilter(st)}
            className={cn(
              'rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all',
              stageFilter === st
                ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            )}
          >
            {st === 'all' ? 'All Stages' : `${st} Mocks`}
          </button>
        ))}

        <select
          value={examFilter}
          onChange={(e) => setExamFilter(e.target.value as ExamId | 'all')}
          className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs sm:text-sm font-semibold outline-none ml-auto"
        >
          <option value="all">All 6 Exams</option>
          {EXAMS.map((e) => (
            <option key={e.id} value={e.id}>{e.shortName}</option>
          ))}
        </select>
      </div>

      {/* Mock Cards */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((mock) => {
          const attempts = mockAttempts.filter((a) => a.mockId === mock.id);
          const best = attempts.length ? Math.max(...attempts.map((a) => a.score)) : null;
          const inProgress = Boolean(loadMockSession(mock.id));
          return (
            <div key={mock.id} className="card-surface card-hover overflow-hidden flex flex-col">
              <div
                className={cn(
                  'h-2 w-full bg-gradient-to-r',
                  mock.stage === 'Prelims'
                    ? 'from-blue-600 via-cyan-500 to-teal-400'
                    : 'from-violet-600 via-fuchsia-500 to-orange-500'
                )}
              />
              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-bold text-violet-700 dark:text-violet-300">
                        {mock.examName}
                      </span>
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                          mock.stage === 'Prelims'
                            ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                            : 'bg-orange-500/15 text-orange-700 dark:text-orange-300'
                        )}
                      >
                        {mock.stage}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-400">{mock.difficulty}</span>
                  </div>

                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                    {mock.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {mock.description}
                  </p>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
                    <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 py-2 px-1">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center justify-center gap-1">
                        <FileCheck2 className="h-3.5 w-3.5 text-violet-500" /> {mock.questionIds.length}
                      </div>
                      <div className="text-[10px] text-slate-500">Questions</div>
                    </div>
                    <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 py-2 px-1">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center justify-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-blue-500" /> {mock.durationMinutes}m
                      </div>
                      <div className="text-[10px] text-slate-500">Duration</div>
                    </div>
                    <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 py-2 px-1">
                      <div className="font-bold text-slate-900 dark:text-white">
                        +{mock.marksPerCorrect}/−{mock.negativeMark}
                      </div>
                      <div className="text-[10px] text-slate-500">Marking</div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  {best !== null ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <Award className="h-4 w-4" /> Best: {best} / {mock.questionIds.length * mock.marksPerCorrect}
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-slate-400">Not attempted yet</span>
                  )}
                  <Link to={`/mock-tests/play/${mock.id}`} className="btn-primary py-2 px-4 text-xs shrink-0">
                    <Play className="h-3.5 w-3.5 fill-white" /> {inProgress ? 'Resume' : best !== null ? 'Retake' : 'Start Mock'}
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Attempts Table */}
      <section className="card-surface overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
          <History className="h-5 w-5 text-violet-600 dark:text-cyan-400" />
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Your Recent Mock Attempts</h2>
        </div>
        {mockAttempts.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No mock tests attempted yet. Launch any test above!</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[640px]">
              <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Mock Test</th>
                  <th className="px-4 py-3 text-center">Score</th>
                  <th className="px-4 py-3 text-center">Accuracy</th>
                  <th className="px-4 py-3 text-center">C / W / U</th>
                  <th className="px-4 py-3 text-center">Time</th>
                  <th className="px-5 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {mockAttempts.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900 dark:text-white">{a.mockTitle}</div>
                      <div className="text-[11px] text-slate-500">{a.examName} • {a.stage}</div>
                    </td>
                    <td className="px-4 py-3.5 text-center font-extrabold text-violet-600 dark:text-cyan-400">
                      {a.score} / {a.maxScore}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-xs font-bold',
                          a.accuracy >= 75
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        )}
                      >
                        {a.accuracy}%
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center text-xs font-semibold">
                      <span className="text-emerald-600">{a.correct}</span> /{' '}
                      <span className="text-rose-500">{a.wrong}</span> /{' '}
                      <span className="text-slate-400">{a.unattempted}</span>
                    </td>
                    <td className="px-4 py-3.5 text-center text-xs font-mono text-slate-500">
                      {formatTime(a.timeTakenSeconds)}
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-slate-500">{formatDateShort(a.completedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="rounded-2xl bg-blue-500/5 border border-blue-500/15 p-4 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
        <Timer className="h-[18px] w-[18px] text-blue-600 dark:text-cyan-400 shrink-0" />
        <span>
          <strong>Tip:</strong> All mock simulations use clearly labeled original practice questions and run smoothly offline. Admins can compose new custom mocks inside the Admin Panel.
        </span>
      </div>
    </div>
  );
};
