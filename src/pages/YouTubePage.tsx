import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlaySquare, ExternalLink, Search, ShieldCheck, Globe } from 'lucide-react';
import { SUBJECTS, SUBJECT_MAP } from '../data/subjects';
import { SubjectIcon } from '../components/SubjectIcon';
import { useApp } from '../context/AppContext';
import { SubjectId } from '../types';
import { cn } from '../lib/utils';

export const YouTubePage: React.FC = () => {
  const { youtubeResources } = useApp();
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = youtubeResources.filter((r) => {
    if (subjectFilter !== 'all' && r.subjectId !== subjectFilter) return false;
    const q = query.trim().toLowerCase();
    if (q && !r.title.toLowerCase().includes(q) && !r.channel.toLowerCase().includes(q) && !r.description.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            Video Learning Hub
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            YouTube Learning Playlists &amp; Channels
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
            Verified official banking exam channels and live YouTube topic-search playlists — zero fabricated or dead video links.
          </p>
        </div>
        <Link to="/admin" className="btn-secondary py-2 text-xs shrink-0">
          Add / Edit Video Links in Admin
        </Link>
      </div>

      {/* Transparency Banner */}
      <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4 flex items-start gap-3 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200">
        <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5" />
        <span>
          <strong>Honest Link Policy:</strong> Every link opens real official educational channels or dynamic YouTube search queries. Admins can add verified individual lecture URLs anytime.
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search channels, topics, or playlists..."
            className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-rose-500/30"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSubjectFilter('all')}
            className={cn(
              'rounded-xl px-3.5 py-2 text-xs font-bold',
              subjectFilter === 'all'
                ? 'bg-rose-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            )}
          >
            All
          </button>
          {SUBJECTS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSubjectFilter(s.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold',
                subjectFilter === s.id
                  ? cn('bg-gradient-to-r text-white', s.gradient)
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              )}
            >
              <SubjectIcon subjectId={s.id} className="h-3.5 w-3.5" />
              {s.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Video Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((vid) => {
          const subj = SUBJECT_MAP[vid.subjectId];
          return (
            <div key={vid.id} className="card-surface card-hover overflow-hidden flex flex-col justify-between">
              <div>
                <div className={cn('p-5 bg-gradient-to-br text-white flex items-center justify-between', subj.gradient)}>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
                    {vid.resourceType}
                  </span>
                  <PlaySquare className="h-7 w-7 text-white/90" />
                </div>
                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className={subj.textColor}>{subj.shortName}</span>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Globe className="h-3 w-3" /> {vid.language}
                    </span>
                  </div>
                  <h2 className="font-extrabold text-base text-slate-900 dark:text-white leading-snug">
                    {vid.title}
                  </h2>
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{vid.channel}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{vid.description}</p>
                </div>
              </div>

              <div className="p-5 pt-0 flex items-center justify-between gap-2">
                {vid.topicSlug ? (
                  <Link
                    to={`/topic/${vid.topicSlug}`}
                    className="text-xs font-bold text-slate-500 hover:text-violet-600 dark:hover:text-cyan-400"
                  >
                    Read Notes →
                  </Link>
                ) : (
                  <span />
                )}
                <a
                  href={vid.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-xs font-bold transition-colors"
                >
                  Open YouTube <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
