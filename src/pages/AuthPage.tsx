import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, ShieldCheck, GraduationCap, Database } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EXAMS } from '../data/exams';
import { ExamId } from '../types';
import { BrandLogo } from '../components/BrandLogo';
import { cn } from '../lib/utils';

export const AuthPage: React.FC = () => {
  const { login, register, quickDemoLogin, isSupabaseMode, user, logout } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [targetExam, setTargetExam] = useState<ExamId>('ibps-po');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res =
        mode === 'login'
          ? await login(email, password)
          : await register(name, email, password, targetExam);
      if (!res.ok) setError(res.error || 'Authentication failed');
      else navigate('/dashboard');
    } finally {
      setSubmitting(false);
    }
  };

  if (user) {
    return (
      <div className="max-w-lg mx-auto card-surface p-8 text-center space-y-5 mt-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 text-2xl font-extrabold text-white shadow-glow">
          {user.name.slice(0, 1).toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{user.name}</h1>
          <p className="text-sm text-slate-500">{user.email} • <span className="uppercase font-bold text-violet-600 dark:text-cyan-400">{user.role}</span></p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="btn-primary">Go to Dashboard</button>
          {user.role === 'admin' && (
            <button onClick={() => navigate('/admin')} className="btn-orange">Open Admin Panel</button>
          )}
          <button onClick={logout} className="btn-secondary">Sign Out</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto grid lg:grid-cols-12 gap-6 items-stretch py-4 animate-fade-in">
      {/* Visual Side */}
      <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-violet-600 via-blue-600 to-cyan-500 p-8 text-white flex flex-col justify-between shadow-xl">
        <div className="space-y-6">
          <div className="inline-block rounded-2xl bg-white/95 px-3 py-2">
            <BrandLogo />
          </div>
          <h1 className="font-display text-3xl font-extrabold leading-tight">
            Save your syllabus progress, bookmarks &amp; mock analytics.
          </h1>
          <p className="text-sm text-white/85 leading-relaxed">
            Whether you’re targeting IBPS PO, Clerk, RRB Scale-I, SBI PO, or SBI Clerk — every quiz and roadmap check stays safely tracked.
          </p>
        </div>

        <div className="rounded-2xl bg-black/20 backdrop-blur border border-white/15 p-4 text-xs space-y-2 mt-6">
          <div className="flex items-center gap-2 font-bold">
            <Database className="h-4 w-4 text-amber-300" />
            {isSupabaseMode ? 'Supabase Live Auth Enabled' : 'Local Demo Mode Active'}
          </div>
          <p className="text-white/80">
            {isSupabaseMode
              ? 'Connected securely using VITE_SUPABASE_URL & public anon key.'
              : 'No Supabase credentials detected yet — everything works instantly with local browser storage! Add .env credentials anytime for cloud sync.'}
          </p>
        </div>
      </div>

      {/* Form Side */}
      <div className="lg:col-span-7 card-surface p-7 sm:p-9 space-y-6">
        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 w-full sm:w-auto">
          <button
            onClick={() => { setMode('login'); setError(''); }}
            className={cn(
              'flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2 text-sm font-bold transition-all',
              mode === 'login' ? 'bg-white dark:bg-slate-950 text-violet-600 dark:text-cyan-400 shadow-sm' : 'text-slate-500'
            )}
          >
            <LogIn className="h-4 w-4" /> Sign In
          </button>
          <button
            onClick={() => { setMode('register'); setError(''); }}
            className={cn(
              'flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2 text-sm font-bold transition-all',
              mode === 'register' ? 'bg-white dark:bg-slate-950 text-violet-600 dark:text-cyan-400 shadow-sm' : 'text-slate-500'
            )}
          >
            <UserPlus className="h-4 w-4" /> Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Priya Verma"
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/40"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@bankprep.in"
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/40"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/40"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">Primary Target Exam</label>
              <select
                value={targetExam}
                onChange={(e) => setTargetExam(e.target.value as ExamId)}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold outline-none"
              >
                {EXAMS.map((e) => (
                  <option key={e.id} value={e.id}>{e.shortName} — {e.level}</option>
                ))}
              </select>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Student Account'}
          </button>
        </form>

        {/* Quick Demo Access */}
        {!isSupabaseMode && (
          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Instant One-Click Demo Access
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => { quickDemoLogin('student'); navigate('/dashboard'); }}
                className="btn-secondary justify-center py-2.5 text-xs"
              >
                <GraduationCap className="h-4 w-4 text-blue-500" /> Demo Student Login
              </button>
              <button
                type="button"
                onClick={() => { quickDemoLogin('admin'); navigate('/admin'); }}
                className="btn-secondary justify-center py-2.5 text-xs"
              >
                <ShieldCheck className="h-4 w-4 text-orange-500" /> Demo Admin Login
              </button>
            </div>
            <p className="text-[11px] text-slate-400 text-center">
              Credentials: <code className="font-mono">student@bankprep.in / demo</code> •{' '}
              <code className="font-mono">admin@bankprep.in / admin</code>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
