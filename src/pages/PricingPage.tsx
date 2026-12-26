import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Crown,
  Sparkles,
  ShieldCheck,
  Clock,
  ArrowRight,
  CreditCard,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';

export const PricingPage: React.FC = () => {
  const { subscriptionPlans, entitlement, user } = useApp();
  const activePlans = subscriptionPlans.filter((p) => p.isActive);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="card-surface p-7 sm:p-9 bg-mesh-light dark:bg-mesh-dark text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-600/10 border border-violet-500/25 px-3.5 py-1 text-xs font-extrabold text-violet-700 dark:text-cyan-300">
          <Crown className="h-3.5 w-3.5 text-amber-500" /> BANKPREP by Pankaj Bora
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          Simple, Transparent Plans for Every Aspirant
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          Core banking preparation remains 100% Free forever. Upgrade to Premium for full-length Prelims &amp; Mains mock series, unlimited AI doubt solving, and downloadable PDF capsules.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/billing" className="btn-secondary py-2 text-xs">
            <CreditCard className="h-3.5 w-3.5 text-violet-600" /> View My Billing &amp; Membership
          </Link>
          {!user && (
            <Link to="/auth" className="btn-primary py-2 text-xs">
              Sign In to Sync Membership <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
        {activePlans.map((plan) => {
          const isCurrent = entitlement.planId === plan.id && !entitlement.isExpired;
          const isPopular = plan.id === 'premium_quarterly';
          const isBestValue = plan.id === 'premium_yearly';

          return (
            <div
              key={plan.id}
              className={cn(
                'card-surface p-6 flex flex-col justify-between gap-5 relative transition-all',
                isPopular && 'border-violet-500 ring-2 ring-violet-500/20',
                isBestValue && 'border-amber-500/60'
              )}
            >
              {(isPopular || isBestValue) && (
                <span
                  className={cn(
                    'absolute -top-3 right-5 rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow',
                    isPopular
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600'
                      : 'bg-gradient-to-r from-amber-500 to-orange-500'
                  )}
                >
                  {isPopular ? 'Most Popular' : 'Best Value'}
                </span>
              )}

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{plan.name}</h2>
                    {isCurrent && (
                      <span className="rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-[10px] font-extrabold">
                        Current Plan
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 min-h-[2.25rem]">
                    {plan.description}
                  </p>
                </div>

                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                    ₹{plan.priceInr.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {plan.durationDays === 0 ? 'Forever Free' : `${plan.durationDays} Days`}
                  </span>
                </div>

                <ul className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2">
                {plan.priceInr === 0 ? (
                  <Link to="/syllabus" className="btn-secondary w-full justify-center py-2.5 text-xs">
                    Start Learning Free
                  </Link>
                ) : isCurrent ? (
                  <Link to="/billing" className="btn-primary w-full justify-center py-2.5 text-xs">
                    Active Membership
                  </Link>
                ) : (
                  <div className="space-y-1.5">
                    <Link
                      to="/billing"
                      className="btn-primary w-full justify-center py-2.5 text-xs"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Checkout Coming Soon (Phase 3D)
                    </Link>
                    <p className="text-[10px] text-center text-slate-400">
                      Admins can grant memberships in Admin CMS
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Free vs Premium Comparison */}
      <section className="card-surface overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Free vs Premium Feature Comparison
            </h2>
            <p className="text-xs text-slate-500">
              All plan prices and entitlements are verified server-side via Supabase
            </p>
          </div>
          <ShieldCheck className="h-5 w-5 text-emerald-500" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[540px]">
            <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Feature</th>
                <th className="px-4 py-3 text-center">Free (₹0)</th>
                <th className="px-4 py-3 text-center">Premium (₹199+)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {[
                ['All 6 Exam Dashboards & Complete Syllabus', 'Included', 'Included'],
                ['Topic Explanations (English & Hinglish)', 'Included', 'Included'],
                ['Daily 20Q Practice Hub & Current Affairs', 'Included', 'Included'],
                ['Standard PYQ Bank & Smart Revision', 'Included', 'Included'],
                ['Full-Length Prelims & Mains Mock Series', 'Starter Mocks', 'Unlimited'],
                ['AI Study Assistant Doubt Solver', 'Standard', 'Unlimited Priority'],
                ['Downloadable Quant & Banking PDFs', 'Preview', 'Full Library'],
              ].map(([feat, freeVal, premVal], i) => (
                <tr key={i} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3 font-semibold text-slate-800 dark:text-slate-100">{feat}</td>
                  <td className="px-4 py-3 text-center text-slate-500">{freeVal}</td>
                  <td className="px-4 py-3 text-center font-bold text-violet-600 dark:text-cyan-400">{premVal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
