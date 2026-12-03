import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type { Transaction } from '../types';
import * as db from '../db';

interface TransactionState {
  transactions: Transaction[];
  loading: boolean;

  loadTransactions: () => Promise<void>;
  addTransactions: (txs: Omit<Transaction, 'id' | 'bucketId'>[]) => Promise<void>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  moveToBucket: (transactionId: string, bucketId: string | null) => Promise<void>;
  bulkMoveToBucket: (transactionIds: string[], bucketId: string | null) => Promise<void>;
  getByBucket: (bucketId: string | null) => Transaction[];
  getFiltered: (startDate?: string, endDate?: string) => Transaction[];
  clearTransactionsByFile: (fileId: string) => Promise<void>;
  clearAllTransactions: () => Promise<void>;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  loading: false,

  loadTransactions: async () => {
    set({ loading: true });
    const transactions = await db.getAllTransactions();
    set({ transactions, loading: false });
  },

  addTransactions: async (newTxs) => {
    const withIds: Transaction[] = newTxs.map(t => ({ ...t, id: nanoid(), bucketId: null }));
    await db.putManyTransactions(withIds);
    set(state => ({ transactions: [...state.transactions, ...withIds] }));
  },

  updateTransaction: async (id, updates) => {
    const tx = get().transactions.find(t => t.id === id);
    if (!tx) return;
    const updated = { ...tx, ...updates };
    await db.putTransaction(updated);
    set(state => ({
      transactions: state.transactions.map(t => t.id === id ? updated : t),
    }));
  },

  deleteTransaction: async (id) => {
    await db.deleteTransaction(id);
    set(state => ({
      transactions: state.transactions.filter(t => t.id !== id),
    }));
  },

  moveToBucket: async (transactionId, bucketId) => {
    await get().updateTransaction(transactionId, { bucketId });
  },

  bulkMoveToBucket: async (transactionIds, bucketId) => {
    const promises = transactionIds.map(id => get().updateTransaction(id, { bucketId }));
    await Promise.all(promises);
  },

  getByBucket: (bucketId) => {
    return get().transactions.filter(t => t.bucketId === bucketId);
  },

  getFiltered: (startDate, endDate) => {
    return get().transactions.filter(t => {
      if (startDate && t.date < startDate) return false;
      if (endDate && t.date > endDate) return false;
      return true;
    });
  },

  clearTransactionsByFile: async (fileId) => {
    // Delete from DB directly via a full scan — does not depend on in-memory state
    // so it works correctly even after a page refresh when state may be stale.
    const all = await db.getAllTransactions();
    const toDelete = all.filter(t => t.fileId === fileId);
    await Promise.all(toDelete.map(t => db.deleteTransaction(t.id)));
    set(state => ({
      transactions: state.transactions.filter(t => t.fileId !== fileId),
    }));
  },

  clearAllTransactions: async () => {
    const db_ = await import('../db');
    const all = await db_.getAllTransactions();
    await Promise.all(all.map(t => db_.deleteTransaction(t.id)));
    set({ transactions: [] });
  },
}));

