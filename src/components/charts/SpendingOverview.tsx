import { useState, useMemo } from 'react';
import type { Transaction, Bucket } from '../../types';
import { MegaTimeFilter } from './MegaTimeFilter';
import type { TimeRange, DateBounds } from './MegaTimeFilter';
import { BucketBreakdown } from './BucketBreakdown';
import { SpendingPieChart } from './PieChart';
import { WeeklySpendBarChart } from './WeeklySpendBarChart';

interface SpendingOverviewProps {
  transactions: Transaction[];
  buckets: Bucket[];
}

export function SpendingOverview({ transactions, buckets }: SpendingOverviewProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [dateBounds, setDateBounds] = useState<DateBounds>({ start: null, end: null });

  const handleTimeChange = (range: TimeRange, bounds: DateBounds) => {
    setTimeRange(range);
    setDateBounds(bounds);
  };

  // Filter transactions by selected date range
  const filteredTransactions = useMemo(() => {
    if (!dateBounds.start && !dateBounds.end) return transactions;
    return transactions.filter(t => {
      const d = t.date.slice(0, 10);
      if (dateBounds.start && d < dateBounds.start) return false;
      if (dateBounds.end && d > dateBounds.end) return false;
      return true;
    });
  }, [transactions, dateBounds]);

  const hasData = transactions.length > 0;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-white via-blue-100/85 to-sky-100 dark:from-slate-950 dark:via-blue-950 dark:to-slate-900 p-6">
      {/* Background glows */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/25 blur-3xl dark:bg-blue-600/20" />
      <div className="pointer-events-none absolute right-0 top-1/4 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl dark:bg-indigo-500/15" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl dark:bg-sky-500/10" />

      <div className="relative z-10 space-y-6">

        {/* Page header */}
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-blue-600 dark:text-blue-300">
            Financial Overview
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Buckets
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-white/50">
            See how much each bucket holds and open one to view its transactions.
          </p>
        </div>

        {/* No data state */}
        {!hasData && (
          <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08] py-16 text-center">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/30" />
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-500">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">No data yet</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-white/40">
              Upload a file and activate it on the MySpace tab to see buckets here.
            </p>
          </div>
        )}

        {hasData && (
          <>
            {/* ── Mega Time Filter ── */}
            <MegaTimeFilter
              value={timeRange}
              bounds={dateBounds}
              onChange={handleTimeChange}
            />

            {/* ── Spending Pie Chart ── */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08]">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/30" />
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Expense</h3>
                  <span className="rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-600 dark:text-red-400">Spend Analysis</span>
                </div>
                <SpendingPieChart transactions={filteredTransactions} buckets={buckets} />
              </div>
              <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08]">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/30" />
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Monthly Spend</h3>
                  <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400">By Category</span>
                </div>
                <WeeklySpendBarChart transactions={filteredTransactions} buckets={buckets} />
              </div>
            </div>

            {/* ── Bucket breakdown (expandable) ── */}
            <BucketBreakdown transactions={filteredTransactions} buckets={buckets} />
          </>
        )}
      </div>
    </div>
  );
}