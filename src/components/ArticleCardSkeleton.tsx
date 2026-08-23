import React from 'react';

export const ArticleCardSkeleton: React.FC = () => {
  return (
    <div className="liquid-glass-card rounded-3xl p-5 sm:p-6 space-y-4 animate-pulse select-none">
      {/* Top Tag & ID */}
      <div className="flex items-center justify-between">
        <div className="h-5 w-24 rounded-full bg-rose-200/80" />
        <div className="h-4 w-12 rounded-md bg-slate-200/70" />
      </div>

      {/* Title */}
      <div className="space-y-2 pt-1">
        <div className="h-5 w-4/5 rounded-md bg-slate-300/75" />
        <div className="h-5 w-3/5 rounded-md bg-slate-200/70" />
      </div>

      {/* Summary Lines */}
      <div className="space-y-2 pt-2">
        <div className="h-3.5 w-full rounded-md bg-slate-200/70" />
        <div className="h-3.5 w-11/12 rounded-md bg-slate-200/60" />
        <div className="h-3.5 w-4/5 rounded-md bg-slate-200/50" />
      </div>

      {/* Footer */}
      <div className="pt-4 border-t border-slate-100/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-3.5 w-16 rounded-md bg-slate-200/70" />
          <div className="h-3.5 w-16 rounded-md bg-slate-200/50 hidden sm:block" />
        </div>
        <div className="h-4 w-20 rounded-md bg-rose-200/80" />
      </div>
    </div>
  );
};
