import React from 'react';

export const DashboardSkeleton = () => (
  <div className="animate-pulse space-y-6 p-4">
    {/* Stats Grid */}
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-24 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
      ))}
    </div>
    {/* Charts */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
       <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
       <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
    </div>
  </div>
);

export const MemberListSkeleton = () => (
  <div className="animate-pulse p-4 space-y-4">
    <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded w-1/3 mb-6"></div>
    {[1, 2, 3, 4, 5, 6].map((i) => (
      <div key={i} className="flex gap-4 items-center">
         <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700"></div>
         <div className="flex-1 h-12 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
      </div>
    ))}
  </div>
);

export const CardSkeleton = () => (
  <div className="animate-pulse p-4 space-y-4">
      <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
      <div className="space-y-2">
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
      </div>
  </div>
);