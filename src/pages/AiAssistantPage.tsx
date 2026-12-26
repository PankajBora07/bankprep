import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Send,
  Sparkles,
  Calculator,
  Brain,
  BookOpen,
  Wand2,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import { SUBJECTS } from '../data/subjects';
import { AiMessage, Question, SubjectId } from '../types';
import { cn, uid } from '../lib/utils';

type AiMode = 'explain' | 'puzzle' | 'grammar' | 'generate' | 'weak';

const MODE_OPTIONS: {
  id: AiMode;
  label: string;
  icon: React.ElementType;
  promptHint: string;
  placeholder: string;
  grad: string;
}[] = [
  {
    id: 'explain',
    label: 'Quant Step-by-Step',
    icon: Calculator,
    promptHint: 'e.g., Explain SI vs CI 2-year difference shortcut with an example',
    placeholder: 'Paste a Quant question or topic (Percentage, Profit & Loss, TSD, SI/CI)...',
    grad: 'from-violet-600 to-purple-500',
  },
  {
    id: 'puzzle',
    label: 'Reasoning Puzzle',
    icon: Brain,
    promptHint: 'e.g., How do I solve Only a Few syllogism or floor puzzles fast?',
    placeholder: 'Ask about Puzzles, Seating, Syllogism, Inequality, or Input-Output...',
    grad: 'from-blue-600 to-cyan-500',
  },
  {
    id: 'grammar',
    label: 'English Grammar',
    icon: BookOpen,
    promptHint: 'e.g., Hardly had vs No sooner did rule, or Subject-Verb Agreement',
    placeholder: 'Paste a sentence to inspect or ask any grammar/vocab doubt...',
    grad: 'from-cyan-500 to-teal-500',
  },
  {
    id: 'generate',
    label: 'Generate MCQs',
    icon: Wand2,
    promptHint: 'e.g., Give me 3 practice questions on Quadratic Equations or RBI',
    placeholder: 'Name a subject/topic to pull curated practice MCQs...',
    grad: 'from-orange-500 to-amber-500',
  },
  {
    id: 'weak',
    label: 'Weak Topic Coach',
    icon: AlertTriangle,
    promptHint: 'Analyzes your live completion, quiz accuracy & wrong notebook',
    placeholder: 'Ask for a personalized 7-day weak-topic recovery plan...',
    grad: 'from-rose-500 to-pink-500',
  },
];

export const AiAssistantPage: React.FC = () => {
  const {
    topics,
    questions,
    completedTopics,
    wrongQuestions,
    quizAttempts,
    mockAttempts,
    isSupabaseMode,
    user,
    notify,
  } = useApp();

  const [mode, setMode] = useState<AiMode>('explain');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const weakSubjects = useMemo(() => {
    return SUBJECTS.map((s) => {
      const sTopics = topics.filter((t) => t.subjectId === s.id);
      const done = sTopics.filter((t) => completedTopics.includes(t.id)).length;
      const pct = sTopics.length ? Math.round((done / sTopics.length) * 100) : 0;
      const qList = quizAttempts.filter((q) => q.subjectId === s.id);
      const avgAcc = qList.length
        ? Math.round(qList.reduce((acc, item) => acc + item.accuracy, 0) / qList.length)
        : null;
      return { id: s.id, name: s.name, shortName: s.shortName, pct, avgAcc, done, total: sTopics.length };
    }).sort((a, b) => a.pct - b.pct);
  }, [topics, completedTopics, quizAttempts]);

  const [messages, setMessages] = useState<AiMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      mode: 'explain',
      sourceBadge: isSupabaseMode ? 'Secure Edge Proxy Ready' : 'Smart Local Coach (Zero API Key Exposed)',
      timestamp: new Date().toISOString(),
      content:
        'Namaste! I am **BANKPREP by Pankaj Bora AI Study Assistant**.\n\nPick a mode above to:\n• Solve **Quant** doubts step-by-step with short tricks\n• Break down **Reasoning** puzzles & syllogism rules\n• Check **English grammar** traps (English + Hinglish)\n• Generate **topic-based practice MCQs**\n• Get personalized **weak-topic recommendations** from your live dashboard\n\n*Security note:* API keys are never stored in browser code — production AI requests route through `supabase/functions/ai-tutor`.',
    },
  ]);

  const buildLocalReply = (
    query: string,
    activeMode: AiMode
  ): { content: string; generatedQuestions?: Question[]; sourceBadge: string } => {
    const qLower = query.toLowerCase();

    if (activeMode === 'weak') {
      const topWeak = weakSubjects.slice(0, 2);
      const unresolvedCount = wrongQuestions.filter((w) => !w.resolved).length;
      const lastMock = mockAttempts[0];
      const nextTopics = topWeak
        .map((w) => topics.find((t) => t.subjectId === w.id && !completedTopics.includes(t.id)))
        .filter((t): t is NonNullable<typeof t> => Boolean(t));

      return {
        sourceBadge: 'Live Dashboard Analysis (Local)',
        content: [
          `Here is your personalized **Weak-Topic Diagnosis**:`,
          '',
          `1. **Lowest Coverage Subjects:** ${topWeak.map((w) => `${w.shortName} (${w.pct}% done${w.avgAcc !== null ? `, ${w.avgAcc}% quiz acc.` : ''})`).join(' & ')}`,
          `2. **Unresolved Wrong Questions:** ${unresolvedCount} question(s) waiting inside your Revision Notebook.`,
          lastMock
            ? `3. **Latest Mock Check:** ${lastMock.mockTitle} — ${lastMock.score}/${lastMock.maxScore} (${lastMock.accuracy}% accuracy).`
            : `3. **Latest Mock Check:** Take your first timed mock to unlock speed diagnostics.`,
          '',
          `**Recommended Next 3 Days Plan:**`,
          ...nextTopics.map(
            (t, i) => `• Day ${i + 1}: Study **${t.title}** (${t.weightage} Priority, ~${t.estimatedHours}h) + solve 5 MCQs.`
          ),
          `• Daily: Clear 2 items in your **Smart Revision** queue & attempt the **Daily 20 Quiz**.`,
        ].join('\n'),
      };
    }

    if (activeMode === 'generate') {
      const matchedSubject = SUBJECTS.find(
        (s) =>
          qLower.includes(s.id) ||
          qLower.includes(s.shortName.toLowerCase()) ||
          qLower.includes(s.name.toLowerCase())
      );
      const matchedTopic = topics.find(
        (t) =>
          qLower.includes(t.title.toLowerCase()) ||
          t.title
            .toLowerCase()
            .split(/\s+/)
            .some((w) => w.length > 3 && qLower.includes(w))
      );

      let pool = questions;
      if (matchedTopic) pool = questions.filter((q) => q.topicId === matchedTopic.id);
      if (pool.length === 0 && matchedSubject) {
        pool = questions.filter((q) => q.subjectId === matchedSubject.id);
      }
      if (pool.length === 0) pool = questions;

      const selected = pool.slice(0, 3);
      return {
        sourceBadge: 'Curated Practice Bank (Original MCQs)',
        content: `Here are **${selected.length} Original Practice MCQs**${matchedTopic ? ` for **${matchedTopic.title}**` : matchedSubject ? ` in **${matchedSubject.name}**` : ''}. Each is honestly labeled and includes an answer & shortcut:`,
        generatedQuestions: selected,
      };
    }

    // Topic lookup for explain / puzzle / grammar modes
    const matchedTopic = topics.find(
      (t) =>
        qLower.includes(t.title.toLowerCase()) ||
        t.title
          .toLowerCase()
          .split(/\s+/)
          .some((word) => word.length > 3 && qLower.includes(word))
    );

    if (matchedTopic) {
      const formulaLine =
        matchedTopic.formulas.length > 0
          ? matchedTopic.formulas.slice(0, 2).map((f) => `• **${f.label}:** \`${f.formula}\``).join('\n')
          : '• Focus on step-by-step elimination and clue notation.';
      const ex = matchedTopic.solvedExamples[0];
      const exBlock = ex
        ? `\n\n**Solved Walkthrough (${ex.title} — ${ex.difficulty}):**\nQ: ${ex.question}\n${ex.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n**Answer:** ${ex.answer}${ex.shortcut ? `\n⚡ **Shortcut:** ${ex.shortcut}` : ''}`
        : '';

      return {
        sourceBadge: `BANKPREP Knowledge Base • ${matchedTopic.title}`,
        content: [
          `**${matchedTopic.title}** (${matchedTopic.levelTag})`,
          '',
          `**English Concept:** ${matchedTopic.englishExplanation[0]}`,
          '',
          `**Easy Hinglish:** ${matchedTopic.hinglishExplanation[0]}`,
          '',
          `**Key Formulas / Rules:**`,
          formulaLine,
          exBlock,
          '',
          `**Exam Tip:** ${matchedTopic.shortTricks[0] ?? matchedTopic.importantPoints[0] ?? 'Practice timed questions daily.'}`,
        ].join('\n'),
      };
    }

    if (activeMode === 'puzzle') {
      return {
        sourceBadge: 'BANKPREP Reasoning Coach',
        content: [
          '**Step-by-Step Puzzle & Seating Blueprint:**',
          '1. **Scan for Fixed Clues First:** Lock floors, ends, facing directions, or definite positions.',
          '2. **Draw 2 Parallel Cases Immediately:** Never erase and redo inside 1 diagram — parallel cases eliminate dead-ends in ~30 seconds.',
          '3. **Symbol Shorthand:** Use `A > 2 > B` (gap of 2), `A × C` (not adjacent), `↑/↓` (facing North/South).',
          '4. **Watch Language Traps:** `"WHO"` refers to the nearest person; `"AND"` refers to the first person.',
          '5. **Syllogism Check:** *"Only a few A are B"* = **Some A are B + Some A are NOT B**.',
        ].join('\n'),
      };
    }

    if (activeMode === 'grammar') {
      return {
        sourceBadge: 'BANKPREP English Coach',
        content: [
          '**7-Point Banking Error-Spotting Checklist:**',
          '1. **Subject-Verb Agreement:** Ignore phrases like *"along with / together with"*; match the **first** subject. With *"neither...nor"*, match the **nearest** subject.',
          '2. **Tense Sequence:** Two past actions → earlier gets `had + V3`, later gets `V2`.',
          '3. **Fixed Pairs:** `Hardly/Scarcely had ... WHEN` | `No sooner did ... THAN`.',
          '4. **Preposition Traps:** Drop extra prepositions after *discuss, emphasize, order, comprise (active)*.',
          '5. **Comparison Parallelism:** Use *"that of / those of"* when comparing qualities/rates across two nouns.',
          '',
          '*Tip:* Type a specific chapter like **"Tenses"**, **"Error Detection"**, or **"Para Jumbles"** for targeted solved examples!',
        ].join('\n'),
      };
    }

    return {
      sourceBadge: 'BANKPREP Quant & Strategy Coach',
      content: [
        'Great question! Here is how to break it down cleanly in **Prelims & Mains**:',
        '1. **Identify the Base / Invariant:** In Percentage/Profit-Loss, anchor CP = 100 or fraction ratios. In Time & Work, take LCM of days. In Ages, lock the constant difference.',
        '2. **Avoid Messy Fractions:** Convert common % (12.5% = 1/8, 16.67% = 1/6) and check option gaps before approximating.',
        '3. **Time-Box Rule:** If a single arithmetic or puzzle clue stalls you past 45 seconds in Prelims, Mark for Review and move on.',
        '',
        '*Try asking about any specific chapter* like **"Percentage"**, **"SI and CI"**, **"Syllogism"**, **"Grammar"**, **"RBI"**, or switch to **Generate MCQs** / **Weak Topic Coach**!',
      ].join('\n'),
    };
  };

  const handleSend = async (customPrompt?: string) => {
    const promptText = (customPrompt ?? input).trim();
    if (!promptText) return;

    const userMsg: AiMessage = {
      id: uid('msg'),
      role: 'user',
      content: promptText,
      mode,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // If Supabase Edge Function is configured & user is signed in, call the secure JWT-protected backend proxy
      if (isSupabaseMode && supabase && user && mode !== 'generate') {
        const { data: sessionData } = await supabase.auth.getSession();
        const accessToken = sessionData.session?.access_token;
        if (!accessToken) {
          notify('Please sign in to use live AI Tutor (using local coach fallback).', 'info');
        } else {
          const { data, error } = await supabase.functions.invoke('ai-tutor', {
            headers: { Authorization: `Bearer ${accessToken}` },
            body: {
              prompt: promptText,
              mode,
              context: {
                weakSubjects: weakSubjects.slice(0, 2).map((w) => ({ subject: w.name, pct: w.pct })),
                unresolvedWrongCount: wrongQuestions.filter((w) => !w.resolved).length,
              },
            },
          });
          if (!error && data?.reply) {
            setMessages((prev) => [
              ...prev,
              {
                id: uid('msg'),
                role: 'assistant',
                mode,
                content: data.reply,
                sourceBadge: 'Live AI Tutor (JWT-Verified Supabase Proxy)',
                timestamp: new Date().toISOString(),
              },
            ]);
            setLoading(false);
            window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
            return;
          }
          if (error) {
            notify('Live AI unavailable or rate-limited — switched to local study coach.', 'info');
          }
        }
      }

      // Intelligent local educator fallback (works offline without any exposed API keys)
      await new Promise((r) => window.setTimeout(r, 420));
      const fallback = buildLocalReply(promptText, mode);
      setMessages((prev) => [
        ...prev,
        {
          id: uid('msg'),
          role: 'assistant',
          mode,
          content: fallback.content,
          sourceBadge: fallback.sourceBadge,
          generatedQuestions: fallback.generatedQuestions,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch {
      notify('Switched to offline study coach fallback', 'info');
      const fallback = buildLocalReply(promptText, mode);
      setMessages((prev) => [
        ...prev,
        {
          id: uid('msg'),
          role: 'assistant',
          mode,
          content: fallback.content,
          sourceBadge: fallback.sourceBadge,
          generatedQuestions: fallback.generatedQuestions,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
      window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  };

  const activeModeObj = MODE_OPTIONS.find((m) => m.id === mode)!;

  const renderMarkdownLite = (text: string) =>
    text.split('\n').map((line, i) => {
      if (!line.trim()) return <div key={i} className="h-2" />;
      const formatted = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, pi) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={pi} className="font-bold text-slate-900 dark:text-white">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code key={pi} className="rounded bg-slate-200/80 dark:bg-slate-700 px-1.5 py-0.5 font-mono text-[12px]">
              {part.slice(1, -1)}
            </code>
          );
        }
        return <React.Fragment key={pi}>{part}</React.Fragment>;
      });
      return <p key={i} className="leading-relaxed">{formatted}</p>;
    });

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="card-surface p-6 sm:p-7 bg-mesh-light dark:bg-mesh-dark flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-blue-600 to-cyan-500 text-white shadow-glow">
            <Bot className="h-7 w-7" />
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
              <Sparkles className="h-3.5 w-3.5" /> Free AI Doubt-Solving Companion
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              BANKPREP by Pankaj Bora — AI Assistant
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Step-by-step Quant, Reasoning puzzle breakdowns, Grammar help, MCQ generation &amp; weak-topic coaching.
            </p>
          </div>
        </div>
        <button
          onClick={() => setMessages((prev) => prev.slice(0, 1))}
          className="btn-secondary py-2 text-xs shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Clear Chat
        </button>
      </div>

      {/* Security Banner */}
      <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3.5 flex items-center gap-3 text-xs text-emerald-800 dark:text-emerald-200">
        <ShieldCheck className="h-[18px] w-[18px] shrink-0" />
        <span>
          <strong>Zero Exposed API Keys:</strong> {isSupabaseMode
            ? 'Requests securely invoke the Supabase Edge Function (`supabase/functions/ai-tutor`).'
            : 'Running in Smart Local Coach Mode using BANKPREP’s built-in syllabus & live analytics. Deploy `supabase/functions/ai-tutor` with server-side `GEMINI_API_KEY` for live LLM replies.'}
        </span>
      </div>

      {/* Mode Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {MODE_OPTIONS.map((opt) => {
          const active = opt.id === mode;
          return (
            <button
              key={opt.id}
              onClick={() => setMode(opt.id)}
              className={cn(
                'rounded-2xl p-3.5 border text-left transition-all flex flex-col gap-1.5',
                active
                  ? cn('bg-gradient-to-br text-white border-transparent shadow-lg', opt.grad)
                  : 'card-surface hover:border-violet-400'
              )}
            >
              <opt.icon className={cn('h-[18px] w-[18px]', active ? 'text-white' : 'text-violet-600 dark:text-cyan-400')} />
              <span className="text-xs font-extrabold">{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Chat Workspace */}
      <div className="card-surface overflow-hidden flex flex-col min-h-[460px] max-h-[640px]">
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn('flex gap-3', msg.role === 'user' ? 'justify-end' : 'justify-start')}
            >
              {msg.role === 'assistant' && (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow">
                  <Bot className="h-[18px] w-[18px]" />
                </div>
              )}
              <div
                className={cn(
                  'max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3.5 text-sm space-y-2',
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white font-medium'
                    : 'bg-slate-50 dark:bg-slate-800/75 border border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-200'
                )}
              >
                {msg.sourceBadge && (
                  <div className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 text-violet-700 dark:text-cyan-300 px-2.5 py-0.5 text-[10px] font-bold">
                    <Sparkles className="h-3 w-3" /> {msg.sourceBadge}
                  </div>
                )}
                <div className="space-y-1">{renderMarkdownLite(msg.content)}</div>

                {msg.generatedQuestions && msg.generatedQuestions.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    {msg.generatedQuestions.map((q, qi) => (
                      <div key={q.id} className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3.5 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-violet-600 dark:text-cyan-400">
                            Q{qi + 1} • {q.topicTitle} ({q.difficulty})
                          </span>
                          <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold">
                            {q.source}
                          </span>
                        </div>
                        <p className="font-semibold text-slate-900 dark:text-white">{q.question}</p>
                        <ul className="grid sm:grid-cols-2 gap-1 text-slate-600 dark:text-slate-300">
                          {q.options.map((opt, oi) => (
                            <li key={oi} className={cn(oi === q.correctIndex && 'text-emerald-600 dark:text-emerald-400 font-bold')}>
                              {String.fromCharCode(65 + oi)}. {opt} {oi === q.correctIndex && <CheckCircle2 className="inline h-3 w-3" />}
                            </li>
                          ))}
                        </ul>
                        <p className="text-slate-500 dark:text-slate-400 pt-1">
                          <strong>Solution:</strong> {q.explanation}
                        </p>
                      </div>
                    ))}
                    <Link to="/practice" className="inline-flex items-center gap-1 text-xs font-bold text-violet-600 dark:text-cyan-400 hover:underline">
                      Open Full Practice Bank <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <div className="h-8 w-8 rounded-xl bg-violet-500/15 animate-pulse" />
              <span>Preparing clear step-by-step explanation...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Quick Chips + Input */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 space-y-3">
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Analyze my weak topics', m: 'weak' as AiMode, q: 'Analyze my weak topics and build a 3-day plan' },
              { label: 'Explain SI and CI', m: 'explain' as AiMode, q: 'Explain SI and CI formulas and shortcuts' },
              { label: 'Syllogism Only a Few', m: 'puzzle' as AiMode, q: 'Explain Syllogism only a few rules' },
              { label: 'Generate Quant MCQs', m: 'generate' as AiMode, q: 'Generate practice questions on Quant' },
            ].map((chip, i) => (
              <button
                key={i}
                onClick={() => {
                  setMode(chip.m);
                  handleSend(chip.q);
                }}
                className="rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-violet-500/15 hover:text-violet-700 dark:hover:text-cyan-300 px-3 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 transition-colors"
              >
                {chip.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={activeModeObj.placeholder}
              className="flex-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-violet-500/40"
            />
            <button type="submit" disabled={loading || !input.trim()} className="btn-primary px-5 shrink-0">
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Ask</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
