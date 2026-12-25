import React, { useState } from 'react';
import {
  ShieldCheck,
  Plus,
  Trash2,
  RotateCcw,
  BookOpen,
  HelpCircle,
  Timer,
  PlaySquare,
  Newspaper,
  FileText,
  CalendarClock,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECTS } from '../data/subjects';
import { EXAMS } from '../data/exams';
import {
  CurrentAffairsItem,
  Difficulty,
  ExamId,
  LibraryPdfResource,
  QuestionSource,
  SubjectId,
} from '../types';
import { cn, isValidHttpUrl, slugify, uid } from '../lib/utils';

type TabId = 'exams' | 'topics' | 'questions' | 'mocks' | 'youtube' | 'pdfs' | 'ca' | 'students';

export const AdminPage: React.FC = () => {
  const {
    topics,
    questions,
    mockTests,
    youtubeResources,
    currentAffairs,
    libraryPdfs,
    examSchedules,
    registeredStudents,
    upsertTopic,
    deleteTopic,
    upsertQuestion,
    deleteQuestion,
    upsertMockTest,
    deleteMockTest,
    upsertYouTube,
    deleteYouTube,
    upsertCurrentAffairs,
    deleteCurrentAffairs,
    upsertLibraryPdf,
    deleteLibraryPdf,
    upsertExamSchedule,
    resetDemoData,
    user,
    notify,
  } = useApp();

  const [tab, setTab] = useState<TabId>('topics');

  // Topic form
  const [tTitle, setTTitle] = useState('');
  const [tSubject, setTSubject] = useState<SubjectId>('quant');
  const [tDesc, setTDesc] = useState('');
  const [tEnglish, setTEnglish] = useState('');
  const [tHinglish, setTHinglish] = useState('');

  // Question / PYQ form
  const [qSubject, setQSubject] = useState<SubjectId>('quant');
  const [qTopicId, setQTopicId] = useState(topics[0]?.id ?? 'quant-percentage');
  const [qDiff, setQDiff] = useState<Difficulty>('Medium');
  const [qSource, setQSource] = useState<QuestionSource>('Original Practice');
  const [qPyqLabel, setQPyqLabel] = useState('');
  const [qPyqYear, setQPyqYear] = useState<string>('2025');
  const [qExamTag, setQExamTag] = useState<ExamId>('ibps-po');
  const [qText, setQText] = useState('');
  const [qOpts, setQOpts] = useState<[string, string, string, string]>(['', '', '', '']);
  const [qCorrect, setQCorrect] = useState(0);
  const [qExp, setQExp] = useState('');

  // Mock form
  const [mTitle, setMTitle] = useState('');
  const [mExam, setMExam] = useState<ExamId>('ibps-po');
  const [mStage, setMStage] = useState<'Prelims' | 'Mains'>('Prelims');
  const [mDuration, setMDuration] = useState(15);
  const [mSectional, setMSectional] = useState(true);
  const [mCount, setMCount] = useState(10);

  // YouTube form
  const [yTitle, setYTitle] = useState('');
  const [yChannel, setYChannel] = useState('');
  const [ySubject, setYSubject] = useState<SubjectId>('quant');
  const [yUrl, setYUrl] = useState('');
  const [yDesc, setYDesc] = useState('');

  // PDF Library form
  const [pTitle, setPTitle] = useState('');
  const [pSubject, setPSubject] = useState<SubjectId>('quant');
  const [pCat, setPCat] = useState<LibraryPdfResource['category']>('Admin Uploaded PDF');
  const [pDesc, setPDesc] = useState('');
  const [pUrl, setPUrl] = useState('');
  const [pBullets, setPBullets] = useState('');

  // Current affairs form
  const [cTitle, setCTitle] = useState('');
  const [cCat, setCCat] = useState<CurrentAffairsItem['category']>('Banking News');
  const [cSummary, setCSummary] = useState('');
  const [cPoints, setCPoints] = useState('');

  const addTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tTitle.trim() || !tDesc.trim()) return;
    upsertTopic({
      id: uid('topic'),
      subjectId: tSubject,
      title: tTitle.trim(),
      slug: slugify(tTitle),
      description: tDesc.trim(),
      weightage: 'Medium',
      estimatedHours: 3,
      exams: ['ibps-po', 'ibps-clerk', 'sbi-po', 'sbi-clerk'],
      levelTag: 'Admin Added',
      englishExplanation: [tEnglish.trim() || tDesc.trim()],
      hinglishExplanation: [tHinglish.trim() || tDesc.trim()],
      beginnerToAdvanced: [
        { level: 'Beginner', summary: 'Core concept introduction.', points: ['Review definitions and examples.'] },
        { level: 'Intermediate', summary: 'Standard exam applications.', points: ['Practice timed MCQs.'] },
        { level: 'Advanced', summary: 'Mains analytical variations.', points: ['Solve mixed sets.'] },
      ],
      formulas: [],
      solvedExamples: [],
      shortTricks: ['Use elimination and time-boxing during Prelims.'],
      importantPoints: ['Added and editable anytime via Admin Panel.'],
      pyqGuidance: 'Upload verified official PYQs linked to this topic using the Questions / PYQs tab.',
    });
    setTTitle(''); setTDesc(''); setTEnglish(''); setTHinglish('');
  };

  const addQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim() || qOpts.some((o) => !o.trim())) {
      notify('Please fill question text and all 4 options!', 'error');
      return;
    }
    const topicObj = topics.find((t) => t.id === qTopicId) ?? topics[0];
    upsertQuestion({
      id: uid('q'),
      subjectId: qSubject,
      topicId: topicObj?.id ?? qTopicId,
      topicTitle: topicObj?.title ?? 'General',
      difficulty: qDiff,
      source: qSource,
      pyqLabel: qSource === 'Verified PYQ' ? qPyqLabel.trim() || 'Official Verified' : undefined,
      pyqYear: qSource === 'Verified PYQ' ? Number(qPyqYear) || undefined : undefined,
      exams: [qExamTag],
      question: qText.trim(),
      options: qOpts.map((o) => o.trim()) as [string, string, string, string],
      correctIndex: qCorrect,
      explanation: qExp.trim() || 'Explanation added via Admin Panel.',
    });
    setQText(''); setQOpts(['', '', '', '']); setQExp(''); setQPyqLabel('');
  };

  const addMock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mTitle.trim()) return;
    const examObj = EXAMS.find((ex) => ex.id === mExam)!;
    const pickedIds = questions.slice(0, Math.min(mCount, questions.length)).map((q) => q.id);
    upsertMockTest({
      id: uid('mock'),
      examId: mExam,
      examName: examObj.shortName,
      stage: mStage,
      title: mTitle.trim(),
      description: `Custom ${examObj.shortName} ${mStage} mock generated via Admin CMS.`,
      durationMinutes: Math.max(2, mDuration),
      sectionalTiming: mSectional,
      marksPerCorrect: 1,
      negativeMark: 0.25,
      difficulty: mStage === 'Mains' ? 'Hard' : 'Medium',
      sections: [{ name: 'Mixed Banking Sections', subjectId: 'quant', questionCount: pickedIds.length }],
      questionIds: pickedIds,
    });
    setMTitle('');
  };

  const addVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!yTitle.trim() || !isValidHttpUrl(yUrl.trim())) {
      notify('Enter a valid https:// YouTube URL!', 'error');
      return;
    }
    upsertYouTube({
      id: uid('yt'),
      title: yTitle.trim(),
      channel: yChannel.trim() || 'Educator Channel',
      subjectId: ySubject,
      resourceType: 'Admin Added Video',
      url: yUrl.trim(),
      description: yDesc.trim() || 'Added via BANKPREP Admin Panel.',
      language: 'Bilingual',
    });
    setYTitle(''); setYChannel(''); setYUrl(''); setYDesc('');
  };

  const addPdf = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim() || !pDesc.trim()) return;
    if (pUrl.trim() && !isValidHttpUrl(pUrl.trim())) {
      notify('External PDF URL must start with https://', 'error');
      return;
    }
    upsertLibraryPdf({
      id: uid('pdf'),
      title: pTitle.trim(),
      subjectId: pSubject,
      category: pCat,
      description: pDesc.trim(),
      pagesLabel: pUrl.trim() ? 'External PDF' : 'Printable Study Pack',
      externalUrl: pUrl.trim() || undefined,
      sections: pBullets.trim()
        ? [{ heading: 'Key Notes', bullets: pBullets.split('\n').map((b) => b.trim()).filter(Boolean) }]
        : undefined,
      sourceNote: 'Added via Admin CMS',
      lastUpdated: new Date().toISOString().slice(0, 10),
    });
    setPTitle(''); setPDesc(''); setPUrl(''); setPBullets('');
  };

  const addCA = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim() || !cSummary.trim()) return;
    upsertCurrentAffairs({
      id: uid('ca'),
      title: cTitle.trim(),
      category: cCat,
      editionLabel: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
      updatedAt: new Date().toISOString().slice(0, 10),
      summary: cSummary.trim(),
      keyTakeaways: cPoints.split('\n').map((l) => l.trim()).filter(Boolean),
      examRelevance: 'All 6 Banking Exams',
      sourceNote: 'Published via Admin CMS',
    });
    setCTitle(''); setCSummary(''); setCPoints('');
  };

  const tabs: { id: TabId; label: string; icon: React.ElementType; count: number }[] = [
    { id: 'exams', label: 'Exams & Dates', icon: CalendarClock, count: examSchedules.length },
    { id: 'topics', label: 'Syllabus', icon: BookOpen, count: topics.length },
    { id: 'questions', label: 'Qs & PYQs', icon: HelpCircle, count: questions.length },
    { id: 'mocks', label: 'Mock Tests', icon: Timer, count: mockTests.length },
    { id: 'youtube', label: 'YouTube', icon: PlaySquare, count: youtubeResources.length },
    { id: 'pdfs', label: 'PDF Library', icon: FileText, count: libraryPdfs.length },
    { id: 'ca', label: 'Current Affairs', icon: Newspaper, count: currentAffairs.length },
    { id: 'students', label: 'Students', icon: Users, count: registeredStudents.length },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-l-orange-500">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
            <ShieldCheck className="h-4 w-4" /> Upgraded Content Management System
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            BANKPREP by Pankaj Bora — Admin Panel
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {user?.role === 'admin'
              ? `Signed in as Admin (${user.email}). All edits update immediately across the platform.`
              : 'Manage exams, syllabus, questions, verified PYQs, YouTube videos, PDFs, current affairs, mocks & students.'}
          </p>
        </div>
        <button onClick={resetDemoData} className="btn-secondary py-2 text-xs shrink-0">
          <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Defaults
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all',
              tab === t.id
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            )}
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
            <span className="rounded-full bg-black/15 px-1.5 py-0.5 text-[10px]">{t.count}</span>
          </button>
        ))}
      </div>

      {/* EXAMS & SCHEDULES TAB */}
      {tab === 'exams' && (
        <div className="grid md:grid-cols-2 gap-4">
          {examSchedules.map((s) => (
            <div key={s.examId} className="card-surface p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">{s.examName}</h3>
                <span className="text-slate-400">Updated: {s.lastUpdated}</span>
              </div>
              <label className="block font-semibold text-slate-500">
                Target Date
                <input
                  type="date"
                  value={s.targetDate}
                  onChange={(e) => upsertExamSchedule({ ...s, targetDate: e.target.value, lastUpdated: new Date().toISOString().slice(0, 10) })}
                  className="mt-1 w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block font-semibold text-slate-500">
                  Application Status
                  <input
                    value={s.applicationStatus}
                    onChange={(e) => upsertExamSchedule({ ...s, applicationStatus: e.target.value, lastUpdated: new Date().toISOString().slice(0, 10) })}
                    className="mt-1 w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs"
                  />
                </label>
                <label className="block font-semibold text-slate-500">
                  Admit Card Status
                  <input
                    value={s.admitCardStatus}
                    onChange={(e) => upsertExamSchedule({ ...s, admitCardStatus: e.target.value, lastUpdated: new Date().toISOString().slice(0, 10) })}
                    className="mt-1 w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TOPICS TAB */}
      {tab === 'topics' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={addTopic} className="lg:col-span-5 card-surface p-6 space-y-3 h-fit">
            <h2 className="font-extrabold text-lg flex items-center gap-2"><Plus className="h-5 w-5 text-orange-500" /> Add Syllabus Topic</h2>
            <input required value={tTitle} onChange={(e) => setTTitle(e.target.value)} placeholder="Topic Title" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm" />
            <select value={tSubject} onChange={(e) => setTSubject(e.target.value as SubjectId)} className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm font-semibold">
              {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <textarea required value={tDesc} onChange={(e) => setTDesc(e.target.value)} rows={2} placeholder="Short description" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm" />
            <textarea value={tEnglish} onChange={(e) => setTEnglish(e.target.value)} rows={2} placeholder="Simple English explanation" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm" />
            <textarea value={tHinglish} onChange={(e) => setTHinglish(e.target.value)} rows={2} placeholder="Easy Hinglish explanation" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm" />
            <button type="submit" className="btn-orange w-full">Save Topic</button>
          </form>

          <div className="lg:col-span-7 card-surface overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 font-extrabold text-sm">Manage Topics ({topics.length})</div>
            <div className="max-h-[500px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {topics.map((t) => (
                <div key={t.id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-bold text-sm truncate">{t.title}</div>
                    <div className="text-[11px] uppercase text-slate-400">{t.subjectId} • {t.levelTag}</div>
                  </div>
                  <button onClick={() => deleteTopic(t.id)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-500/10"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* QUESTIONS & PYQs TAB */}
      {tab === 'questions' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={addQuestion} className="lg:col-span-5 card-surface p-6 space-y-3 h-fit">
            <h2 className="font-extrabold text-lg flex items-center gap-2"><Plus className="h-5 w-5 text-orange-500" /> Add Practice MCQ / Verified PYQ</h2>
            <div className="grid grid-cols-2 gap-2">
              <select value={qSubject} onChange={(e) => setQSubject(e.target.value as SubjectId)} className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold">
                {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.shortName}</option>)}
              </select>
              <select value={qDiff} onChange={(e) => setQDiff(e.target.value as Difficulty)} className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold">
                <option value="Easy">Easy</option><option value="Medium">Medium</option><option value="Hard">Hard</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={qTopicId} onChange={(e) => setQTopicId(e.target.value)} className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold">
                {topics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
              <select value={qExamTag} onChange={(e) => setQExamTag(e.target.value as ExamId)} className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold">
                {EXAMS.map((e) => <option key={e.id} value={e.id}>{e.shortName}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={qSource} onChange={(e) => setQSource(e.target.value as QuestionSource)} className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold">
                <option value="Original Practice">Original Practice</option>
                <option value="Verified PYQ">Verified PYQ</option>
                <option value="Concept Template">Concept Template</option>
              </select>
              {qSource === 'Verified PYQ' && (
                <input type="number" value={qPyqYear} onChange={(e) => setQPyqYear(e.target.value)} placeholder="Year (e.g. 2024)" className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs" />
              )}
            </div>
            {qSource === 'Verified PYQ' && (
              <input value={qPyqLabel} onChange={(e) => setQPyqLabel(e.target.value)} placeholder="Shift / Paper label (e.g. IBPS PO Prelims Shift 1)" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs" />
            )}
            <textarea required value={qText} onChange={(e) => setQText(e.target.value)} rows={2} placeholder="Question statement" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              {qOpts.map((opt, idx) => (
                <input
                  key={idx}
                  required
                  value={opt}
                  onChange={(e) => {
                    const next = [...qOpts] as [string, string, string, string];
                    next[idx] = e.target.value;
                    setQOpts(next);
                  }}
                  placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                  className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs"
                />
              ))}
            </div>
            <select value={qCorrect} onChange={(e) => setQCorrect(Number(e.target.value))} className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold">
              <option value={0}>Correct: Option A</option>
              <option value={1}>Correct: Option B</option>
              <option value={2}>Correct: Option C</option>
              <option value={3}>Correct: Option D</option>
            </select>
            <textarea value={qExp} onChange={(e) => setQExp(e.target.value)} rows={2} placeholder="Step-by-step explanation" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm" />
            <button type="submit" className="btn-orange w-full">Save Question</button>
          </form>

          <div className="lg:col-span-7 card-surface overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 font-extrabold text-sm">Question &amp; PYQ Bank ({questions.length})</div>
            <div className="max-h-[560px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {questions.map((q) => (
                <div key={q.id} className="px-4 py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-violet-600 dark:text-cyan-400">
                      {q.topicTitle} • {q.difficulty} • {q.source}{q.pyqYear ? ` (${q.pyqYear})` : ''}
                    </div>
                    <p className="text-sm line-clamp-2 mt-0.5">{q.question}</p>
                  </div>
                  <button onClick={() => deleteQuestion(q.id)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-500/10 shrink-0"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MOCKS TAB */}
      {tab === 'mocks' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={addMock} className="lg:col-span-5 card-surface p-6 space-y-3 h-fit">
            <h2 className="font-extrabold text-lg flex items-center gap-2"><Plus className="h-5 w-5 text-orange-500" /> Create Mock Test</h2>
            <input required value={mTitle} onChange={(e) => setMTitle(e.target.value)} placeholder="Mock Title" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <select value={mExam} onChange={(e) => setMExam(e.target.value as ExamId)} className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold">
                {EXAMS.map((e) => <option key={e.id} value={e.id}>{e.shortName}</option>)}
              </select>
              <select value={mStage} onChange={(e) => setMStage(e.target.value as 'Prelims' | 'Mains')} className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold">
                <option value="Prelims">Prelims</option><option value="Mains">Mains</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs font-semibold text-slate-500">Duration (mins)
                <input type="number" min={2} max={180} value={mDuration} onChange={(e) => setMDuration(Number(e.target.value))} className="mt-1 w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm" />
              </label>
              <label className="text-xs font-semibold text-slate-500">Questions Count
                <input type="number" min={3} max={questions.length} value={mCount} onChange={(e) => setMCount(Number(e.target.value))} className="mt-1 w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm" />
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input type="checkbox" checked={mSectional} onChange={(e) => setMSectional(e.target.checked)} className="rounded" />
              Enable Section-Wise Timer by default
            </label>
            <button type="submit" className="btn-orange w-full">Publish Mock Test</button>
          </form>

          <div className="lg:col-span-7 card-surface divide-y divide-slate-100 dark:divide-slate-800">
            {mockTests.map((m) => (
              <div key={m.id} className="px-5 py-4 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm">{m.title}</div>
                  <div className="text-xs text-slate-500">{m.examName} • {m.stage} • {m.questionIds.length} Qs • {m.durationMinutes} min</div>
                </div>
                <button onClick={() => deleteMockTest(m.id)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-500/10"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* YOUTUBE TAB */}
      {tab === 'youtube' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={addVideo} className="lg:col-span-5 card-surface p-6 space-y-3 h-fit">
            <h2 className="font-extrabold text-lg flex items-center gap-2"><Plus className="h-5 w-5 text-orange-500" /> Add YouTube Link</h2>
            <input required value={yTitle} onChange={(e) => setYTitle(e.target.value)} placeholder="Video or Playlist Title" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm" />
            <input required value={yChannel} onChange={(e) => setYChannel(e.target.value)} placeholder="Channel Name" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm" />
            <select value={ySubject} onChange={(e) => setYSubject(e.target.value as SubjectId)} className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-sm font-semibold">
              {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input required value={yUrl} onChange={(e) => setYUrl(e.target.value)} placeholder="https://www.youtube.com/..." className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm" />
            <textarea value={yDesc} onChange={(e) => setYDesc(e.target.value)} rows={2} placeholder="Short description" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm" />
            <button type="submit" className="btn-orange w-full">Save YouTube Resource</button>
          </form>

          <div className="lg:col-span-7 card-surface divide-y divide-slate-100 dark:divide-slate-800">
            {youtubeResources.map((y) => (
              <div key={y.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{y.title}</div>
                  <div className="text-xs text-slate-500 truncate">{y.channel} • {y.subjectId.toUpperCase()}</div>
                </div>
                <button onClick={() => deleteYouTube(y.id)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-500/10 shrink-0"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PDF LIBRARY TAB */}
      {tab === 'pdfs' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={addPdf} className="lg:col-span-5 card-surface p-6 space-y-3 h-fit">
            <h2 className="font-extrabold text-lg flex items-center gap-2"><Plus className="h-5 w-5 text-orange-500" /> Add PDF Study Pack</h2>
            <input required value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="PDF Title" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <select value={pSubject} onChange={(e) => setPSubject(e.target.value as SubjectId)} className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold">
                {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.shortName}</option>)}
              </select>
              <select value={pCat} onChange={(e) => setPCat(e.target.value as LibraryPdfResource['category'])} className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold">
                <option>Admin Uploaded PDF</option>
                <option>Quant Formula Book</option>
                <option>English Grammar Notes</option>
                <option>Banking Awareness Notes</option>
                <option>Computer Awareness Notes</option>
                <option>Important Shortcuts</option>
              </select>
            </div>
            <textarea required value={pDesc} onChange={(e) => setPDesc(e.target.value)} rows={2} placeholder="Short description" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm" />
            <input value={pUrl} onChange={(e) => setPUrl(e.target.value)} placeholder="Optional External PDF URL (https://...)" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs" />
            <textarea value={pBullets} onChange={(e) => setPBullets(e.target.value)} rows={3} placeholder="Printable bullet notes (one per line)" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs" />
            <button type="submit" className="btn-orange w-full">Save PDF Resource</button>
          </form>

          <div className="lg:col-span-7 card-surface divide-y divide-slate-100 dark:divide-slate-800">
            {libraryPdfs.map((p) => (
              <div key={p.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{p.title}</div>
                  <div className="text-xs text-slate-500">{p.category} • Updated {p.lastUpdated}</div>
                </div>
                <button onClick={() => deleteLibraryPdf(p.id)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-500/10 shrink-0"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CURRENT AFFAIRS TAB */}
      {tab === 'ca' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={addCA} className="lg:col-span-5 card-surface p-6 space-y-3 h-fit">
            <h2 className="font-extrabold text-lg flex items-center gap-2"><Plus className="h-5 w-5 text-orange-500" /> Publish Current Affairs</h2>
            <input required value={cTitle} onChange={(e) => setCTitle(e.target.value)} placeholder="Headline / Briefing Title" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm" />
            <select value={cCat} onChange={(e) => setCCat(e.target.value as CurrentAffairsItem['category'])} className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-sm font-semibold">
              <option>Banking News</option><option>RBI Updates</option><option>Government Schemes</option><option>Daily Digest</option><option>Monthly Capsule</option><option>Budget &amp; Economy</option>
            </select>
            <textarea required value={cSummary} onChange={(e) => setCSummary(e.target.value)} rows={3} placeholder="Summary paragraph" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm" />
            <textarea value={cPoints} onChange={(e) => setCPoints(e.target.value)} rows={3} placeholder="Key takeaways (one per line)" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm" />
            <button type="submit" className="btn-orange w-full">Publish Briefing</button>
          </form>

          <div className="lg:col-span-7 card-surface divide-y divide-slate-100 dark:divide-slate-800">
            {currentAffairs.map((c) => (
              <div key={c.id} className="px-5 py-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{c.title}</div>
                  <div className="text-xs text-slate-500">{c.category} • {c.editionLabel}</div>
                </div>
                <button onClick={() => deleteCurrentAffairs(c.id)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-500/10 shrink-0"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STUDENTS TAB */}
      {tab === 'students' && (
        <div className="card-surface overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 font-extrabold text-sm">
            Registered Demo &amp; Student Profiles ({registeredStudents.length})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[600px]">
              <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Target Exam</th>
                  <th className="px-5 py-3 text-right">Mode</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {registeredStudents.map((st) => (
                  <tr key={st.id}>
                    <td className="px-5 py-3 font-bold">{st.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{st.email}</td>
                    <td className="px-4 py-3">
                      <span className={cn('rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase', st.role === 'admin' ? 'bg-orange-500/15 text-orange-600' : 'bg-blue-500/15 text-blue-600')}>
                        {st.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold uppercase">{st.targetExam}</td>
                    <td className="px-5 py-3 text-right text-xs text-slate-400">{st.isDemo ? 'Local Demo' : 'Supabase Auth'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
