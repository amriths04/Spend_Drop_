import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { Transaction, Bucket } from '../../types';
import TransactionCard from './TransactionCard';
import { formatCurrency } from '../../lib/dateUtils';

interface BucketColumnProps {
  bucket: Bucket;
  transactions: Transaction[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const BucketColumn = React.memo(function BucketColumn({ bucket, transactions, onEdit, onDelete }: BucketColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: bucket.id,
    data: { type: 'bucket', bucket },
  });

  const totalDebit = React.useMemo(() => transactions.reduce((sum, t) => sum + t.debit, 0), [transactions]);

  return (
    <div
      ref={setNodeRef}
      className={`flex-shrink-0 w-80 bg-gray-50 dark:bg-gray-800 rounded-xl border-2 transition-colors ${
        isOver ? 'border-blue-400 dark:border-blue-500 bg-blue-50 dark:bg-blue-900/30' : 'border-gray-200 dark:border-gray-700'
      }`}
    >
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">{bucket.emoji}</span>
          <h3 className="font-semibold text-gray-800 dark:text-gray-100">{bucket.name}</h3>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{transactions.length} transactions</p>
        <p className="text-sm font-medium text-red-600 dark:text-red-400">{formatCurrency(totalDebit)}</p>
      </div>
      <div className="p-3 space-y-2 overflow-y-auto max-h-[calc(100vh-300px)]">
        {transactions.length === 0 ? (
          <p className="text-center text-gray-400 dark:text-gray-500 text-sm py-8">Drop transactions here</p>
        ) : (
          transactions.map(tx => (
            <TransactionCard
              key={tx.id}
              transaction={tx}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  );
});

export default BucketColumn;
