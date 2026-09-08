import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { Transaction } from '../../types';
import { formatCurrency } from '../../lib/dateUtils';

interface BarChartProps {
  transactions: Transaction[];
}

export function SpendingBarChart({ transactions }: BarChartProps) {
  const monthlyData = new Map<string, number>();

  transactions.forEach(tx => {
    const month = tx.date.slice(0, 7);
    const current = monthlyData.get(month) || 0;
    monthlyData.set(month, current + tx.debit);
  });

  const data = Array.from(monthlyData.entries())
    .map(([month, total]) => ({ month, total }))
    .sort((a, b) => a.month.localeCompare(b.month));

  if (data.length === 0) {
    return <p className="text-center text-gray-500 py-8">No data to display</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" />
        <XAxis dataKey="month" stroke="#f1f5f9" tick={{ fill: '#f1f5f9', fontSize: 12 }} />
        <YAxis tickFormatter={(value) => `₹${value / 1000}k`} stroke="#f1f5f9" tick={{ fill: '#f1f5f9', fontSize: 12 }} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            borderColor: 'rgba(148, 163, 184, 0.2)',
            color: '#f1f5f9',
          }}
          itemStyle={{ color: '#f1f5f9' }}
          formatter={(value) => formatCurrency(value as number)}
        />
        <Bar dataKey="total" fill="#3b82f6" />
      </BarChart>
    </ResponsiveContainer>
  );
}
