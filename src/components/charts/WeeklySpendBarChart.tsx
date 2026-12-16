import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Customized,
} from 'recharts';
import type { Transaction, Bucket } from '../../types';
import { formatCurrency } from '../../lib/dateUtils';
import React, { useEffect, useRef, useState } from 'react';

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  bucketEntries: { id: string; name: string; color: string }[];
}

function CustomTooltip({ active, payload, bucketEntries }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const weekData = payload[0]?.payload;
  const header = weekData ? `${weekData.monthLabel} ${weekData.weekLabel}` : '';
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 shadow-lg backdrop-blur-md dark:border-white/10 dark:bg-slate-900/95">
      <p className="mb-1.5 text-xs font-semibold text-slate-900 dark:text-white">{header}</p>
      <div className="space-y-1">
        {payload.map((item) => {
          const name = bucketEntries.find(b => b.id === item.name)?.name || item.name;
          return (
            <div key={item.name} className="flex items-center justify-between gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                {name}
              </span>
              <span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(item.value)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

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

export const WeeklySpendBarChart = React.memo(function WeeklySpendBarChart({ transactions, buckets }: WeeklySpendBarChartProps) {
  const debitTxns = React.useMemo(() => transactions.filter(t => t.debit > 0), [transactions]);

  if (debitTxns.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <p className="text-sm text-slate-400 dark:text-white/30">No spend data for weekly chart</p>
      </div>
    );
  }

  const bucketMap = React.useMemo(() => new Map(buckets.map(b => [b.id, b])), [buckets]);

  const { weeklyDataMap, monthOrderMap } = React.useMemo(() => {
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
    return { weeklyDataMap, monthOrderMap };
  }, [debitTxns]);

  const sortedWeekKeys = React.useMemo(() => Array.from(weeklyDataMap.keys()).sort((a, b) => {
    const aData = weeklyDataMap.get(a)!;
    const bData = weeklyDataMap.get(b)!;
    const aOrder = monthOrderMap.get((aData as any).__monthYearKey) || 0;
    const bOrder = monthOrderMap.get((bData as any).__monthYearKey) || 0;
    if (aOrder !== bOrder) return aOrder - bOrder;
    return a.localeCompare(b);
  }), [weeklyDataMap, monthOrderMap]);

  const activeBucketIds = React.useMemo(() => {
    const ids = new Set<string>();
    sortedWeekKeys.forEach(week => {
      weeklyDataMap.get(week)?.forEach((_, bucketId) => ids.add(bucketId));
    });
    return ids;
  }, [sortedWeekKeys, weeklyDataMap]);

  const bucketColors = React.useMemo(() => {
    const colors = new Map<string, string>();
    activeBucketIds.forEach(id => {
      if (id === '__uncategorized__') {
        colors.set(id, '#94a3b8');
      } else {
        colors.set(id, bucketMap.get(id)?.color || '#6366f1');
      }
    });
    return colors;
  }, [activeBucketIds, bucketMap]);

  const bucketEntries = React.useMemo(() => Array.from(activeBucketIds).map(id => {
    const bucket = bucketMap.get(id);
    return {
      id,
      name: bucket ? `${bucket.emoji} ${bucket.name}` : '📂 Uncategorized',
      color: bucketColors.get(id)!,
    };
  }), [activeBucketIds, bucketMap, bucketColors]);

  const chartData = React.useMemo(() => sortedWeekKeys.map((weekKey) => {
    const weekMap = weeklyDataMap.get(weekKey)!;
    const monthLabel = (weekMap as any).__monthLabel;
    const weekLabel = (weekMap as any).__weekLabel;
    const entry: Record<string, number | string> = {
      id: `${monthLabel} ${weekLabel}`,
      weekKey,
      weekLabel,
      monthLabel,
      displayLabel: weekLabel,
    };
    activeBucketIds.forEach(id => {
      entry[id] = weekMap.get(id) || 0;
    });
    return entry;
  }), [sortedWeekKeys, weeklyDataMap, activeBucketIds]);

  const monthGroups = React.useMemo(() => chartData.reduce<{ monthLabel: string; startIndex: number; endIndex: number }[]>((acc, entry, i) => {
    const last = acc[acc.length - 1];
    if (last && last.monthLabel === entry.monthLabel) {
      last.endIndex = i;
    } else {
      acc.push({ monthLabel: entry.monthLabel as string, startIndex: i, endIndex: i });
    }
    return acc;
  }, []), [chartData]);

  const totals = React.useMemo(() => chartData.map(d => bucketEntries.reduce((s, b) => s + (Number(d[b.id]) || 0), 0)), [chartData, bucketEntries]);
  const rawMax = React.useMemo(() => Math.max(1, ...totals), [totals]);
  const rough = React.useMemo(() => rawMax / 4, [rawMax]);
  const pow = React.useMemo(() => Math.pow(10, Math.floor(Math.log10(rough))), [rough]);
  const n = React.useMemo(() => rough / pow, [rough, pow]);
  const niceN = React.useMemo(() => n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10, [n]);
  const tickStep = React.useMemo(() => niceN * pow, [niceN, pow]);
  const niceMax = React.useMemo(() => tickStep * 4, [tickStep]);
  const yTicks = React.useMemo(() => [0, tickStep, tickStep * 2, tickStep * 3, niceMax], [tickStep, niceMax]);

  const renderMonthDividers = (props: any) => {
    const { offset } = props;
    if (!offset || !offset.width) return null;
    const bandWidth = offset.width / chartData.length;
    const plotBottom = offset.top + offset.height;
    return (
      <g>
        {monthGroups.map((g, gi) => (
          g.startIndex > 0 && (
            <line
              key={gi}
              x1={offset.left + g.startIndex * bandWidth}
              x2={offset.left + g.startIndex * bandWidth}
              y1={offset.top}
              y2={plotBottom}
              stroke="currentColor"
              strokeOpacity={0.15}
              strokeWidth={1}
              strokeDasharray="4 4"
              className="text-slate-500 dark:text-slate-400"
            />
          )
        ))}
      </g>
    );
  };

  const [containerWidth, setContainerWidth] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const measure = () => setContainerWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) setContainerWidth(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const Y_AXIS_WIDTH = 44;
  const MARGIN_LEFT = 4;
  const MARGIN_RIGHT = 12;
  const PLOT_LEFT = MARGIN_LEFT + Y_AXIS_WIDTH;

  const renderMonthBar = React.useMemo(() => {
    if (!containerWidth || monthGroups.length === 0) return null;
    const plotWidth = containerWidth - MARGIN_LEFT - MARGIN_RIGHT - Y_AXIS_WIDTH;
    const bandWidth = plotWidth / Math.max(1, chartData.length);
    const leftPadding = PLOT_LEFT;
    return (
      <div className="absolute inset-x-0 bottom-0 h-[52px] pointer-events-none">
        {monthGroups.map((g, gi) => {
          const x1 = leftPadding + g.startIndex * bandWidth + 3;
          const x2 = leftPadding + (g.endIndex + 1) * bandWidth - 3;
          return (
            <div key={gi} className="absolute" style={{ left: x1, width: Math.max(1, x2 - x1), top: 4 }}>
              <div className="absolute left-0 top-0 w-[1.5px] h-[6px] bg-slate-300 dark:bg-slate-600" />
              <div className="absolute right-0 top-0 w-[1.5px] h-[6px] bg-slate-300 dark:bg-slate-600" />
              <div className="absolute top-[6px] left-0 right-0 h-[1.5px] bg-slate-300 dark:bg-slate-600" />
              <div className="absolute top-[16px] left-1/2 -translate-x-1/2 text-[11px] font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                {g.monthLabel}
              </div>
            </div>
          );
        })}
      </div>
    );
  }, [containerWidth, monthGroups, chartData]);

  return (
    <div ref={wrapperRef} className="relative w-full" style={{ height: 384 }}>
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {bucketEntries.map((bucket) => (
          <span key={bucket.id} className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: bucket.color }} />
            {bucket.name}
          </span>
        ))}
      </div>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="horizontal" margin={{ top: 16, right: 12, left: 4, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" horizontal={false} />
            <XAxis
              type="category"
              dataKey="id"
              axisLine={false}
              tickLine={false}
              tickMargin={6}
              interval={0}
              tick={{ fill: '#94a3b8', fontSize: 10 }}
              tickFormatter={(value: string) => value.split(' ').pop() ?? value}
            />
            <YAxis
              type="number"
              axisLine={false}
              tickLine={false}
              width={Y_AXIS_WIDTH}
              tick={{ fill: 'rgba(148,163,184,0.85)', fontSize: 11 }}
              tickFormatter={value => {
                if (value >= 100000) return '₹' + (value / 100000).toFixed(value % 100000 === 0 ? 0 : 1) + 'L';
                if (value >= 1000) return '₹' + (value / 1000).toFixed(value % 1000 === 0 ? 0 : 1) + 'k';
                return '₹' + value;
              }}
              domain={[0, niceMax]}
              ticks={yTicks}
            />
            <Customized component={renderMonthDividers} />
            <Tooltip
              cursor={{ fill: 'rgba(148,163,184,0.15)' }}
              content={<CustomTooltip bucketEntries={bucketEntries} />}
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
      {renderMonthBar}
    </div>
  );
});
