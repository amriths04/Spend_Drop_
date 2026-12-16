import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type { Transaction } from '../types';
import * as db from '../db';
import { computeDedupKey } from '../lib/dedup';

interface TransactionState {
  transactions: Transaction[];
  loading: boolean;

  loadTransactions: () => Promise<void>;
  addTransactions: (txs: Omit<Transaction, 'id' | 'bucketId'>[]) => Promise<{ imported: number; skipped: number; partialMatches?: Array<{ newTx: Omit<Transaction, 'id' | 'bucketId'>; existing: { debit: number; credit: number; id: string; fingerprint: string } }> }>;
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
    // Compute dedupKeys for all new transactions
    const dedupKeys = await Promise.all(newTxs.map(t => computeDedupKey({
      date: t.date,
      description: t.description,
      debit: t.debit,
      credit: t.credit,
      balance: t.balance,
    })));

    // Batch check existing dedupKeys
    const existingDedupKeys = await db.checkDedupKeysExist(dedupKeys);

    // Build partial match queries for date+description pairs
    const dateDescPairs = newTxs.map(t => ({ date: t.date, description: t.description }));
    const partialMatchesMap = await db.findPartialMatches(dateDescPairs);

    const withIds: Transaction[] = [];
    let skipped = 0;
    let partialMatches: Array<{ newTx: Omit<Transaction, 'id' | 'bucketId'>; existing: { debit: number; credit: number; id: string; fingerprint: string } }> = [];

    for (let i = 0; i < newTxs.length; i++) {
      const t = newTxs[i];
      const dedupKey = dedupKeys[i];

      if (existingDedupKeys.has(dedupKey)) {
        skipped++;
        continue;
      }

      // Check for partial match (same date+desc, different amount)
      const partialKey = `${t.date}|${t.description}`;
      const existingPartial = partialMatchesMap.get(partialKey);
      if (existingPartial && (existingPartial.debit !== t.debit || existingPartial.credit !== t.credit)) {
        partialMatches.push({ newTx: t, existing: existingPartial });
        continue;
      }

      existingDedupKeys.add(dedupKey);
      withIds.push({ ...t, id: nanoid(), bucketId: null, dedupKey });
    }

    if (withIds.length === 0 && partialMatches.length === 0) return { imported: 0, skipped };

    // If partial matches found, return them for user prompt
    if (partialMatches.length > 0) {
      return { imported: 0, skipped, partialMatches };
    }

    await db.putManyTransactions(withIds);
    set(state => ({ transactions: [...state.transactions, ...withIds] }));
    return { imported: withIds.length, skipped };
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

