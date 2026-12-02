import { useState } from 'react';
import type { Transaction, Bucket } from '../../types';
import { formatCurrency } from '../../lib/dateUtils';
import { Modal } from '../shared/Modal';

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

export function BucketBreakdown({ transactions, buckets }: BucketBreakdownProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  const uncategorized = transactions.filter(t => t.bucketId === null);
  const uncatDebit = uncategorized.reduce((s, t) => s + t.debit, 0);
  const uncatCredit = uncategorized.reduce((s, t) => s + t.credit, 0);

  const bucketData = buckets.map(bucket => {
    const txs = transactions
      .filter(t => t.bucketId === bucket.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const debit = txs.reduce((s, t) => s + t.debit, 0);
    const credit = txs.reduce((s, t) => s + t.credit, 0);
    const net = credit - debit;
    return { bucket, txs, debit, credit, net, key: bucket.id };
  }).filter(d => d.txs.length > 0 || d.debit > 0 || d.credit > 0);

  if (uncategorized.length > 0) {
    bucketData.push({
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

  if (bucketData.length === 0) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-8 shadow-xl shadow-blue-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08] text-center">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/30" />
        <p className="text-slate-500 dark:text-white/40">No bucket data for this period. Assign transactions to buckets first.</p>
      </div>
    );
  }

  const selected = bucketData.find(d => d.key === openId) ?? null;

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
                onClick={() => setOpenId(key)}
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

      <Modal
        isOpen={!!selected}
        onClose={() => setOpenId(null)}
        title={selected ? `${selected.bucket.emoji} ${selected.bucket.name}` : ''}
        size="lg"
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1">
                <span className="text-xs text-emerald-500">↑</span>
                <span className="text-xs text-slate-600 dark:text-white/60">Credit:</span>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(selected.credit)}</span>
              </div>
              <div className="h-3 w-px bg-black/10 dark:bg-white/10" />
              <div className="flex items-center gap-1">
                <span className="text-xs text-red-400">↓</span>
                <span className="text-xs text-slate-600 dark:text-white/60">Debit:</span>
                <span className="text-xs font-semibold text-red-600 dark:text-red-400">{formatCurrency(selected.debit)}</span>
              </div>
              <div className="h-3 w-px bg-black/10 dark:bg-white/10" />
              <span className="text-xs text-slate-500 dark:text-white/40">{selected.txs.length} transaction{selected.txs.length !== 1 ? 's' : ''}</span>
            </div>

            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {selected.txs.map(tx => {
                const isCredit = tx.credit > tx.debit;
                const amount = Math.abs(tx.credit - tx.debit);
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-black/5 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-white/[0.05]"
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
              })}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}