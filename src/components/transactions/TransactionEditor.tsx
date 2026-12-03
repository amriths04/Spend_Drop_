import { useState, useEffect } from 'react';
import type { Transaction } from '../../types';
import { useUIStore } from '../../stores/uiStore';
import { useTransactionStore } from '../../stores/transactionStore';
import { useBucketStore } from '../../stores/bucketStore';
import { Modal } from '../shared/Modal';
import { Button } from '../shared/Button';
import { useHistoryStore } from '../../stores/historyStore';
import { useToastStore } from '../shared/Toast';
import { ToastMessages } from '../../utils/toastMessages';

export function TransactionEditor() {
  const { editingTransactionId, setEditingTransactionId } = useUIStore();
  const { transactions, updateTransaction, deleteTransaction } = useTransactionStore();
  const { buckets } = useBucketStore();
  const { push } = useHistoryStore();
  const addToast = useToastStore(state => state.addToast);

  const transaction = transactions.find(t => t.id === editingTransactionId);
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [debit, setDebit] = useState(0);
  const [credit, setCredit] = useState(0);
  const [category, setCategory] = useState('');
  const [bucketId, setBucketId] = useState<string | null>(null);

  useEffect(() => {
    if (transaction) {
      setDate(transaction.date);
      setDescription(transaction.description);
      setDebit(transaction.debit);
      setCredit(transaction.credit);
      setCategory(transaction.category);
      setBucketId(transaction.bucketId);
    }
  }, [transaction]);

  if (!editingTransactionId || !transaction) return null;

  const handleSave = async () => {
    const before = { ...transaction };
    const updates: Partial<Transaction> = { date, description, debit, credit, category, bucketId };
    const after = { ...transaction, ...updates };

    push({
      type: 'EDIT',
      timestamp: Date.now(),
      before,
      after,
      transactionId: transaction.id,
    });

    await updateTransaction(transaction.id, updates);
    addToast({ message: ToastMessages.TRANSACTION_UPDATED, type: 'success' });
    setEditingTransactionId(null);
  };

  const handleDelete = async () => {
    if (!confirm('Delete this transaction?')) return;
    await deleteTransaction(transaction.id);
    addToast({ message: ToastMessages.TRANSACTION_DELETED, type: 'warning' });
    setEditingTransactionId(null);
  };

  return (
    <Modal isOpen={!!editingTransactionId} onClose={() => setEditingTransactionId(null)} title="Edit Transaction">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5 text-slate-900 dark:text-white">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/[0.08] rounded-xl px-3.5 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5 text-slate-900 dark:text-white">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/[0.08] rounded-xl px-3.5 py-2 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5 text-slate-900 dark:text-white">Debit ($)</label>
            <input
              type="number"
              value={debit}
              onChange={(e) => setDebit(parseFloat(e.target.value) || 0)}
              className="w-full border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/[0.08] rounded-xl px-3.5 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-slate-900 dark:text-white">Credit ($)</label>
            <input
              type="number"
              value={credit}
              onChange={(e) => setCredit(parseFloat(e.target.value) || 0)}
              className="w-full border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/[0.08] rounded-xl px-3.5 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5 text-slate-900 dark:text-white">Category</label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/[0.08] rounded-xl px-3.5 py-2 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5 text-slate-900 dark:text-white">Bucket</label>
          <select
            value={bucketId ?? ''}
            onChange={(e) => setBucketId(e.target.value || null)}
            className="w-full border border-black/10 dark:border-white/10 bg-white/80 dark:bg-slate-900/90 rounded-xl px-3.5 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          >
            <option value="">Uncategorized</option>
            {buckets.map(b => (
              <option key={b.id} value={b.id}>{b.emoji} {b.name}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2 pt-3">
          <Button
            onClick={handleSave}
            className="flex-1"
            leftIcon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            }
          >
            Save Changes
          </Button>
          <Button variant="secondary" onClick={() => setEditingTransactionId(null)} className="flex-1">
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleDelete}
            leftIcon={
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            }
          >
            Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
}
