import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { Transaction, Bucket } from '../../types';
import { formatCurrency } from '../../lib/dateUtils';

interface BucketBreakdownProps {
  transactions: Transaction[];
  buckets: Bucket[];
}

function formatDate(dateStr: string) {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const BucketBreakdown = React.memo(function BucketBreakdown({ transactions, buckets }: BucketBreakdownProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const uncategorized = React.useMemo(() => transactions.filter(t => t.bucketId === null), [transactions]);
  const uncatDebit = React.useMemo(() => uncategorized.reduce((s, t) => s + t.debit, 0), [uncategorized]);
  const uncatCredit = React.useMemo(() => uncategorized.reduce((s, t) => s + t.credit, 0), [uncategorized]);

  const bucketData = React.useMemo(() => {
    const data = buckets.map(bucket => {
      const txs = transactions
        .filter(t => t.bucketId === bucket.id)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      const debit = txs.reduce((s, t) => s + t.debit, 0);
      const credit = txs.reduce((s, t) => s + t.credit, 0);
      const net = credit - debit;
      return { bucket, txs, debit, credit, net, key: bucket.id };
    }).filter(d => d.txs.length > 0 || d.debit > 0 || d.credit > 0);

    if (uncategorized.length > 0) {
      data.push({
        bucket: {
          id: '__uncategorized__',
          name: 'Uncategorized',
          emoji: '📂',
          color: '#94a3b8',
          order: Number.MAX_SAFE_INTEGER,
          isDefault: false,
        },
        txs: [...uncategorized].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        ),
        debit: uncatDebit,
        credit: uncatCredit,
        net: uncatCredit - uncatDebit,
        key: '__uncategorized__',
      });
    }

    return data;
  }, [transactions, buckets, uncategorized, uncatDebit, uncatCredit]);

  const selected = bucketData.find(d => d.key === openId) ?? null;

  useEffect(() => {
    if (!openId) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenId(null);
    };
    document.addEventListener('keydown', handleEsc);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [openId]);

  const openBucket = (key: string) => {
    setSearch('');
    setOpenId(key);
  };

  if (bucketData.length === 0) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-8 shadow-xl shadow-blue-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08] text-center">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/30" />
        <p className="text-slate-500 dark:text-white/40">No bucket data for this period. Assign transactions to buckets first.</p>
      </div>
    );
  }

  const filteredTxs = selected
    ? selected.txs.filter(
        t =>
          t.description.toLowerCase().includes(search.toLowerCase()) ||
          t.category.toLowerCase().includes(search.toLowerCase())
      )
    : [];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/30" />

      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-white">Buckets</h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-white/40">How much each bucket holds · click a card to open</p>
        </div>
        <span className="rounded-full bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
          {bucketData.length} bucket{bucketData.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {bucketData.map(({ bucket, txs, debit, net, key }) => {
          const accent = bucket.color || '#6366f1';
          return (
            <div
              key={key}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-black/5 bg-white/60 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/80 hover:shadow-lg hover:shadow-black/5 dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/10"
            >
              {/* Colored top accent + soft glow */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-1"
                style={{ background: `linear-gradient(90deg, ${accent}, ${accent}00)` }}
              />
              <div
                className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full blur-2xl transition-opacity duration-200 group-hover:opacity-80"
                style={{ backgroundColor: `${accent}33`, opacity: 0.5 }}
              />

              <button
                type="button"
                onClick={() => openBucket(key)}
                className="relative flex flex-1 flex-col gap-3 p-4 text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl shadow-sm"
                      style={{ backgroundColor: `${accent}1f` }}
                    >
                      {bucket.emoji}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-sm text-slate-900 dark:text-white">{bucket.name}</p>
                      <p className="text-xs text-slate-500 dark:text-white/40">{txs.length} transaction{txs.length !== 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  <svg
                    className="h-4 w-4 shrink-0 text-slate-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>

                <div className="mt-auto flex items-end justify-between gap-2">
                  <div>
                    <p className="text-lg font-bold leading-tight text-slate-900 dark:text-white">{formatCurrency(debit)}</p>
                    <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-white/30">spent</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${net >= 0 ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'}`}
                  >
                    {net >= 0 ? '+' : ''}{formatCurrency(net)}
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {selected &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-sm"
            onClick={e => {
              if (e.target === e.currentTarget) setOpenId(null);
            }}
          >
            <div
              className="w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden rounded-2xl border bg-white/95 text-slate-900 border-slate-200 shadow-2xl dark:bg-slate-900/95 dark:text-slate-100 dark:border-white/10"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-5 dark:border-white/10">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold">
                    {selected.bucket.emoji} {selected.bucket.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-white/50">
                    {selected.txs.length} transaction{selected.txs.length !== 1 ? 's' : ''} ·{' '}
                    <span className="font-semibold text-slate-700 dark:text-white/80">{formatCurrency(selected.debit)}</span> spent
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenId(null)}
                  className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-black/5 hover:text-slate-800 dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white transition-colors"
                  aria-label="Close"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="border-b border-slate-200 p-4 dark:border-white/10">
                <div className="relative">
                  <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search transactions..."
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 bg-white/70 rounded-xl text-slate-900 dark:bg-white/[0.06] dark:text-white dark:border-white/10 placeholder:text-slate-400 dark:placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-1.5">
                {filteredTxs.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-500 dark:text-white/40">No matching transactions.</p>
                ) : (
                  filteredTxs.map(tx => {
                    const isCredit = tx.credit > tx.debit;
                    const amount = Math.abs(tx.credit - tx.debit);
                    return (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-white/[0.05]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`shrink-0 text-xs font-bold tabular-nums ${
                              isCredit ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {isCredit ? '+' : '-'}{formatCurrency(amount)}
                          </span>
                          <span className="shrink-0 text-[10px] font-medium text-slate-500 dark:text-white/50">
                            {formatDate(tx.date)}
                          </span>
                        </div>
                        <p className="min-w-0 flex-1 truncate text-right text-xs font-medium text-slate-700 dark:text-white/80" title={tx.description}>
                          {tx.description}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
});