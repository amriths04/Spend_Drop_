import { createPortal } from 'react-dom';
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useBucketStore } from '../stores/bucketStore';
import { useTransactionStore } from '../stores/transactionStore';
import { useUIStore } from '../stores/uiStore';
import { Button } from '../components/shared/Button';
import { Modal } from '../components/shared/Modal';
import { EmojiPicker } from '../components/shared/EmojiPicker';
import { ColorPicker } from '../components/shared/ColorPicker';
import { useToastStore } from '../components/shared/Toast';
import { ToastMessages } from '../utils/toastMessages';
import type { Bucket } from '../types';

export function BucketsPage() {
  const { buckets, presets, addBucket, updateBucket, deleteBucket, applyPreset, clearBuckets } = useBucketStore();
  const { transactions, moveToBucket, deleteTransaction } = useTransactionStore();
  const { setEditingTransactionId } = useUIStore();
  const addToast = useToastStore(state => state.addToast);

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('📦');
  const [color, setColor] = useState('#6b7280');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showBucketModal, setShowBucketModal] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showPresetModal, setShowPresetModal] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setShowClearConfirm(false); };
    if (showClearConfirm) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showClearConfirm]);
  const [selectedPresetFilter, setSelectedPresetFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const unsortedTransactions = useMemo(
    () =>
      transactions
        .filter(t => t.bucketId === null)
        .filter(t =>
          t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.category.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [transactions, searchQuery]
  );

  const sortedBuckets = useMemo(() => [...buckets].sort((a, b) => a.order - b.order), [buckets]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [history, setHistory] = useState<Array<{ transactionId: string; previousBucketId: string | null }>>([]);

  const currentTransaction = unsortedTransactions[currentIndex];

  const getBucketTransactions = (bucketId: string) => transactions.filter(t => t.bucketId === bucketId);
  const getBucketTotal = (bucketId: string) =>
    transactions.filter(t => t.bucketId === bucketId).reduce((sum, t) => sum + t.debit - t.credit, 0);
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
  const formatDate = (dateStr: string) => {
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const resetForm = () => { setEditingId(null); setName(''); setEmoji('📦'); setColor('#6b7280'); };
  const openCreateModal = () => { resetForm(); setShowBucketModal(true); };
  const handleEdit = (bucket: Bucket) => { setEditingId(bucket.id); setName(bucket.name); setEmoji(bucket.emoji); setColor(bucket.color); setShowBucketModal(true); };
  const closeModal = () => { setShowBucketModal(false); setEditingId(null); resetForm(); };

  const handleSave = async () => {
    if (!name.trim()) { addToast({ message: ToastMessages.BUCKET_NAME_REQUIRED, type: 'error' }); return; }
    if (editingId) { await updateBucket(editingId, { name: name.trim(), emoji, color }); addToast({ message: ToastMessages.BUCKET_UPDATED, type: 'success' }); }
    else { await addBucket({ name: name.trim(), emoji, color, order: buckets.length, isDefault: false }); addToast({ message: ToastMessages.BUCKET_CREATED, type: 'success' }); }
    closeModal();
  };

  const handleEditTransaction = (id: string) => setEditingTransactionId(id);
  const handleDeleteTransaction = async (id: string) => { await deleteTransaction(id); addToast({ message: ToastMessages.TRANSACTION_DELETED, type: 'warning' }); };
  const handleDelete = async (id: string) => {
    const count = transactions.filter(t => t.bucketId === id).length;
    if (count > 0 && !confirm(`This bucket has ${count} transactions. They will become uncategorized. Continue?`)) return;
    await deleteBucket(id);
    addToast({ message: ToastMessages.BUCKET_DELETED, type: 'warning' });
  };
  const handleApplyPreset = async (preset: { id: string; name: string; buckets: Omit<Bucket, 'id'>[] }) => { await applyPreset(preset.id); addToast({ message: `Applied preset: ${preset.name}`, type: 'success' }); setShowPresetModal(false); };
  const handleClearBuckets = async () => { await clearBuckets(); addToast({ message: ToastMessages.ALL_BUCKETS_CLEARED, type: 'warning' }); };

  const assignToBucket = useCallback(async (bucketId: string | null) => {
    if (!currentTransaction) return;
    const previousBucketId = currentTransaction.bucketId;
    await moveToBucket(currentTransaction.id, bucketId);
    setHistory(prev => [...prev, { transactionId: currentTransaction.id, previousBucketId }]);
    // moveToBucket removes the current transaction from the unsorted list, so the
    // next transaction shifts into the current index on its own. Do NOT advance
    // currentIndex here, otherwise the list shift + increment double-skips to the
    // record after next. The clamp effect below handles the last-item case.
  }, [currentTransaction, moveToBucket]);

  const skipTransaction = useCallback(() => {
    const nextIndex = Math.min(currentIndex + 1, unsortedTransactions.length - 1);
    if (nextIndex !== currentIndex) setCurrentIndex(nextIndex);
  }, [currentIndex, unsortedTransactions.length]);

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
  }, [currentIndex]);

  const wheelRef = useRef<HTMLDivElement>(null);
  const scrollLockRef = useRef(false);
  const wheelHeight = typeof window !== 'undefined' && window.innerWidth < 640 ? 190 : 250;
  const wheelPadding = (wheelHeight - 64) / 2;
  const handleWheelScroll = () => {
    if (scrollLockRef.current) return;
    const el = wheelRef.current;
    if (!el) return;
    const children = Array.from(el.children) as HTMLElement[];
    const center = el.scrollTop + el.clientHeight / 2;
    let best = 0; let bestDist = Infinity;
    children.forEach((c, i) => {
      const mid = c.offsetTop + c.offsetHeight / 2;
      const d = Math.abs(mid - center);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    if (best !== currentIndex) setCurrentIndex(best);
  };

  useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;
    const child = el.children[currentIndex] as HTMLElement | undefined;
    if (!child) return;
    scrollLockRef.current = true;
    const target = child.offsetTop - (el.clientHeight - child.offsetHeight) / 2;
    el.scrollTo({ top: target, behavior: 'smooth' });
    const t = window.setTimeout(() => { scrollLockRef.current = false; }, 350);
    return () => window.clearTimeout(t);
  }, [currentIndex]);

  useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;
    el.scrollTop = 0;
  }, []);

  const undoLast = useCallback(async () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    await moveToBucket(last.transactionId, last.previousBucketId);
    setHistory(prev => prev.slice(0, -1));
    addToast({ message: 'Undone last action', type: 'info' });
  }, [history, moveToBucket, addToast]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const num = parseInt(e.key);
      let bucketIndex = -1;
      if (!Number.isNaN(num) && num >= 1 && num <= 9) {
        bucketIndex = num - 1;
      } else if (/^[a-z]$/i.test(e.key)) {
        bucketIndex = e.key.toLowerCase().charCodeAt(0) - 97 + 9;
      }
      if (bucketIndex >= 0 && bucketIndex < sortedBuckets.length) {
        e.preventDefault();
        assignToBucket(sortedBuckets[bucketIndex].id);
      } else if (e.key === ' ' || e.key === 'Space') {
        e.preventDefault();
        skipTransaction();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        skipTransaction();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        goToPrevious();
       } else if (e.key === 'z' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        undoLast();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sortedBuckets.length, assignToBucket, skipTransaction, goToPrevious, undoLast]);

  useEffect(() => {
    if (currentIndex >= unsortedTransactions.length && unsortedTransactions.length > 0) {
      setCurrentIndex(unsortedTransactions.length - 1);
    }
  }, [unsortedTransactions.length]);

  return (
    <>
      <div className="relative min-h-screen md:h-screen overflow-x-hidden overflow-y-auto md:overflow-hidden flex flex-col max-w-full
        bg-transparent px-3 sm:px-6 py-4 sm:py-6">
    
    <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/25 blur-3xl dark:bg-blue-600/20" />
    <div className="pointer-events-none absolute right-0 top-1/4 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl dark:bg-indigo-500/15" />
    <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl dark:bg-sky-500/10" />

    {/* Content */}
    <div className="relative z-10 flex-1 flex flex-col min-h-0 min-w-0 space-y-6 overflow-x-hidden max-w-full">
      
      <header className="mb-4 md:mb-6 flex-shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-blue-600 dark:text-blue-300">
              Your Buckets
            </p>
            <h1 className="mt-1 text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Buckets
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-white/50">
              {unsortedTransactions.length} unsorted {unsortedTransactions.length === 1 ? 'transaction' : 'transactions'}
              {currentTransaction && ` • ${currentIndex + 1} of ${unsortedTransactions.length}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="primary" onClick={openCreateModal} leftIcon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>New Bucket</Button>
            <Button size="sm" variant="secondary" onClick={() => setShowPresetModal(true)} leftIcon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>}>Presets</Button>
          </div>
        </div>

        <div className="relative mb-4">
          <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search transactions..."
            className="w-full pl-9 pr-3 h-10 sm:h-11 text-sm border border-black/5 bg-white/60 rounded-xl text-slate-900 dark:bg-white/[0.08] dark:text-white dark:border-white/10 backdrop-blur-xl placeholder:text-slate-400 dark:placeholder:text-white/40"
          />
        </div>
      </header>

<main className="flex-1 flex flex-col md:flex-row gap-4 min-h-0 min-w-0 overflow-x-hidden max-w-full">
        
        <section className="flex flex-col min-h-0 md:flex-1 md:w-1/2 overflow-visible md:overflow-y-auto rounded-2xl border border-blue-200/70 bg-white/80 shadow-xl shadow-blue-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08] dark:shadow-none">
          
          <div className="flex-shrink-0 p-4 border-b border-black/5 dark:border-white/10 bg-white/50 dark:bg-white/[0.03] backdrop-blur-xl sticky top-0 z-10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-slate-900 dark:text-white">Transactions</h2>
                <span className="shrink-0 rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 tabular-nums">
                  {unsortedTransactions.length} left
                </span>
              </div>
              {history.length > 0 && (
                <Button size="sm" variant="secondary" onClick={undoLast} leftIcon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" /></svg>}>Undo ({history.length})</Button>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-white/40 mb-3">
              Press <kbd className="px-1.5 py-0.5 bg-black/5 dark:bg-white/10 rounded text-[10px] font-mono">1-9</kbd> assign •
              <kbd className="px-1.5 py-0.5 bg-black/5 dark:bg-white/10 rounded text-[10px] font-mono">Space</kbd> skip •
              <kbd className="px-1.5 py-0.5 bg-black/5 dark:bg-white/10 rounded text-[10px] font-mono">↑</kbd><kbd className="px-1.5 py-0.5 bg-black/5 dark:bg-white/10 rounded text-[10px] font-mono">↓</kbd> step •
              <kbd className="px-1.5 py-0.5 bg-black/5 dark:bg-white/10 rounded text-[10px] font-mono">⌘Z</kbd> undo
            </p>
          </div>

          <div className="relative" style={{ perspective: '1000px' }}>
            <div
              className="pointer-events-none absolute left-2 right-2 top-1/2 z-0 h-[72px] -translate-y-1/2 rounded-xl border bg-white/85 border-indigo-400/50 shadow-sm dark:bg-slate-950/75 dark:border-indigo-400/40"
            >
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/70 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-indigo-400/70 to-transparent" />
              <div className="absolute left-0 top-1/2 h-3 w-0.5 -translate-y-1/2 rounded-full bg-indigo-400/80" />
              <div className="absolute right-0 top-1/2 h-3 w-0.5 -translate-y-1/2 rounded-full bg-indigo-400/80" />
            </div>

            <div
              ref={wheelRef}
              onScroll={handleWheelScroll}
              className="relative h-[190px] sm:h-[250px] overflow-x-hidden overflow-y-auto w-full max-w-full snap-y snap-mandatory scroll-smooth px-3 sm:px-4 space-y-3 no-scrollbar"
              style={{ scrollSnapType: 'y mandatory', transform: 'rotateX(9deg)', transformOrigin: 'center center', paddingTop: `${wheelPadding}px`, paddingBottom: `${wheelPadding}px` }}
              role="list"
              aria-label="Unsorted transactions"
            >
              {unsortedTransactions.map((tx, idx) => {
                const isCredit = tx.credit > tx.debit;
                const amount = Math.abs(tx.credit - tx.debit);
                const active = idx === currentIndex;
                return (
                  <div
                    key={tx.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`snap-center flex-shrink-0 w-full max-w-full min-w-0 box-border h-16 flex items-center gap-3 rounded-xl border px-3 transition-all duration-150 cursor-pointer pointer-events-auto ${
                      active
                        ? 'bg-white/90 dark:bg-white/[0.09] border-indigo-400/50 dark:border-indigo-400/40 ring-2 ring-inset ring-indigo-500/20 scale-100 opacity-100 blur-0 shadow-sm'
                        : 'bg-white/40 dark:bg-white/[0.04] border-black/5 dark:border-white/10 scale-[0.97] opacity-50 blur-[1px]'
                    }`}
                  >
                    <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-lg ${isCredit ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-rose-100 dark:bg-rose-900/30'}`}>
                      {isCredit ? '💰' : '💸'}
                    </div>
                    <div className="min-w-0 flex-1 overflow-hidden">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`shrink-0 font-bold text-sm tabular-nums ${isCredit ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          {isCredit ? '+' : '-'}{formatCurrency(amount)}
                        </span>
                        {active && (
                          <span className="shrink-0 text-[9px] font-semibold px-1.5 py-0.5 rounded bg-indigo-500 text-white">CURRENT</span>
                        )}
                        <span className="shrink-0 text-[10px] text-slate-500 dark:text-white/40">{formatDate(tx.date)}</span>
                      </div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate" title={tx.description}>{tx.description}</p>
                    </div>
                    {active ? (
                      <div className="flex items-center gap-0.5 flex-shrink-0">
                        <button onClick={(e) => { e.stopPropagation(); handleEditTransaction(tx.id); }} className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-white/60 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors" title="Edit"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                        <button onClick={(e) => { e.stopPropagation(); handleDeleteTransaction(tx.id); }} className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 hover:bg-rose-500/10 transition-colors" title="Delete"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 dark:text-white/30 font-mono pr-1">#{idx + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex-shrink-0 border-t border-black/5 dark:border-white/10 px-3 py-2 sm:px-4 sm:py-2.5 bg-white/50 dark:bg-white/[0.03] backdrop-blur-xl">
            {currentTransaction ? (
              <>
                <div className="flex flex-col gap-2">
                  {sortedBuckets.length > 0 && (
                    <div className="mb-1">
                      <p className="text-[10px] font-medium text-slate-500 dark:text-white/50 mb-1">Quick assign:</p>
                      <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
                        {sortedBuckets.map((bucket, bIdx) => (
                          <button
                            key={bucket.id}
                            onClick={() => assignToBucket(bucket.id)}
                            className="flex items-center gap-1 text-xs px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg font-medium transition-all border border-black/5 bg-white/60 hover:border-indigo-200/50 dark:border-white/10 dark:bg-white/[0.08] dark:hover:border-indigo-800/50 backdrop-blur-xl hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus:ring-2 text-slate-900 dark:text-white"
                          >
                            <kbd className="px-1 py-0.5 rounded text-[9px] font-mono font-bold text-slate-900 dark:text-white" style={{ backgroundColor: bucket.color }}>{bIdx < 9 ? bIdx + 1 : String.fromCharCode(97 + (bIdx - 9))}</kbd>
                            <span className="flex items-center gap-0.5 truncate">
                              <span className="text-[11px]">{bucket.emoji}</span>
                              <span className="text-[11px] truncate" title={bucket.name}>{bucket.name}</span>
                            </span>
                          </button>
                        ))}
                        <button onClick={skipTransaction} className="flex items-center gap-1 text-xs px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg font-medium text-slate-500 hover:text-slate-700 dark:text-white/60 dark:hover:text-white border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-all">
                          <kbd className="px-1 py-0.5 bg-black/5 dark:bg-white/10 rounded text-[9px] font-mono font-bold">Space</kbd>
                          <span className="text-[11px]">Skip</span>
                        </button>
                        <button onClick={() => assignToBucket(null)} className="flex items-center gap-1 text-xs px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg font-medium text-slate-500 hover:text-slate-700 dark:text-white/60 dark:hover:text-white border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-all">
                          <kbd className="px-1 py-0.5 bg-black/5 dark:bg-white/10 rounded text-[9px] font-mono font-bold">Esc</kbd>
                          <span className="text-[11px]">Unassign</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-2">
                <p className="text-base font-medium text-slate-700 dark:text-white/80 mb-1">All caught up!</p>
                <p className="text-sm text-slate-500 dark:text-white/40">No unsorted transactions remaining.</p>
              </div>
            )}
          </div>
        </section>

        <section className="flex flex-col min-h-0 md:flex-1 md:w-1/2 overflow-visible md:overflow-y-auto rounded-2xl border border-blue-200/70 bg-white/80 shadow-xl shadow-blue-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08] dark:shadow-none">
          <div className="flex-shrink-0 px-4 py-3 border-b border-black/5 dark:border-white/10 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 dark:text-white">Buckets ({sortedBuckets.length})</h2>
            <div className="flex gap-1.5">
              {sortedBuckets.length > 0 && (
                <Button size="sm" variant="danger" onClick={() => setShowClearConfirm(true)} leftIcon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1-1v3M4 7h16" /></svg>}>Clear</Button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {sortedBuckets.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <svg className="w-16 h-16 text-slate-300 dark:text-white/20 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                <p className="text-lg font-medium text-slate-700 dark:text-white/80 mb-1">No buckets yet</p>
                <p className="text-slate-500 dark:text-white/40 mb-4">Create your first bucket to start sorting</p>
                <Button onClick={openCreateModal} leftIcon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>Create Bucket</Button>
              </div>
            ) : (
               <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4" role="list" aria-label="Buckets">
                {sortedBuckets.map((bucket, idx) => {
                  const bucketTransactions = getBucketTransactions(bucket.id);
                  const total = getBucketTotal(bucket.id);
                  const isTarget = currentTransaction && bucketTransactions.some(t => t.id === currentTransaction.id);
                  return (
                    <div
                      key={bucket.id}
                      className={`
                        relative rounded-xl p-3 sm:p-4 min-w-0 backdrop-blur-xl transition-all duration-200 h-full
                        group cursor-pointer
                        ${isTarget ? 'bg-indigo-50/50 dark:bg-indigo-900/20 border-2 border-indigo-400 ring-2 ring-indigo-500/20' : 'border border-black/5 bg-white/60 hover:border-indigo-200/50 dark:border-white/10 dark:bg-white/[0.08] dark:hover:border-indigo-800/50'}
                      `}
                      role="listitem"
                      style={{ 
                        borderColor: isTarget ? 'rgb(129 140 248)' : undefined,
                        '--bucket-color': bucket.color
                      } as React.CSSProperties}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <div className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-lg shadow-sm" style={{
                            border: '1px solid',
                            borderColor: `${bucket.color}4D`,
                            backgroundColor: `${bucket.color}1A`
                          }}>
                            <span className="text-xl">{bucket.emoji}</span>
                          </div>
                            <div className="min-w-0">
<div className="flex items-center gap-1.5 min-w-0">
                                  <span className="font-medium text-sm leading-snug text-slate-900 dark:text-white truncate" title={bucket.name}>{bucket.name}</span>
                                </div>
                              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-white/40">{bucketTransactions.length} tx</p>
                              <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">{formatCurrency(total)}</p>
                            </div>
                        </div>
                        <div className="absolute top-2 right-2 z-10 flex items-center gap-1">
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold transition-opacity group-hover:opacity-0 group-focus-within:opacity-0 text-slate-900 dark:text-white" style={{ backgroundColor: bucket.color }}>{idx < 9 ? idx + 1 : String.fromCharCode(97 + (idx - 9))}</span>
                          <div className="absolute top-0 right-0 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm rounded-lg">
                            <button onClick={() => handleEdit(bucket)} className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-white/60 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors" title="Edit"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                            <button onClick={() => handleDelete(bucket.id)} className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 hover:bg-rose-500/10 transition-colors" title="Delete"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1-1v3M4 7h16" /></svg></button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

      </main>
    </div>
  </div>

    <Modal isOpen={showBucketModal} onClose={closeModal} title={editingId ? 'Edit Bucket' : 'Create Bucket'}>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5 text-slate-900 dark:text-white">Bucket Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Groceries, Rent, Savings" className="w-full border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/[0.08] rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white backdrop-blur-xl placeholder:text-slate-400 dark:placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5 text-slate-900 dark:text-white">Emoji</label>
          <EmojiPicker value={emoji} onChange={setEmoji} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5 text-slate-900 dark:text-white">Color</label>
          <ColorPicker value={color} onChange={setColor} />
        </div>
        <div className="flex gap-2 pt-2">
          <Button onClick={handleSave} className="flex-1" leftIcon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>}>{editingId ? 'Update Bucket' : 'Create Bucket'}</Button>
          <Button variant="secondary" onClick={closeModal} className="flex-1">Cancel</Button>
        </div>
      </div>
    </Modal>

    <Modal isOpen={showPresetModal} onClose={() => { setShowPresetModal(false); setSelectedPresetFilter('all'); }} title="Bucket Presets">
      <div className="mb-4 space-y-2.5">
        <p className="text-xs text-slate-600 dark:text-white/60">Quick-start your budgeting setup with popular category configurations.</p>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setSelectedPresetFilter('all')} className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer ${selectedPresetFilter === 'all' ? 'bg-indigo-600 text-white' : 'bg-black/5 dark:bg-white/10 text-slate-700 dark:text-white/80 hover:bg-black/10 dark:hover:bg-white/15'}`}>All</button>
          {presets.map(preset => {
            const isActive = selectedPresetFilter === preset.id;
            return <button key={preset.id} type="button" onClick={() => setSelectedPresetFilter(isActive ? 'all' : preset.id)} className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer ${isActive ? 'bg-indigo-600 text-white' : 'bg-black/5 dark:bg-white/10 text-slate-700 dark:text-white/80 hover:bg-black/10 dark:hover:bg-white/15'}`}>{preset.emoji ? `${preset.emoji} ` : ''}{preset.name}</button>;
          })}
        </div>
      </div>
      <div className="space-y-3">
        {presets.filter(p => selectedPresetFilter === 'all' || p.id === selectedPresetFilter).map(preset => (
          <div key={preset.id} className="border border-black/5 bg-white/60 rounded-xl p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08] hover:border-indigo-400/30 transition-colors">
            <div className="flex items-center justify-between mb-2"><h4 className="font-semibold text-slate-900 dark:text-white">{preset.emoji ? `${preset.emoji} ` : ''}{preset.name}</h4><span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium bg-indigo-500/10 px-2 py-0.5 rounded-full">{preset.buckets.length} categories</span></div>
            <div className="flex flex-wrap gap-1.5 mb-3">{preset.buckets.map(b => <span key={b.name} className="text-xs px-2.5 py-1 bg-black/5 dark:bg-white/10 rounded-lg text-slate-700 dark:text-white/80 font-medium">{b.emoji} {b.name}</span>)}</div>
            <Button size="sm" onClick={() => handleApplyPreset(preset)} className="w-full" leftIcon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>Apply This Preset</Button>
          </div>
        ))}
      </div>
    </Modal>
{showClearConfirm && createPortal(
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowClearConfirm(false)}>
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Clear all buckets?</h3>
          <p className="text-sm text-slate-600 dark:text-white/60 mb-4">This will remove all buckets and reset bucket assignments on transactions.</p>
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setShowClearConfirm(false)}>Cancel</Button>
            <Button className="bg-rose-600 text-white hover:bg-rose-700" onClick={async () => { await handleClearBuckets(); setShowClearConfirm(false); }}>Clear Buckets</Button>
          </div>
        </div>
      </div>,
      document.body
    )}
  </>
)
}