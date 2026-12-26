import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  GraduationCap,
  ShieldAlert,
  Sparkles,
  Timer,
  BookOpenCheck,
  Award,
  AlertTriangle,
} from 'lucide-react';
import { EXAM_MAP, EXAMS } from '../data/exams';
import { SUBJECTS } from '../data/subjects';
import { SubjectIcon } from '../components/SubjectIcon';
import { useApp } from '../context/AppContext';
import { ExamId, SubjectId } from '../types';
import { cn } from '../lib/utils';

export const ExamDashboardPage: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const exam = EXAM_MAP[examId as ExamId];
  const { topics, mockTests, completedTopics } = useApp();
  const [activeTab, setActiveTab] = useState<'overview' | 'pattern' | 'syllabus'>('overview');

  if (!exam) {
    return (
      <div className="card-surface p-10 text-center space-y-4">
        <h2 className="text-2xl font-bold">Exam not found</h2>
        <Link to="/exams" className="btn-primary">
          Back to All 6 Exams
        </Link>
      </div>
    );
  }

  const examMocks = mockTests.filter((m) => m.examId === exam.id);
  const examTopics = topics.filter((t) => t.exams.includes(exam.id));
  const examCompleted = examTopics.filter((t) => completedTopics.includes(t.id)).length;
  const examPct = examTopics.length ? Math.round((examCompleted / examTopics.length) * 100) : 0;

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Top Breadcrumb + Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/exams" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-violet-600 dark:hover:text-cyan-400">
          <ArrowLeft className="h-4 w-4" /> All 6 Banking Exams
        </Link>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {EXAMS.map((e) => (
            <Link
              key={e.id}
              to={`/exams/${e.id}`}
              className={cn(
                'shrink-0 rounded-full px-3 py-1 text-xs font-bold transition-colors',
                e.id === exam.id
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-violet-500/15'
              )}
            >
              {e.shortName}
            </Link>
          ))}
        </div>
      </div>

      {/* Hero Header */}
      <section className={cn('rounded-3xl bg-gradient-to-br p-7 sm:p-10 text-white shadow-xl relative overflow-hidden', exam.gradient)}>
        <div className="absolute -right-12 -bottom-16 h-60 w-60 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{exam.level}</span>
              <span className="rounded-full bg-black/20 px-3 py-1 text-xs font-semibold">{exam.conductingBody}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
              {exam.shortName}
            </h1>
            <p className="text-base sm:text-lg text-white/90 font-medium">{exam.fullName}</p>
            <p className="text-sm text-white/85 max-w-2xl leading-relaxed">{exam.introduction}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              {examMocks[0] && (
                <Link
                  to={`/mock-tests/play/${examMocks[0].id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-white text-slate-900 px-5 py-2.5 text-sm font-bold shadow-lg hover:scale-[1.02] transition-transform"
                >
                  <Timer className="h-4 w-4" /> Start {exam.shortName} Mock
                </Link>
              )}
              <Link
                to="/roadmaps"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 backdrop-blur border border-white/25 px-5 py-2.5 text-sm font-bold hover:bg-white/25 transition-colors"
              >
                View Study Roadmap
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-black/20 backdrop-blur-md border border-white/15 p-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-white/85">Exam Syllabus Readiness</span>
              <span className="text-lg">{examPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
              <div className="h-full rounded-full bg-white transition-all duration-500" style={{ width: `${examPct}%` }} />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs pt-1">
              <div>
                <div className="text-white/70">Typical Cycle</div>
                <div className="font-bold mt-0.5">{exam.examCycle}</div>
              </div>
              <div>
                <div className="text-white/70">Salary Band (Approx.)</div>
                <div className="font-bold mt-0.5">{exam.typicalSalaryBand}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-px overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview & Eligibility' },
          { id: 'pattern', label: 'Exam Pattern & Marking' },
          { id: 'syllabus', label: 'Subject-Wise Syllabus' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={cn(
              'px-5 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap',
              activeTab === tab.id
                ? 'border-violet-600 text-violet-600 dark:border-cyan-400 dark:text-cyan-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            {/* Key Differences */}
            <div className="card-surface p-6 space-y-4">
              <h2 className="text-xl font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
                <Sparkles className="h-5 w-5 text-orange-500" /> What Makes {exam.shortName} Different
              </h2>
              <ul className="space-y-3">
                {exam.keyDifferences.map((diff, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                    <CheckCircle2 className="h-[18px] w-[18px] text-emerald-500 shrink-0 mt-0.5" />
                    <span>{diff}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Selection Process */}
            <div className="card-surface p-6 space-y-4">
              <h2 className="text-xl font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
                <Award className="h-5 w-5 text-violet-600 dark:text-violet-400" /> Selection Process
              </h2>
              <div className="space-y-3">
                {exam.selectionProcess.map((step, i) => (
                  <div
                    key={i}
                    className="flex gap-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-4"
                  >
                    <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white font-bold text-sm', exam.gradient)}>
                      {i + 1}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white">{step.stage}</h3>
                        {step.isQualifying && (
                          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                            Qualifying
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            {/* Eligibility */}
            <div className="card-surface p-6 space-y-4">
              <h2 className="text-xl font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
                <GraduationCap className="h-5 w-5 text-blue-600 dark:text-cyan-400" /> Eligibility Criteria
              </h2>
              <div className="space-y-3 text-sm">
                {[
                  { label: 'Age Limit', value: exam.eligibility.ageLimit },
                  { label: 'Educational Qualification', value: exam.eligibility.education },
                  { label: 'Nationality', value: exam.eligibility.nationality },
                  { label: 'Language Requirement', value: exam.eligibility.languageRequirement },
                ].map((row, idx) => (
                  <div key={idx} className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{row.label}</div>
                    <div className="text-slate-700 dark:text-slate-200 font-medium mt-1">{row.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Important Topics */}
            <div className="card-surface p-6 space-y-3">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Top Priority Topics
              </h2>
              <div className="flex flex-wrap gap-2">
                {exam.importantTopics.map((topic, i) => (
                  <span
                    key={i}
                    className="rounded-full bg-violet-500/10 border border-violet-500/20 px-3 py-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'pattern' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <span>
              Exam patterns reflect standard recent IBPS/SBI structures. Always verify exact marking, sectional cut-offs, and dates against the active year’s official notification PDF before exam day.
            </span>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Prelims Pattern */}
            <div className="card-surface overflow-hidden">
              <div className="p-5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Prelims Exam Pattern</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {exam.prelimsPattern.totalQuestions} Qs • {exam.prelimsPattern.totalMarks} Marks • {exam.prelimsPattern.totalDuration}
                  </p>
                </div>
                <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-bold text-blue-600 dark:text-cyan-400">
                  {exam.prelimsPattern.sectionalTiming ? 'Sectional Time' : 'Composite Time'}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="px-5 py-3">Section</th>
                      <th className="px-3 py-3 text-center">Qs</th>
                      <th className="px-3 py-3 text-center">Marks</th>
                      <th className="px-5 py-3 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {exam.prelimsPattern.rows.map((r, i) => (
                      <tr key={i}>
                        <td className="px-5 py-3 font-semibold text-slate-800 dark:text-slate-100">{r.section}</td>
                        <td className="px-3 py-3 text-center">{r.questions}</td>
                        <td className="px-3 py-3 text-center">{r.marks}</td>
                        <td className="px-5 py-3 text-right text-xs text-slate-500 dark:text-slate-400">{r.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-4 bg-rose-500/5 border-t border-slate-100 dark:border-slate-800 text-xs flex items-center gap-2 text-rose-700 dark:text-rose-300 font-semibold">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                Negative Marking: {exam.prelimsPattern.negativeMarking}
              </div>
            </div>

            {/* Mains Pattern */}
            <div className="card-surface overflow-hidden">
              <div className="p-5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Mains Exam Pattern</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {exam.mainsPattern.totalQuestions} Qs • {exam.mainsPattern.totalMarks} Marks • {exam.mainsPattern.totalDuration}
                  </p>
                </div>
                <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-600 dark:text-violet-300">
                  {exam.mainsPattern.sectionalTiming ? 'Sectional Time' : 'Composite Time'}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="px-5 py-3">Section</th>
                      <th className="px-3 py-3 text-center">Qs</th>
                      <th className="px-3 py-3 text-center">Marks</th>
                      <th className="px-5 py-3 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {exam.mainsPattern.rows.map((r, i) => (
                      <tr key={i}>
                        <td className="px-5 py-3 font-semibold text-slate-800 dark:text-slate-100">{r.section}</td>
                        <td className="px-3 py-3 text-center">{r.questions}</td>
                        <td className="px-3 py-3 text-center">{r.marks}</td>
                        <td className="px-5 py-3 text-right text-xs text-slate-500 dark:text-slate-400">{r.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {exam.mainsPattern.descriptiveNote && (
                <div className="px-5 py-3 bg-violet-500/5 border-t border-slate-100 dark:border-slate-800 text-xs text-violet-700 dark:text-violet-300 font-medium">
                  <strong>Descriptive Paper:</strong> {exam.mainsPattern.descriptiveNote}
                </div>
              )}
              <div className="p-4 bg-rose-500/5 border-t border-slate-100 dark:border-slate-800 text-xs flex items-center gap-2 text-rose-700 dark:text-rose-300 font-semibold">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                Negative Marking: {exam.mainsPattern.negativeMarking}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'syllabus' && (
        <div className="grid md:grid-cols-2 gap-5">
          {SUBJECTS.map((subj) => {
            const spec = exam.subjectSyllabus[subj.id as SubjectId];
            return (
              <div key={subj.id} className="card-surface p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className={cn('flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md', subj.gradient)}>
                    <SubjectIcon subjectId={subj.id} className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">{subj.name}</h3>
                    <div className="text-[11px] font-semibold text-slate-400">{subj.examRelevance}</div>
                  </div>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{spec.focus}</p>
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">High-Weightage Topics</div>
                  <div className="flex flex-wrap gap-2">
                    {spec.highWeightage.map((title) => {
                      const match = topics.find(
                        (t) => t.title.toLowerCase() === title.toLowerCase() && t.subjectId === subj.id
                      );
                      return match ? (
                        <Link
                          key={title}
                          to={`/topic/${match.slug}`}
                          className={cn(
                            'rounded-full px-3 py-1 text-xs font-bold transition-transform hover:scale-105',
                            completedTopics.includes(match.id)
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : subj.badgeColor
                          )}
                        >
                          {completedTopics.includes(match.id) ? '✓ ' : ''}
                          {title}
                        </Link>
                      ) : (
                        <span key={title} className={cn('rounded-full px-3 py-1 text-xs font-bold', subj.badgeColor)}>
                          {title}
                        </span>
                      );
                    })}
                  </div>
                </div>
                <Link
                  to={`/syllabus?subject=${subj.id}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline pt-1"
                >
                  Browse all {subj.shortName} topics <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Exam Specific Mock Tests */}
      {examMocks.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpenCheck className="h-5 w-5 text-orange-500" /> Available {exam.shortName} Mock Tests
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {examMocks.map((mock) => (
              <div key={mock.id} className="card-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-orange-500/15 px-2.5 py-0.5 text-[10px] font-bold text-orange-600 dark:text-orange-400">
                    {mock.stage} • {mock.difficulty}
                  </span>
                  <h3 className="font-bold text-slate-900 dark:text-white mt-1.5">{mock.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                    <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {mock.durationMinutes} min</span>
                    <span>{mock.questionIds.length} questions</span>
                  </div>
                </div>
                <Link to={`/mock-tests/play/${mock.id}`} className="btn-primary shrink-0">
                  Attempt Now
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
