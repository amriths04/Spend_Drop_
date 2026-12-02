import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { Transaction } from '../../types';
import { formatCurrency } from '../../lib/dateUtils';

interface CreditDebitBarChartProps {
  transactions: Transaction[];
}

export function CreditDebitBarChart({ transactions }: CreditDebitBarChartProps) {
  // Build monthly grouped data
  const monthMap = new Map<string, { credit: number; debit: number }>();

  transactions.forEach(tx => {
    const month = tx.date.slice(0, 7); // YYYY-MM
    const existing = monthMap.get(month) ?? { credit: 0, debit: 0 };
    monthMap.set(month, {
      credit: existing.credit + tx.credit,
      debit: existing.debit + tx.debit,
    });
  });

  const data = Array.from(monthMap.entries())
    .map(([month, vals]) => ({
      month,
      label: new Date(month + '-01').toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
      credit: vals.credit,
      debit: vals.debit,
    }))
    .sort((a, b) => a.month.localeCompare(b.month));

  if (data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center">
        <p className="text-sm text-slate-400 dark:text-white/30">No transaction data for this period</p>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="rounded-xl border border-white/10 bg-slate-900/95 px-4 py-3 shadow-xl backdrop-blur-xl">
        <p className="mb-2 text-xs font-semibold text-white/60">{label}</p>
        {payload.map((entry: any) => (
          <p key={entry.dataKey} className="text-sm font-bold" style={{ color: entry.fill }}>
            {entry.dataKey === 'credit' ? '↑ Credit' : '↓ Debit'}: {formatCurrency(entry.value)}
          </p>
        ))}
      </div>
    );
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} barCategoryGap="30%" barGap={3}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" vertical={false} />
        <XAxis
          dataKey="label"
          stroke="transparent"
          tick={{ fill: 'rgba(148,163,184,0.7)', fontSize: 11 }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tickFormatter={v => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`}
          stroke="transparent"
          tick={{ fill: 'rgba(148,163,184,0.7)', fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          width={55}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
        <Legend
          wrapperStyle={{ color: 'rgba(148,163,184,0.8)', fontSize: 12 }}
          formatter={(v) => v === 'credit' ? '↑ Credit' : '↓ Debit'}
        />
        <Bar dataKey="credit" fill="#10b981" radius={[4, 4, 0, 0]} name="credit" />
        <Bar dataKey="debit" fill="#f43f5e" radius={[4, 4, 0, 0]} name="debit" />
      </BarChart>
    </ResponsiveContainer>
  );
}
