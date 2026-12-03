import type { Transaction } from '../../types';
import { formatCurrency } from '../../lib/dateUtils';

interface SummaryCardsProps {
  transactions: Transaction[];
}

interface CardProps {
  label: string;
  subLabel: string;
  value: string;
  icon: React.ReactNode;
  glowColor: string;
  iconBg: string;
  valueColor: string;
}

function StatCard({ label, subLabel, value, icon, glowColor, iconBg, valueColor }: CardProps) {
  return (
    <div className={`group relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:bg-white/[0.08]`}>
      <div className={`absolute -right-8 -top-8 h-24 w-24 rounded-full blur-2xl transition-all ${glowColor}`} />
      <div className="relative">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-medium text-slate-600 dark:text-white/60">{label}</p>
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>
            {icon}
          </div>
        </div>
        <p className={`text-2xl font-bold tracking-tight ${valueColor}`}>{value}</p>
        <p className="mt-2 text-xs text-slate-500 dark:text-white/40">{subLabel}</p>
      </div>
    </div>
  );
}

export function SummaryCards({ transactions }: SummaryCardsProps) {
  const totalDebit = transactions.reduce((s, t) => s + t.debit, 0);
  const totalCredit = transactions.reduce((s, t) => s + t.credit, 0);
  const net = totalCredit - totalDebit;
  const count = transactions.length;

  const creditTxCount = transactions.filter(t => t.credit > 0).length;
  const debitTxCount = transactions.filter(t => t.debit > 0).length;

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <StatCard
        label="Total Debit"
        subLabel={`${debitTxCount} expense transactions`}
        value={formatCurrency(totalDebit)}
        glowColor="bg-red-500/10 group-hover:bg-red-500/20 dark:bg-red-500/10"
        iconBg="border border-red-400/20 bg-red-400/10"
        valueColor="text-red-600 dark:text-red-400"
        icon={<span className="text-lg text-red-400">↓</span>}
      />
      <StatCard
        label="Total Credit"
        subLabel={`${creditTxCount} income transactions`}
        value={formatCurrency(totalCredit)}
        glowColor="bg-emerald-500/10 group-hover:bg-emerald-500/20 dark:bg-emerald-500/10"
        iconBg="border border-emerald-400/20 bg-emerald-400/10"
        valueColor="text-emerald-600 dark:text-emerald-400"
        icon={<span className="text-lg text-emerald-400">↑</span>}
      />
      <StatCard
        label="Net Balance"
        subLabel="Credit minus Debit"
        value={formatCurrency(net)}
        glowColor={`${net >= 0 ? 'bg-emerald-500/10 group-hover:bg-emerald-500/20' : 'bg-red-500/10 group-hover:bg-red-500/20'}`}
        iconBg={`border ${net >= 0 ? 'border-emerald-400/20 bg-emerald-400/10' : 'border-red-400/20 bg-red-400/10'}`}
        valueColor={net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}
        icon={<span className={`text-lg ${net >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{net >= 0 ? '↗' : '↘'}</span>}
      />
      <StatCard
        label="Transactions"
        subLabel="Total entries loaded"
        value={String(count)}
        glowColor="bg-purple-500/10 group-hover:bg-purple-500/20 dark:bg-purple-500/10"
        iconBg="border border-purple-400/20 bg-purple-400/10"
        valueColor="text-slate-900 dark:text-white"
        icon={<span className="text-lg text-purple-400">#</span>}
      />
    </div>
  );
}
