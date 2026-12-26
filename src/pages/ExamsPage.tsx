import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Trophy, CheckCircle2, XCircle, Scale } from 'lucide-react';
import { EXAMS } from '../data/exams';
import { cn } from '../lib/utils';

export const ExamsPage: React.FC = () => {
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
            Dedicated Exam Portals
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            All 6 Major Banking Exams
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
            Every exam has unique sectional timers, cut-off rules, language options, and selection stages. Click any exam for its complete dashboard.
          </p>
        </div>
        <Link to="/mock-tests" className="btn-primary shrink-0">
          Start Timed Mock <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Exam Cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {EXAMS.map((exam) => (
          <Link
            key={exam.id}
            to={`/exams/${exam.id}`}
            className="group card-surface card-hover overflow-hidden flex flex-col"
          >
            <div className={cn('p-6 bg-gradient-to-br text-white relative', exam.gradient)}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
                    {exam.level}
                  </span>
                  <h2 className="text-2xl font-extrabold mt-2">{exam.shortName}</h2>
                  <p className="text-xs text-white/85 mt-0.5">{exam.conductingBody}</p>
                </div>
                <Trophy className="h-8 w-8 text-white/80 shrink-0" />
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {exam.tagline}
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 px-3 py-2">
                    <div className="text-slate-500 dark:text-slate-400">Prelims</div>
                    <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                      {exam.prelimsPattern.totalQuestions} Qs / {exam.prelimsPattern.totalDuration}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 px-3 py-2">
                    <div className="text-slate-500 dark:text-slate-400">Mains Marks</div>
                    <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                      {exam.mainsPattern.totalMarks} Marks
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-bold text-violet-600 dark:text-cyan-400">
                <span>Open Full Exam Dashboard</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Comparison Matrix */}
      <div className="card-surface overflow-hidden">
        <div className="p-6 border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Exam Differences at a Glance
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Always double-check active-year official notifications on ibps.in / sbi.co.in for any yearly pattern revisions.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[780px]">
            <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Exam</th>
                <th className="px-4 py-3.5">Age Limit</th>
                <th className="px-4 py-3.5">English in Prelims?</th>
                <th className="px-4 py-3.5">Prelims Timer</th>
                <th className="px-4 py-3.5">Interview?</th>
                <th className="px-4 py-3.5">Mains Computer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {EXAMS.map((exam) => {
                const isRRB = exam.id.includes('rrb');
                const isClerk = exam.id.includes('clerk');
                return (
                  <tr key={exam.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">
                      <Link to={`/exams/${exam.id}`} className="hover:text-violet-600 dark:hover:text-cyan-400">
                        {exam.shortName}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {exam.eligibility.ageLimit.split('(')[0].trim()}
                    </td>
                    <td className="px-4 py-3.5">
                      {isRRB ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          <XCircle className="h-3.5 w-3.5" /> No (Only Q+R)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Yes
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {exam.prelimsPattern.sectionalTiming ? 'Sectional (20m each)' : 'Composite (45m)'}
                    </td>
                    <td className="px-4 py-3.5">
                      {isClerk ? (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          No (LPT only)
                        </span>
                      ) : (
                        <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-xs font-bold text-violet-700 dark:text-violet-300">
                          Yes
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {isRRB ? 'Dedicated 40 Qs (20M)' : 'Merged w/ Reasoning'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
