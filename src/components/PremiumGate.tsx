import React from 'react';
import { Link } from 'react-router-dom';
import { Crown, Lock, AlertTriangle, RefreshCw, Clock, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SubscriptionTier, UserEntitlement } from '../types';

export interface EntitlementAccessResult {
  allowed: boolean;
  reason: 'allowed' | 'expired' | 'upgrade_required';
}

/**
 * Pure server-backed entitlement evaluator.
 * Never reads localStorage as proof of Premium membership.
 */
export function evaluateEntitlementAccess(
  entitlement: UserEntitlement,
  requiredTier: SubscriptionTier = 'premium'
): EntitlementAccessResult {
  if (requiredTier === 'free') {
    return { allowed: true, reason: 'allowed' };
  }
  if (entitlement.isExpired || entitlement.status === 'expired') {
    return { allowed: false, reason: 'expired' };
  }
  if (
    entitlement.tier === 'premium' &&
    entitlement.source === 'server' &&
    (!entitlement.expiresAt || new Date(entitlement.expiresAt).getTime() > Date.now())
  ) {
    return { allowed: true, reason: 'allowed' };
  }
  return { allowed: false, reason: 'upgrade_required' };
}

interface PremiumGateProps {
  requiredTier?: SubscriptionTier;
  featureName?: string;
  description?: string;
  children: React.ReactNode;
}

export const PremiumGate: React.FC<PremiumGateProps> = ({
  requiredTier = 'premium',
  featureName = 'Premium Feature',
  description = 'Unlock full-length Prelims & Mains mocks, unlimited AI Tutor doubt solving, and downloadable PDF capsules.',
  children,
}) => {
  const { entitlement, entitlementLoading, entitlementError, refreshEntitlement, user } = useApp();

  if (requiredTier === 'free') {
    return <>{children}</>;
  }

  if (entitlementLoading) {
    return (
      <div className="card-surface p-8 text-center space-y-3 animate-pulse">
        <div className="mx-auto h-11 w-11 rounded-2xl bg-violet-500/15 flex items-center justify-center">
          <Sparkles className="h-5 w-5 text-violet-600 dark:text-cyan-400" />
        </div>
        <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
          Verifying membership access...
        </div>
        <p className="text-xs text-slate-500">Checking server-backed subscription entitlement</p>
      </div>
    );
  }

  if (entitlementError) {
    return (
      <div className="card-surface p-7 text-center space-y-3 border border-amber-500/30 bg-amber-500/5">
        <div className="mx-auto h-11 w-11 rounded-2xl bg-amber-500/15 flex items-center justify-center text-amber-600">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
          Unable to Verify Subscription
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          {entitlementError}
        </p>
        <button
          type="button"
          onClick={() => void refreshEntitlement()}
          className="btn-secondary py-2 text-xs mx-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Retry Verification
        </button>
      </div>
    );
  }

  const access = evaluateEntitlementAccess(entitlement, requiredTier);
  if (access.allowed) {
    return <>{children}</>;
  }

  if (access.reason === 'expired') {
    return (
      <div className="card-surface p-8 text-center space-y-4 border border-rose-500/30 bg-rose-500/5">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-rose-500/15 flex items-center justify-center text-rose-600">
          <Clock className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-3 py-0.5 text-[11px] font-extrabold text-rose-600">
            Membership Expired
          </span>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Renew to Continue Accessing {featureName}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
            Your {entitlement.planName} plan expired
            {entitlement.expiresAt ? ` on ${new Date(entitlement.expiresAt).toLocaleDateString('en-IN')}` : ''}. All Free features remain unlocked.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/pricing" className="btn-primary py-2.5 text-xs">
            <Crown className="h-4 w-4" /> View Renewal Plans
          </Link>
          <Link to="/billing" className="btn-secondary py-2.5 text-xs">
            Billing History
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card-surface p-8 text-center space-y-4 border border-violet-500/25 bg-gradient-to-br from-violet-600/5 via-blue-600/5 to-cyan-500/5">
      <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white flex items-center justify-center shadow-md">
        <Lock className="h-5 w-5" />
      </div>
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/15 px-3 py-0.5 text-[11px] font-extrabold text-violet-700 dark:text-cyan-300">
          <Crown className="h-3 w-3" /> BANKPREP Premium
        </span>
        <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{featureName}</h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
          {description}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link to="/pricing" className="btn-primary py-2.5 text-xs">
          <Crown className="h-4 w-4" /> Upgrade to Premium (from ₹199)
        </Link>
        {!user && (
          <Link to="/auth" className="btn-secondary py-2.5 text-xs">
            Sign In to Check Membership
          </Link>
        )}
      </div>
    </div>
  );
};
