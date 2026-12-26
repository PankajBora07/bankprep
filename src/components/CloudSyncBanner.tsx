import React, { useState } from 'react';
import { CloudUpload, RefreshCw, WifiOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';

export const CloudSyncBanner: React.FC = () => {
  const {
    user,
    isSupabaseMode,
    syncStatus,
    pendingSyncCount,
    hasUnmigratedLocalData,
    migrateLocalDataNow,
    syncNow,
  } = useApp();
  const [busy, setBusy] = useState(false);

  if (!isSupabaseMode || !user || user.isDemo) return null;

  const showMigrate = hasUnmigratedLocalData;
  const showPending = pendingSyncCount > 0 || syncStatus === 'offline' || syncStatus === 'error';

  if (!showMigrate && !showPending) return null;

  const handleMigrate = async () => {
    setBusy(true);
    try {
      await migrateLocalDataNow();
    } finally {
      setBusy(false);
    }
  };

  const handleSync = async () => {
    setBusy(true);
    try {
      await syncNow();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {showMigrate && (
        <div className="rounded-2xl bg-violet-500/10 border border-violet-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CloudUpload className="h-5 w-5 text-violet-600 dark:text-cyan-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm">
              <div className="font-bold text-slate-900 dark:text-white">
                Unmigrated Local Progress Detected
              </div>
              <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                Your existing browser progress is kept safely intact. Click below to copy it into your verified Supabase account without duplicates.
              </p>
            </div>
          </div>
          <button
            onClick={handleMigrate}
            disabled={busy}
            className="btn-primary py-2 px-4 text-xs shrink-0"
          >
            <CloudUpload className="h-4 w-4" /> {busy ? 'Migrating...' : 'Migrate My Progress'}
          </button>
        </div>
      )}

      {showPending && (
        <div
          className={cn(
            'rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm',
            syncStatus === 'offline'
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-900 dark:text-rose-200'
          )}
        >
          <div className="flex items-center gap-2.5 font-semibold">
            {syncStatus === 'offline' ? (
              <WifiOff className="h-4 w-4 shrink-0" />
            ) : syncStatus === 'synced' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>
              {syncStatus === 'offline'
                ? `Offline mode — ${pendingSyncCount} change(s) queued to sync when back online.`
                : `${pendingSyncCount} pending cloud update(s) failed to sync.`}
            </span>
          </div>
          <button
            onClick={handleSync}
            disabled={busy}
            className="btn-secondary py-1.5 px-3 text-xs shrink-0"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', busy && 'animate-spin')} /> Retry Sync
          </button>
        </div>
      )}
    </div>
  );
};
