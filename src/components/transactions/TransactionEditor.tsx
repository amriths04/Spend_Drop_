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
          <label className="block text-sm font-medium mb-1">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Debit (₹)</label>
            <input
              type="number"
              value={debit}
              onChange={(e) => setDebit(parseFloat(e.target.value) || 0)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Credit (₹)</label>
            <input
              type="number"
              value={credit}
              onChange={(e) => setCredit(parseFloat(e.target.value) || 0)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Bucket</label>
          <select
            value={bucketId ?? ''}
            onChange={(e) => setBucketId(e.target.value || null)}
            className="w-full border rounded-lg px-3 py-2"
          >
            <option value="">Uncategorized</option>
            {buckets.map(b => (
              <option key={b.id} value={b.id}>{b.emoji} {b.name}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2 pt-2">
          <Button onClick={handleSave}>Save</Button>
          <Button variant="secondary" onClick={() => setEditingTransactionId(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Delete</Button>
        </div>
      </div>
    </Modal>
  );
}
