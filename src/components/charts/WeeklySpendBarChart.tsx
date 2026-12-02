import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { Transaction, Bucket } from '../../types';
import { formatCurrency } from '../../lib/dateUtils';

interface WeeklySpendBarChartProps {
  transactions: Transaction[];
  buckets: Bucket[];
}

function getWeekInfo(dateStr: string) {
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = date.getMonth();
  const dayOfMonth = date.getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const weekOfMonth = Math.ceil((dayOfMonth + firstDayOfMonth) / 7);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabel = `${monthNames[month]} '${String(year).slice(-2)}`;
  const weekKey = `${year}-${month.toString().padStart(2, '0')}-W${weekOfMonth}`;
  const weekLabel = `W${weekOfMonth}`;
  return { year, month, monthLabel, weekOfMonth, weekKey, weekLabel };
}

export function WeeklySpendBarChart({ transactions, buckets }: WeeklySpendBarChartProps) {
  const debitTxns = transactions.filter(t => t.debit > 0);

  if (debitTxns.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <p className="text-sm text-slate-400 dark:text-white/30">No spend data for weekly chart</p>
      </div>
    );
  }

  const bucketMap = new Map(buckets.map(b => [b.id, b]));

  const weeklyDataMap = new Map<string, Map<string, number>>();
  const monthOrderMap = new Map<string, number>();

  debitTxns.forEach(t => {
    const { monthLabel, weekKey, weekLabel, year, month } = getWeekInfo(t.date);
    const monthYearKey = `${year}-${month.toString().padStart(2, '0')}`;
    
    if (!monthOrderMap.has(monthYearKey)) {
      monthOrderMap.set(monthYearKey, year * 12 + month);
    }

    const bucketId = t.bucketId ?? '__uncategorized__';
    if (!weeklyDataMap.has(weekKey)) {
      weeklyDataMap.set(weekKey, new Map());
    }
    const weekMap = weeklyDataMap.get(weekKey)!;
    weekMap.set(bucketId, (weekMap.get(bucketId) || 0) + t.debit);
    
    (weekMap as any).__monthLabel = monthLabel;
    (weekMap as any).__weekLabel = weekLabel;
    (weekMap as any).__monthYearKey = monthYearKey;
  });

  const sortedWeekKeys = Array.from(weeklyDataMap.keys()).sort((a, b) => {
    const aData = weeklyDataMap.get(a)!;
    const bData = weeklyDataMap.get(b)!;
    const aOrder = monthOrderMap.get((aData as any).__monthYearKey) || 0;
    const bOrder = monthOrderMap.get((bData as any).__monthYearKey) || 0;
    if (aOrder !== bOrder) return aOrder - bOrder;
    return a.localeCompare(b);
  });

  const activeBucketIds = new Set<string>();
  sortedWeekKeys.forEach(week => {
    weeklyDataMap.get(week)?.forEach((_, bucketId) => activeBucketIds.add(bucketId));
  });

  const bucketColors = new Map<string, string>();
  activeBucketIds.forEach(id => {
    if (id === '__uncategorized__') {
      bucketColors.set(id, '#94a3b8');
    } else {
      bucketColors.set(id, bucketMap.get(id)?.color || '#6366f1');
    }
  });

  const bucketEntries = Array.from(activeBucketIds).map(id => {
    const bucket = bucketMap.get(id);
    return {
      id,
      name: bucket ? `${bucket.emoji} ${bucket.name}` : '📂 Uncategorized',
      color: bucketColors.get(id)!,
    };
  });

  const chartData = sortedWeekKeys.map((weekKey) => {
    const weekMap = weeklyDataMap.get(weekKey)!;
    const monthLabel = (weekMap as any).__monthLabel;
    const weekLabel = (weekMap as any).__weekLabel;
    const entry: Record<string, number | string> = { 
      weekKey, 
      weekLabel, 
      monthLabel,
      displayLabel: `${monthLabel} ${weekLabel}`,
    };
    activeBucketIds.forEach(id => {
      entry[id] = weekMap.get(id) || 0;
    });
    return entry;
  });

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="horizontal" margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" horizontal={false} />
          <XAxis
            type="category"
            dataKey="displayLabel"
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'rgba(148,163,184,0.85)', fontSize: 11 }}
            tickMargin={4}
            interval={0}
          />
          <YAxis
            type="number"
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'rgba(148,163,184,0.85)', fontSize: 11 }}
            tickFormatter={value => {
              if (value >= 100000) return '₹' + (value / 100000).toFixed(value % 100000 === 0 ? 0 : 1) + 'L';
              if (value >= 1000) return '₹' + (value / 1000).toFixed(value % 1000 === 0 ? 0 : 1) + 'k';
              return '₹' + value;
            }}
            domain={[0, 'dataMax + 15%']}
            tickCount={5}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
            }}
            formatter={(value: number, name: string) => [
              formatCurrency(value),
              bucketEntries.find(b => b.id === name)?.name || name,
            ]}
            labelFormatter={(_, payload) => {
              const weekData = payload[0]?.payload;
              return weekData ? `${weekData.monthLabel} ${weekData.weekLabel}` : '';
            }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ color: 'rgba(148,163,184,0.85)', fontSize: 11, paddingTop: 8 }}
            formatter={(v) => <span style={{ color: 'inherit' }}>{v}</span>}
          />
          {bucketEntries.map((bucket) => (
            <Bar
              key={bucket.id}
              dataKey={bucket.id}
              name={bucket.name}
              fill={bucket.color}
              radius={[6, 6, 0, 0]}
              maxBarSize={24}
              stackId="spend"
            >
              {chartData.map((_, idx) => (
                <Cell key={`cell-${bucket.id}-${idx}`} fill={bucket.color} />
              ))}
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}