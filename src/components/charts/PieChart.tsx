import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import type { Transaction, Bucket } from '../../types';
import { formatCurrency } from '../../lib/dateUtils';

interface PieChartProps {
  transactions: Transaction[];
  buckets: Bucket[];
}

export function SpendingPieChart({ transactions, buckets }: PieChartProps) {
  const data = buckets.map(bucket => {
    const bucketTxs = transactions.filter(t => t.bucketId === bucket.id);
    const total = bucketTxs.reduce((sum, t) => sum + t.debit, 0);
    return {
      name: `${bucket.emoji} ${bucket.name}`,
      value: total,
      color: bucket.color,
    };
  }).filter(d => d.value > 0);

  if (data.length === 0) {
    return <p className="text-center text-gray-500 py-8">No data to display</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent, x, y }) => (
            <text
              x={x}
              y={y}
              fill="#ffffff"
              textAnchor="middle"
              dominantBaseline="central"
              style={{ fontSize: 12, fontWeight: 600 }}
            >
              {name} {((percent ?? 0) * 100).toFixed(0)}%
            </text>
          )}
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            borderColor: 'rgba(148, 163, 184, 0.2)',
            color: '#f1f5f9',
          }}
          itemStyle={{ color: '#f1f5f9' }}
          formatter={(value) => formatCurrency(value as number)}
        />
        <Legend
          wrapperStyle={{ color: '#f1f5f9' }}
          itemStyle={{ color: '#f1f5f9' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
