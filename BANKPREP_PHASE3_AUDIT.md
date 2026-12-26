# BANKPREP by Pankaj Bora — Phase 3 Pre-Implementation Audit

**Audit Date:** 2026-12-26  
**Brand:** BANKPREP by Pankaj Bora  
**Phase 3 Target:** Scalable Freemium EdTech Platform (**Free + Premium via Razorpay**)  
**Proposed Pricing:** Free `₹0` • Monthly `₹199` • Quarterly `₹499` • Yearly `₹1,499`  
**Audit Mode:** Strictly read-only — **no application source code was modified.**

---

## 1. Existing Project Architecture

- **Stack:** React `18.3.1` + TypeScript `5.7.2` + Vite `6.0.5` + Tailwind CSS `3.4.17` + React Router `6.28.1` + Lucide React `0.468.0` + Recharts `2.15.0` + `@supabase/supabase-js` `2.47.10`.
- **Entry & Routing:** `index.html` → `src/main.tsx` → `src/App.tsx` (21 routes across 20 pages inside `Layout.tsx`, with `/admin` protected by `<ProtectedRoute requireAdmin>`).
- **State Architecture:** Single centralized React Context (`src/context/AppContext.tsx`, `1,629` lines) + `src/context/ThemeContext.tsx`. Dual-mode persistence:
  - **Local Demo Mode (default when `.env` is absent):** Persists under `localStorage['bankprep_state_v1']` (passwordless preview profiles, zero passwords stored).
  - **Supabase Cloud Mode (when `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` exist):** Auth via `supabase.auth.*`, typed CRUD via `src/lib/db.ts` (`721` lines, `44` `.from()` queries across `db.ts` + `AppContext.tsx`), safe non-destructive migration & offline retry queue via `src/lib/migration.ts` (`235` lines), and user-facing sync UI via `src/components/CloudSyncBanner.tsx` (`102` lines).
- **Serverless / Backend Edge Layer:** `supabase/functions/ai-tutor/index.ts` (Deno Edge Function with origin allowlist, JWT check, sliding-window rate limit, and server-side `GEMINI_API_KEY`).
- **Build & Bundle Output (Verified Live):**
  - `npm.cmd run typecheck` (`tsc --noEmit`): **PASS (0 errors)**
  - `npm.cmd run build` (`tsc -b && vite build`): **PASS (0 errors, `2090` modules, `4.64s`)**
  - Chunks: `index.html` (`2.00 kB`), `index.css` (`69.53 kB`), `vendor.js` (`165.78 kB`), `supabase.js` (`232.82 kB`), `charts.js` (`435.15 kB`), `index.js` (`570.21 kB`).
  - *Observation:* All 20 pages and data modules bundle into one `570 kB` `index.js` chunk because `React.lazy` / route splitting is not yet enabled.
- **Automated Checks Baseline:**
  - Phase 1 security script (`verify_phase1.mjs`): **28 passed, 1 regex false-positive** (a comment line inside `src/lib/pdfExport.ts` mentions `document.write()`; verified actual executable `document.write(` calls = **0**).
  - Phase 2 DB/migration script (`verify_phase2.mjs`): **51 / 51 passed**.
  - Hosted unit/E2E test runner (Vitest / Playwright / ESLint): **None installed yet** (`package.json` scripts: `dev`, `build`, `preview`, `typecheck`).

---

## 2. Completed Features (Phase 1 & Phase 2 Preserved)

| Area | Status | Key Files |
| --- | --- | --- |
| **Brand & Design System** | Complete | `BrandLogo.tsx`, `Layout.tsx`, `index.css`, `tailwind.config.js` (Light/Dark theme, purple-blue-cyan-orange palette, responsive sidebar) |
| **Homepage** | Complete (with 1 known scoring bug noted in §7) | `src/pages/HomePage.tsx` (Hero, Quick Access, Continue Learning, Today's Study Plan, My Performance, Weak Topics, 6 Dynamic Countdowns, Daily Challenge, CA Preview, 6 Exams, Roadmaps, Testimonials) |
| **All 6 Exam Dashboards & Comparison Matrix** | Complete | `src/pages/ExamsPage.tsx`, `src/pages/ExamDashboardPage.tsx`, `src/data/exams.ts` |
| **Complete 5-Subject Syllabus (61 Topics)** | Complete | `src/pages/SyllabusPage.tsx`, `src/data/topics*.ts` (Quant 20, Reasoning 12, English 12, GA 8, Computer 9; 0 duplicate slugs) |
| **Topic Learning Pages** | Complete | `src/pages/TopicLearningPage.tsx` (English/Hinglish switcher, Beginner→Advanced, formulas, solved examples, tricks, MCQs, completion + auto-visit tracking) |
| **Study Roadmaps (30/60/90/120 Days)** | Complete | `src/pages/RoadmapsPage.tsx`, `src/data/roadmaps.ts` (39 milestones) |
| **Practice MCQ Engine & PYQ Bank UI** | Complete (data depth gaps in §5/§6) | `src/pages/PracticePage.tsx`, `src/pages/PyqBankPage.tsx` (44 Original Practice MCQs, 0 Verified PYQs) |
| **Daily Hub** | Complete | `src/pages/DailyHubPage.tsx` (Daily 20 UI, 10 Vocab cards, Quant/Reasoning sets, CA) |
| **Smart Revision System** | Complete | `src/pages/RevisionPage.tsx` (1/3/7-day recall queue, Wrong Question Notebook w/ notes, Formula & Vocab revision) |
| **Learning Library & Safe PDF Export** | Complete | `src/pages/LibraryPage.tsx`, `src/lib/pdfExport.ts` (5 printable PDF study sheets, 12 flip flashcards, XSS-escaped sandboxed iframe printing) |
| **YouTube Learning Hub & Current Affairs** | Complete | `src/pages/YouTubePage.tsx` (12 honest channel/search links, 0 fake `watch?v=`), `src/pages/CurrentAffairsPage.tsx` (6 editorial briefings) |
| **Exam Countdowns** | Complete | `src/pages/CountdownPage.tsx`, `src/data/examSchedules.ts` (live timers, editable dates, official links) |
| **AI Study Assistant** | Complete UI + Secure Edge Proxy | `src/pages/AiAssistantPage.tsx`, `supabase/functions/ai-tutor/index.ts` (JWT auth, origin allowlist, rate limit, offline fallback) |
| **Analytics Dashboard & Gamification** | Complete | `src/pages/DashboardPage.tsx`, `src/data/gamification.ts` (XP, levels, 8 badges, weekly leaderboard benchmark, Recharts graphs) |
| **Auth & Admin Protection (Phase 1)** | Complete | `src/components/ProtectedRoute.tsx`, `src/pages/AuthPage.tsx`, `src/pages/AdminPage.tsx` (`getSession`, `onAuthStateChange`, `public.profiles` role check, passwordless demo mode, 403 Access Denied) |
| **Supabase DB Layer & Migration (Phase 2)** | Code Complete | `src/lib/db.ts`, `src/lib/migration.ts`, `src/components/CloudSyncBanner.tsx`, `supabase/schema.sql`, `supabase/migrations/20261225000001_phase2_complete_schema.sql` |

---

## 3. Existing Database Schema

### Base Tables (`supabase/schema.sql`)
1. `public.profiles` — `id` (FK `auth.users`), `full_name`, `email`, `role` (`student|admin`), `target_exam`, `xp`, `weekly_xp`, `study_streak`, `last_study_date`, `created_at`, `updated_at`.
   - Security helper: `public.is_admin()` (`SECURITY DEFINER`, `set search_path = public`).
   - Trigger: `handle_new_user()` forces `role = 'student'` on signup.
   - Policies: users read/update own profile (blocking `role` change via `with check`), admins read/update all profiles. No client `INSERT` policy (intentional — trigger inserts rows).
2. `public.topics` — Public read, Admin write (`public.is_admin()`).
3. `public.questions` — `source` (`Original Practice | Verified PYQ | Concept Template`), `pyq_label`, `pyq_year`, `exams[]`, `correct_index`, `options` jsonb, `explanation`, `shortcut`, `last_updated`. Public read, Admin write.
4. `public.mock_tests` — `exam_id`, `stage`, `duration_minutes`, `sectional_timing`, `marks_per_correct`, `negative_mark`, `sections` jsonb, `question_ids[]`, `last_updated`. Public read, Admin write.
5. `public.youtube_resources` — Public read, Admin write.
6. `public.current_affairs` — Public read, Admin write.
7. `public.exam_schedules` — Public read, Admin write.
8. `public.pdf_resources` — Public read, Admin write.
9. `public.user_progress` — Per-user (`auth.uid() = user_id`), Admin read. Holds `completed_topics[]`, `bookmarked_questions[]`, `roadmap_checks`, `recent_topics`, `daily_plan_checks`, `reviewed_vocab_ids[]`.
10. `public.mock_attempts` — Per-user RLS. Holds score, accuracy, answers, `question_times`, `marked_for_review[]`, `section_breakdown`.
    - **⚠️ Cascade Risk:** `mock_id references public.mock_tests(id) on delete cascade`. Deleting a mock test in Admin permanently deletes all students' historical attempts!
11. `public.quiz_attempts` — Per-user RLS.
12. `public.wrong_questions` — Per-user RLS (`PK: user_id, question_id`).
13. `public.revision_tasks` — Per-user RLS.
14. `public.learning_history` — Per-user RLS.

### Phase 2 Migration Additions (`20261225000001_phase2_complete_schema.sql`)
15. `public.subjects` — Master catalog (5 rows seeded idempotently). Public read, Admin write.
16. `public.exams` — Master catalog (6 rows seeded idempotently). Public read, Admin write.
17. `public.topic_completions` — Normalized per-user completions with `completed_at` timestamp (FKs to `profiles`, `topics`, `subjects`). Per-user RLS + Admin read.
18. `public.user_badges` — Unlocked badge records (per-user RLS).
19. `public.xp_events` — XP audit log (`delta between -500 and 500`, select + insert policies for own rows).
- **Indexes:** **18** B-tree and GIN indexes covering hot query paths (`topics`, `questions`, `mock_tests`, `youtube_resources`, `current_affairs`, `topic_completions`, `quiz_attempts`, `mock_attempts`, `wrong_questions`, `revision_tasks`, `xp_events`, `learning_history`).

---

## 4. Supabase Integration Status

- **Local Environment:** `d:\bank\.env` does **not** exist yet (`isSupabaseConfigured === false`). The app currently runs in **Local Demo Mode**.
- **Code Wiring Status:**
  - Auth (`getSession`, `onAuthStateChange`, `signInWithPassword`, `signUp` with email-confirmation handling, `signOut`, `public.profiles` role check): **Implemented**.
  - Public catalog fetch & private user snapshot hydration: **Implemented** (`src/lib/db.ts`).
  - Debounced progress/XP sync + immediate sync for topics, quizzes, mocks, wrong questions, revision tasks, and Admin CMS writes: **Implemented** (`src/context/AppContext.tsx`).
  - Non-destructive `localStorage` migration + persistent offline retry queue: **Implemented** (`src/lib/migration.ts`, `CloudSyncBanner.tsx`).
  - **Not yet wired to DB writes:** `public.user_badges` and `public.xp_events` (tables exist in SQL migration, `0` write calls in `src/lib/db.ts` / `AppContext.tsx`).
  - **Not yet live-tested:** End-to-end tests against a real hosted Supabase project remain pending until `.env` is configured and SQL migrations are applied.

---

## 5. Existing Mock Test Functionality (`MockTestsPage.tsx`, `MockTestPlayerPage.tsx`)

### What Works Today
- Filterable Prelims/Mains catalog across all 6 exams with best-score tracking & recent attempts table.
- Full CBT player UI with:
  - Section tabs & toggleable **Section-Wise vs Composite countdown timer**.
  - Question palette showing **4 real states** (Answered, Not Answered, Marked for Review, Not Visited).
  - **Save & Next**, **Mark for Review & Next**, **Toggle Mark**, **Clear Response**, **Previous**.
  - Per-question time tracker (`questionTimes`), auto-submit on master/section expiry, negative marking (`+1 / −0.25`).
  - Detailed post-test analysis: final score, ratio %, accuracy %, avg time/attempt, Qs/Min speed, section-wise Recharts bar chart + accuracy/speed table, full solution review, and auto-logging of wrong answers to the Revision Notebook.

### Current Limitations for a Paid Startup Product
- All 6 seeded mocks are **mini-drills (10–18 questions, 10–20 min)**, not full-length 80-Q (RRB) / 100-Q (IBPS/SBI Prelims) / 155–200-Q (Mains) papers.
- None of the 6 mocks explicitly defines `sectionalTiming` or real per-section durations (the player divides total time equally).
- No **Instructions Screen**, no **Pause/Resume**, no **mid-test `localStorage` autosave** (refresh loses progress), no **keyboard shortcuts**, and no **English/Hindi toggle** inside the player.
- No **percentile / rank estimate** or **free vs premium lock badge** yet.
- No **grouped passage/stimulus layout** for DI (chart/table → 5 Qs), RC (passage → 5 Qs), or Puzzles (arrangement → 5 Qs).

---

## 6. Missing Phase 3 Features (Freemium + Razorpay + Startup Scale)

### A. Monetization, Pricing & Razorpay Billing (Zero Implementation Today: `0` Razorpay refs)
1. **Database Billing Schema** (new migration):
   - `public.subscription_plans` (`free` ₹0, `monthly` ₹199 / 30d, `quarterly` ₹499 / 90d, `yearly` ₹1,499 / 365d, feature flags JSONB, Razorpay plan metadata).
   - `public.subscriptions` (user's active plan, status `active|expired|cancelled`, `starts_at`, `expires_at`, source order/payment IDs).
   - `public.payment_orders` & `public.payments` (Razorpay `order_id`, `payment_id`, `signature`, `amount_paise`, `currency`, `status`, idempotency key, `raw_webhook_event` audit log).
   - `public.coupons` & `public.coupon_redemptions` (optional promo codes for launch offers).
   - `public.entitlement_overrides` or server-checked helper `public.has_active_premium(uid)` (`SECURITY DEFINER`).
2. **Secure Razorpay Edge Functions (`supabase/functions/`):**
   - `razorpay-create-order`: JWT-verified, looks up **server-side price** from `subscription_plans` (never trusts client `amount`!), creates order via Razorpay API using server-only `RAZORPAY_KEY_SECRET`, stores pending order in DB.
   - `razorpay-verify-payment`: JWT-verified, verifies HMAC-SHA256 signature (`order_id + "|" + payment_id` signed with `RAZORPAY_KEY_SECRET`), atomically marks payment captured and grants/extends `subscriptions`.
   - `razorpay-webhook`: Verifies `X-Razorpay-Signature` header against `RAZORPAY_WEBHOOK_SECRET`, handles `payment.captured`, `payment.failed`, `refund.processed`, idempotently (safe on retries).
3. **Frontend Pricing, Checkout & Entitlement Gating:**
   - `/pricing` page showing Free (`₹0`), Monthly (`₹199`), Quarterly (`₹499`), Yearly (`₹1,499` — best value savings highlight) with honest feature comparison, FAQ, refund/terms notice, and Razorpay Checkout modal loader (`https://checkout.razorpay.com/v1/checkout.js`).
   - `/billing` (or Billing tab in Dashboard/Auth) showing current plan, expiry countdown, payment history, and printable GST-ready receipt (using XSS-safe `escapeHtml`).
   - Clear `<PremiumGate />` component & `access_tier` (`free` | `premium`) badges across:
     - **Free Tier (`₹0`):** Full 61-topic syllabus & English/Hinglish notes, Exam Dashboards, Countdowns, Roadmaps, YouTube hub, sample/starter Practice MCQs, Daily Quiz, 1 free mock per exam, limited AI Assistant queries/day, basic PDFs.
     - **Premium Tier (`₹199/₹499/₹1,499`):** Full-length Prelims & Mains Mock Test Series, Verified PYQ Pack, Unlimited/higher-quota AI Study Assistant, Downloadable Complete PDF Bundles, Advanced Topic-wise Analytics & Percentile, Smart Revision Unlimited Queue, Descriptive English Evaluator.
4. **Legal & Compliance Pages (Required for Razorpay Live KYC Approval!):**
   - `/terms` (Terms & Conditions), `/privacy` (Privacy Policy), `/refund-policy` (Cancellation & Refund Policy), `/contact` (Support email/contact — required during Razorpay merchant onboarding!).

### B. Product Quality & Scalability Gaps
5. **Admin Panel Upgrades:** Edit/Update mode (currently Create/Delete only except Exam Schedules), delete confirmation modals, custom mock question picker, bulk CSV/JSON PYQ importer, and **Subscriptions / Revenue / Payments tab** (view revenue, active subscribers, grant/revoke manual access with audit log).
6. **Content Depth:** Fill **22 topics missing direct MCQs**, add genuine **Verified PYQs** (currently 0), expand vocab (10 → 100+), flashcards (12 → 60+), and build realistic **full-length mock tests** + grouped DI/RC/Puzzle stimulus layout.
7. **Startup Engineering Polish:** `ErrorBoundary`, `React.lazy` route splitting, wire unused `SkeletonLoader.tsx`, mobile global search (`hidden sm:block` currently hides it on phones), collapsible mobile mock palette drawer, Descriptive English Letter/Essay module, and Vitest + Playwright CI workflow.

---

## 7. Potential Security & Data Consistency Issues

| Severity | Issue | Location | Recommended Fix |
| --- | --- | --- | --- |
| **Critical (for Phase 3)** | **Premium Entitlement Must Never Be Client-Writable** | `supabase/schema.sql`, future `subscriptions` | Apply the exact same protection used on `profiles.role`: **no client `INSERT/UPDATE/DELETE` policies** on `subscriptions`, `payment_orders`, or `payments`. Only Edge Functions (`service_role` server-side) or `public.is_admin()` may mutate billing state. |
| **Critical (for Phase 3)** | **Never Trust Client-Supplied Payment Amount or Success Callback** | Future Razorpay flow | Compute `amount_paise` strictly on the server from `subscription_plans`; unlock premium **only** after server-side HMAC-SHA256 verification and/or verified Razorpay webhook. |
| **High** | **`mock_attempts.mock_id ON DELETE CASCADE` Wipes Student History** | `supabase/schema.sql` | Change to `ON DELETE SET NULL` (nullable `mock_id`, keep denormalized `mock_title`/`exam_name`/`stage`) or add soft-delete (`is_archived`) on `mock_tests`. |
| **High** | **Razorpay Live Secrets Risk** | Future `.env` / Edge Functions | Only expose `VITE_RAZORPAY_KEY_ID` (public Key ID) in frontend. **Never** put `RAZORPAY_KEY_SECRET` or `RAZORPAY_WEBHOOK_SECRET` in `VITE_*` variables or Git. |
| **High** | **Missing `mock_tests` / `questions` Answer-Key Protection for Paid Exams** | `supabase/schema.sql` | Currently `"Anyone can read questions"` exposes `correct_index` & `explanation` to all users; consider gating premium-only questions/mocks behind RLS (`access_tier = 'free' or public.has_active_premium() or public.is_admin()`). |
| **Medium** | **HomePage Daily Challenge Scoring Bug Still Present** | `src/pages/HomePage.tsx` | Renders `activeChallengeSet.slice(0, 3)` inline but calls `recordQuizAttempt` with `total: activeChallengeSet.length` (10/10/8). Fix by scoring `3` or adding Next/Prev stepper to solve all 10. |
| **Medium** | **XP Farm / Weekly Reset Gaps** | `src/context/AppContext.tsx` | `toggleTopicComplete` awards `+50 XP` on check without revoking on uncheck; `weekly_reset_date` column exists in DB migration but isn't evaluated yet; `user_badges` & `xp_events` tables aren't written to by `AppContext`. |
| **Medium** | **Closure Race in Initial Cloud Sync** | `src/context/AppContext.tsx` | `runCloudSync` checks render-time `canSyncCloud`; passing explicit `userId` avoids dropping writes right after login before React finishes re-rendering. |
| **Medium** | **Seeded Demo Stats Shown to Logged-Out Guests** | `src/context/AppContext.tsx` | First-time guests inherit pre-seeded mock/quiz/XP state (`xp: 310`, `studyStreak: 4`). Separate cleanly with an explicit demo toggle or zero state for honesty. |
| **Low** | **Stale Comment Trigger in `verify_phase1.mjs`** | `src/lib/pdfExport.ts` | Comment mentions `document.write()` (actual calls = `0`); update test regex to strip comments so CI reports 29/29 clean. |
| **Low** | **No Delete Confirmation / `ErrorBoundary` / Route Scroll-to-Top** | `AdminPage.tsx`, `App.tsx` | Add confirm modal before destructive admin actions, wrap `<Routes>` in an `ErrorBoundary`, and scroll top on route change. |

---

## 8. Recommended Phase 3 Implementation Sequence

1. **Stage 3A — Pre-Monetization Bug Fixes & Safety Hardening (Quick Wins):**
   - Fix `HomePage.tsx` Daily Challenge `3 vs 10` bug, `toggleTopicComplete` XP toggle fairness, `mock_attempts` FK (`ON DELETE SET NULL` / soft-delete `is_archived`), explicit `userId` in `runCloudSync`, `ErrorBoundary`, and scroll-to-top.
2. **Stage 3B — Freemium Billing Database Migration & Entitlement Helpers:**
   - Add `supabase/migrations/20261226000001_phase3_billing_and_entitlements.sql` with `subscription_plans` (Free ₹0, Monthly ₹199, Quarterly ₹499, Yearly ₹1,499), `subscriptions`, `payment_orders`, `payments`, `coupons`, `access_tier` columns on content tables, and `public.has_active_premium(uuid)` (`SECURITY DEFINER`).
3. **Stage 3C — Secure Razorpay Edge Functions:**
   - Build `razorpay-create-order`, `razorpay-verify-payment`, and `razorpay-webhook` (HMAC-SHA256 verification, idempotency, allowed-origin CORS, JWT auth, server-side pricing only).
   - Add `.env.example` documentation for `VITE_RAZORPAY_KEY_ID` (public) and Supabase secret commands for `RAZORPAY_KEY_SECRET` & `RAZORPAY_WEBHOOK_SECRET`.
4. **Stage 3D — Pricing, Checkout, Billing History & Compliance Pages:**
   - Build `/pricing`, `/billing`, `<PremiumGate />`, and Razorpay merchant-required legal pages (`/terms`, `/privacy`, `/refund-policy`, `/contact`).
   - Add Demo-mode simulated checkout banner when Razorpay keys aren't configured so you can test every Free → Premium UI flow safely without charging real money!
5. **Stage 3E — Entitlement Integration & Quota Enforcement:**
   - Wire Free vs Premium badges/gates gently into Mock Tests, PYQ Bank, PDF Library, and AI Assistant (daily free quota vs expanded Premium quota) while keeping core syllabus & roadmaps **Free** as promised.
6. **Stage 3F — Admin CMS Revenue, Subscriptions & Content Editing:**
   - Add Subscriptions/Payments/Revenue tab (MRR, active subscribers, manual grant/revoke), Edit/Update mode on existing CMS tabs, delete confirm dialogs, and CSV/JSON PYQ bulk importer.
7. **Stage 3G — Test Coverage, Performance Splitting & Hosted Launch Prep:**
   - Add `React.lazy` route splitting, mobile global search, Vitest unit tests (pricing math, HMAC helper, mock scoring, XP rules), and full hosted Supabase + Razorpay Test Mode checklist.

---

## 9. Files That Will Need Modification or Creation

### New Files
- `supabase/migrations/20261226000001_phase3_billing_and_entitlements.sql`
- `supabase/functions/razorpay-create-order/index.ts`
- `supabase/functions/razorpay-verify-payment/index.ts`
- `supabase/functions/razorpay-webhook/index.ts`
- `src/lib/razorpay.ts` (Checkout loader + typed client calls)
- `src/lib/billing.ts` (Pricing helpers, savings calculation, entitlement checks)
- `src/components/PremiumGate.tsx` (Reusable upgrade CTA & feature gate)
- `src/components/ErrorBoundary.tsx`
- `src/pages/PricingPage.tsx` (`/pricing`)
- `src/pages/BillingPage.tsx` (`/billing`)
- `src/pages/LegalPage.tsx` (`/terms`, `/privacy`, `/refund-policy`, `/contact` — Razorpay KYC ready)

### Existing Files to Modify
- `src/types/index.ts` — Add `PlanTier`, `SubscriptionPlan`, `Subscription`, `PaymentRecord`, `Coupon`, and optional `accessTier?: 'free' | 'premium'` on content models.
- `src/lib/db.ts` — Add billing reads (`fetchPlans`, `fetchUserSubscription`, `fetchUserPayments`, `fetchAdminPayments`, `adminGrantSubscription`), `user_badges`/`xp_events` writers, and `access_tier` mapping.
- `src/context/AppContext.tsx` — Expose `subscription`, `isPremium`, `plans`, `payments`, `refreshSubscription`, fix `runCloudSync` closure & `toggleTopicComplete` XP symmetry.
- `src/App.tsx` — Register `/pricing`, `/billing`, `/terms`, `/privacy`, `/refund-policy`, `/contact`, wrap in `<ErrorBoundary>`, and add `React.lazy` + scroll-to-top.
- `src/components/Layout.tsx` — Add `Pricing` nav link, Premium/Free status pill, legal footer links, and mobile search bar.
- `src/pages/HomePage.tsx` — Fix Daily Challenge `3 vs 10` total bug & add clean Free vs Pro section link.
- `src/pages/MockTestsPage.tsx`, `src/pages/PyqBankPage.tsx`, `src/pages/LibraryPage.tsx`, `src/pages/AiAssistantPage.tsx` — Show subtle Free/Premium tags & `<PremiumGate />` where applicable while preserving all free access.
- `src/pages/DashboardPage.tsx` — Add Subscription card / link to `/billing` + sync badge persistence.
- `src/pages/AdminPage.tsx` — Add **Subscriptions & Payments** tab, **access_tier** toggle on content, Edit/Update mode, and delete confirm dialogs.
- `.env.example` & `README.md` — Document Razorpay Test Mode & Live Mode setup (public `VITE_RAZORPAY_KEY_ID` only; secrets strictly server-side).

---

*Audit presented for review — awaiting your approval before implementing Phase 3.*
