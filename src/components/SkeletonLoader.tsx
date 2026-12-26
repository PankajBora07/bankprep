import React from 'react';
import { cn } from '../lib/utils';

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={cn(
      'animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800/80',
      className
    )}
    aria-hidden="true"
  />
);

export const CardSkeleton: React.FC = () => (
  <div className="card-surface p-6 space-y-4">
    <div className="flex items-center justify-between">
      <SkeletonBlock className="h-5 w-24 rounded-full" />
      <SkeletonBlock className="h-9 w-9 rounded-xl" />
    </div>
    <SkeletonBlock className="h-6 w-3/4" />
    <SkeletonBlock className="h-4 w-full" />
    <SkeletonBlock className="h-4 w-5/6" />
    <div className="pt-2 flex justify-between">
      <SkeletonBlock className="h-8 w-24" />
      <SkeletonBlock className="h-8 w-28" />
    </div>
  </div>
);
