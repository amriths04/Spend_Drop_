import type { Transaction, Bucket } from '../../types';
import { SpendingPieChart } from './PieChart';
import { SpendingBarChart } from './BarChart';
import { formatCurrency } from '../../lib/dateUtils';

interface SpendingOverviewProps {
  transactions: Transaction[];
  buckets: Bucket[];
}

export function SpendingOverview({
  transactions,
  buckets,
}: SpendingOverviewProps) {
  const totalDebit = transactions.reduce(
    (sum, t) => sum + t.debit,
    0
  );

  const totalCredit = transactions.reduce(
    (sum, t) => sum + t.credit,
    0
  );

  const net = totalCredit - totalDebit;

  return (
    <div className="relative min-h-screen overflow-x-hidden
      bg-gradient-to-br from-white via-blue-100/85 to-sky-100
      dark:from-slate-950 dark:via-blue-950 dark:to-slate-900
      p-6">

      {/* Background glow effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/25 blur-3xl dark:bg-blue-600/20" />

      <div className="pointer-events-none absolute right-0 top-1/4 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl dark:bg-indigo-500/15" />

      <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl dark:bg-sky-500/10" />

      {/* Content */}
      <div className="relative z-10 space-y-6">

        {/* Header */}
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-blue-600 dark:text-blue-300">
            Financial Overview
          </p>

          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Spending Overview
          </h2>

          <p className="mt-1 text-sm text-slate-600 dark:text-white/50">
            Analyze your income, expenses and spending patterns.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {/* Total Debit */}
          <div className="group relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:bg-white/[0.08]">

            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-red-500/10 blur-2xl transition-all group-hover:bg-red-500/20 dark:bg-red-500/10" />

            <div className="relative">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-white/60">
                  Total Debit
                </p>

                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-400/20 bg-red-400/10">
                  <span className="text-lg text-red-400">↓</span>
                </div>
              </div>

              <p className="text-2xl font-bold tracking-tight text-red-600 dark:text-red-400">
                {formatCurrency(totalDebit)}
              </p>

              <p className="mt-2 text-xs text-slate-500 dark:text-white/40">
                Total money spent
              </p>
            </div>
          </div>

          {/* Total Credit */}
          <div className="group relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:bg-white/[0.08]">

            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-emerald-500/10 blur-2xl transition-all group-hover:bg-emerald-500/20 dark:bg-emerald-500/10" />

            <div className="relative">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-white/60">
                  Total Credit
                </p>

                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10">
                  <span className="text-lg text-emerald-400">↑</span>
                </div>
              </div>

              <p className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                {formatCurrency(totalCredit)}
              </p>

              <p className="mt-2 text-xs text-slate-500 dark:text-white/40">
                Total money received
              </p>
            </div>
          </div>

          {/* Net */}
          <div className="group relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:bg-white/[0.08]">

            <div
              className={`absolute -right-8 -top-8 h-24 w-24 rounded-full blur-2xl transition-all ${
                net >= 0
                  ? 'bg-emerald-500/10 group-hover:bg-emerald-500/20'
                  : 'bg-red-500/10 group-hover:bg-red-500/20'
              }`}
            />

            <div className="relative">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-white/60">
                  Net
                </p>

                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                    net >= 0
                      ? 'border-emerald-400/20 bg-emerald-400/10'
                      : 'border-red-400/20 bg-red-400/10'
                  }`}
                >
                  <span
                    className={`text-lg ${
                      net >= 0
                        ? 'text-emerald-400'
                        : 'text-red-400'
                    }`}
                  >
                    {net >= 0 ? '↗' : '↘'}
                  </span>
                </div>
              </div>

              <p
                className={`text-2xl font-bold tracking-tight ${
                  net >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {formatCurrency(net)}
              </p>

              <p className="mt-2 text-xs text-slate-500 dark:text-white/40">
                Credit minus debit
              </p>
            </div>
          </div>

          {/* Transactions */}
          <div className="group relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:bg-white/[0.08]">

            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-purple-500/10 blur-2xl transition-all group-hover:bg-purple-500/20 dark:bg-purple-500/10" />

            <div className="relative">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-white/60">
                  Transactions
                </p>

                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-400/10">
                  <span className="text-lg text-purple-400">#</span>
                </div>
              </div>

              <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {transactions.length}
              </p>

              <p className="mt-2 text-xs text-slate-500 dark:text-white/40">
                Total transactions
              </p>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

          {/* Spending by Bucket */}
          <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl before:absolute before:inset-0 before:rounded-2xl before:shadow-[inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-1px_0_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-white/[0.08] dark:before:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(0,0,0,0.15)]">

            {/* Glass highlight */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/40" />

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  Spending by Bucket
                </h3>

                <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
                  Where your money is going
                </p>
              </div>

              <div className="rounded-xl border border-black/5 bg-black/5 px-3 py-1.5 text-xs text-slate-600 backdrop-blur-md dark:border-white/10 dark:bg-white/10 dark:text-white/60">
                Categories
              </div>
            </div>

            <div className="min-h-[320px]">
              <SpendingPieChart
                transactions={transactions}
                buckets={buckets}
              />
            </div>
          </div>

          {/* Monthly Spending */}
          <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl before:absolute before:inset-0 before:rounded-2xl before:shadow-[inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-1px_0_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-white/[0.08] dark:before:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(0,0,0,0.15)]">

            {/* Glass highlight */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/40" />

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  Monthly Spending
                </h3>

                <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
                  Track your spending over time
                </p>
              </div>

              <div className="rounded-xl border border-black/5 bg-black/5 px-3 py-1.5 text-xs text-slate-600 backdrop-blur-md dark:border-white/10 dark:bg-white/10 dark:text-white/60">
                Monthly
              </div>
            </div>

            <div className="min-h-[320px]">
              <SpendingBarChart
                transactions={transactions}
              />
            </div>
          </div>
        </div>

        {/* Bottom Glass Summary */}
        <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl before:absolute before:inset-0 before:rounded-2xl before:shadow-[inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-1px_0_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-white/[0.08] dark:before:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),inset_0_-1px_0_rgba(0,0,0,0.15)]">

          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/20" />

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>
              <p className="text-sm font-medium text-slate-600 dark:text-white/60">
                Financial Snapshot
              </p>

              <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
                Based on {transactions.length} transactions
              </p>
            </div>

            <div className="flex items-center gap-6">

              <div>
                <p className="text-xs text-slate-500 dark:text-white/40">
                  Income
                </p>

                <p className="mt-1 font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(totalCredit)}
                </p>
              </div>

              <div className="h-8 w-px bg-black/10 dark:bg-white/10" />

              <div>
                <p className="text-xs text-slate-500 dark:text-white/40">
                  Expenses
                </p>

                <p className="mt-1 font-semibold text-red-600 dark:text-red-400">
                  {formatCurrency(totalDebit)}
                </p>
              </div>

              <div className="h-8 w-px bg-black/10 dark:bg-white/10" />

              <div>
                <p className="text-xs text-slate-500 dark:text-white/40">
                  Balance
                </p>

                <p
                  className={`mt-1 font-semibold ${
                    net >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {formatCurrency(net)}
                </p>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}