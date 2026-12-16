import { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  pointerWithin,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import type { Transaction, Bucket } from '../../types';
import TransactionCard from './TransactionCard';
import { BucketVisual } from '../shared/BucketVisual';

interface KanbanBoardProps {
  transactions: Transaction[];
  buckets: Bucket[];
  onMoveTransaction: (transactionId: string, bucketId: string | null) => void;
  onEditTransaction: (id: string) => void;
  onDeleteTransaction: (id: string) => void;
}

export function KanbanBoard({
  transactions,
  buckets,
  onMoveTransaction,
  onEditTransaction,
  onDeleteTransaction,
}: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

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

  const sortedBuckets = useMemo(() => [...buckets].sort((a, b) => a.order - b.order), [buckets]);

  const bucketCountMap = useMemo(() => {
    const map = new Map<string | null, number>();
    for (const tx of transactions) {
      map.set(tx.bucketId, (map.get(tx.bucketId) ?? 0) + 1);
    }
    return map;
  }, [transactions]);

  const bucketMap = useMemo(() => new Map(buckets.map(b => [b.id, b])), [buckets]);

  const getBucketCount = (bucketId: string | null) => bucketCountMap.get(bucketId) ?? 0;

  const getBucketForTransaction = (tx: Transaction) => bucketMap.get(tx.bucketId ?? null);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-5 overflow-x-auto pb-4 pt-3 px-4 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
        <BucketVisual bucket={null} size="md" count={getBucketCount(null)} />
        {sortedBuckets.map(bucket => (
          <BucketVisual
            key={bucket.id}
            bucket={bucket}
            size="md"
            count={getBucketCount(bucket.id)}
          />
        ))}
      </div>
      <div className="p-4 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 220px)' }}>
        {transactions.length === 0 ? (
          <p className="text-center text-gray-400 dark:text-gray-500 py-8">No transactions yet. Upload a file to get started.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {[...transactions].sort((a, b) => {
              const aUnassigned = a.bucketId === null ? 0 : 1;
              const bUnassigned = b.bucketId === null ? 0 : 1;
              return aUnassigned - bUnassigned;
            }).map(tx => {
              const bucket = getBucketForTransaction(tx);
              return (
                <div
                  key={tx.id}
                  className="relative rounded-lg overflow-hidden"
                  style={{ borderLeft: `4px solid ${bucket?.color || '#e5e7eb'}` }}
                >
                  <TransactionCard
                    transaction={tx}
                    onEdit={onEditTransaction}
                    onDelete={onDeleteTransaction}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
      <DragOverlay dropAnimation={null}>
        {activeTransaction ? (
          <TransactionCard
            transaction={activeTransaction}
            onEdit={onEditTransaction}
            onDelete={onDeleteTransaction}
            isDragging
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
