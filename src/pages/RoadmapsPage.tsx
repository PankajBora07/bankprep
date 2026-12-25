import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Target,
  Repeat,
  Timer,
  Newspaper,
  ArrowRight,
} from 'lucide-react';
import { STUDY_ROADMAPS } from '../data/roadmaps';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';

export const RoadmapsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPlan = Number(searchParams.get('plan'));
  const validDays = [30, 60, 90, 120];
  const [selectedDays, setSelectedDays] = useState<number>(
    validDays.includes(initialPlan) ? initialPlan : 90
  );
  const { roadmapChecks, toggleRoadmapCheck, topics, completedTopics } = useApp();

  const roadmap = STUDY_ROADMAPS.find((r) => r.days === selectedDays) ?? STUDY_ROADMAPS[2];

  const handlePlan = (days: number) => {
    setSelectedDays(days);
    searchParams.set('plan', String(days));
    setSearchParams(searchParams, { replace: true });
  };

  const checklistStats = useMemo(() => {
    const allItems = roadmap.phases.flatMap((p) => p.checklist);
    const done = allItems.filter((i) => roadmapChecks[i.id] || (i.topicId && completedTopics.includes(i.topicId))).length;
    return { total: allItems.length, done, pct: allItems.length ? Math.round((done / allItems.length) * 100) : 0 };
  }, [roadmap, roadmapChecks, completedTopics]);

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
          Structured Preparation Plans
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
          30 / 60 / 90 / 120-Day Study Roadmaps
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
          Pick a realistic timeline tailored to your schedule. Track milestones, follow daily timetables, and stay consistent with mock &amp; current affairs rhythms.
        </p>
      </div>

      {/* Plan Selector Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STUDY_ROADMAPS.map((r) => {
          const active = r.days === roadmap.days;
          return (
            <button
              key={r.days}
              onClick={() => handlePlan(r.days)}
              className={cn(
                'text-left rounded-2xl p-5 border transition-all duration-200',
                active
                  ? cn('bg-gradient-to-br text-white border-transparent shadow-lg scale-[1.01]', r.gradient)
                  : 'card-surface hover:border-violet-400'
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl font-extrabold">{r.days} Days</span>
                <CalendarDays className={cn('h-5 w-5', active ? 'text-white/90' : 'text-slate-400')} />
              </div>
              <div className={cn('font-bold text-sm mt-2', active ? 'text-white' : 'text-slate-900 dark:text-white')}>
                {r.title}
              </div>
              <div className={cn('text-xs mt-1', active ? 'text-white/85' : 'text-slate-500 dark:text-slate-400')}>
                {r.dailyHours}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Roadmap Hero */}
      <section className={cn('rounded-3xl bg-gradient-to-r p-6 sm:p-8 text-white shadow-xl', roadmap.gradient)}>
        <div className="grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-2">
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
              {roadmap.days}-Day Blueprint • {roadmap.dailyHours}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">{roadmap.title}</h2>
            <p className="text-sm sm:text-base text-white/90">{roadmap.subtitle}</p>
            <p className="text-xs text-white/80 pt-1">
              <strong>Best for:</strong> {roadmap.idealFor}
            </p>
          </div>
          <div className="lg:col-span-4 rounded-2xl bg-black/20 backdrop-blur border border-white/20 p-5 space-y-2.5">
            <div className="flex justify-between text-xs font-bold">
              <span>Roadmap Completion</span>
              <span>{checklistStats.pct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
              <div className="h-full rounded-full bg-white transition-all duration-500" style={{ width: `${checklistStats.pct}%` }} />
            </div>
            <div className="text-xs text-white/85">
              {checklistStats.done} / {checklistStats.total} milestones completed
            </div>
          </div>
        </div>
      </section>

      {/* Daily Timetable */}
      <section className="card-surface overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-cyan-400">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Recommended Daily Study Timetable</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Adapt exact clock hours to suit your morning/night energy peak.</p>
          </div>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {roadmap.dailyTimetable.map((row, idx) => (
            <div key={idx} className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
              <span className="text-xs font-mono font-bold text-violet-600 dark:text-cyan-400 sm:w-44 shrink-0">
                {row.slot}
              </span>
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex-1">
                {row.activity}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  {row.subject}
                </span>
                <span className="text-xs font-semibold text-slate-400 w-16 text-right">{row.duration}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Phases */}
      <div className="space-y-5">
        {roadmap.phases.map((phase, idx) => (
          <div key={idx} className="card-surface p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                  {phase.dayRange}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {phase.phaseTitle}
                </h3>
              </div>
              <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs font-bold text-violet-700 dark:text-violet-300">
                Phase {idx + 1} of {roadmap.phases.length}
              </span>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300">{phase.focus}</p>

            {/* Subject Targets */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Target className="h-3.5 w-3.5 text-violet-500" /> Subject-Wise Targets
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                {phase.subjectTargets.map((st, si) => (
                  <div key={si} className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium">
                    {st}
                  </div>
                ))}
              </div>
            </div>

            {/* Revision / Mock / CA Rhythm */}
            <div className="grid md:grid-cols-3 gap-3">
              <div className="rounded-xl bg-blue-500/5 border border-blue-500/15 p-3.5 text-xs">
                <div className="font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1.5 mb-1">
                  <Repeat className="h-3.5 w-3.5" /> Weekly Revision
                </div>
                <p className="text-slate-600 dark:text-slate-300">{phase.weeklyRevision}</p>
              </div>
              <div className="rounded-xl bg-orange-500/5 border border-orange-500/15 p-3.5 text-xs">
                <div className="font-bold text-orange-600 dark:text-orange-400 flex items-center gap-1.5 mb-1">
                  <Timer className="h-3.5 w-3.5" /> Mock Test Schedule
                </div>
                <p className="text-slate-600 dark:text-slate-300">{phase.mockSchedule}</p>
              </div>
              <div className="rounded-xl bg-cyan-500/5 border border-cyan-500/15 p-3.5 text-xs">
                <div className="font-bold text-cyan-700 dark:text-cyan-400 flex items-center gap-1.5 mb-1">
                  <Newspaper className="h-3.5 w-3.5" /> Current Affairs
                </div>
                <p className="text-slate-600 dark:text-slate-300">{phase.caSchedule}</p>
              </div>
            </div>

            {/* Interactive Checklist */}
            <div className="space-y-2.5 pt-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Action Checklist (Click to Track Progress)
              </div>
              <div className="space-y-2">
                {phase.checklist.map((item) => {
                  const linkedTopic = item.topicId ? topics.find((t) => t.id === item.topicId) : null;
                  const checked = Boolean(roadmapChecks[item.id]) || Boolean(item.topicId && completedTopics.includes(item.topicId));
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        'flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors',
                        checked
                          ? 'bg-emerald-500/10 border-emerald-500/30'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-violet-400'
                      )}
                    >
                      <button
                        onClick={() => toggleRoadmapCheck(item.id, item.label)}
                        className="flex items-center gap-3 text-left flex-1"
                      >
                        {checked ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                        ) : (
                          <Circle className="h-5 w-5 text-slate-300 dark:text-slate-600 shrink-0" />
                        )}
                        <span className={cn('text-sm font-semibold', checked ? 'line-through text-slate-500' : 'text-slate-800 dark:text-slate-100')}>
                          {item.label}
                        </span>
                      </button>
                      {linkedTopic && (
                        <Link
                          to={`/topic/${linkedTopic.slug}`}
                          className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline"
                        >
                          Open <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
