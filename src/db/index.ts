import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { Transaction, Bucket, CategorizationRule, BucketPreset, UploadedFile } from '../types';

interface SpendDropDB extends DBSchema {
  transactions: {
    key: string;
    value: Transaction;
    indexes: {
      'by-date': string;
      'by-bucket': string;
    };
  };
  buckets: {
    key: string;
    value: Bucket;
    indexes: {
      'by-order': number;
    };
  };
  rules: {
    key: string;
    value: CategorizationRule;
  };
  presets: {
    key: string;
    value: BucketPreset;
  };
  files: {
    key: string;
    value: UploadedFile;
  };
}

const DB_NAME = 'spend-drop';
const DB_VERSION = 1;

export async function getDB(): Promise<IDBPDatabase<SpendDropDB>> {
  return openDB<SpendDropDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const txStore = db.createObjectStore('transactions', { keyPath: 'id' });
      txStore.createIndex('by-date', 'date');
      txStore.createIndex('by-bucket', 'bucketId');

      const bucketStore = db.createObjectStore('buckets', { keyPath: 'id' });
      bucketStore.createIndex('by-order', 'order');

      db.createObjectStore('rules', { keyPath: 'id' });
      db.createObjectStore('presets', { keyPath: 'id' });
      db.createObjectStore('files', { keyPath: 'id' });
    },
  });
}

export async function getAllTransactions(): Promise<Transaction[]> {
  const db = await getDB();
  return db.getAll('transactions');
}

export async function putTransaction(tx: Transaction): Promise<void> {
  const db = await getDB();
  await db.put('transactions', tx);
}

export async function putManyTransactions(txs: Transaction[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('transactions', 'readwrite');
  await Promise.all([...txs.map(t => tx.store.put(t)), tx.done]);
}

export async function deleteTransaction(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('transactions', id);
}

export async function getAllBuckets(): Promise<Bucket[]> {
  const db = await getDB();
  return db.getAllFromIndex('buckets', 'by-order');
}

export async function putBucket(bucket: Bucket): Promise<void> {
  const db = await getDB();
  await db.put('buckets', bucket);
}

export async function deleteBucket(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('buckets', id);
}

export async function getAllRules(): Promise<CategorizationRule[]> {
  const db = await getDB();
  return db.getAll('rules');
}

export async function clearAllRules(): Promise<void> {
  const db = await getDB();
  await db.clear('rules');
}

export async function clearAllBuckets(): Promise<void> {
  const db = await getDB();
  await db.clear('buckets');
}

export async function putRule(rule: CategorizationRule): Promise<void> {
  const db = await getDB();
  await db.put('rules', rule);
}

export async function deleteRule(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('rules', id);
}

export async function clearAllData(): Promise<void> {
  const db = await getDB();
  await Promise.all([
    db.clear('transactions'),
    db.clear('buckets'),
    db.clear('rules'),
    db.clear('files'),
  ]);
}

export async function getAllFiles(): Promise<UploadedFile[]> {
  const db = await getDB();
  return db.getAll('files');
}

export async function getFile(id: string): Promise<UploadedFile | undefined> {
  const db = await getDB();
  return db.get('files', id);
}

export async function putFile(file: UploadedFile): Promise<void> {
  const db = await getDB();
  await db.put('files', file);
}

export async function deleteFile(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('files', id);
}
