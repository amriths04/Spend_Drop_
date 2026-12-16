import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import type { Transaction, Bucket } from '../../types';
import { formatCurrency } from '../../lib/dateUtils';

interface SpendingPieChartProps {
  transactions: Transaction[];
  buckets: Bucket[];
}

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const { name, value, payload: p } = payload[0];
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md pointer-events-none dark:border-white/10 dark:bg-slate-900/95">
      <p className="mb-1 text-xs font-semibold text-slate-900 dark:text-white">{name}</p>
      <p className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(value)}</p>
      <p className="text-xs text-slate-500 dark:text-white/40">{p.pct?.toFixed(1)}% of total spend</p>
    </div>
  );
};

const renderCustomLabel = ({
  cx, cy, midAngle, innerRadius, outerRadius, percent,
}: any) => {
  if (percent < 0.05) return null; // hide tiny slices
  const RADIAN = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      style={{ fontSize: 11, fontWeight: 700, textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}
    >
      {(percent * 100).toFixed(0)}%
    </text>
  );
};

export const SpendingPieChart = React.memo(function SpendingPieChart({ transactions, buckets }: SpendingPieChartProps) {
  const totalDebit = React.useMemo(() => transactions.reduce((s, t) => s + t.debit, 0), [transactions]);

  const bucketData = React.useMemo(() => {
    const data = buckets.map(bucket => {
      const txs = transactions.filter(t => t.bucketId === bucket.id);
      const total = txs.reduce((s, t) => s + t.debit, 0);
      return {
        name: `${bucket.emoji} ${bucket.name}`,
        value: total,
        color: bucket.color,
        pct: totalDebit > 0 ? (total / totalDebit) * 100 : 0,
      };
    }).filter(d => d.value > 0);

    // Uncategorized debit
    const uncatDebit = transactions.filter(t => t.bucketId === null).reduce((s, t) => s + t.debit, 0);
    if (uncatDebit > 0) {
      data.push({
        name: '📂 Uncategorized',
        value: uncatDebit,
        color: '#94a3b8',
        pct: totalDebit > 0 ? (uncatDebit / totalDebit) * 100 : 0,
      });
    }

    return data;
  }, [transactions, buckets, totalDebit]);

  if (bucketData.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center">
        <p className="text-sm text-slate-400 dark:text-white/30">No spend data to display</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <PieChart>
        <Pie
          data={bucketData}
          cx="50%"
          cy="45%"
          innerRadius={60}
          outerRadius={110}
          paddingAngle={2}
          dataKey="value"
          labelLine={false}
          label={renderCustomLabel}
        >
          {bucketData.map((entry, i) => (
            <Cell
              key={`cell-${i}`}
              fill={entry.color}
              stroke="rgba(0,0,0,0.15)"
              strokeWidth={1}
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} isAnimationActive={false} />
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ color: 'rgba(148,163,184,0.85)', fontSize: 12, paddingTop: 8 }}
          formatter={(v) => <span style={{ color: 'inherit' }}>{v}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
});
