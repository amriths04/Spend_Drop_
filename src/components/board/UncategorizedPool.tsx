import { useDroppable } from '@dnd-kit/core';
import type { Transaction } from '../../types';
import { TransactionCard } from './TransactionCard';

interface UncategorizedPoolProps {
  transactions: Transaction[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function UncategorizedPool({ transactions, onEdit, onDelete }: UncategorizedPoolProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: 'uncategorized',
    data: { type: 'bucket', bucket: null },
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex-shrink-0 w-80 bg-yellow-50 dark:bg-yellow-900/30 rounded-xl border-2 transition-colors ${
        isOver ? 'border-yellow-400 dark:border-yellow-500 bg-yellow-100 dark:bg-yellow-900/50' : 'border-yellow-200 dark:border-yellow-700'
      }`}
    >
      <div className="p-4 border-b border-yellow-200 dark:border-yellow-700">
        <h3 className="font-semibold text-gray-800 dark:text-gray-100">Uncategorized</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">{transactions.length} transactions</p>
      </div>
      <div className="p-3 space-y-2 overflow-y-auto max-h-[calc(100vh-300px)]">
        {transactions.length === 0 ? (
          <p className="text-center text-gray-400 dark:text-gray-500 text-sm py-8">No uncategorized transactions</p>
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
}
