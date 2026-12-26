# BANKPREP by Pankaj Bora — Phase 3A Implementation Report

**Phase:** Phase 3A — Advanced Mock Test Engine & Student Data Protection  
**Status:** Implemented & Verified (`typecheck`, `build`, Phase 2 & Phase 3A checks passing)

---

## 1. Files Created & Modified

### Created Files
- [`supabase/migrations/20261226000001_phase3a_mock_engine.sql`](file:///d:/bank/supabase/migrations/20261226000001_phase3a_mock_engine.sql) — Idempotent PostgreSQL migration protecting `mock_attempts` history, adding `is_archived` & `instructions` to `mock_tests`, and adding grouped stimulus columns (`stimulus_id`, `stimulus_title`, `stimulus_text`) to `questions`.
- [`src/lib/mockSession.ts`](file:///d:/bank/src/lib/mockSession.ts) — Local autosave/restore helper (`SavedMockSession`, `clampSeconds`, `getMockSessionKey`, `saveMockSession`, `loadMockSession`, `clearMockSession`).

### Modified Files
- [`src/types/index.ts`](file:///d:/bank/src/types/index.ts) — Added `stimulusId?`, `stimulusTitle?`, `stimulusText?` to `Question`, and `instructions?`, `isArchived?` to `MockTest`.
- [`src/lib/db.ts`](file:///d:/bank/src/lib/db.ts) — Mapped `stimulus_*`, `instructions`, and `is_archived` columns; added `dbArchiveMockTest(mockId, archived)`.
- [`src/context/AppContext.tsx`](file:///d:/bank/src/context/AppContext.tsx) — Revoked `XP_REWARDS.TOPIC_COMPLETE` on uncheck in `toggleTopicComplete` (preventing XP farming); added `archiveMockTest` and converted `deleteMockTest` to soft-archive (`dbArchiveMockTest`).
- [`src/pages/HomePage.tsx`](file:///d:/bank/src/pages/HomePage.tsx) — Fixed Daily Challenge `3 vs 10` question-count inconsistency via `inlineChallengeSet = activeChallengeSet.slice(0, 3)` used consistently in `submitChallenge` and UI score display.
- [`src/pages/MockTestsPage.tsx`](file:///d:/bank/src/pages/MockTestsPage.tsx) — Filtered out archived mocks (`if (m.isArchived) return false;`) and added `Resume` CTA when an interrupted session exists in `localStorage`.
- [`src/pages/MockTestPlayerPage.tsx`](file:///d:/bank/src/pages/MockTestPlayerPage.tsx) — Full Phase 3A upgrade (Pre-test Instructions screen, autosave/restore, non-negative master & sectional countdowns, duplicate submission guard, keyboard shortcuts, mobile/desktop 4-state palette, grouped RC/DI stimulus split layout).
- [`src/pages/AdminPage.tsx`](file:///d:/bank/src/pages/AdminPage.tsx) — Upgraded Mock Test Builder with duration, `+`/`−` marking scheme, per-section question counts & timings (English, Quant, Reasoning), custom instructions, and Archive/Restore toggle instead of destructive deletion.

---

## 2. Database Migration Details (`20261226000001_phase3a_mock_engine.sql`)

- **Attempt History Protection:** Drops `NOT NULL` on `public.mock_attempts.mock_id` and replaces the foreign key constraint with `ON DELETE SET NULL`, ensuring student attempt history is never deleted if a mock test row is ever removed.
- **Soft Archiving & Custom Instructions:** Adds `is_archived BOOLEAN NOT NULL DEFAULT false` and `instructions TEXT` to `public.mock_tests`, with index `idx_mock_tests_archived`.
- **Grouped Passage / DI Stimulus:** Adds `stimulus_id TEXT`, `stimulus_title TEXT`, and `stimulus_text TEXT` to `public.questions`, with partial index `idx_questions_stimulus_id` where `stimulus_id IS NOT NULL`.

---

## 3. Features Implemented

1. **Data Protection & Integrity Fixes**
   - Soft-archiving (`isArchived`) replaces destructive mock deletion in Admin CMS and hides archived tests from `MockTestsPage`.
   - `toggleTopicComplete` symmetrically deducts `TOPIC_COMPLETE` XP when unchecking a topic, preventing XP farming.
   - `HomePage` inline Daily Challenge now scores against `inlineChallengeSet.length` (`3`), eliminating the `3 vs 10` denominator mismatch.
2. **Pre-Test Instructions Screen (`MockTestPlayerPage.tsx`)**
   - Displays exam name, test title, total questions, total marks, `+`/`−` marking scheme, total duration, sectional timing breakdown, and custom instructions.
   - Detects saved `localStorage` sessions and offers **Resume Test** or **Restart Fresh**.
3. **Autosave, Restore & Duplicate-Submit Lock**
   - Continuously persists answers, visited indices, marked-for-review IDs, current question index, remaining master & section timers, and per-question time to `localStorage`.
   - Clears temporary session storage **only** after `finishTest` completes; `submittedRef.current` prevents duplicate attempt records.
4. **Timer Improvements**
   - `clampSeconds()` enforces non-negative integer countdown values across master timer, sectional timers, and restored sessions.
   - Auto-advances to the next section on section timer expiry and auto-submits when the final section or master timer reaches `0`.
5. **Keyboard Shortcuts**
   - `1`–`4` select options, `N` = Save & Next, `P` = Previous, `R` = Mark for Review.
   - Ignores keystrokes inside `INPUT`, `TEXTAREA`, `SELECT`, `isContentEditable`, or modifier-key combinations.
6. **Grouped Passage / DI Stimulus Layout & Palette**
   - Questions with `stimulusText` render in a sticky split-pane layout (passage/DI stimulus on the left, active question & options on the right).
   - Desktop sidebar and mobile drawer show 4-state palette (Answered, Marked, Visited/Unanswered, Not Visited).
7. **Admin Mock Test Builder (`AdminPage.tsx`)**
   - Configure exam, stage, duration, sectional timing toggle, `+`/`−` marks, section question counts & timings, custom instructions, and Archive/Restore actions.

---

## 4. Security Considerations

- No `service_role` keys or backend secrets were added to frontend code.
- No Razorpay or subscription endpoints were introduced in Phase 3A.
- Temporary mock session persistence uses scoped `localStorage` keys (`bankprep_mock_session_v1_<mockId>`) without storing credentials or PII.
- All Phase 1 RLS, `ProtectedRoute`, `public.profiles` role verification, and Phase 2 Supabase sync flows remain intact.

---

## 5. Verification & Test Results

Executed after all Phase 3A edits:

| Check | Command | Outcome | Notes |
|---|---|---|---|
| TypeScript Check | `npm.cmd run typecheck` | **PASSED** (`tsc --noEmit`, exit 0) | 0 type errors |
| Production Build | `npm.cmd run build` | **PASSED** (`tsc -b && vite build`, exit 0) | Built `dist/` in 4.57s |
| Phase 1 Security Suite | `node verify_phase1.mjs` | **28 passed, 1 failed** | Pre-existing regex check on a comment mentioning `document.write(` in `src/lib/pdfExport.ts`; all 28 functional/security checks passed |
| Phase 2 DB Sync Suite | `node verify_phase2.mjs` | **51 passed, 0 failed** | All 51 checks passed |
| Phase 3A Mock Engine Suite | `node verify_phase3a.mjs` | **28 passed, 0 failed** | Verified `clampSeconds`, `saveMockSession`/`loadMockSession`/`clearMockSession`, duplicate-submit lock, keyboard shortcuts + input guard, stimulus layout, Admin archive/builder, XP symmetry, `HomePage` fix, and Phase 3A SQL migration |

---

## 6. Remaining Limitations

- **Database Migration Application:** `20261226000001_phase3a_mock_engine.sql` is ready in `supabase/migrations/` and must be applied to the hosted Supabase project (via Supabase SQL Editor or `supabase db push`).
- **Browser-Level E2E:** Verification scripts ran in Node.js against source and mocked `localStorage`; live multi-tab browser E2E testing with hosted Supabase auth was not executed in this step.
- **Phase 3B Scope Deferred:** Razorpay checkout, subscription tiers (Free / ₹199 / ₹499 / ₹1,499), and server-side webhook entitlements are intentionally deferred to Phase 3B.
