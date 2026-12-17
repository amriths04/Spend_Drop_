import { useState, useMemo, useEffect } from 'react';
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, addMonths, subMonths, isSameMonth, isToday,
} from 'date-fns';
import { useTransactionStore } from '../stores/transactionStore';
import { useBucketStore } from '../stores/bucketStore';
import { useGroupedDaysStore } from '../stores/groupedDaysStore';
import { Modal } from './shared/Modal';
import { useAutoCloseOnRouteChange } from '../hooks/useAutoCloseOnRouteChange';

const inrFormatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export function CalendarView() {
  const transactions = useTransactionStore(s => s.transactions);
  const { buckets } = useBucketStore();
  const { loadGroupedDays, isGrouped, toggleGrouped, autoMarkGrouped } = useGroupedDaysStore();
  const [month, setMonth] = useState(new Date());
  const [selected, setSelected] = useState<Date | null>(null);

  const bucketColorById = useMemo(() => new Map(buckets.map(b => [b.id, b.color])), [buckets]);

  useEffect(() => {
    loadGroupedDays();
  }, [loadGroupedDays]);

  const byDate = useMemo(() => {
    const map: Record<string, typeof transactions> = {};
    for (const t of transactions) {
      (map[t.date] ??= []).push(t);
    }
    return map;
  }, [transactions]);

  const netByDate = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of transactions) {
      map[t.date] = (map[t.date] ?? 0) + (t.credit - t.debit);
    }
    return map;
  }, [transactions]);

  useEffect(() => {
    for (const [date, txs] of Object.entries(byDate)) {
      const allCategorized = txs.length > 0 && txs.every(t => t.bucketId !== null);
      if (allCategorized) {
        autoMarkGrouped(date, allCategorized);
      }
    }
  }, [byDate, autoMarkGrouped]);

  useAutoCloseOnRouteChange(!!selected, () => setSelected(null));

  const gridDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(month));
    const end = endOfWeek(endOfMonth(month));
    return eachDayOfInterval({ start, end });
  }, [month]);

  const fmt = (n: number) => inrFormatter.format(Math.abs(n));

  const selectedTx = selected ? (byDate[format(selected, 'yyyy-MM-dd')] ?? []) : [];

  const handleToggleGrouped = (e: React.MouseEvent, date: string) => {
    e.stopPropagation();
    toggleGrouped(date);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:px-6 sm:py-8 min-w-0 relative">
      {/* Background glow effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/25 blur-3xl dark:bg-blue-600/20 hidden sm:block" />
      <div className="pointer-events-none absolute right-0 top-1/4 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl dark:bg-indigo-500/10 hidden sm:block" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl dark:bg-purple-500/10 hidden sm:block" />
      <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/[0.80] dark:bg-white/[0.08] backdrop-blur-xl p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4 min-w-0">
          <button onClick={() => setMonth(m => subMonths(m, 1))} className="px-3 py-1.5 rounded border border-black/10 dark:border-white/10 text-slate-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/10">‹</button>
          <div className="text-center">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">{format(month, 'MMMM yyyy')}</h2>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setMonth(new Date())} className="px-3 py-1.5 rounded border border-black/10 dark:border-white/10 text-slate-900 dark:text-white text-sm hover:bg-black/5 dark:hover:bg-white/10">Today</button>
            <button onClick={() => setMonth(m => addMonths(m, 1))} className="px-3 py-1.5 rounded border border-black/10 dark:border-white/10 text-slate-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/10">›</button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
            <div key={d} className="text-center text-xs font-semibold text-slate-500 dark:text-white/50">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
          {gridDays.map(day => {
            const key = format(day, 'yyyy-MM-dd');
            const net = netByDate[key];
            const inMonth = isSameMonth(day, month);
            const today = isToday(day);
            const dayGrouped = isGrouped(key);
            const dayTxns = byDate[key];
            return (
              <div key={key} className="relative min-w-0">
                <button
                  onClick={() => setSelected(day)}
                  className={`min-h-[76px] sm:min-h-[96px] rounded-xl border border-black/10 dark:border-white/10 bg-white/[0.70] dark:bg-white/[0.08] hover:bg-white/90 dark:hover:bg-white/[0.08] p-1.5 sm:p-2 text-left min-w-0 w-full flex flex-col ${!inMonth ? 'opacity-40' : ''} ${today ? 'ring-2 ring-indigo-500' : ''} ${dayGrouped ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50/50 dark:bg-emerald-900/20' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white">{format(day, 'd')}</div>
                    {dayGrouped && (
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">✓</span>
                    )}
                  </div>
                  {dayTxns && inMonth && dayTxns.length > 0 && (
                    <div className="flex-1 max-h-[100px] overflow-y-auto px-0.5 mb-1 space-y-0.5">
                      {dayTxns.map(tx => {
                        const color = tx.bucketId ? bucketColorById.get(tx.bucketId) : undefined;
                        const dotColor = color ?? '#9ca3af';
                        return (
                          <div key={tx.id} className="flex items-center gap-1.5 px-1 py-0.5 text-[10px]">
                            <div className="w-1.5 h-1.5 rounded-full border border-black/10 dark:border-white/10" style={{ backgroundColor: dotColor }} />
                            <span className="truncate min-w-0 text-slate-600 dark:text-white/60" title={tx.rawDescription ?? tx.description}>{tx.description}</span>
                            <span className={`ml-auto tabular-nums ${tx.credit >= tx.debit ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                              {tx.credit >= tx.debit ? '+' : '-'}{fmt(tx.credit - tx.debit || tx.debit - tx.credit)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {net !== undefined && inMonth && (
                    <div className={`text-[10px] sm:text-xs tabular-nums ${net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {net >= 0 ? '+' : '-'}{fmt(net)}
                    </div>
                  )}
                  {!dayTxns || dayTxns.length === 0 ? (
                    <div className="text-[10px] text-slate-400 dark:text-white/30">—</div>
                  ) : null}
                </button>
                {dayTxns && inMonth && (
                  <button
                    onClick={(e) => handleToggleGrouped(e, key)}
                    className={`absolute bottom-1 right-1 p-1 rounded transition-colors ${dayGrouped
                      ? 'bg-emerald-500 text-white'
                      : 'bg-white/[0.70] dark:bg-white/[0.08] hover:bg-white/90 dark:hover:bg-white/[0.08] text-slate-500'}`}
                    title={dayGrouped ? 'Ungroup day' : 'Group day'}
                  >
                    {dayGrouped ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {selected && (
        <Modal isOpen={true} onClose={() => setSelected(null)} title={format(selected, 'PPP')} showClose size="md">
          {selectedTx.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-white/50">No transactions.</p>
          ) : (
            <ul className="space-y-2">
              {selectedTx.map(t => {
                const color = t.bucketId ? bucketColorById.get(t.bucketId) : undefined;
                const dotColor = color ?? '#9ca3af';
                return (
                  <li key={t.id} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: dotColor }} />
                      <span className="truncate min-w-0 text-slate-900 dark:text-slate-300">{t.description}</span>
                    </div>
                    <span className={`tabular-nums ml-2 ${t.credit >= t.debit ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {t.credit >= t.debit ? '+' : '-'}{fmt(t.credit - t.debit || t.debit - t.credit)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Modal>
      )}
    </div>
  );
}
