import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Lock, ArrowLeft, LogIn } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CardSkeleton } from './SkeletonLoader';

interface ProtectedRouteProps {
  children: React.ReactElement;
  requireAdmin?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAdmin = false,
}) => {
  const { user, authLoading, isSupabaseMode, logout } = useApp();

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto py-10 space-y-4">
        <div className="text-center text-sm font-semibold text-slate-500 dark:text-slate-400">
          Verifying authentication session...
        </div>
        <CardSkeleton />
      </div>
    );
  }

  // Not authenticated at all
  if (!user) {
    return (
      <div className="max-w-lg mx-auto my-12 card-surface p-8 text-center space-y-5 animate-fade-in">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-600 dark:text-violet-400">
          <Lock className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <span className="inline-block rounded-full bg-violet-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
            Authentication Required
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {requireAdmin ? 'Admin Sign-In Required' : 'Please Sign In'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {requireAdmin
              ? 'This area is restricted to authenticated administrators with a verified role in public.profiles.'
              : 'Sign in to access your protected workspace and synced preparation data.'}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <Link to="/auth" className="btn-primary px-5 py-2.5 text-sm">
            <LogIn className="h-4 w-4" /> Sign In
          </Link>
          <Link to="/" className="btn-secondary px-5 py-2.5 text-sm">
            <ArrowLeft className="h-4 w-4" /> Back Home
          </Link>
        </div>
      </div>
    );
  }

  // Authenticated, but missing verified admin role
  if (requireAdmin && user.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto my-12 card-surface p-8 text-center space-y-5 border-l-4 border-l-rose-500 animate-fade-in">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <span className="inline-block rounded-full bg-rose-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            403 • Access Denied
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Administrator Access Required
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Signed in as <strong>{user.email}</strong> (role:{' '}
            <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-xs uppercase">
              {user.role}
            </code>
            ). Only verified administrators can view or modify content in the Admin Panel.
          </p>
          <p className="text-xs text-slate-400">
            {isSupabaseMode
              ? 'Role verified directly against Supabase public.profiles (never client user_metadata).'
              : 'Running in Local Demo Mode — switch account on /auth to preview the Admin Sandbox.'}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <Link to="/dashboard" className="btn-primary px-5 py-2.5 text-sm">
            Go to Student Dashboard
          </Link>
          <button
            onClick={() => {
              void logout();
            }}
            className="btn-secondary px-5 py-2.5 text-sm"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return children;
};
