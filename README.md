# BANKPREP by Pankaj Bora — Your Complete Banking Exam Preparation Platform

A free, full-featured EdTech web application built for Indian Banking Exam aspirants preparing for:

1. **IBPS PO**
2. **IBPS Clerk**
3. **IBPS RRB PO**
4. **IBPS RRB Clerk**
5. **SBI PO**
6. **SBI Clerk**

## Tech Stack

- **Frontend:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS (Light & Dark themes, soft gradients, responsive sidebar & mobile nav)
- **Icons:** Lucide React
- **Analytics Charts:** Recharts
- **Backend / Database Ready:** Supabase Auth & PostgreSQL (`supabase/schema.sql` with Row Level Security)

---

## Core Features

- **Premium Homepage:** Hero section, interactive 3-question Daily Quick Quiz, 6 Banking Exam cards, 5 Subject cards, Roadmap preview, preparation stats, and student voices.
- **6 Dedicated Exam Dashboards:** Clear differences across exams (composite vs sectional timers, English presence in RRB Prelims, Descriptive/Interview vs LPT, marking schemes, eligibility, and subject-wise high-weightage syllabus).
- **Complete 5-Subject Syllabus (61 Topics):**
  - **Quantitative Aptitude (20):** Percentage, Profit & Loss, SI & CI, Ratio, Average, Number System, Simplification, Approximation, Time & Work, Pipes & Cisterns, Time Speed Distance, Boats & Streams, Mixture & Alligation, Partnership, Ages, Probability, Permutation & Combination, Data Interpretation, Quadratic Equations, Number Series.
  - **Reasoning (12):** Puzzles, Seating Arrangement, Syllogism, Inequality, Coding Decoding, Blood Relation, Direction Sense, Ranking & Order, Alphanumeric Series, Input Output, Data Sufficiency, Logical Reasoning.
  - **English (12):** Grammar, Parts of Speech, Tenses, Error Detection, Reading Comprehension, Cloze Test, Para Jumbles, Fill in the Blanks, Vocabulary, Synonyms, Antonyms, Sentence Improvement.
  - **General Awareness (8):** Banking Awareness, RBI & Monetary Policy, Financial Awareness, Current Affairs, Government Schemes, Static GK, Union Budget, Economic Survey.
  - **Computer Awareness (9):** Computer Fundamentals, Hardware, Software, Operating Systems, MS Office, Internet, Networking, Cyber Security, Database.
- **Topic Learning Pages:** Simple English & easy Hinglish explanations, Beginner → Intermediate → Advanced progression, Formulas & rules, step-by-step solved examples, short tricks, important points, honest PYQ guidance, topic-wise practice MCQs, YouTube links, and completion tracking.
- **Study Roadmaps:** 30, 60, 90, and 120-day blueprints with daily timetables, phase-wise subject targets, weekly revision, mock schedules, current affairs schedules, and persistent checklists.
- **Interactive Practice MCQ Engine:** Topic/subject/difficulty/bookmark filters, instant feedback, explanations, shortcuts, live score & accuracy calculation.
- **Full CBT Mock Test Simulator:** Prelims & Mains mocks across all 6 exams with countdown timer, auto-submit on expiry, mark-for-review, question navigation palette, negative marking, Recharts section analysis, and solution review.
- **YouTube Learning Hub:** Official educational channels and live YouTube topic-search playlist links (no fabricated video IDs).
- **Current Affairs Hub:** Updateable editorial briefings & templates across Banking News, RBI Updates, Schemes, Budget/Economy, Daily Digest, and Monthly Capsules + recall quiz (no fabricated live breaking news).
- **Student Analytics Dashboard:** Progress rings, completed vs pending topics, daily study streak, questions attempted, accuracy trend graph, weak areas, recommended next topic, saved bookmarks, and learning history.
- **Authentication & Admin Panel:** Registration, login/logout, student profile, and live CMS to add/edit/delete topics, practice MCQs (with honest `Original Practice` vs `Verified PYQ` tagging), mock tests, YouTube links, and current affairs.

---

## Local Setup

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Local Demo Mode vs Production Supabase Setup

Out of the box, **BANKPREP runs seamlessly in Local Demo Mode** (persisted in browser `localStorage`) so every quiz, mock test, roadmap checkbox, bookmark, and Admin CMS edit works immediately without requiring external keys.

Demo mode is **passwordless** (zero passwords are stored in browser `localStorage`). Use the one-click preview buttons on `/auth`:
- **Student Preview:** `Demo Student Profile`
- **Admin Sandbox Preview:** `Demo Admin Sandbox`

### Connecting Production Supabase (With Hardened Security)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run the full script in `supabase/schema.sql`. This creates all tables, `public.is_admin()` (`SECURITY DEFINER`), the `handle_new_user()` trigger (forces `role = 'student'` on signup), privilege-escalation protection on `public.profiles`, and **Row Level Security (RLS)** on every table.
3. Promote your own account to admin strictly from the SQL Editor (never from frontend code):
   ```sql
   update public.profiles set role = 'admin' where email = 'your-email@example.com';
   ```
4. Copy `.env.example` to `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```
5. Deploy the hardened AI Tutor Edge Function and configure **server-side secrets only**:
   ```bash
   supabase functions deploy ai-tutor
   supabase secrets set GEMINI_API_KEY=your_gemini_key
   supabase secrets set ALLOWED_ORIGINS=https://your-domain.com,http://localhost:5173
   ```
6. **Security Rule:** Only ever use the public `anon` key in frontend `VITE_*` variables. **Never** put your `service_role` secret key or `GEMINI_API_KEY` in client code.
7. Restart `npm run dev` — the sidebar status badge will automatically switch to **Supabase Connected**.
