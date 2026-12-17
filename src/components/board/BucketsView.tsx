import { useState, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  pointerWithin,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import type { Transaction, Bucket } from '../../types';
import TransactionCard from './TransactionCard';
import { BucketVisual } from '../shared/BucketVisual';
import BucketCard from '../shared/Bucket';
import { useBucketStore } from '../../stores/bucketStore';
import { Button } from '../shared/Button';
import { Modal } from '../shared/Modal';
import { EmojiPicker } from '../shared/EmojiPicker';
import { ColorPicker } from '../shared/ColorPicker';
import { useAutoCloseOnRouteChange } from '../../hooks/useAutoCloseOnRouteChange';
import { useToastStore } from '../shared/Toast';
import { ToastMessages } from '../../utils/toastMessages';
import { formatCurrency } from '../../lib/dateUtils';

interface BucketsViewProps {
  transactions: Transaction[];
  buckets: Bucket[];
  onMoveTransaction: (transactionId: string, bucketId: string | null) => void;
  onDeleteTransaction: (id: string) => void;
}

export function BucketsView({
  transactions,
  buckets,
  onMoveTransaction,
  onDeleteTransaction,
}: BucketsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showBucketModal, setShowBucketModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('📦');
  const [color, setColor] = useState('#6b7280');

  const { addBucket, updateBucket, deleteBucket, applyPreset, presets, clearBuckets } = useBucketStore();
  const addToast = useToastStore(state => state.addToast);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const sortedBuckets = useMemo(() => [...buckets].sort((a, b) => a.order - b.order), [buckets]);

  const unsortedTransactions = useMemo(
    () =>
      transactions
        .filter(t => t.bucketId === null)
        .filter(t =>
          t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.category.toLowerCase().includes(searchQuery.toLowerCase())
        ),
    [transactions, searchQuery]
  );

  const getBucketTransactions = (bucketId: string) => {
    return transactions.filter(t => t.bucketId === bucketId);
  };

  const getBucketTotal = (bucketId: string) => {
    return transactions
      .filter(t => t.bucketId === bucketId)
      .reduce((sum, t) => sum + t.debit - t.credit, 0);
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const transactionId = active.id as string;
    const bucketId = over.id as string;

    const tx = transactions.find(t => t.id === transactionId);
    if (!tx || tx.bucketId === bucketId) return;

    onMoveTransaction(transactionId, bucketId === 'uncategorized' ? null : bucketId);
  };

  const activeTransaction = activeId ? transactions.find(t => t.id === activeId) : null;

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

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _handleEdit = (bucket: Bucket) => {
    setEditingId(bucket.id);
    setName(bucket.name);
    setEmoji(bucket.emoji);
    setColor(bucket.color);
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

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _handleDelete = async (id: string) => {
    const count = transactions.filter(t => t.bucketId === id).length;
    if (count > 0 && !confirm(`This bucket has ${count} transactions. They will become uncategorized. Continue?`)) {
      return;
    }
    await deleteBucket(id);
    addToast({ message: ToastMessages.BUCKET_DELETED, type: 'warning' });
  };

  const handleApplyPreset = async (preset: { id: string; name: string; buckets: Omit<Bucket, 'id'>[] }) => {
    await applyPreset(preset.id);
    addToast({ message: `Applied preset: ${preset.name}`, type: 'success' });
    setShowPresets(false);
  };

  const handleClearBuckets = async () => {
    await clearBuckets();
    addToast({ message: ToastMessages.ALL_BUCKETS_CLEARED, type: 'warning' });
  };

  const [showPresets, setShowPresets] = useState(false);

  // Auto-close modals when switching tabs or pages
  useAutoCloseOnRouteChange(showBucketModal, closeModal);
  useAutoCloseOnRouteChange(showPresets, () => setShowPresets(false));

  function DroppableBucketCard({ bucket, children }: { bucket: Bucket; children: React.ReactNode }) {
    const { setNodeRef, isOver } = useDroppable({
      id: bucket.id,
      data: { type: 'bucket', bucket },
    });
    return (
      <div ref={setNodeRef} className={isOver ? 'ring-2 ring-blue-400 rounded-xl' : ''}>
        {children}
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-6 h-full p-2">
        <div className="w-80 flex-shrink-0 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col h-full">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">
              Unsorted Transactions ({unsortedTransactions.length})
            </h3>
            <div className="relative">
              <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search transactions..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {unsortedTransactions.length === 0 ? (
              <p className="text-center text-gray-400 dark:text-gray-500 text-sm py-4">
                {searchQuery ? 'No matching transactions' : 'All transactions sorted'}
              </p>
            ) : (
              unsortedTransactions.map(tx => (
                <TransactionCard
                  key={tx.id}
                  transaction={tx}
                  onDelete={onDeleteTransaction}
                />
              ))
            )}
          </div>
        </div>

        <div className="flex-1 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center flex-shrink-0">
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

          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 content-start">
            {sortedBuckets.map(bucket => {
              const bucketTransactions = getBucketTransactions(bucket.id);
              const total = getBucketTotal(bucket.id);

              return (
                <DroppableBucketCard key={bucket.id} bucket={bucket}>
                  <div className="rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow overflow-hidden bg-white dark:bg-gray-800">
                  <div className="relative">
                    <div className="absolute top-2 right-2 flex gap-1 z-10">
                      <button onClick={() => _handleEdit(bucket)} className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">Edit</button>
                      <button onClick={() => _handleDelete(bucket.id)} className="text-xs text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-200">Delete</button>
                    </div>
                    <BucketCard
                      name={bucket.name}
                      emoji={bucket.emoji}
                      color={bucket.color}
                      amount={formatCurrency(total)}
                      count={bucketTransactions.length}
                    />
                  </div>
                </div>
              </DroppableBucketCard>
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
        </div>
      </div>
      </div>

      <DragOverlay dropAnimation={null}>
        {activeTransaction ? (
          <TransactionCard
            transaction={activeTransaction}
            onDelete={onDeleteTransaction}
            isDragging
          />
        ) : null}
      </DragOverlay>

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
            <Button onClick={handleSave}>{editingId ? 'Update' : 'Create'}</Button>
            <Button variant="secondary" onClick={closeModal}>Cancel</Button>
          </div>
        </div>
      </Modal>

{showPresets && (
        <Modal isOpen={showPresets} onClose={() => setShowPresets(false)} title="Apply Preset" size="lg">
          <div className="space-y-3">
            {presets.map(preset => (
              <div key={preset.id} className="border rounded-lg p-4 dark:border-gray-700">
                <h4 className="font-semibold mb-2 dark:text-gray-100">{preset.name}</h4>
                <div className="flex flex-wrap gap-3 mb-3">
                  {preset.buckets.map(b => (
                    <BucketVisual
                      key={b.name}
                      bucket={{ ...b, id: b.name, order: 0, isDefault: false }}
                      size="sm"
                    />
                  ))}
                </div>
                <Button size="sm" onClick={() => handleApplyPreset(preset)}>Apply Preset</Button>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </DndContext>
  );
}
