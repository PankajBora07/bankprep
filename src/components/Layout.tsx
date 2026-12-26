import React, { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  GraduationCap,
  BookOpenCheck,
  Map,
  CheckSquare,
  Timer,
  PlaySquare,
  Newspaper,
  BarChart3,
  ShieldCheck,
  Menu,
  X,
  Sun,
  Moon,
  Flame,
  Search,
  LogIn,
  LogOut,
  ChevronRight,
  Database,
  Bot,
  Zap,
  Archive,
  Repeat,
  Library,
  CalendarClock,
  Trophy,
  Crown,
  CreditCard,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import { getLevelInfo } from '../data/gamification';
import { cn } from '../lib/utils';
import { ToastContainer } from './Toast';

interface NavItem {
  to: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

const PRIMARY_NAV: NavItem[] = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/daily', label: 'Daily Hub', icon: Zap, badge: '20Q' },
  { to: '/ai-assistant', label: 'AI Assistant', icon: Bot, badge: 'AI' },
  { to: '/exams', label: 'All 6 Exams', icon: GraduationCap, badge: '6' },
  { to: '/countdown', label: 'Exam Countdown', icon: CalendarClock },
  { to: '/syllabus', label: 'Complete Syllabus', icon: BookOpenCheck },
  { to: '/roadmaps', label: 'Study Roadmaps', icon: Map },
  { to: '/practice', label: 'Practice MCQs', icon: CheckSquare },
  { to: '/pyq-bank', label: 'PYQ Bank', icon: Archive },
  { to: '/mock-tests', label: 'Mock Tests', icon: Timer, badge: 'CBT' },
  { to: '/revision', label: 'Smart Revision', icon: Repeat },
  { to: '/library', label: 'Learning Library', icon: Library },
  { to: '/youtube', label: 'YouTube Learning', icon: PlaySquare },
  { to: '/current-affairs', label: 'Current Affairs', icon: Newspaper },
  { to: '/dashboard', label: 'Analytics & XP', icon: BarChart3 },
  { to: '/pricing', label: 'Plans & Pricing', icon: Crown, badge: 'PRO' },
  { to: '/billing', label: 'My Billing', icon: CreditCard },
];

export const Layout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { studyStreak, user, logout, topics, isSupabaseMode, syncStatus, pendingSyncCount, completedTopics, xp } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const levelInfo = getLevelInfo(xp);

  const progressPct = useMemo(
    () => (topics.length ? Math.round((completedTopics.length / topics.length) * 100) : 0),
    [topics.length, completedTopics.length]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return topics
      .filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.subjectId.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [searchQuery, topics]);

  const handleSelectTopic = (slug: string) => {
    setSearchQuery('');
    setSearchOpen(false);
    setSidebarOpen(false);
    navigate(`/topic/${slug}`);
  };

  if (location.pathname.startsWith('/mock-tests/play/')) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#070B18]">
        <Outlet />
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#070B18] text-slate-900 dark:text-slate-100">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Responsive Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-72 flex flex-col bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-r border-slate-200/80 dark:border-slate-800/80 transition-transform duration-300 lg:translate-x-0 lg:static lg:z-20',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200/70 dark:border-slate-800/80 shrink-0">
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <BrandLogo />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          <div className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Preparation Hub
          </div>
          {PRIMARY_NAV.map(({ to, label, icon: Icon, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 text-white shadow-md shadow-violet-500/20'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-violet-500'
                    )}
                  />
                  <span className="flex-1 truncate">{label}</span>
                  {badge && (
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.5 text-[9px] font-bold',
                        isActive
                          ? 'bg-white/20 text-white'
                          : badge === 'AI' || badge === '20Q'
                          ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                          : badge === 'CBT'
                          ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                          : 'bg-violet-500/10 text-violet-600 dark:text-violet-300'
                      )}
                    >
                      {badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}

          <div className="pt-3 mt-3 border-t border-slate-200/70 dark:border-slate-800/80">
            <div className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Management
            </div>
            <NavLink
              to="/admin"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                )
              }
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span className="flex-1">Admin Panel</span>
            </NavLink>
          </div>
        </nav>

        <div className="p-3 border-t border-slate-200/70 dark:border-slate-800/80 space-y-2.5 shrink-0">
          <Link
            to="/dashboard"
            onClick={() => setSidebarOpen(false)}
            className="block rounded-2xl bg-gradient-to-br from-violet-600/10 via-blue-600/10 to-cyan-500/10 border border-violet-500/20 p-3 hover:border-violet-500/40 transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span>Syllabus Progress</span>
              <span className="text-violet-600 dark:text-cyan-400">{progressPct}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200/90 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 via-blue-500 to-cyan-400 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Lvl {levelInfo.level} • {xp} XP</span>
              <span className="inline-flex items-center text-violet-600 dark:text-cyan-400 font-semibold">
                View <ChevronRight className="h-3 w-3" />
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
            <Database
              className={cn(
                'h-3.5 w-3.5 shrink-0',
                !isSupabaseMode
                  ? 'text-amber-500'
                  : syncStatus === 'synced'
                  ? 'text-emerald-500'
                  : syncStatus === 'error' || syncStatus === 'offline'
                  ? 'text-rose-500'
                  : 'text-cyan-500'
              )}
            />
            <span className="truncate">
              {!isSupabaseMode
                ? 'Local Demo Mode (Free)'
                : syncStatus === 'syncing'
                ? 'Syncing to Supabase...'
                : syncStatus === 'offline'
                ? `Offline (${pendingSyncCount} queued)`
                : syncStatus === 'error'
                ? 'Sync retry needed'
                : 'Supabase Cloud Synced'}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-[#070B18]/80 backdrop-blur-xl border-b border-slate-200/70 dark:border-slate-800/70 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl p-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="relative flex-1 max-w-md hidden sm:block">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => window.setTimeout(() => setSearchOpen(false), 180)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search any topic (Percentage, Puzzles, RBI)..."
                className="w-full rounded-xl bg-slate-100/90 dark:bg-slate-900 border border-transparent focus:border-violet-400 dark:focus:border-violet-500 pl-10 pr-4 py-2 text-sm outline-none transition-colors placeholder:text-slate-400"
              />
              {searchOpen && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden z-50">
                  {searchResults.length > 0 ? (
                    <div className="py-1.5">
                      {searchResults.map((t) => (
                        <button
                          key={t.id}
                          onMouseDown={() => handleSelectTopic(t.slug)}
                          className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-violet-50 dark:hover:bg-violet-500/10"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold truncate">{t.title}</div>
                            <div className="text-[11px] text-slate-500 uppercase">{t.subjectId} • {t.levelTag}</div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="px-4 py-3 text-xs text-slate-500">No matching topics for "{searchQuery}".</div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/dashboard"
              className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 px-3 py-1.5 text-xs font-bold text-violet-600 dark:text-cyan-400"
              title="XP Level"
            >
              <Trophy className="h-3.5 w-3.5" /> Lvl {levelInfo.level} • {xp} XP
            </Link>

            <Link
              to="/daily"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 px-3 py-1.5 text-xs font-bold text-orange-600 dark:text-orange-400"
              title="Daily study streak"
            >
              <Flame className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
              {studyStreak}d
            </Link>

            <button
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-amber-400 hover:ring-2 hover:ring-violet-400/40"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 rounded-xl bg-violet-500/10 border border-violet-500/20 pl-1.5 pr-3 py-1"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 text-xs font-bold text-white">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="hidden sm:block leading-none">
                    <div className="text-xs font-bold max-w-[90px] truncate">{user.name.split(' ')[0]}</div>
                    <div className="text-[10px] font-semibold uppercase text-violet-600 dark:text-cyan-400">{user.role}</div>
                  </div>
                </Link>
                <button
                  onClick={logout}
                  className="rounded-xl p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-600"
                  title="Log out"
                >
                  <LogOut className="h-[18px] w-[18px]" />
                </button>
              </div>
            ) : (
              <Link to="/auth" className="btn-primary py-2 px-3.5 text-xs sm:text-sm">
                <LogIn className="h-4 w-4" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <Outlet />
        </main>

        <footer className="border-t border-slate-200/70 dark:border-slate-800/70 bg-white/50 dark:bg-slate-950/50 px-6 py-7 mt-8">
          <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-3">
              <BrandLogo compact />
              <div>
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  BANKPREP by Pankaj Bora — 100% Free Banking Exam Preparation Platform
                </p>
                <p>IBPS PO, Clerk, RRB PO, RRB Clerk, SBI PO &amp; SBI Clerk • Honest Sources &amp; Editable Content.</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 font-medium">
              <Link to="/ai-assistant" className="hover:text-violet-600">AI Assistant</Link>
              <Link to="/daily" className="hover:text-violet-600">Daily Hub</Link>
              <Link to="/pyq-bank" className="hover:text-violet-600">PYQ Bank</Link>
              <Link to="/revision" className="hover:text-violet-600">Revision</Link>
              <Link to="/library" className="hover:text-violet-600">PDF Library</Link>
              <Link to="/countdown" className="hover:text-violet-600">Countdowns</Link>
            </div>
          </div>
        </footer>
      </div>

      <ToastContainer />
    </div>
  );
};
