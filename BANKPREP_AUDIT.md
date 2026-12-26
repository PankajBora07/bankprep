# BANKPREP by Pankaj Bora — Complete Codebase & Feature Audit

**Audit Date:** 2026-12-25  
**Scope:** Full read-only inspection of `d:\bank` (20 pages, 21 routes, `src/context/AppContext.tsx`, all `src/data/*` datasets, `src/lib/*`, `supabase/schema.sql`, `supabase/functions/ai-tutor/index.ts`, and `package.json`).  
**Code Modifications Made:** None (read-only audit).

---

## Executive Snapshot

| Metric | Verified Value |
| --- | --- |
| Page components (`src/pages/*.tsx`) | 20 |
| Registered routes (`src/App.tsx`) | 21 (including `*` fallback to `/`) |
| Sidebar primary links (`src/components/Layout.tsx`) | 15 + Admin Panel |
| Banking Exams (`src/data/exams.ts`) | 6 (IBPS PO, IBPS Clerk, IBPS RRB PO, IBPS RRB Clerk, SBI PO, SBI Clerk) |
| Syllabus Topics (`src/data/topics*.ts`) | 61 (Quant 20, Reasoning 12, English 12, GA 8, Computer 9 — 0 duplicate slugs) |
| Practice Questions (`src/data/questions.ts`) | 44 (`Original Practice`: 44, `Verified PYQ`: **0**) |
| Topics **with** direct MCQ | 39 / 61 (22 topics have **0** direct MCQs) |
| Mock Tests (`src/data/mocks.ts`) | 6 (0 broken `questionIds` references) |
| YouTube Resources (`src/data/youtube.ts`) | 12 (4 official channels + 8 search playlist URLs, **0** direct `watch?v=` links) |
| Current Affairs Briefings (`src/data/currentAffairs.ts`) | 6 (static/template briefings) |
| Library (`src/data/library.ts`) | 10 vocabulary words, 12 flashcards, 5 printable PDF study sheets, 0 external PDF URLs |
| Study Roadmaps (`src/data/roadmaps.ts`) | 4 plans (30 / 60 / 90 / 120 days; 39 checklist milestones) |
| Supabase table queries (`.from(...)`) in `src/` | **0** (all app data persists in `localStorage` only) |
| Automated test / lint scripts (`package.json`) | **None** (only `dev`, `build`, `preview`, `typecheck`) |
| TypeScript & Build health | `tsc` + Vite production build configured cleanly (no `ErrorBoundary`, no route lazy-loading) |

> **Bottom line:** BANKPREP is a rich, visually polished, responsive **Local Demo Mode MVP** with working client-side flows across all 20 pages. The biggest gaps are **(a)** zero live Supabase database CRUD/sync wiring (auth only), **(b)** missing Admin route/RBAC enforcement, **(c)** content depth (44 MCQs, 0 Verified PYQs, 22 topics without direct MCQs, 10 vocab words, 12 flashcards), and **(d)** a few concrete logic/security bugs listed below.

---

## 1. Features That Are Fully Functional

*(Verified working client-side in Local Demo Mode with `localStorage` persistence under `bankprep_state_v1`.)*

- **Complete Navigation & Routing (`src/App.tsx`, `src/components/Layout.tsx`):** All 21 routes resolve to real pages with zero dead links; unknown routes redirect to `/`.
- **Theme Switching (`src/context/ThemeContext.tsx`):** Light and dark modes persist in `localStorage` (`bankprep_theme`) and respect system preference on first visit.
- **Desktop Live Topic Search (`src/components/Layout.tsx`):** Instant search across all 61 topics with keyboard-free selection straight to `/topic/:slug`.
- **All 6 Banking Exam Portals (`src/pages/ExamsPage.tsx`, `src/pages/ExamDashboardPage.tsx`):** Dedicated dashboards for IBPS PO, IBPS Clerk, IBPS RRB PO, IBPS RRB Clerk, SBI PO, and SBI Clerk with comparison matrix, overview, eligibility, selection stages, Prelims/Mains exam patterns, negative marking, and linked syllabus topics.
- **Complete Syllabus Explorer (`src/pages/SyllabusPage.tsx`):** Filters by Subject, Exam, Completion Status, and keyword search; toggles completion persistently.
- **Study Roadmaps (`src/pages/RoadmapsPage.tsx`):** Interactive 30 / 60 / 90 / 120-day blueprints with daily timetables, phase breakdowns, weekly revision/mock/CA plans, checkable milestones, and linked topic deep-links.
- **Practice MCQs (`src/pages/PracticePage.tsx`):** Subject/Topic/Difficulty/Bookmark filters, instant feedback, explanations, shortcuts, live scoreboard, bookmark toggling, session logging, and auto-logging of wrong answers into the Revision Notebook.
- **YouTube Learning Hub (`src/pages/YouTubePage.tsx`):** Subject filter + search + honest official channel & YouTube search links (`rel="noopener noreferrer"`). Zero fake `watch?v=` URLs.
- **Exam Countdown Page (`src/pages/CountdownPage.tsx`):** Live per-second ticking countdown for all 6 exams, inline editable target dates, and links to official portals (`ibps.in`, `sbi.co.in/web/careers`).
- **Smart Revision UI (`src/pages/RevisionPage.tsx`):** Auto-schedules 1/3/7-day recall tasks upon topic completion; Wrong Question Notebook stores notes and missed counts; custom revision task add/delete works cleanly; Formula and Vocabulary views work.
- **Learning Library Flashcards & Printable Sheets (`src/pages/LibraryPage.tsx`, `src/lib/pdfExport.ts`):** Interactive flip flashcards with category filtering and print-dialog `Save as PDF` export for all 5 study packs.
- **Toast Notifications & Demo Reset (`src/components/Toast.tsx`, `src/context/AppContext.tsx`):** Consistent action feedback and full demo reset.

---

## 2. Features That Are Partially Functional

| Feature | What Works | What Is Incomplete / Buggy |
| --- | --- | --- |
| **Topic Learning Pages** (`src/pages/TopicLearningPage.tsx`) | English/Hinglish toggle, Beginner→Advanced view, formulas, examples, tricks, PYQ note, bookmarks, completion checkbox, visit tracking, prev/next links. | 22 of 61 topics have **0 direct MCQs**, so `relatedQuestions` silently backfills random same-subject questions without clearly marking them as "Other Subject Practice". Most chapters (58 of 61) have only **1 solved example**. |
| **Mock Test Engine** (`src/pages/MockTestPlayerPage.tsx`) | Section tabs, composite/sectional timer toggle, Save & Next, Mark for Review & Next, Clear Response, question palette (4 states), per-question timer, auto-submit, negative marking, Recharts analysis, auto-logging wrong answers. | Mocks are **mini-drills** (10–18 questions, 10–20 min), not full-length 100-Q Prelims / 155–200-Q Mains exams. None of `INITIAL_MOCK_TESTS` sets `sectionalTiming` explicitly (`sectionalTimingField: false` on all 6). Per-section timer splits total duration equally instead of matching real IBPS/SBI weights. No question-language toggle (English/Hindi), no pause/instructions modal, and no refresh-recovery (reloading mid-mock wipes progress). |
| **PYQ Bank** (`src/pages/PyqBankPage.tsx`) | Honest filter UI (Source, Exam, Year, Subject, Topic, Difficulty), bookmarking, solution checking. | Currently contains **0 `Verified PYQ` entries** (`qWithYear: 0`, only 1 question has `exams: [...]`). Year dropdown is effectively empty until Admin manually uploads PYQs. |
| **AI Study Assistant** (`src/pages/AiAssistantPage.tsx`, `supabase/functions/ai-tutor/index.ts`) | Clean 5-mode chat UI, weak-topic readout from live state, curated MCQ pulling, Edge Function template exists with server-side `GEMINI_API_KEY`. | **Offline fallback is keyword matching** (not true reasoning/solving for pasted arbitrary math/puzzles). It cannot actually solve a pasted custom Quant word problem or puzzle unless the Edge Function is deployed. Generated MCQs simply return `pool.slice(0, 3)` (same 3 questions every time). Chat history resets on page reload. |
| **Daily Hub & Homepage Daily Challenge** (`src/pages/DailyHubPage.tsx`, `src/pages/HomePage.tsx`) | Daily Hub runs quiz sets, vocab mastery (+10 XP), and CA preview. Homepage shows study plan, weak topics, performance, and countdowns. | **Bug in `HomePage.tsx` `submitChallenge()`:** Only **3 questions** are rendered inline (`activeChallengeSet.slice(0, 3)`), yet `recordQuizAttempt` saves `total: activeChallengeSet.length` (10 for Quant, 10 for Reasoning, 8 for English), skewing stats/totals and showing `Score: X / 10` when only 3 were answerable. `DailyHubPage` "Daily 20" always picks the **same first 20 questions** (`questions.slice(0, 20)`), not a date-seeded rotation. |
| **Current Affairs** (`src/pages/CurrentAffairsPage.tsx`) | Category filters, clean briefing cards, 4-question Banking/RBI recall quiz. | Only **6 evergreen/template items** (`Daily Digest` and `Monthly Capsule` are guides, not dated real news). Recall quiz always shows the **same first 4 GA questions**. |
| **Student Dashboard & Analytics** (`src/pages/DashboardPage.tsx`) | XP level, 8 badges, leaderboard, KPI cards, weekly accuracy chart, subject bar chart, mock comparison, pie chart, weak areas, bookmarks, history. | **Seeded demo data shown to logged-out guests:** `createInitialState()` pre-populates fake completed topics (`quant-percentage`, `reas-inequality`, `eng-grammar`), 1 mock attempt, 3 quiz attempts, 2 wrong questions, `xp: 310`, `studyStreak: 4`. Homepage header says *"Zero Fake Stats"* / *"Show personalized statistics only from actual student data"*, yet the app shows seeded sample stats inside `My Performance` for logged-out visitors! Also, **no topic-wise accuracy breakdown** (only subject-wise). Leaderboard peers are static hardcoded entries. |
| **Gamification (`AppContext.tsx`)** | XP, levels, 8 badges, streaks, leaderboard UI. | **XP exploit bug in `resolveWrongQuestion()`:** Lines toggle `resolved: !w.resolved` but award **`+15` XP unconditionally on EVERY click**, allowing infinite XP farming by toggling resolve on/off. `toggleTopicComplete` grants `+50` XP on completion without revoking on uncheck (toggle-farmable). `weeklyXp` never resets weekly. |
| **Admin Panel (`src/pages/AdminPage.tsx`)** | 8 working CMS tabs for Create + Delete (`exams`, `topics`, `questions`, `mocks`, `youtube`, `pdfs`, `ca`, `students`) and live inline editing for Exam Schedules. | **No Edit/Update mode** for Topics, Questions/PYQs, Mock Tests, YouTube links, PDFs, or Current Affairs (`hasEditState: false` — Admin can only add or delete, not edit existing records!). `addMock` blindly assigns `questions.slice(0, mCount)` instead of letting Admin pick specific questions or sections. `qTopicId` does not auto-reset when `qSubject` changes. Students tab is read-only (cannot change roles, suspend, or view student progress). |
| **Supabase Integration** (`src/lib/supabase.ts`, `supabase/schema.sql`) | Client safely uses `VITE_SUPABASE_ANON_KEY`, auth login/register/logout call `supabase.auth.*`, Edge Function proxy template ready. | **Zero `.from()` queries exist in `src/`**. Registering/logging in via Supabase does **not** sync topics, questions, mocks, attempts, bookmarks, revision tasks, or XP to PostgreSQL. |

---

## 3. Features That Are Currently Non-Functional (Or Stubbed)

1. **Cloud Database Sync / Multi-Device Persistence:** Despite having `supabase/schema.sql`, **no code reads from or writes to any Supabase table**. All student progress, bookmarks, mock attempts, and Admin CMS edits live strictly in a single browser's `localStorage`.
2. **Supabase Session Restore on Page Refresh:** `src/context/AppContext.tsx` has **0** calls to `supabase.auth.getSession()` or `supabase.auth.onAuthStateChange()`. In production Supabase mode, refreshing the browser logs the user out in React state (`user` resets to `null` or stale local cache).
3. **True Live AI Doubt Solving (Out of the Box):** Without deploying `supabase/functions/ai-tutor` and setting server-side `GEMINI_API_KEY`, arbitrary user-pasted math/puzzle questions receive generic pre-written template tips instead of solved answers.
4. **Admin Editing (Update) for Most Content Types:** Only Exam Schedules support editing; Topics, Questions, Mock Tests, YouTube links, PDFs, and Current Affairs only support Create & Delete.
5. **Custom Mock Question Picker:** Admins cannot select which questions or section durations belong in a newly created mock test.
6. **Direct Binary PDF Hosting / Download:** All 5 Library items trigger `window.print()` via a popup HTML window rather than direct `.pdf` file downloads (popups may be blocked on mobile browsers).
7. **Topic-Wise Accuracy Analytics:** Dashboard & HomePage calculate subject-wise accuracy, not granular topic-wise accuracy charts or filters.
8. **React Error Boundaries & Code-Split Loading Skeletons:** `src/App.tsx` has **no `ErrorBoundary`** and **no `React.lazy` / `Suspense`**. `src/components/SkeletonLoader.tsx` exists on disk but is imported by **0 pages**!
9. **Mobile Topbar Search:** Search input in `src/components/Layout.tsx` has `hidden sm:block`, so **phone users (<640px) have no global search bar**.
10. **Official Verified Exam Metadata:** `src/data/exams.ts` has `0` `officialUrl` and `0` `lastUpdated` fields on `ExamInfo` objects (those only exist inside `examSchedules.ts`). `examSchedules.ts` contains tentative placeholder dates (`2027-02-22` to `2027-08-30`) — not fetched/verified live notices.
11. **Automated Testing & Linting:** Zero unit tests, E2E tests, or ESLint configuration exist (`TESTING DEPS: []`).

---

## 4. Missing Content & Learning Resources

1. **Zero Verified PYQs (`0` / `44`):** No exam-wise/year-wise verified memory-based papers from IBPS PO, IBPS Clerk, RRB PO, RRB Clerk, SBI PO, or SBI Clerk yet.
2. **22 Syllabus Topics Have 0 Direct Practice MCQs:**
   - **Quant (9):** `quant-ratio`, `quant-average`, `quant-number-system`, `quant-approximation`, `quant-pipes-cisterns`, `quant-partnership`, `quant-ages`, `quant-pnc`, `quant-di` (zero DI table/bar/pie/caselet sets!)
   - **Reasoning (4):** `reas-puzzles`, `reas-seating`, `reas-input-output`, `reas-data-sufficiency` (the highest-weightage chapters in banking!)
   - **English (4):** `eng-parts-of-speech`, `eng-rc`, `eng-cloze`, `eng-parajumbles` (no multi-question RC passage UI or cloze passage UI!)
   - **GA (3):** `ga-current-affairs`, `ga-schemes`, `ga-economic-survey`
   - **Computer (2):** `comp-software`, `comp-os`
3. **Only 1 Solved Example on 58 of 61 Topics:** All Reasoning (12), English (12), GA (8), Computer (9), and 17/20 Quant topics have just 1 solved example each. Ideally each topic needs 3–5 examples (Easy, Medium, Hard).
4. **Shallow Explanation Length:** Average English explanation length is ~181–225 characters (1 short paragraph) per topic. Competitive exam learners need deeper visual tables (e.g., DI charts, seating diagrams, Venn diagrams, Excel shortcut tables, RBI monetary corridor diagram).
5. **Question Difficulty Imbalance:** Easy `21` (48%), Medium `18` (41%), Hard `5` (11%). Insufficient Hard / Mains-level questions. Only `6` / `44` questions include a `shortcut` field.
6. **Missing Passage-Based Question Engine:** Banking exams rely heavily on **grouped questions** (1 Reading Comprehension passage → 5 Qs, 1 DI chart/table → 5 Qs, 1 Puzzle/Seating arrangement → 5 Qs). The current `Question` type only supports standalone single MCQs.
7. **No Full-Length Mock Tests:** All 6 mocks are 10–18 questions instead of realistic 80-Q (RRB Prelims), 100-Q (IBPS/SBI Prelims), or 155–200-Q (Mains) papers.
8. **Small Library & Vocab Bank:** Only **10 vocabulary words** and **12 flashcards** (students quickly exhaust these in 1–2 days).
9. **Missing Individual YouTube Lectures:** Only 4 official channel links and 8 search-query URLs — no curated verified single-lecture URLs mapped to all 61 chapters.
10. **No Descriptive English Practice Module:** IBPS PO & SBI PO Mains require Descriptive Letter & Essay Writing, which has no practice prompt/word-counter page yet.
11. **No Hindi Language Option for RRB Mains:** RRB PO & Clerk Mains let students choose Hindi instead of English — no Hindi comprehension/grammar practice bank exists.
12. **No Dated Daily Current Affairs Archive:** Current Affairs contains 6 evergreen template briefings rather than dated daily/monthly digests.

---

## 5. UI/UX Improvements

1. **Remove Seeded Stats for First-Time / Logged-Out Guests:** Give new visitors a clean zero-state with a welcoming preview toggle rather than pre-filled mock/quiz attempts (`Aarav` / `student` history bleeding into guest `My Performance`).
2. **Homepage Vertical Length & Information Density:** `HomePage.tsx` currently renders 11 large stacked sections (Hero, Quick Access, Continue Learning + Study Plan, Performance + Weak Topics, 6 Countdowns, Daily Challenge, Current Affairs, 6 Exam Cards, Subjects + Roadmaps, Stats Banner, Testimonials). Consider tightening/collapsing secondary sections or keeping the top personalized bento grid sleeker.
3. **Wire `SkeletonLoader.tsx` & Page Transitions:** Actually render skeleton placeholders during async AI/Supabase requests instead of leaving the component unused.
4. **Add Passage/Chart Split View for DI, RC & Puzzles:** Side-by-side stimulus pane (left: DI table/chart or RC passage, right: linked Q1–Q5) matching real TCS iON / IBPS exam UI.
5. **Clearer Exam Verification & Source Badges:** Show `lastUpdated` and official URL links directly inside `ExamDashboardPage.tsx` (in addition to `CountdownPage.tsx`).
6. **Confirm Dialogs Before Destructive Admin Actions:** Clicking trash icon in `AdminPage.tsx` immediately deletes topics/questions/mocks/videos/PDFs with **no confirmation modal** and no undo.
7. **Better Daily Challenge UX on Homepage:** Either show all 10 questions via pagination/stepper inline OR clearly label it *"3-Question Preview of 10-Q Challenge"* and score `total: 3` instead of `10`.
8. **Fix `DailyHubPage` & `CurrentAffairsPage` Question Rotation:** Use a deterministic date seed (`YYYY-MM-DD`) so daily quizzes refresh each day instead of repeating the same items.
9. **Add Keyboard Accessibility in Mock Player:** Support `1–4` / `A–D` option selection, `Enter` for Save & Next, and arrow navigation.
10. **Add Global ErrorBoundary & Route Scroll-to-Top:** Navigating from the bottom of a long page to a new route currently retains scroll offset.

---

## 6. Mobile Responsiveness Issues

1. **Global Search Missing on Mobile (`src/components/Layout.tsx`):** Search bar uses `hidden sm:block`, leaving phones without any quick topic lookup.
2. **Mock Test Player Palette Positioning (`src/pages/MockTestPlayerPage.tsx`):** On narrow screens (`< lg`), the Question Palette stacks below the full question card, forcing users to scroll far down to jump between questions (needs a collapsible bottom drawer / floating palette button).
3. **Mock Test Header Wrapping on Small Phones (`src/pages/MockTestPlayerPage.tsx`):** Sticky header contains title, `Section Timer ON` toggle, countdown pill, and `Submit` button — can expand vertically on 360px phones and eat viewport height.
4. **Popup-Based PDF Export (`src/lib/pdfExport.ts`):** `window.open('', '_blank', ...)` + `setTimeout(() => window.print(), 250)` is frequently blocked by mobile Safari/Chrome popup blockers.
5. **Admin Tabs & Filter Bars Overflow Vertically:** 8 wrapped tab pills in `AdminPage.tsx` and 6 stacked selects in `PyqBankPage.tsx` push main content well below the fold on mobile (horizontal scroll strip or collapsible filter drawer would feel much cleaner).
6. **Wide Tables Require Horizontal Panning:** `ExamsPage.tsx` (`min-w-[780px]`), `MockTestsPage.tsx` (`min-w-[640px]`), and `AdminPage.tsx` (`min-w-[600px]`) are wrapped in `overflow-x-auto` (good!), so they won't break layout, though mobile card views would be far easier to scan than sideways-scrolling tables.
7. **Recharts Container Heights on Small Screens:** Fixed chart heights (`h-64`) with rotated/dense `XAxis` tick labels can crowd on 360px viewports when 6–8 mock/quiz labels render simultaneously.
8. **Touch Target Density in Sidebar:** Sidebar nav links use `py-2 text-[13px]` (good on desktop, slightly tight on touch devices compared to `min-h-[44px]` mobile targets).

---

## 7. Database & Authentication Issues

1. **Zero Frontend Database CRUD (`.from()` count = 0):**
   - `AppContext.tsx` only invokes `supabase.auth.signInWithPassword`, `supabase.auth.signUp`, and `supabase.auth.signOut`.
   - `topics`, `questions`, `mock_tests`, `youtube_resources`, `current_affairs`, `pdf_resources`, `exam_schedules`, `user_progress`, `mock_attempts`, `quiz_attempts`, `wrong_questions`, and `revision_tasks` are **never synced** with Supabase!
2. **Missing Auth Session Persistence:** No `supabase.auth.getSession()` or `onAuthStateChange()` listener exists, so Supabase login state drops on reload.
3. **Schema-to-TypeScript Drift in `supabase/schema.sql`:**
   - Missing `handle_new_user()` trigger on `auth.users` to auto-insert rows into `public.profiles` upon signup (RLS would block inserts without it).
   - `public.profiles` lacks `xp`, `weekly_xp` columns.
   - `public.questions` lacks `pyq_year`, `exams`, `last_updated` columns.
   - `public.mock_tests` lacks `sectional_timing`, `last_updated` columns.
   - `public.mock_attempts` lacks `avg_time_per_question`, `question_times`, `section_breakdown`, `marked_for_review` columns.
   - `public.quiz_attempts` lacks `avg_seconds` column.
   - `public.user_progress` lacks `recent_topics`, `daily_plan_checks`, `reviewed_vocab_ids` columns.
   - Missing `public.learning_history` table.
4. **No Admin Policy for Viewing Students:** `public.profiles` only defines `"Users can view own profile"` (`auth.uid() = id`). Even when connected to Supabase, Admins cannot list/manage students without an admin `SELECT` policy.
5. **Email Verification Flow Unhandled:** `supabase.auth.signUp()` treats `data.user` as immediately logged in even when Supabase email confirmation is enabled (no session returned, yet UI navigates straight to `/dashboard`).
6. **Hardcoded Local Demo Credentials & No Password Hashing:** `DEFAULT_DEMO_USER` (`demo`) and `DEFAULT_DEMO_ADMIN` (`admin`) and user-registered demo passwords are stored in **plaintext** inside `localStorage` (`demoUsers`).
7. **Target Exam Update Not Persisted in Supabase:** `updateTargetExam()` only mutates React/localStorage state.

---

## 8. Security Problems

| Severity | Finding | Location | Risk & Fix |
| --- | --- | --- | --- |
| **Critical** | **Admin Panel Has No Route or Role Guard** (`hasRoleCheckGuard: false`) | `src/pages/AdminPage.tsx`, `src/App.tsx` | Any anonymous or `student` visitor can open `/admin` and create/delete topics, MCQs, mocks, PDFs, YouTube links, Current Affairs, and Exam Dates (locally in Demo Mode; in production, UI remains exposed). Wrap `/admin` in an admin guard and enforce server-side RLS on every write. |
| **High** | **Stored/Reflected XSS Risk via Unescaped HTML in PDF Export** | `src/lib/pdfExport.ts` (`document.write(html)`) | `resource.title`, `description`, `heading`, `bullets`, and `sourceNote` are interpolated raw into HTML passed to `win.document.write()`. If an Admin/compromised payload includes `<script>` or HTML tags, it executes in the popup window. Escape all interpolated text or render via React/DOM `textContent` / safe PDF library (`jspdf`). |
| **High** | **Supabase Auth Reads Role From Mutable `user_metadata`** | `src/context/AppContext.tsx:757` | `role: data.user.user_metadata?.role || 'student'`. Never trust client-facing `user_metadata` for authorization — always fetch `role` from `public.profiles` (protected by RLS / `app_metadata`). |
| **Medium** | **Plaintext Demo Passwords Stored in `localStorage`** | `src/context/AppContext.tsx` (`demoUsers`) | Acceptable only as an isolated demo toy; ensure `demoUsers` password handling is stripped completely in Supabase/production builds. |
| **Medium** | **Open CORS (`*`) & Missing Auth Check on AI Edge Function** | `supabase/functions/ai-tutor/index.ts` | Accepts requests from any origin (`Access-Control-Allow-Origin: '*'`) with no JWT verification, rate limiting, or prompt length cap — risking unexpected Gemini API billing abuse once deployed. Restrict origin, verify authenticated user JWT, cap prompt length, and add rate limits. |
| **Medium** | **No Delete Confirmation / Accidental Wipe Risk** | `src/pages/AdminPage.tsx` | Single-click delete permanently removes items and `Reset Demo Defaults` resets all student progress in one click without confirmation. |
| **Low** | **No Security Headers / CSP Documented for Hosting** | Deployment config | Add CSP, `X-Frame-Options`, `X-Content-Type-Options`, and `Referrer-Policy` headers when deploying to Vercel/Netlify. |

> **Good security practices already verified:** `0` `dangerouslySetInnerHTML`, `0` `innerHTML`, `0` `eval()`/`new Function`, `0` hardcoded `GEMINI_API_KEY` or `service_role` keys anywhere in `src/`, and `.gitignore` properly excludes `.env` and `.env.*`.

---

## 9. Top 20 Recommended Improvements (Prioritized)

1. **Wire Real Supabase Data Sync (`src/lib/db.ts` + `AppContext.tsx`):** Replace local-only CRUD with real `.from(...)` queries, optimistic updates, error handling, and offline fallback.
2. **Fix Supabase Schema Drift & Add `handle_new_user()` Trigger:** Sync missing columns (`xp`, `weekly_xp`, `pyq_year`, `exams`, `sectional_timing`, `recent_topics`, `daily_plan_checks`, `reviewed_vocab_ids`, `section_breakdown`, `question_times`) and add admin RLS policies.
3. **Add `supabase.auth.getSession()` + `onAuthStateChange()` & Read Role From `public.profiles`:** Fix refresh logout and stop trusting `user_metadata.role`.
4. **Protect `/admin` Route With Proper Role Guard:** Redirect non-admins cleanly (with an optional clear Demo Sandbox banner in offline mode).
5. **Fix XSS in `src/lib/pdfExport.ts`:** HTML-escape all user/admin fields or switch to `jsPDF` / `@react-pdf/renderer` (also solves mobile popup-blocker issues!).
6. **Harden `supabase/functions/ai-tutor/index.ts`:** Verify Supabase Auth JWT, restrict CORS origin, limit prompt size, and add basic per-user rate limiting.
7. **Fix `HomePage.tsx` Daily Challenge Scoring Bug:** Match rendered inline question count (3 vs 10) with `total` saved in `recordQuizAttempt` — or add Next/Prev stepper to answer all 10 inline.
8. **Fix `resolveWrongQuestion()` Infinite XP Bug & `weeklyXp` Reset:** Only grant `+15 XP` when transitioning `resolved: false → true` once (track `xpAwarded`), revoke XP if a topic is unchecked, and reset `weeklyXp` each Monday.
9. **Add Full Edit/Update Mode & Confirmation Modals in `AdminPage.tsx`:** Let Admins edit existing topics, questions/PYQs, mocks, videos, PDFs, and current affairs, plus pick exact questions per mock and confirm before deleting/resetting.
10. **Stop Showing Seeded Stats as Personal Data for Logged-Out Guests:** Start fresh guests at zero/clean empty states (with an explicit *"Preview Demo Data"* button) for 100% honest analytics.
11. **Build Grouped Passage/Stimulus Question Engine:** Essential for authentic Reading Comprehension (1 passage → 5 Qs), Data Interpretation (Recharts chart/table → 5 Qs), and Puzzles/Seating (1 arrangement → 5 Qs).
12. **Fill the 22 Topics Missing Direct MCQs:** Add at least 5–10 original MCQs (Easy/Medium/Hard + shortcuts) to every missing topic, prioritizing `DI`, `Puzzles`, `Seating`, `RC`, `Cloze`, and `Para Jumbles`.
13. **Expand Topic Depth (Solved Examples & Visual Aids):** Raise every topic from 1 solved example to 3–5 graded examples with SVG/table visuals (Venn diagrams, seating grids, RBI corridor, OSI layers).
14. **Add Real Full-Length Mock Tests + Mid-Test Persistence:** Provide full 80-Q (RRB) and 100-Q (IBPS/SBI) mocks with official per-section durations, instructions screen, and `localStorage` autosave so page refresh never loses an active mock.
15. **Add Genuine Verified PYQs (Admin Import Tool):** Add a bulk JSON/CSV importer in `AdminPage.tsx` so genuine memory-based/official PYQs with exam & year tags can be imported quickly into the PYQ Bank.
16. **Add Mobile Global Search & Collapsible Mock Palette Drawer:** Make topic search reachable below `640px` and turn the Mock Test palette into a compact bottom sheet on phones.
17. **Add Granular Topic-Wise Accuracy Analytics & Date-Seeded Daily Sets:** Surface exact per-topic accuracy in `DashboardPage.tsx` and rotate Daily 20 / Current Affairs quizzes deterministically by date.
18. **Expand Vocabulary (10 → 200+), Flashcards (12 → 100+) & Add Descriptive English Module:** Include Letter & Essay prompts with live word counter & timer for IBPS/SBI PO Mains prep.
19. **Add `ErrorBoundary`, `React.lazy` Route Splitting & Real Loading Skeletons:** Wrap routes with an ErrorBoundary, split heavy Recharts/page bundles, wire `SkeletonLoader.tsx`, and scroll to top on navigation.
20. **Add Automated Testing & CI Pipeline (`.github/workflows/ci.yml`):** Add Vitest unit tests (XP, mock scoring, negative marking, spaced revision, weak-topic detection), Playwright smoke tests, ESLint, and GitHub Actions running `typecheck` + `build` + `test` on every push.

---

*Audit completed strictly from inspecting the existing repository files without modifying any application source code.*


---

## Phase 1 Update — Security & Authentication Fixes (Completed: 2026-12-25)

**Backup Created:** `C:\Users\panka\.gemini\antigravity\brain\5083f105-7ea4-47b6-b8cd-b92640777171\scratch\bank_backup_phase1` (`57` files — local backup used because `git` is not installed on this machine).

### ✅ Resolved in Phase 1

1. **Admin Panel Route & Role Protection (`src/components/ProtectedRoute.tsx`, `src/App.tsx`, `src/pages/AdminPage.tsx`):**
   - Wrapped `/admin` in `<ProtectedRoute requireAdmin>`.
   - Unauthenticated users see an **Authentication Required** gate; authenticated non-admin students receive a **403 • Access Denied** screen.
   - Added a defense-in-depth `user.role !== 'admin'` check inside `AdminPage.tsx` (placed safely after React hooks).
2. **Supabase Session Lifecycle & Server-Verified Roles (`src/context/AppContext.tsx`, `src/pages/AuthPage.tsx`):**
   - Implemented `supabase.auth.getSession()` on startup and `supabase.auth.onAuthStateChange()` for sign-in, token refresh, sign-out, and expired-session handling.
   - Removed all `user_metadata?.role` trust; roles now load strictly from `public.profiles` and fail closed to `'student'` on error.
   - Added `authLoading` skeleton loading states in `ProtectedRoute.tsx` and `AuthPage.tsx`.
   - Added email-confirmation handling (`needsVerification`) and persisted `updateTargetExam()` to `public.profiles` when Supabase is active.
3. **PDF Export XSS Fix (`src/lib/pdfExport.ts`):**
   - Added `escapeHtml()` escaping `&`, `<`, `>`, `"`, `'` across all dynamic fields (`title`, `description`, `heading`, `bullets`, `sourceNote`, `lastUpdated`).
   - Eliminated `document.write()` and popup-window dependency by printing via a hidden sandboxed `<iframe>` (`srcdoc`) with strict CSP meta header (`default-src 'none'; style-src 'unsafe-inline';`) and safe `noopener,noreferrer` Blob fallback.
4. **AI Tutor Edge Function Security (`supabase/functions/ai-tutor/index.ts`, `src/pages/AiAssistantPage.tsx`):**
   - Replaced wildcard CORS (`'*'`) with configurable `ALLOWED_ORIGINS` allowlist (`403` for disallowed origins).
   - Added server-side Bearer JWT verification via `supabase.auth.getUser(token)` (`401` on missing/invalid/expired tokens).
   - Added per-user sliding-window rate limiting (`15 req / 60s`, HTTP `429` + `Retry-After`).
   - Added strict request validation (`mode` allowlist, non-empty prompt `≤ 2000` chars, bounded context JSON).
   - Updated `AiAssistantPage.tsx` to attach the active session JWT Bearer token when calling the live Edge Function.
5. **Removed Plaintext Passwords from `localStorage` (`src/context/AppContext.tsx`, `src/pages/AuthPage.tsx`):**
   - Removed all hardcoded `'demo'` / `'admin'` passwords and dropped the `password` field from `demoUsers`.
   - Added `sanitizeProfiles()` migration on load to automatically scrub legacy `password` fields from existing `bankprep_state_v1` data without deleting student progress.
   - Password login strictly requires Supabase Auth; offline Demo Mode uses clearly labeled passwordless preview profiles (automatically disabled when Supabase is configured).
6. **Database Schema & RLS Hardening (`supabase/schema.sql`):**
   - Added `public.is_admin()` (`SECURITY DEFINER`, fixed `search_path = public`) to avoid RLS recursion.
   - Added `handle_new_user()` trigger on `auth.users` that always forces `role = 'student'` regardless of client metadata.
   - Blocked self-role escalation in `profiles` `UPDATE` policy via `with check (role = (select role from public.profiles where id = auth.uid()))`.
   - Added `with check` clauses on all `FOR ALL` admin & user policies, added admin `SELECT` policy on `profiles`/`user_progress`, and added missing columns (`xp`, `weekly_xp`, `pyq_year`, `exams`, `sectional_timing`, `avg_time_per_question`, `question_times`, `marked_for_review`, `section_breakdown`, `avg_seconds`, `recent_topics`, `daily_plan_checks`, `reviewed_vocab_ids`, and `learning_history`).

### ⏳ Remaining / Unresolved (Scheduled for Later Phases)

- **Live Supabase Table CRUD Sync:** App data (`topics`, `questions`, `mock_tests`, `mock_attempts`, etc.) still runs locally in `localStorage` pending Phase 2 Supabase client CRUD wiring. *(Live database authorization tests against a real hosted Supabase project must be executed once `.env` credentials are configured.)*
- **Admin CMS Edit Mode & Delete Confirmations:** Add/Edit forms & confirm modals pending later phase.
- **Content & Functional Bugs from Audit:** `HomePage.tsx` Daily Challenge `3 vs 10` total mismatch, `resolveWrongQuestion()` XP toggle bug, seeded demo stats on guest view, 22 topics missing direct MCQs, `0` Verified PYQs, mobile global search, and Vitest/Playwright test suite.


---

## Phase 2 Update — Complete Supabase Database Integration (Code Complete: 2026-12-25)

**Backup Created:** `C:\Users\panka\.gemini\antigravity\brain\5083f105-7ea4-47b6-b8cd-b92640777171\scratch\bank_backup_phase2` (`57` files).

### ✅ Implemented in Phase 2

1. **Normalized PostgreSQL Schema & Idempotent Migration (`supabase/migrations/20261225000001_phase2_complete_schema.sql`, `supabase/schema.sql`):**
   - Added master catalog tables `public.subjects` and `public.exams` with idempotent reference seeds (`ON CONFLICT DO NOTHING`).
   - Added normalized `public.topic_completions` (exact completion timestamps), `public.user_badges`, and `public.xp_events` audit log.
   - Added additive columns for `target_exams`, `weekly_reset_date`, `pyq_year`, `exams`, `sectional_timing`, `recent_topics`, `daily_plan_checks`, `reviewed_vocab_ids`, `time_taken_seconds`, `topic_breakdown`, `mock_title`, `exam_name`, `stage`, and `total_duration_seconds`.
   - Added foreign keys, GIN/B-tree performance indexes across hot query paths, and strict RLS (`public.is_admin()` + `auth.uid() = user_id`).
2. **Typed Supabase Service Layer (`src/lib/db.ts`):**
   - Implemented full public catalog read (`fetchCatalog`), private per-user snapshot hydration (`fetchUserSnapshot`), student mutations (`dbSaveUserProgress`, `dbUpdateProfileStats`, `dbUpsertTopicCompletion`, `dbDeleteTopicCompletion`, `dbUpsertQuizAttempt`, `dbUpsertMockAttempt`, `dbUpsertWrongQuestion`, `dbDeleteWrongQuestion`, `dbUpsertRevisionTask`, `dbDeleteRevisionTask`, `dbUpsertHistoryItem`), and Admin CMS writes (`dbUpsertTopic`, `dbDeleteTopic`, `dbUpsertQuestion`, `dbDeleteQuestion`, `dbUpsertMockTest`, `dbDeleteMockTest`, `dbUpsertYouTube`, `dbDeleteYouTube`, `dbUpsertCurrentAffairs`, `dbDeleteCurrentAffairs`, `dbUpsertPdf`, `dbDeletePdf`, `dbUpsertExamSchedule`, `dbFetchStudents`).
   - Zero `service_role` keys referenced anywhere in client code.
3. **Non-Destructive Migration & Offline Sync Queue (`src/lib/migration.ts`, `src/components/CloudSyncBanner.tsx`):**
   - Added explicit, idempotent `localStorage` → Supabase migration (`migrateLocalProgressToSupabase`) that **never deletes local data** and skips synthetic `seed-*` rows when migrating to real cloud accounts.
   - Added `mergeUniqueById` deduplication and persistent offline retry queue (`bankprep_sync_queue_v1`) that auto-flushes on browser `online` events.
   - Added `<CloudSyncBanner />` inside `DashboardPage.tsx` and live sync state badge (`Synced` / `Syncing...` / `Offline` / `Retry needed`) in `Layout.tsx`.
4. **Full `AppContext.tsx` Integration:**
   - Hydrates catalog + verified user snapshot on session restore & login; keeps Demo Mode strictly separated from real Supabase accounts.
   - Automatically syncs student progress, XP/streak, topic completions, quizzes, mock attempts, and all Admin CMS writes to Supabase with offline fallback & clear error notifications.

### ⏳ Pending Live Hosted Verification

- **No `.env` credentials exist locally yet** (`d:\bank\.env` not present). Therefore, **live hosted Supabase tests** (registration/email verification, cross-device sync, real RLS isolation between two student accounts, live admin mutations, and database failure handling against a real Postgres instance) **are NOT claimed complete yet** — run them immediately after adding `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env` and applying `supabase/schema.sql` + `supabase/migrations/20261225000001_phase2_complete_schema.sql`.
- Remaining content/UX/bug items (`HomePage` Daily Challenge `3 vs 10` bug, `resolveWrongQuestion` XP toggle bug, Admin Edit/Update forms & delete confirm modals, 22 topics missing direct MCQs, 0 Verified PYQs, mobile search, Vitest/Playwright suite) remain queued for subsequent phases.
