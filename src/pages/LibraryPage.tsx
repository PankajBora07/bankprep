import React, { useState } from 'react';
import {
  FileText,
  Download,
  ExternalLink,
  Layers,
  RotateCw,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECT_MAP } from '../data/subjects';
import { REVISION_FLASHCARDS } from '../data/library';
import { downloadStudySheetPdf } from '../lib/pdfExport';
import { cn } from '../lib/utils';

export const LibraryPage: React.FC = () => {
  const { libraryPdfs, notify } = useApp();
  const [tab, setTab] = useState<'pdfs' | 'flashcards'>('pdfs');
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [fcFilter, setFcFilter] = useState<'All' | 'Formula' | 'Grammar' | 'Banking' | 'Computer' | 'Shortcut'>('All');

  const filteredCards =
    fcFilter === 'All' ? REVISION_FLASHCARDS : REVISION_FLASHCARDS.filter((c) => c.category === fcFilter);

  const handleDownload = (id: string) => {
    const res = libraryPdfs.find((p) => p.id === id);
    if (!res) return;
    if (res.externalUrl) {
      window.open(res.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    downloadStudySheetPdf(res);
    notify(`Opened print-ready PDF sheet: "${res.title}"`);
  };

  return (
    <div className="space-y-7 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
            Free Revision Vault
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            Premium Learning Library
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
            Quant formula book, English grammar playbook, Banking &amp; Computer awareness notes, exam shortcuts, printable PDFs, and interactive flip flashcards.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1">
          <button
            onClick={() => setTab('pdfs')}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all',
              tab === 'pdfs' ? 'bg-violet-600 text-white shadow' : 'text-slate-500'
            )}
          >
            <FileText className="h-4 w-4" /> Notes &amp; PDFs ({libraryPdfs.length})
          </button>
          <button
            onClick={() => setTab('flashcards')}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all',
              tab === 'flashcards' ? 'bg-violet-600 text-white shadow' : 'text-slate-500'
            )}
          >
            <Layers className="h-4 w-4" /> Flashcards ({REVISION_FLASHCARDS.length})
          </button>
        </div>
      </div>

      {tab === 'pdfs' && (
        <div className="grid md:grid-cols-2 gap-5">
          {libraryPdfs.map((pdf) => {
            const subj = SUBJECT_MAP[pdf.subjectId];
            return (
              <div key={pdf.id} className="card-surface overflow-hidden flex flex-col justify-between">
                <div>
                  <div className={cn('p-5 bg-gradient-to-r text-white flex items-center justify-between', subj.gradient)}>
                    <span className="rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-bold">
                      {pdf.category}
                    </span>
                    <BookOpen className="h-6 w-6 text-white/90" />
                  </div>
                  <div className="p-6 space-y-3">
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{pdf.title}</h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{pdf.description}</p>
                    {pdf.sections && pdf.sections.length > 0 && (
                      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2.5 max-h-56 overflow-y-auto">
                        {pdf.sections.map((sec, si) => (
                          <div key={si} className="text-xs">
                            <div className="font-bold text-violet-600 dark:text-cyan-400">{sec.heading}</div>
                            <ul className="mt-1 space-y-0.5 text-slate-600 dark:text-slate-300 list-disc list-inside">
                              {sec.bullets.slice(0, 2).map((b, bi) => (
                                <li key={bi}>{b}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-[11px] text-slate-400">
                    <div>{pdf.sourceNote}</div>
                    <div>Updated: {pdf.lastUpdated}</div>
                  </div>
                  <button
                    onClick={() => handleDownload(pdf.id)}
                    className="btn-primary py-2 px-4 text-xs shrink-0"
                  >
                    {pdf.externalUrl ? (
                      <>
                        <ExternalLink className="h-3.5 w-3.5" /> Open PDF
                      </>
                    ) : (
                      <>
                        <Download className="h-3.5 w-3.5" /> Save as PDF
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'flashcards' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {(['All', 'Formula', 'Grammar', 'Banking', 'Computer', 'Shortcut'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setFcFilter(cat)}
                className={cn(
                  'rounded-xl px-3.5 py-1.5 text-xs font-bold',
                  fcFilter === cat
                    ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCards.map((fc) => {
              const flipped = Boolean(flippedIds[fc.id]);
              const subj = SUBJECT_MAP[fc.subjectId];
              return (
                <button
                  key={fc.id}
                  onClick={() => setFlippedIds((p) => ({ ...p, [fc.id]: !p[fc.id] }))}
                  className={cn(
                    'text-left min-h-[210px] rounded-3xl p-6 border transition-all duration-300 flex flex-col justify-between shadow-soft hover:-translate-y-1',
                    flipped
                      ? cn('bg-gradient-to-br text-white border-transparent', subj.gradient)
                      : 'card-surface hover:border-violet-400'
                  )}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                        flipped ? 'bg-white/20 text-white' : subj.badgeColor
                      )}
                    >
                      {fc.category} • {subj.shortName}
                    </span>
                    <RotateCw className={cn('h-4 w-4', flipped ? 'text-white/80' : 'text-slate-400')} />
                  </div>

                  <div className="my-4">
                    <div className={cn('text-[11px] font-bold uppercase tracking-wider mb-1', flipped ? 'text-white/75' : 'text-slate-400')}>
                      {flipped ? 'Answer / Recall' : 'Prompt (Tap to Flip)'}
                    </div>
                    <p className={cn('font-extrabold leading-snug', flipped ? 'text-base sm:text-lg' : 'text-base text-slate-900 dark:text-white')}>
                      {flipped ? fc.back : fc.front}
                    </p>
                  </div>

                  <div className={cn('text-[11px] font-medium flex items-center gap-1', flipped ? 'text-white/85' : 'text-slate-400')}>
                    <Sparkles className="h-3 w-3 shrink-0" />
                    {flipped ? (fc.hint ?? 'Tap to flip back') : 'Click card to reveal answer'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
