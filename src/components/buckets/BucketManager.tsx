import { useState } from 'react';
import type { Bucket, BucketPreset } from '../../types';
import { useBucketStore } from '../../stores/bucketStore';
import { Button } from '../shared/Button';
import { EmojiPicker } from '../shared/EmojiPicker';
import { ColorPicker } from '../shared/ColorPicker';
import { Modal } from '../shared/Modal';
import { BucketVisual } from '../shared/BucketVisual';
import { useToastStore } from '../shared/Toast';
import { ToastMessages } from '../../utils/toastMessages';
import { formatCurrency } from '../../lib/dateUtils';
import { useTransactionStore } from '../../stores/transactionStore';

export function BucketManager() {
  const { buckets, addBucket, updateBucket, deleteBucket, applyPreset, presets, clearBuckets } = useBucketStore();
  const { transactions } = useTransactionStore();
  const addToast = useToastStore(state => state.addToast);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('📦');
  const [color, setColor] = useState('#6b7280');
  const [showPresets, setShowPresets] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [showBucketModal, setShowBucketModal] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setEmoji('📦');
    setColor('#6b7280');
  };

  const openCreateModal = () => {
    resetForm();
    setShowBucketModal(true);
  };

  const handleEdit = (bucket: Bucket) => {
    setEditingId(bucket.id);
    setName(bucket.name);
    setEmoji(bucket.emoji);
    setColor(bucket.color);
    setMenuOpenId(null);
    setShowBucketModal(true);
  };

  const closeModal = () => {
    setShowBucketModal(false);
    setEditingId(null);
    resetForm();
  };

  const handleSave = async () => {
    if (!name.trim()) {
      addToast({ message: ToastMessages.BUCKET_NAME_REQUIRED, type: 'error' });
      return;
    }
    if (editingId) {
      await updateBucket(editingId, { name: name.trim(), emoji, color });
      addToast({ message: ToastMessages.BUCKET_UPDATED, type: 'success' });
    } else {
      await addBucket({ name: name.trim(), emoji, color, order: buckets.length, isDefault: false });
      addToast({ message: ToastMessages.BUCKET_CREATED, type: 'success' });
    }
    closeModal();
  };

  const handleDelete = async (id: string) => {
    const count = transactions.filter(t => t.bucketId === id).length;
    if (count > 0 && !confirm(`This bucket has ${count} transactions. They will become uncategorized. Continue?`)) {
      return;
    }
    await deleteBucket(id);
      addToast({ message: ToastMessages.BUCKET_DELETED, type: 'warning' });
    setMenuOpenId(null);
  };

  const handleApplyPreset = async (preset: BucketPreset) => {
    await applyPreset(preset.id);
    addToast({ message: `Applied preset: ${preset.name}`, type: 'success' });
    setShowPresets(false);
  };

  const handleClearBuckets = async () => {
    await clearBuckets();
      addToast({ message: ToastMessages.ALL_BUCKETS_CLEARED, type: 'warning' });
  };

  const getBucketTotal = (bucketId: string) => {
    return transactions
      .filter(t => t.bucketId === bucketId)
      .reduce((sum, t) => sum + t.debit - t.credit, 0);
  };

  const getTransactionCount = (bucketId: string) => {
    return transactions.filter(t => t.bucketId === bucketId).length;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">Your Buckets</h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">({buckets.length})</span>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="danger"
            onClick={handleClearBuckets}
            leftIcon={
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            }
          >
            Clear All
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={() => setShowPresets(true)}
            leftIcon={
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            }
          >
            Apply Preset
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {buckets.map(bucket => {
          const total = getBucketTotal(bucket.id);
          const count = getTransactionCount(bucket.id);
          const isMenuOpen = menuOpenId === bucket.id;

          return (
            <div
              key={bucket.id}
              className="relative rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
              style={{ backgroundColor: bucket.color + '20' }}
            >
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div
                    className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl shadow-inner"
                    style={{ backgroundColor: bucket.color }}
                  >
                    {bucket.emoji}
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => setMenuOpenId(isMenuOpen ? null : bucket.id)}
                      className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                      </svg>
                    </button>
                    {isMenuOpen && (
                      <div className="absolute right-0 mt-1 w-32 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-10">
                        <button
                          onClick={() => handleEdit(bucket)}
                          className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(bucket.id)}
                          className="w-full text-left px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm mb-1">{bucket.name}</h4>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                  {formatCurrency(total)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {count} {count === 1 ? 'transaction' : 'transactions'}
                </p>
              </div>
            </div>
          );
        })}

        <button
          onClick={openCreateModal}
          className="rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 flex flex-col items-center justify-center p-6 min-h-[180px] transition-colors group"
        >
          <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center mb-2 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50">
            <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">
            Create Bucket
          </span>
          <span className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            Add a new bucket
          </span>
        </button>
      </div>

      {buckets.length === 0 && (
        <p className="text-center text-gray-500 dark:text-gray-400 py-4">
          No buckets yet. Create one below or apply a preset.
        </p>
      )}

      <Modal isOpen={showBucketModal} onClose={closeModal} title={editingId ? 'Edit Bucket' : 'Create Bucket'}>
        <div className="space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Bucket name"
            className="border rounded-lg px-3 py-2 bg-white text-gray-900 border-gray-300 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
          />
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-900 dark:text-gray-100">Emoji</label>
            <EmojiPicker value={emoji} onChange={setEmoji} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-900 dark:text-gray-100">Color</label>
            <ColorPicker value={color} onChange={setColor} />
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              className="flex-1"
              leftIcon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              }
            >
              {editingId ? 'Update' : 'Create'}
            </Button>
            <Button variant="secondary" onClick={closeModal} className="flex-1">Cancel</Button>
          </div>
        </div>
      </Modal>

      {showPresets && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowPresets(false)}>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
              <h2 className="text-lg font-semibold dark:text-gray-100">Apply Preset</h2>
              <button onClick={() => setShowPresets(false)} className="text-gray-400 dark:text-gray-300 hover:text-gray-600 dark:hover:text-white text-2xl leading-none">×</button>
            </div>
            <div className="overflow-y-auto p-4 space-y-3">
              {presets.map(preset => (
                <div key={preset.id} className="border rounded-lg p-4 dark:border-gray-700">
                  <h4 className="font-semibold mb-2 dark:text-gray-100">{preset.name}</h4>
                  <div className="flex flex-wrap gap-3 mb-3">
                    {preset.buckets.map(b => (
                      <BucketVisual
                        key={b.name}
                        bucket={{ ...b, id: b.name }}
                        size="sm"
                      />
                    ))}
                  </div>
                  <Button size="sm" onClick={() => handleApplyPreset(preset)}>Apply Preset</Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
