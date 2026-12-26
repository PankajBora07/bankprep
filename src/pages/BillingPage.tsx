import React from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  Crown,
  RefreshCw,
  ShieldCheck,
  Clock,
  AlertTriangle,
  History,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState } from '../components/EmptyState';
import { cn, formatDateShort } from '../lib/utils';

export const BillingPage: React.FC = () => {
  const {
    user,
    entitlement,
    entitlementLoading,
    entitlementError,
    userSubscriptions,
    refreshEntitlement,
    subscriptionPlans,
  } = useApp();

  const planLookup = new Map(subscriptionPlans.map((p) => [p.id, p]));

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
            Membership &amp; Purchase History
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            Billing &amp; Subscription Status
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Verified server-side membership tier, expiry status, and subscription records.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void refreshEntitlement()}
            disabled={entitlementLoading}
            className="btn-secondary py-2 text-xs"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', entitlementLoading && 'animate-spin')} />
            Refresh Status
          </button>
          <Link to="/pricing" className="btn-primary py-2 text-xs">
            <Crown className="h-3.5 w-3.5" /> View Plans
          </Link>
        </div>
      </div>

      {entitlementError && (
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 flex items-center gap-3 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{entitlementError}</span>
        </div>
      )}

      {/* Current Membership Card */}
      <section className="card-surface p-6 sm:p-7 grid md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold uppercase',
                entitlement.isExpired
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  : entitlement.tier === 'premium'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              )}
            >
              <Crown className="h-3.5 w-3.5" />
              {entitlement.isExpired
                ? 'Expired'
                : entitlement.tier === 'premium'
                ? 'Premium Active'
                : 'Free Tier'}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              {entitlement.source === 'server' ? 'Server-verified entitlement' : 'Demo / Unauthenticated default'}
            </span>
          </div>

          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {entitlement.planName}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {entitlement.tier === 'premium' && entitlement.expiresAt
              ? `Valid until ${formatDateShort(entitlement.expiresAt)} (${new Date(entitlement.expiresAt).toLocaleDateString('en-IN')}).`
              : entitlement.isExpired && entitlement.expiresAt
              ? `Your previous ${entitlement.planName} plan expired on ${formatDateShort(entitlement.expiresAt)}.`
              : 'You are on the Free Starter plan. Online Razorpay upgrades will be enabled in Phase 3D.'}
          </p>
        </div>

        <div className="md:col-span-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500">Account</span>
            <span className="font-bold text-slate-900 dark:text-white truncate max-w-[160px]">
              {user ? user.name : 'Guest / Not Signed In'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Membership Expiry</span>
            <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
              <Clock className="h-3 w-3 text-violet-500" />
              {entitlement.expiresAt ? formatDateShort(entitlement.expiresAt) : 'No Expiry'}
            </span>
          </div>
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <Link to="/pricing" className="inline-flex items-center gap-1 font-bold text-violet-600 dark:text-cyan-400 hover:underline">
              Compare All Plans <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Purchase & Subscription History */}
      <section className="card-surface overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-violet-600 dark:text-cyan-400" />
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Subscription &amp; Purchase History
              </h2>
              <p className="text-xs text-slate-500">
                Razorpay payment receipts (Phase 3D) and admin-granted memberships appear here
              </p>
            </div>
          </div>
          <CreditCard className="h-5 w-5 text-slate-400" />
        </div>

        {userSubscriptions.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={CreditCard}
              title="No Subscription Records Yet"
              description={
                user
                  ? 'You have no paid or manually granted subscription history yet. Online Razorpay checkout will launch in Phase 3D.'
                  : 'Sign in with your Supabase account to view your subscription and purchase history.'
              }
              action={
                <Link to={user ? '/pricing' : '/auth'} className="btn-primary py-2 text-xs">
                  {user ? 'Explore Plans' : 'Sign In'}
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[640px]">
              <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Plan</th>
                  <th className="px-4 py-3 text-center">Source</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-center">Starts</th>
                  <th className="px-4 py-3 text-center">Expires</th>
                  <th className="px-5 py-3 text-right">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {userSubscriptions.map((sub) => {
                  const p = planLookup.get(sub.planId);
                  return (
                    <tr key={sub.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3 font-bold text-slate-900 dark:text-white">
                        {p?.name ?? sub.planId}
                      </td>
                      <td className="px-4 py-3 text-center capitalize text-slate-500">
                        {sub.source.replace('_', ' ')}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={cn(
                            'rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase',
                            sub.status === 'active'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : sub.status === 'expired'
                              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                          )}
                        >
                          {sub.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-slate-500">
                        {formatDateShort(sub.startsAt)}
                      </td>
                      <td className="px-4 py-3 text-center text-slate-500">
                        {sub.expiresAt ? formatDateShort(sub.expiresAt) : '—'}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-500 truncate max-w-[200px]">
                        {sub.notes || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
