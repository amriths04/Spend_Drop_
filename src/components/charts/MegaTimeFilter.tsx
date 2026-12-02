import { useState } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, subMonths } from 'date-fns';

export type TimeRange =
  | 'all'
  | 'this-week'
  | 'this-month'
  | 'last-month'
  | 'last-3-months'
  | 'last-6-months'
  | 'custom';

export interface DateBounds {
  start: string | null;
  end: string | null;
}

function computeRange(range: TimeRange): DateBounds {
  const now = new Date();
  switch (range) {
    case 'this-week':
      return {
        start: format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
        end: format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
      };
    case 'this-month':
      return {
        start: format(startOfMonth(now), 'yyyy-MM-dd'),
        end: format(endOfMonth(now), 'yyyy-MM-dd'),
      };
    case 'last-month': {
      const lm = subMonths(now, 1);
      return {
        start: format(startOfMonth(lm), 'yyyy-MM-dd'),
        end: format(endOfMonth(lm), 'yyyy-MM-dd'),
      };
    }
    case 'last-3-months':
      return {
        start: format(startOfMonth(subMonths(now, 2)), 'yyyy-MM-dd'),
        end: format(endOfMonth(now), 'yyyy-MM-dd'),
      };
    case 'last-6-months':
      return {
        start: format(startOfMonth(subMonths(now, 5)), 'yyyy-MM-dd'),
        end: format(endOfMonth(now), 'yyyy-MM-dd'),
      };
    default:
      return { start: null, end: null };
  }
}

const PRESETS: { label: string; value: TimeRange }[] = [
  { label: 'All Time', value: 'all' },
  { label: 'This Week', value: 'this-week' },
  { label: 'This Month', value: 'this-month' },
  { label: 'Last Month', value: 'last-month' },
  { label: 'Last 3 Months', value: 'last-3-months' },
  { label: 'Last 6 Months', value: 'last-6-months' },
  { label: 'Custom', value: 'custom' },
];

interface MegaTimeFilterProps {
  value: TimeRange;
  bounds: DateBounds;
  onChange: (range: TimeRange, bounds: DateBounds) => void;
}

export function MegaTimeFilter({ value, bounds, onChange }: MegaTimeFilterProps) {
  const [customStart, setCustomStart] = useState(bounds.start ?? '');
  const [customEnd, setCustomEnd] = useState(bounds.end ?? '');

  const handlePreset = (range: TimeRange) => {
    if (range === 'custom') {
      onChange('custom', { start: customStart || null, end: customEnd || null });
    } else {
      onChange(range, computeRange(range));
    }
  };

  const handleCustomApply = () => {
    onChange('custom', { start: customStart || null, end: customEnd || null });
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-4 shadow-xl shadow-blue-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08]">
      {/* Glass top highlight */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/30" />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        {/* Label */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500 dark:text-indigo-400">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-white/50">
            Time Period
          </span>
        </div>

        {/* Preset pills */}
        <div className="flex flex-1 flex-wrap gap-1.5">
          {PRESETS.map(p => (
            <button
              key={p.value}
              onClick={() => handlePreset(p.value)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all duration-150 ${
                value === p.value
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30'
                  : 'bg-black/5 text-slate-700 hover:bg-black/10 dark:bg-white/10 dark:text-white/80 dark:hover:bg-white/20'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Summary badge */}
        {value !== 'custom' && (
          <div className="shrink-0 rounded-lg border border-black/5 bg-black/5 px-3 py-1 text-xs text-slate-600 dark:border-white/10 dark:bg-white/10 dark:text-white/60">
            {bounds.start && bounds.end
              ? `${bounds.start} → ${bounds.end}`
              : 'All transactions'}
          </div>
        )}
      </div>

      {/* Custom date range row */}
      {value === 'custom' && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-black/5 pt-3 dark:border-white/10">
          <span className="text-xs text-slate-500 dark:text-white/50">From</span>
          <input
            type="date"
            value={customStart}
            onChange={e => setCustomStart(e.target.value)}
            className="rounded-lg border border-black/10 bg-white/80 px-2 py-1 text-xs text-slate-900 backdrop-blur-md dark:border-white/10 dark:bg-white/10 dark:text-white"
          />
          <span className="text-xs text-slate-500 dark:text-white/50">to</span>
          <input
            type="date"
            value={customEnd}
            onChange={e => setCustomEnd(e.target.value)}
            className="rounded-lg border border-black/10 bg-white/80 px-2 py-1 text-xs text-slate-900 backdrop-blur-md dark:border-white/10 dark:bg-white/10 dark:text-white"
          />
          <button
            onClick={handleCustomApply}
            className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white shadow-md shadow-indigo-500/30 hover:bg-indigo-500 transition-colors"
          >
            Apply
          </button>
          {bounds.start && bounds.end && (
            <span className="text-xs text-slate-500 dark:text-white/50">
              {bounds.start} → {bounds.end}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
