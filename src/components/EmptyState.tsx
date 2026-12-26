import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, description, action }) => (
  <div className="card-surface p-10 text-center flex flex-col items-center justify-center">
    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-400 mb-4">
      <Icon className="h-7 w-7" />
    </div>
    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);
