import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { Transaction } from '../../types';
import { formatCurrency, formatDate } from '../../lib/dateUtils';

interface TransactionCardProps {
  transaction: Transaction;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  isDragging?: boolean;
}

const TransactionCard = React.memo(function TransactionCard({ transaction, onEdit, onDelete, isDragging }: TransactionCardProps) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: transaction.id,
    data: { type: 'transaction', transaction },
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    opacity: isDragging ? 0.5 : 1,
  } : undefined;

  const amount = transaction.debit > 0 ? transaction.debit : transaction.credit;
  const isDebit = transaction.debit > 0;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow ${
        isDragging ? 'shadow-lg rotate-2' : ''
      }`}
    >
      <div className="flex justify-between items-start mb-1">
        <p className="font-medium text-sm text-gray-800 dark:text-gray-100 flex-1 truncate pr-2" title={transaction.rawDescription ?? transaction.description}>{transaction.description}</p>
        <span className={`text-sm font-semibold ${isDebit ? 'text-red-600' : 'text-green-600'}`}>
          {isDebit ? '-' : '+'}{formatCurrency(amount)}
        </span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-500 dark:text-gray-400">{formatDate(transaction.date)}</span>
        <div className="flex gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(transaction.id); }}
            className="text-xs text-gray-400 dark:text-gray-500 hover:text-blue-600 px-1"
          >
            Edit
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(transaction.id); }}
            className="text-xs text-gray-400 dark:text-gray-500 hover:text-red-600 px-1"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
});

export default TransactionCard;
