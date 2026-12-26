import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, ExternalLink, AlertTriangle, Edit3, Check, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EXAM_MAP } from '../data/exams';
import { ExamScheduleConfig } from '../types';
import { cn } from '../lib/utils';

function getCountdownParts(targetDate: string, nowMs: number) {
  const target = new Date(`${targetDate}T09:00:00`).getTime();
  const diff = Math.max(0, target - nowMs);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return { days, hours, mins, secs, passed: diff === 0 };
}

export const CountdownPage: React.FC = () => {
  const { examSchedules, upsertExamSchedule } = useApp();
  const [nowMs, setNowMs] = useState(Date.now());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftDate, setDraftDate] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const saveDate = (schedule: ExamScheduleConfig) => {
    if (!draftDate) return;
    upsertExamSchedule({
      ...schedule,
      targetDate: draftDate,
      lastUpdated: new Date().toISOString().slice(0, 10),
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-7 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
            Live Target Timers
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            Banking Exam Countdowns
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
            Configurable countdown timers for all 6 exams with direct official notification links, application status, and admit card tracking.
          </p>
        </div>
        <Link to="/admin" className="btn-secondary py-2 text-xs shrink-0">
          Manage All Exam Notices in Admin
        </Link>
      </div>

      {/* Transparency Warning */}
      <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
        <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
        <span>
          <strong>Official Verification Notice:</strong> Target dates below are <strong>configurable study placeholders</strong> — we never fabricate official exam dates. Click the edit icon to set your own target date, and always verify official calendars on <strong>ibps.in</strong> and <strong>sbi.co.in/web/careers</strong>.
        </span>
      </div>

      {/* 6 Countdown Cards */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {examSchedules.map((sched) => {
          const exam = EXAM_MAP[sched.examId];
          const cd = getCountdownParts(sched.targetDate, nowMs);
          const isEditing = editingId === sched.examId;
          return (
            <div key={sched.examId} className="card-surface overflow-hidden flex flex-col justify-between">
              <div className={cn('p-5 bg-gradient-to-br text-white', exam?.gradient ?? 'from-violet-600 to-blue-600')}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold">
                      {sched.stageLabel}
                    </span>
                    <h2 className="text-2xl font-extrabold mt-1.5">{sched.examName}</h2>
                  </div>
                  <CalendarClock className="h-6 w-6 text-white/85 shrink-0" />
                </div>

                <div className="grid grid-cols-4 gap-2 mt-5 text-center">
                  {[
                    { v: cd.days, l: 'Days' },
                    { v: cd.hours, l: 'Hrs' },
                    { v: cd.mins, l: 'Min' },
                    { v: cd.secs, l: 'Sec' },
                  ].map((unit, i) => (
                    <div key={i} className="rounded-xl bg-black/25 backdrop-blur py-2 px-1">
                      <div className="text-xl sm:text-2xl font-mono font-extrabold leading-none">
                        {String(unit.v).padStart(2, '0')}
                      </div>
                      <div className="text-[10px] uppercase text-white/75 mt-1">{unit.l}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 px-3 py-2.5">
                  <span className="font-semibold text-slate-500">Target Date</span>
                  {isEditing ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="date"
                        value={draftDate}
                        onChange={(e) => setDraftDate(e.target.value)}
                        className="rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-1.5 py-0.5 text-xs"
                      />
                      <button onClick={() => saveDate(sched)} className="text-emerald-600 p-1"><Check className="h-4 w-4" /></button>
                      <button onClick={() => setEditingId(null)} className="text-slate-400 p-1"><X className="h-4 w-4" /></button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingId(sched.examId);
                        setDraftDate(sched.targetDate);
                      }}
                      className="inline-flex items-center gap-1 font-bold text-slate-900 dark:text-white hover:text-violet-600"
                    >
                      {sched.targetDate} <Edit3 className="h-3.5 w-3.5 text-slate-400" />
                    </button>
                  )}
                </div>

                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Application</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100 text-right">{sched.applicationStatus}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Admit Card</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100 text-right">{sched.admitCardStatus}</span>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-slate-400">Updated: {sched.lastUpdated}</span>
                  <a
                    href={sched.notificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline"
                  >
                    Official Portal <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
