import { SubscriptionPlan } from '../types';

/**
 * Fallback display catalog for offline/demo mode.
 * In Supabase mode, plans & prices are always fetched from public.subscription_plans.
 * Payment verification in Phase 3D will read prices exclusively on the server.
 */
export const DEFAULT_SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    slug: 'free',
    name: 'Free Starter',
    description: 'Complete core access for every Indian banking aspirant — forever free.',
    priceInr: 0,
    pricePaise: 0,
    durationDays: 0,
    features: [
      'All 6 Exam Dashboards & Complete Syllabus',
      'Topic Explanations (English & Hinglish)',
      'Daily 20Q Practice Hub & Current Affairs',
      'Standard Practice MCQs & PYQ Bank',
      'Starter Prelims Mock Tests',
      'Smart Revision & XP Leaderboard',
    ],
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'premium_monthly',
    slug: 'premium-monthly',
    name: 'Premium Monthly',
    description: 'Flexible 30-day full access for intensive Prelims & Mains sprint preparation.',
    priceInr: 199,
    pricePaise: 19900,
    durationDays: 30,
    features: [
      'Everything in Free Starter',
      'Full-Length Prelims & Mains Mock Test Series',
      'Unlimited AI Study Assistant Doubt Solving',
      'Downloadable Quant, Grammar & Banking PDFs',
      'Advanced Topic Weakness & Speed Analytics',
      'Priority Support by Pankaj Bora Team',
    ],
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'premium_quarterly',
    slug: 'premium-quarterly',
    name: 'Premium Quarterly',
    description: 'Best for 90-day IBPS / SBI / RRB exam cycle with 16% savings.',
    priceInr: 499,
    pricePaise: 49900,
    durationDays: 90,
    features: [
      'Everything in Premium Monthly',
      '90 Days Uninterrupted Full Access',
      'Complete IBPS PO, SBI PO & RRB Mains Mocks',
      'Full PDF Formula & Capsule Library',
      'Detailed Attempt Comparison & Analytics',
    ],
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'premium_yearly',
    slug: 'premium-yearly',
    name: 'Premium Yearly',
    description: 'All-season 365-day pass covering all 6 banking exams — best value (37% off).',
    priceInr: 1499,
    pricePaise: 149900,
    durationDays: 365,
    features: [
      'Everything in Premium Quarterly',
      '365 Days Full-Year All-Exam Coverage',
      'All Upcoming 2026-27 Prelims & Mains Mocks',
      'Unlimited AI Tutor + Custom Study Plans',
      'Lifetime Access to Your Attempt History',
    ],
    isActive: true,
    sortOrder: 4,
  },
];
