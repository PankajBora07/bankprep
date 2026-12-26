import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Clock,
  Flag,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowLeft,
  Send,
  AlertTriangle,
  Award,
  Gauge,
  Save,
  Play,
  Keyboard,
  FileText,
  Grid3X3,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { MockAttempt, Question, SubjectId } from '../types';
import { SUBJECT_MAP } from '../data/subjects';
import {
  clampSeconds,
  clearMockSession,
  loadMockSession,
  saveMockSession,
} from '../lib/mockSession';
import { cn, formatTime, uid } from '../lib/utils';

export const MockTestPlayerPage: React.FC = () => {
  const { mockId } = useParams<{ mockId: string }>();
  const { mockTests, questions, recordMockAttempt } = useApp();

  const mock = mockTests.find((m) => m.id === mockId);
  const testQuestions: Question[] = useMemo(() => {
    if (!mock) return [];
    return mock.questionIds
      .map((id) => questions.find((q) => q.id === id))
      .filter((q): q is Question => Boolean(q));
  }, [mock, questions]);

  // Build ordered unique sections present in this mock test (respecting configured section durations)
  const sections = useMemo(() => {
    const order: SubjectId[] = [];
    testQuestions.forEach((q) => {
      if (!order.includes(q.subjectId)) order.push(q.subjectId);
    });
    const totalMins = mock?.durationMinutes ?? 10;
    const defaultPerSec = Math.max(60, Math.floor((totalMins * 60) / Math.max(1, order.length)));
    return order.map((subjId) => {
      const cfg = mock?.sections.find((s) => s.subjectId === subjId);
      const secSeconds = cfg?.durationMinutes ? cfg.durationMinutes * 60 : defaultPerSec;
      return {
        subjectId: subjId,
        label: cfg?.name || SUBJECT_MAP[subjId].shortName,
        indices: testQuestions
          .map((q, idx) => (q.subjectId === subjId ? idx : -1))
          .filter((idx) => idx >= 0),
        secondsAllocated: clampSeconds(secSeconds),
      };
    });
  }, [testQuestions, mock?.durationMinutes, mock?.sections]);

  const totalDurationSeconds = clampSeconds((mock?.durationMinutes ?? 10) * 60);
  const savedOnBoot = useMemo(
    () => (mock ? loadMockSession(mock.id) : null),
    [mock]
  );

  const [started, setStarted] = useState<boolean>(false);
  const [resumedBanner, setResumedBanner] = useState<boolean>(false);
  const [sectionTimerMode, setSectionTimerMode] = useState<boolean>(
    savedOnBoot ? savedOnBoot.sectionTimerMode : Boolean(mock?.sectionalTiming)
  );
  const [currentIndex, setCurrentIndex] = useState<number>(savedOnBoot?.currentIndex ?? 0);
  const [visited, setVisited] = useState<number[]>(savedOnBoot?.visited ?? [0]);
  const [answers, setAnswers] = useState<Record<string, number | null>>(savedOnBoot?.answers ?? {});
  const [marked, setMarked] = useState<string[]>(savedOnBoot?.marked ?? []);
  const [questionTimes, setQuestionTimes] = useState<Record<string, number>>(
    savedOnBoot?.questionTimes ?? {}
  );
  const [timeLeft, setTimeLeft] = useState<number>(
    savedOnBoot ? clampSeconds(savedOnBoot.timeLeft) : totalDurationSeconds
  );
  const [sectionTimesLeft, setSectionTimesLeft] = useState<Record<string, number>>(
    savedOnBoot?.sectionTimesLeft ?? {}
  );
  const [result, setResult] = useState<MockAttempt | null>(null);
  const [autoSubmitted, setAutoSubmitted] = useState(false);
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);

  const submittedRef = useRef(false);

  // Initialize per-section timers when starting fresh
  useEffect(() => {
    if (sections.length > 0 && Object.keys(sectionTimesLeft).length === 0) {
      const map: Record<string, number> = {};
      sections.forEach((s) => {
        map[s.subjectId] = s.secondsAllocated;
      });
      setSectionTimesLeft(map);
    }
  }, [sections, sectionTimesLeft]);

  const currentQ = testQuestions[currentIndex];
  const activeSection = useMemo(
    () => sections.find((s) => s.indices.includes(currentIndex)) ?? sections[0],
    [sections, currentIndex]
  );

  // Shared stimulus / passage lookup for grouped RC, DI, or Puzzle sets
  const activeStimulus = useMemo(() => {
    if (!currentQ) return null;
    if (currentQ.stimulusText) {
      return {
        title: currentQ.stimulusTitle || `${SUBJECT_MAP[currentQ.subjectId].shortName} Stimulus`,
        text: currentQ.stimulusText,
      };
    }
    return null;
  }, [currentQ]);

  const goToIndex = useCallback(
    (idx: number) => {
      const safeIdx = Math.max(0, Math.min(testQuestions.length - 1, idx));
      setCurrentIndex(safeIdx);
      setVisited((prev) => (prev.includes(safeIdx) ? prev : [...prev, safeIdx]));
    },
    [testQuestions.length]
  );

  const persistSnapshot = useCallback(
    (overrideTimeLeft?: number) => {
      if (!mock || !started || result || submittedRef.current) return;
      saveMockSession({
        mockId: mock.id,
        started: true,
        currentIndex,
        visited,
        answers,
        marked,
        questionTimes,
        timeLeft: clampSeconds(overrideTimeLeft ?? timeLeft),
        sectionTimesLeft,
        sectionTimerMode,
        updatedAt: new Date().toISOString(),
      });
    },
    [
      mock,
      started,
      result,
      currentIndex,
      visited,
      answers,
      marked,
      questionTimes,
      timeLeft,
      sectionTimesLeft,
      sectionTimerMode,
    ]
  );

  // Autosave whenever interactive state changes
  useEffect(() => {
    persistSnapshot();
  }, [persistSnapshot]);

  const finishTest = useCallback(
    (isAuto = false) => {
      if (!mock || submittedRef.current) return;
      submittedRef.current = true;
      setAutoSubmitted(isAuto);

      let correct = 0;
      let wrong = 0;
      let unattempted = 0;

      const bySubject: Record<
        string,
        {
          subjectId: SubjectId;
          label: string;
          correct: number;
          wrong: number;
          unattempted: number;
          totalSec: number;
          count: number;
        }
      > = {};

      testQuestions.forEach((q) => {
        if (!bySubject[q.subjectId]) {
          bySubject[q.subjectId] = {
            subjectId: q.subjectId,
            label: SUBJECT_MAP[q.subjectId].shortName,
            correct: 0,
            wrong: 0,
            unattempted: 0,
            totalSec: 0,
            count: 0,
          };
        }
        bySubject[q.subjectId].count++;
        bySubject[q.subjectId].totalSec += questionTimes[q.id] ?? 0;

        const ans = answers[q.id];
        if (ans === undefined || ans === null) {
          unattempted++;
          bySubject[q.subjectId].unattempted++;
        } else if (ans === q.correctIndex) {
          correct++;
          bySubject[q.subjectId].correct++;
        } else {
          wrong++;
          bySubject[q.subjectId].wrong++;
        }
      });

      const rawScore = correct * mock.marksPerCorrect - wrong * mock.negativeMark;
      const score = Number(rawScore.toFixed(2));
      const maxScore = Number((testQuestions.length * mock.marksPerCorrect).toFixed(2));
      const attempted = correct + wrong;
      const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
      const elapsed = Math.max(1, totalDurationSeconds - clampSeconds(timeLeft));

      const attempt: MockAttempt = {
        id: uid('attempt'),
        mockId: mock.id,
        mockTitle: mock.title,
        examName: mock.examName,
        stage: mock.stage,
        score,
        maxScore,
        correct,
        wrong,
        unattempted,
        accuracy,
        timeTakenSeconds: elapsed,
        totalDurationSeconds,
        avgTimePerQuestion: attempted > 0 ? Math.round(elapsed / attempted) : 0,
        completedAt: new Date().toISOString(),
        answers,
        questionTimes,
        markedForReview: marked,
        sectionBreakdown: Object.values(bySubject).map((s) => ({
          subjectId: s.subjectId,
          label: s.label,
          correct: s.correct,
          wrong: s.wrong,
          unattempted: s.unattempted,
          accuracy: s.correct + s.wrong > 0 ? Math.round((s.correct / (s.correct + s.wrong)) * 100) : 0,
          avgSeconds: s.count > 0 ? Math.round(s.totalSec / s.count) : 0,
        })),
      };

      setResult(attempt);
      recordMockAttempt(attempt);
      // Clear temporary autosave ONLY after successful final submission
      clearMockSession(mock.id);
    },
    [mock, testQuestions, answers, marked, questionTimes, totalDurationSeconds, timeLeft, recordMockAttempt]
  );

  // Per-second master countdown, per-question timer & optional section countdown
  useEffect(() => {
    if (!mock || !started || result || testQuestions.length === 0) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => clampSeconds(prev - 1));
      if (currentQ) {
        setQuestionTimes((prev) => ({
          ...prev,
          [currentQ.id]: (prev[currentQ.id] ?? 0) + 1,
        }));
      }
      if (sectionTimerMode && activeSection) {
        setSectionTimesLeft((prev) => {
          const cur = prev[activeSection.subjectId] ?? activeSection.secondsAllocated;
          return { ...prev, [activeSection.subjectId]: clampSeconds(cur - 1) };
        });
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mock, started, result, testQuestions.length, currentQ, sectionTimerMode, activeSection]);

  // Auto-submit on master timer expiry
  useEffect(() => {
    if (started && timeLeft === 0 && !result && mock && testQuestions.length > 0) {
      finishTest(true);
    }
  }, [started, timeLeft, result, mock, testQuestions.length, finishTest]);

  // Auto-advance or auto-submit when a section timer hits 0 in sectional mode
  useEffect(() => {
    if (!started || !sectionTimerMode || !activeSection || result) return;
    const sLeft = sectionTimesLeft[activeSection.subjectId];
    if (sLeft === 0) {
      const nextSec = sections.find((s) => (sectionTimesLeft[s.subjectId] ?? s.secondsAllocated) > 0);
      if (nextSec) {
        goToIndex(nextSec.indices[0]);
      } else {
        finishTest(true);
      }
    }
  }, [started, sectionTimerMode, activeSection, sectionTimesLeft, sections, result, goToIndex, finishTest]);

  const toggleMark = useCallback(() => {
    if (!currentQ) return;
    setMarked((prev) =>
      prev.includes(currentQ.id) ? prev.filter((id) => id !== currentQ.id) : [...prev, currentQ.id]
    );
  }, [currentQ]);

  const handleSaveAndNext = useCallback(() => {
    if (currentIndex < testQuestions.length - 1) goToIndex(currentIndex + 1);
  }, [currentIndex, testQuestions.length, goToIndex]);

  const handleMarkAndNext = useCallback(() => {
    if (!currentQ) return;
    setMarked((p) => (p.includes(currentQ.id) ? p : [...p, currentQ.id]));
    if (currentIndex < testQuestions.length - 1) goToIndex(currentIndex + 1);
  }, [currentQ, currentIndex, testQuestions.length, goToIndex]);

  // Keyboard shortcuts: 1-4 options, N = Save & Next, P = Previous, R = Mark for Review
  useEffect(() => {
    if (!started || result || !currentQ) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === '1' || key === '2' || key === '3' || key === '4') {
        const optIdx = Number(key) - 1;
        if (optIdx >= 0 && optIdx < currentQ.options.length) {
          e.preventDefault();
          setAnswers((p) => ({ ...p, [currentQ.id]: optIdx }));
        }
      } else if (key === 'n') {
        e.preventDefault();
        handleSaveAndNext();
      } else if (key === 'p') {
        e.preventDefault();
        if (currentIndex > 0) goToIndex(currentIndex - 1);
      } else if (key === 'r') {
        e.preventDefault();
        handleMarkAndNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [started, result, currentQ, currentIndex, goToIndex, handleSaveAndNext, handleMarkAndNext]);

  if (!mock || testQuestions.length === 0) {
    return (
      <div className="max-w-xl mx-auto p-10 mt-16 card-surface text-center space-y-4">
        <h2 className="text-2xl font-bold">Mock test unavailable</h2>
        <p className="text-sm text-slate-500">This mock test is archived or has no assigned questions.</p>
        <Link to="/mock-tests" className="btn-primary">Back to Mock Tests</Link>
      </div>
    );
  }

  const startFreshTest = () => {
    clearMockSession(mock.id);
    submittedRef.current = false;
    setAnswers({});
    setMarked([]);
    setVisited([0]);
    setQuestionTimes({});
    setCurrentIndex(0);
    setTimeLeft(totalDurationSeconds);
    const map: Record<string, number> = {};
    sections.forEach((s) => {
      map[s.subjectId] = s.secondsAllocated;
    });
    setSectionTimesLeft(map);
    setResumedBanner(false);
    setStarted(true);
  };

  const resumeSavedTest = () => {
    setResumedBanner(true);
    setStarted(true);
  };

  // A. PRE-TEST INSTRUCTIONS SCREEN
  if (!started && !result) {
    const totalMarks = Number((testQuestions.length * mock.marksPerCorrect).toFixed(2));
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 animate-fade-in">
        <Link to="/mock-tests" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-violet-600">
          <ArrowLeft className="h-4 w-4" /> Back to Mock Tests
        </Link>

        <div className="card-surface overflow-hidden">
          <div className="bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 p-7 text-white space-y-2">
            <span className="inline-block rounded-full bg-white/20 px-3 py-0.5 text-xs font-bold">
              {mock.examName} • {mock.stage} CBT Instructions
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{mock.title}</h1>
            <p className="text-sm text-white/90">{mock.description}</p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {savedOnBoot && (
              <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                  <strong>Interrupted Test Found:</strong> You have an autosaved session with{' '}
                  <strong>{formatTime(savedOnBoot.timeLeft)}</strong> remaining and{' '}
                  <strong>{Object.values(savedOnBoot.answers).filter((v) => v !== null && v !== undefined).length}</strong> answered question(s).
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={resumeSavedTest} className="btn-orange py-2 px-4 text-xs">
                    <Play className="h-3.5 w-3.5 fill-white" /> Resume Test
                  </button>
                  <button onClick={startFreshTest} className="btn-secondary py-2 px-3 text-xs">
                    Restart
                  </button>
                </div>
              </div>
            )}

            {/* Key Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4">
                <div className="text-2xl font-extrabold text-violet-600 dark:text-cyan-400">{testQuestions.length}</div>
                <div className="text-xs font-semibold text-slate-500 mt-0.5">Total Questions</div>
              </div>
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4">
                <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">{totalMarks}</div>
                <div className="text-xs font-semibold text-slate-500 mt-0.5">Total Marks</div>
              </div>
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4">
                <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{mock.durationMinutes} min</div>
                <div className="text-xs font-semibold text-slate-500 mt-0.5">Duration</div>
              </div>
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4">
                <div className="text-2xl font-extrabold text-rose-500">
                  +{mock.marksPerCorrect} / −{mock.negativeMark}
                </div>
                <div className="text-xs font-semibold text-slate-500 mt-0.5">Marking Scheme</div>
              </div>
            </div>

            {/* Section-wise Breakdown */}
            <div className="space-y-2.5">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <FileText className="h-4 w-4 text-violet-600" /> Section-Wise Pattern
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Section</th>
                      <th className="px-4 py-2.5 text-center">Questions</th>
                      <th className="px-4 py-2.5 text-right">Time Allocation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {sections.map((sec) => (
                      <tr key={sec.subjectId}>
                        <td className="px-4 py-2.5 font-bold">{sec.label}</td>
                        <td className="px-4 py-2.5 text-center">{sec.indices.length}</td>
                        <td className="px-4 py-2.5 text-right text-xs text-slate-500">
                          {sectionTimerMode ? `${Math.round(sec.secondsAllocated / 60)} min (Sectional)` : 'Composite Timer'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {mock.instructions && (
              <div className="rounded-2xl bg-blue-500/5 border border-blue-500/20 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                <strong className="text-blue-600 dark:text-cyan-400">Exam Instructions: </strong>
                {mock.instructions}
              </div>
            )}

            {/* Keyboard Shortcuts & Rules */}
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-1.5">
                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Keyboard className="h-4 w-4 text-violet-500" /> Keyboard Shortcuts
                </div>
                <p className="text-slate-600 dark:text-slate-300">
                  <kbd className="rounded bg-white dark:bg-slate-900 border px-1.5 py-0.5 font-mono">1</kbd>–
                  <kbd className="rounded bg-white dark:bg-slate-900 border px-1.5 py-0.5 font-mono">4</kbd> Select option •{' '}
                  <kbd className="rounded bg-white dark:bg-slate-900 border px-1.5 py-0.5 font-mono">N</kbd> Save &amp; Next •{' '}
                  <kbd className="rounded bg-white dark:bg-slate-900 border px-1.5 py-0.5 font-mono">P</kbd> Previous •{' '}
                  <kbd className="rounded bg-white dark:bg-slate-900 border px-1.5 py-0.5 font-mono">R</kbd> Mark for Review
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-1.5">
                <div className="font-bold text-slate-900 dark:text-white">Autosave &amp; Submission</div>
                <p className="text-slate-600 dark:text-slate-300">
                  Your answers and timer autosave automatically. Test auto-submits when time expires.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sectionTimerMode}
                  onChange={(e) => setSectionTimerMode(e.target.checked)}
                  className="rounded"
                />
                Enable Section-Wise Countdown Mode
              </label>

              <button onClick={savedOnBoot ? resumeSavedTest : startFreshTest} className="btn-primary px-7 py-3 text-sm">
                <Play className="h-4 w-4 fill-white" /> {savedOnBoot ? 'Resume Test' : 'Start Test Now'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // POST-SUBMISSION RESULT ANALYSIS VIEW
  if (result) {
    const pct = result.maxScore > 0 ? Math.round((Math.max(0, result.score) / result.maxScore) * 100) : 0;
    const qPerMin =
      result.timeTakenSeconds > 0
        ? (((result.correct + result.wrong) / result.timeTakenSeconds) * 60).toFixed(1)
        : '0.0';

    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-7 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/mock-tests" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-violet-600">
            <ArrowLeft className="h-4 w-4" /> Back to Mock Tests
          </Link>
          <div className="flex gap-2">
            <Link to="/revision" className="btn-secondary py-2 text-xs">Open Wrong Qs Notebook</Link>
            <button
              onClick={() => {
                setResult(null);
                setAutoSubmitted(false);
                startFreshTest();
              }}
              className="btn-primary py-2 text-xs"
            >
              <RotateCcw className="h-4 w-4" /> Retake Mock
            </button>
          </div>
        </div>

        <section className="rounded-3xl bg-gradient-to-br from-violet-600 via-blue-600 to-cyan-500 p-7 sm:p-9 text-white shadow-xl">
          {autoSubmitted && (
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-slate-900">
              <AlertTriangle className="h-3.5 w-3.5" /> Time expired — Auto-submitted
            </div>
          )}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-white/80">
                {mock.examName} • {mock.stage} CBT Result Report
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">{mock.title}</h1>
              <p className="text-sm text-white/85 mt-1.5">
                Completed in {formatTime(result.timeTakenSeconds)} / {formatTime(result.totalDurationSeconds)} • Wrong answers auto-saved to Smart Revision Notebook.
              </p>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur border border-white/25 px-7 py-4 text-center shrink-0">
              <div className="text-xs font-bold uppercase text-white/80">Final Score</div>
              <div className="text-4xl font-extrabold mt-1">
                {result.score} <span className="text-xl text-white/75">/ {result.maxScore}</span>
              </div>
              <div className="text-xs font-semibold mt-1 text-emerald-200">{pct}% Score Ratio</div>
            </div>
          </div>
        </section>

        {/* Key Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="card-surface p-4 text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{result.correct}</div>
            <div className="text-xs font-semibold text-slate-500 mt-1">Correct</div>
          </div>
          <div className="card-surface p-4 text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-rose-600 dark:text-rose-400">{result.wrong}</div>
            <div className="text-xs font-semibold text-slate-500 mt-1">Wrong (−{Number((result.wrong * mock.negativeMark).toFixed(2))})</div>
          </div>
          <div className="card-surface p-4 text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-cyan-400">{result.accuracy}%</div>
            <div className="text-xs font-semibold text-slate-500 mt-1">Accuracy</div>
          </div>
          <div className="card-surface p-4 text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-violet-600 dark:text-violet-400">
              {result.avgTimePerQuestion ?? 0}s
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-1">Avg Time / Attempt</div>
          </div>
          <div className="card-surface p-4 text-center col-span-2 lg:col-span-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-orange-500 inline-flex items-center gap-1">
              <Gauge className="h-5 w-5" /> {qPerMin}
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-1">Speed (Qs / Min)</div>
          </div>
        </div>

        {/* Section-wise Breakdown */}
        <section className="card-surface p-6 space-y-5">
          <h2 className="text-lg font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
            <Award className="h-5 w-5 text-orange-500" /> Section-Wise Performance &amp; Speed
          </h2>
          <div className="grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={result.sectionBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="correct" name="Correct" fill="#10B981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="wrong" name="Wrong" fill="#F43F5E" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="unattempted" name="Skipped" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="lg:col-span-5 space-y-2.5">
              {result.sectionBreakdown.map((sec) => (
                <div key={sec.subjectId} className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{sec.label}</div>
                    <div className="text-slate-500 mt-0.5">
                      C: {sec.correct} • W: {sec.wrong} • S: {sec.unattempted}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-blue-600 dark:text-cyan-400">{sec.accuracy}% acc.</div>
                    <div className="text-slate-400">{sec.avgSeconds ?? 0}s avg/Q</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Detailed Solution Review */}
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Detailed Question Review</h2>
          {testQuestions.map((q, idx) => {
            const userAns = result.answers[q.id];
            const isCorrect = userAns === q.correctIndex;
            const skipped = userAns === undefined || userAns === null;
            return (
              <div key={q.id} className="card-surface p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase text-violet-600 dark:text-cyan-400">
                    Q{idx + 1} • {q.topicTitle} ({q.difficulty}) • Time: {result.questionTimes?.[q.id] ?? 0}s
                  </span>
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                      skipped
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        : isCorrect
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    )}
                  >
                    {skipped ? 'Skipped' : isCorrect ? `+${mock.marksPerCorrect}` : `−${mock.negativeMark}`}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.question}</p>
                <div className="grid sm:grid-cols-2 gap-2 text-xs">
                  {q.options.map((opt, oi) => (
                    <div
                      key={oi}
                      className={cn(
                        'rounded-xl border px-3 py-2 flex items-center justify-between',
                        oi === q.correctIndex
                          ? 'bg-emerald-500/15 border-emerald-500 font-bold'
                          : oi === userAns && !isCorrect
                          ? 'bg-rose-500/15 border-rose-500 font-semibold'
                          : 'border-slate-200 dark:border-slate-700 opacity-75'
                      )}
                    >
                      <span>{String.fromCharCode(65 + oi)}. {opt}</span>
                      {oi === q.correctIndex && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                      {oi === userAns && !isCorrect && <XCircle className="h-4 w-4 text-rose-500" />}
                    </div>
                  ))}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 rounded-xl p-3">
                  <strong>Explanation:</strong> {q.explanation}
                </div>
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  // LIVE IBPS / SBI / RRB CBT EXAM PLAYER VIEW
  const isMarked = marked.includes(currentQ.id);
  const currentAns = answers[currentQ.id];
  const answeredCount = testQuestions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== null).length;
  const activeSecTime = clampSeconds(sectionTimesLeft[activeSection?.subjectId] ?? activeSection?.secondsAllocated ?? timeLeft);

  const renderPaletteGrid = (onPick?: () => void) => (
    <div className="grid grid-cols-5 gap-2">
      {testQuestions.map((q, idx) => {
        const isAns = answers[q.id] !== undefined && answers[q.id] !== null;
        const isRev = marked.includes(q.id);
        const isVis = visited.includes(idx);
        const isCur = idx === currentIndex;
        let paletteCls = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
        if (isAns && isRev) paletteCls = 'bg-purple-600 text-white ring-2 ring-emerald-400';
        else if (isRev) paletteCls = 'bg-purple-600 text-white';
        else if (isAns) paletteCls = 'bg-emerald-500 text-white';
        else if (isVis) paletteCls = 'bg-rose-500/90 text-white';
        return (
          <button
            key={q.id}
            onClick={() => {
              goToIndex(idx);
              onPick?.();
            }}
            className={cn(
              'h-10 w-full rounded-xl text-xs font-bold transition-transform hover:scale-105',
              paletteCls,
              isCur && 'ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-slate-900'
            )}
          >
            {idx + 1}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Exam Header */}
      <header className="sticky top-0 z-30 min-h-16 bg-slate-900 text-white px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2.5 shadow-lg">
        <div className="min-w-0">
          <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-cyan-400">
            {mock.examName} • {mock.stage} CBT {resumedBanner ? '• Resumed' : ''}
          </div>
          <div className="font-bold text-xs sm:text-base truncate max-w-[200px] sm:max-w-md">{mock.title}</div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setMobilePaletteOpen(true)}
            className="lg:hidden inline-flex items-center gap-1 rounded-xl bg-white/10 px-2.5 py-1.5 text-xs font-bold"
            aria-label="Open question palette"
          >
            <Grid3X3 className="h-4 w-4" /> {currentIndex + 1}/{testQuestions.length}
          </button>
          <div
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-xs sm:text-sm font-extrabold',
              (sectionTimerMode ? activeSecTime : timeLeft) < 120 ? 'bg-rose-600 animate-pulse' : 'bg-white/15'
            )}
          >
            <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            {sectionTimerMode ? `${activeSection?.label}: ${formatTime(activeSecTime)}` : formatTime(timeLeft)}
          </div>
          <button onClick={() => finishTest(false)} className="btn-orange py-2 px-3.5 text-xs sm:text-sm">
            <Send className="h-3.5 w-3.5" /> Submit
          </button>
        </div>
      </header>

      {/* Section Tabs Bar */}
      <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="text-[11px] font-bold uppercase text-slate-400 mr-1 shrink-0">Sections:</span>
        {sections.map((sec) => {
          const isActive = activeSection?.subjectId === sec.subjectId;
          const sTime = clampSeconds(sectionTimesLeft[sec.subjectId] ?? sec.secondsAllocated);
          const disabled = sectionTimerMode && sTime === 0;
          return (
            <button
              key={sec.subjectId}
              disabled={disabled}
              onClick={() => goToIndex(sec.indices[0])}
              className={cn(
                'shrink-0 inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all border',
                isActive
                  ? 'bg-violet-600 text-white border-violet-600 shadow'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-violet-400',
                disabled && 'opacity-40 cursor-not-allowed'
              )}
            >
              <span>{sec.label}</span>
              <span className="rounded bg-black/15 px-1.5 py-0.5 text-[10px]">{sec.indices.length}</span>
              {sectionTimerMode && <span className="font-mono text-[10px] opacity-90">{formatTime(sTime)}</span>}
            </button>
          );
        })}
        <span className="ml-auto hidden xl:inline-flex items-center gap-1.5 text-[11px] text-slate-400 shrink-0">
          <Keyboard className="h-3.5 w-3.5" /> Keys: 1–4 Option • N Next • P Prev • R Review
        </span>
      </div>

      {/* Mobile Palette Drawer */}
      {mobilePaletteOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-end lg:hidden">
          <div className="w-full rounded-t-3xl bg-white dark:bg-slate-950 p-5 space-y-4 max-h-[75vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm">Question Palette ({answeredCount}/{testQuestions.length} answered)</h3>
              <button onClick={() => setMobilePaletteOpen(false)} className="rounded-lg p-1.5 bg-slate-100 dark:bg-slate-800">
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderPaletteGrid(() => setMobilePaletteOpen(false))}
          </div>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto p-4 sm:p-6 grid lg:grid-cols-12 gap-5 items-start">
        {/* Question + Optional Shared Passage/DI Stimulus Canvas */}
        <div className="lg:col-span-8 xl:col-span-9 card-surface p-6 sm:p-7 flex flex-col justify-between min-h-[470px] space-y-6">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="rounded-lg bg-violet-600 text-white px-3 py-1 text-xs font-extrabold">
                  Question {currentIndex + 1} of {testQuestions.length}
                </span>
                <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {SUBJECT_MAP[currentQ.subjectId].shortName} • {currentQ.source}
                </span>
                <span className="rounded-lg bg-blue-500/10 text-blue-600 dark:text-cyan-400 px-2.5 py-1 text-[11px] font-mono font-bold">
                  {formatTime(questionTimes[currentQ.id] ?? 0)} on Q
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="text-emerald-600 dark:text-emerald-400">+{mock.marksPerCorrect}</span>
                <span className="text-slate-300">|</span>
                <span className="text-rose-500">−{mock.negativeMark}</span>
              </div>
            </div>

            {/* Grouped Passage / DI Split Layout when stimulus is attached */}
            <div className={cn(activeStimulus ? 'grid md:grid-cols-12 gap-5 items-start' : '')}>
              {activeStimulus && (
                <div className="md:col-span-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 space-y-2 max-h-[380px] overflow-y-auto">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
                    {activeStimulus.title}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                    {activeStimulus.text}
                  </p>
                </div>
              )}

              <div className={cn(activeStimulus ? 'md:col-span-6 space-y-4' : 'space-y-4')}>
                <p className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-relaxed">
                  {currentQ.question}
                </p>

                <div className="space-y-3 pt-1">
                  {currentQ.options.map((opt, oi) => {
                    const picked = currentAns === oi;
                    return (
                      <button
                        key={oi}
                        onClick={() => setAnswers((p) => ({ ...p, [currentQ.id]: oi }))}
                        className={cn(
                          'w-full rounded-2xl border p-4 text-left text-sm sm:text-base font-medium flex items-center gap-3 transition-all',
                          picked
                            ? 'bg-violet-600/10 border-violet-600 ring-2 ring-violet-500/30 text-slate-900 dark:text-white'
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-violet-400'
                        )}
                      >
                        <span
                          className={cn(
                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                            picked
                              ? 'bg-violet-600 text-white'
                              : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300'
                          )}
                        >
                          {String.fromCharCode(65 + oi)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleMarkAndNext}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold border transition-colors',
                  isMarked
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-purple-500'
                )}
              >
                <Flag className="h-3.5 w-3.5" /> Mark &amp; Next (R)
              </button>
              <button onClick={toggleMark} className="btn-secondary py-2.5 px-3 text-xs">
                {isMarked ? 'Unmark' : 'Toggle Mark'}
              </button>
              <button
                onClick={() => setAnswers((p) => ({ ...p, [currentQ.id]: null }))}
                className="btn-secondary py-2.5 px-3 text-xs"
              >
                Clear
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={currentIndex === 0}
                onClick={() => goToIndex(currentIndex - 1)}
                className="btn-secondary py-2.5 px-4 text-xs sm:text-sm disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Prev (P)
              </button>
              {currentIndex < testQuestions.length - 1 ? (
                <button onClick={handleSaveAndNext} className="btn-primary py-2.5 px-5 text-xs sm:text-sm">
                  <Save className="h-3.5 w-3.5" /> Save &amp; Next (N) <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button onClick={() => finishTest(false)} className="btn-orange py-2.5 px-5 text-xs sm:text-sm">
                  Finish &amp; Submit
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Question Navigation Palette */}
        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 card-surface p-5 space-y-5">
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Question Palette</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {answeredCount} answered • {marked.length} marked • {testQuestions.length - visited.length} unvisited
            </p>
          </div>

          {renderPaletteGrid()}

          <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-emerald-500" /> Answered</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-rose-500" /> Not Answered</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-purple-600" /> Marked Review</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-slate-200 dark:bg-slate-700" /> Not Visited</span>
          </div>

          <Link
            to="/mock-tests"
            className="block w-full text-center rounded-xl border border-slate-200 dark:border-slate-700 py-2 text-xs font-bold text-slate-500 hover:text-rose-500 hover:border-rose-300 transition-colors"
          >
            Exit (Autosaved)
          </Link>
        </aside>
      </div>
    </div>
  );
};
