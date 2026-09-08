# Spend Drop V1 — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a client-side React app that lets users upload Excel bank statements, parse transactions into draggable cards, organize them into custom buckets (Kanban-style), and view spending totals with charts.

**Architecture:** Fully client-side SPA — no backend. Excel files are parsed in-browser with SheetJS. State is managed with Zustand and persisted to IndexedDB via the `idb` library. Drag-and-drop uses `@dnd-kit`. UI is Tailwind CSS. Desktop-only for V1.

**Tech Stack:** React 18+, TypeScript, Vite, Tailwind CSS, Zustand, @dnd-kit, SheetJS (xlsx), idb, Recharts (charts), date-fns

---

## Data Models

```typescript
// src/types/index.ts

interface Transaction {
  id: string;            // nanoid
  date: string;          // ISO date string
  description: string;
  debit: number;         // 0 if credit
  credit: number;        // 0 if debit
  category: string;      // user-assigned or auto-detected
  bucketId: string | null; // null = uncategorized
}

interface Bucket {
  id: string;            // nanoid
  name: string;
  emoji: string;         // e.g. "🍔"
  color: string;         // tailwind color class or hex
  order: number;         // display order
  isDefault: boolean;    // is this the "Uncategorized" bucket
}

interface CategorizationRule {
  id: string;
  pattern: string;       // substring match on description
  bucketId: string;      // auto-assign to this bucket
}

interface BucketPreset {
  id: string;
  name: string;          // e.g. "Personal Finance", "Business"
  buckets: Omit<Bucket, 'id'>[];
}

interface ColumnMapping {
  date: string | null;
  description: string | null;
  debit: string | null;
  credit: string | null;
  category: string | null;
}

// Undo/Redo
interface HistoryEntry {
  type: 'MOVE' | 'EDIT' | 'DELETE' | 'BULK_CATEGORIZE';
  timestamp: number;
  before: Partial<Transaction>;
  after: Partial<Transaction>;
  transactionId: string;
}
```

---

## Project Structure

```
spend-drop/
├── public/
│   └── favicon.svg
├── src/
│   ├── main.tsx                    # App entry
│   ├── App.tsx                     # Root component, layout
│   ├── types/
│   │   └── index.ts                # All TypeScript interfaces
│   ├── stores/
│   │   ├── transactionStore.ts     # Zustand store for transactions
│   │   ├── bucketStore.ts          # Zustand store for buckets
│   │   ├── historyStore.ts         # Zustand store for undo/redo
│   │   └── uiStore.ts             # Zustand store for UI state (filters, modals)
│   ├── db/
│   │   └── index.ts                # IndexedDB setup via idb
│   ├── lib/
│   │   ├── excelParser.ts          # SheetJS parsing logic
│   │   ├── categorizer.ts          # Auto-categorization engine
│   │   ├── exporter.ts             # Export to Excel/CSV
│   │   └── dateUtils.ts            # Date filtering helpers
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx          # App header with actions
│   │   │   └── Sidebar.tsx         # Optional sidebar for filters
│   │   ├── upload/
│   │   │   ├── UploadZone.tsx      # Drag-and-drop file upload area
│   │   │   ├── ColumnMapper.tsx    # Column mapping UI
│   │   │   └── ValidationReport.tsx # Row validation errors
│   │   ├── board/
│   │   │   ├── KanbanBoard.tsx     # Main board with DndContext
│   │   │   ├── BucketColumn.tsx    # Single bucket column
│   │   │   ├── TransactionCard.tsx # Draggable transaction card
│   │   │   └── UncategorizedPool.tsx # Pool for unmapped transactions
│   │   ├── buckets/
│   │   │   ├── BucketManager.tsx   # Create/edit/delete buckets
│   │   │   ├── BucketForm.tsx      # Bucket creation form
│   │   │   └── PresetSelector.tsx  # Bucket preset templates
│   │   ├── transactions/
│   │   │   ├── TransactionEditor.tsx # Inline edit modal/popover
│   │   │   └── TransactionList.tsx   # List view (alternative to board)
│   │   ├── rules/
│   │   │   ├── RuleManager.tsx     # Manage auto-categorization rules
│   │   │   └── RuleForm.tsx        # Create/edit rule
│   │   ├── charts/
│   │   │   ├── SpendingOverview.tsx # Main chart dashboard
│   │   │   ├── PieChart.tsx        # Spending by bucket pie chart
│   │   │   └── BarChart.tsx        # Monthly spending bar chart
│   │   ├── filters/
│   │   │   └── DateFilter.tsx      # Date range / period picker
│   │   └── shared/
│   │       ├── EmojiPicker.tsx     # Simple emoji picker
│   │       ├── ColorPicker.tsx     # Color selection
│   │       ├── Modal.tsx           # Reusable modal
│   │       ├── Button.tsx          # Styled button
│   │       └── Toast.tsx           # Notification toasts
│   └── hooks/
│       ├── useTransactions.ts      # Transaction operations hook
│       ├── useBuckets.ts           # Bucket operations hook
│       └── useUndoRedo.ts          # Undo/redo hook
├── index.html
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
├── package.json
└── postcss.config.js
```

---

## Tasks

### Task 1: Project Scaffolding

**Files:**
- Create: all config files, `src/main.tsx`, `src/App.tsx`, `index.html`

**Step 1: Initialize Vite project**

```bash
cd D:\PROJECTS\Spend_Drop
npm create vite@latest . -- --template react-ts
```

If the directory is not empty or prompts, use `--force` or answer yes to overwrite.

**Step 2: Install core dependencies**

```bash
npm install zustand @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities xlsx idb nanoid recharts date-fns
npm install -D tailwindcss @tailwindcss/vite
```

**Step 3: Configure Tailwind CSS**

Update `src/index.css` to contain only:

```css
@import "tailwindcss";
```

Update `vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

**Step 4: Create folder structure**

Create all directories from the project structure above (empty folders with placeholder files if needed).

**Step 5: Verify setup**

```bash
npm run dev
```

Expected: Vite dev server starts, browser shows default React page with Tailwind styles working.

**Step 6: Commit**

```bash
git init
git add .
git commit -m "chore: scaffold Spend Drop with Vite, React, TS, Tailwind"
```

---

### Task 2: TypeScript Types & Data Models

**Files:**
- Create: `src/types/index.ts`

**Step 1: Create all type definitions**

Write the complete `src/types/index.ts` file with all interfaces listed in the Data Models section above: `Transaction`, `Bucket`, `CategorizationRule`, `BucketPreset`, `ColumnMapping`, `HistoryEntry`.

**Step 2: Verify types compile**

```bash
npx tsc --noEmit
```

Expected: No errors.

**Step 3: Commit**

```bash
git add src/types/
git commit -m "feat: add TypeScript data models"
```

---

### Task 3: IndexedDB Persistence Layer

**Files:**
- Create: `src/db/index.ts`

**Step 1: Implement IndexedDB setup**

```typescript
// src/db/index.ts
import { openDB, DBSchema, IDBPDatabase } from 'idb';
import type { Transaction, Bucket, CategorizationRule, BucketPreset } from '../types';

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
    },
  });
}

// CRUD helpers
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
  ]);
}
```

**Step 2: Verify types compile**

```bash
npx tsc --noEmit
```

**Step 3: Commit**

```bash
git add src/db/
git commit -m "feat: add IndexedDB persistence layer"
```

---

### Task 4: Zustand Stores

**Files:**
- Create: `src/stores/transactionStore.ts`
- Create: `src/stores/bucketStore.ts`
- Create: `src/stores/historyStore.ts`
- Create: `src/stores/uiStore.ts`

**Step 1: Transaction store**

```typescript
// src/stores/transactionStore.ts
import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type { Transaction } from '../types';
import * as db from '../db';

interface TransactionState {
  transactions: Transaction[];
  loading: boolean;
  
  // Actions
  loadTransactions: () => Promise<void>;
  addTransactions: (txs: Omit<Transaction, 'id'>[]) => Promise<void>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  moveToBucket: (transactionId: string, bucketId: string | null) => Promise<void>;
  bulkMoveToBucket: (transactionIds: string[], bucketId: string | null) => Promise<void>;
  getByBucket: (bucketId: string | null) => Transaction[];
  getFiltered: (startDate?: string, endDate?: string) => Transaction[];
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
    const withIds: Transaction[] = newTxs.map(t => ({ ...t, id: nanoid() }));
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
}));
```

**Step 2: Bucket store**

```typescript
// src/stores/bucketStore.ts
import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type { Bucket, BucketPreset } from '../types';
import * as db from '../db';

const DEFAULT_PRESETS: BucketPreset[] = [
  {
    id: 'preset-personal',
    name: 'Personal Finance',
    buckets: [
      { name: 'Food & Dining', emoji: '🍔', color: '#ef4444', order: 0, isDefault: false },
      { name: 'Shopping', emoji: '🛍', color: '#f59e0b', order: 1, isDefault: false },
      { name: 'Transport', emoji: '🚗', color: '#3b82f6', order: 2, isDefault: false },
      { name: 'Bills & Utilities', emoji: '💡', color: '#8b5cf6', order: 3, isDefault: false },
      { name: 'Entertainment', emoji: '🎬', color: '#ec4899', order: 4, isDefault: false },
      { name: 'Income', emoji: '💰', color: '#22c55e', order: 5, isDefault: false },
      { name: 'Other', emoji: '📦', color: '#6b7280', order: 6, isDefault: false },
    ],
  },
  {
    id: 'preset-business',
    name: 'Business',
    buckets: [
      { name: 'Revenue', emoji: '💵', color: '#22c55e', order: 0, isDefault: false },
      { name: 'Payroll', emoji: '👥', color: '#3b82f6', order: 1, isDefault: false },
      { name: 'Office', emoji: '🏢', color: '#f59e0b', order: 2, isDefault: false },
      { name: 'Software', emoji: '💻', color: '#8b5cf6', order: 3, isDefault: false },
      { name: 'Marketing', emoji: '📣', color: '#ec4899', order: 4, isDefault: false },
      { name: 'Taxes', emoji: '🏛', color: '#ef4444', order: 5, isDefault: false },
    ],
  },
];

interface BucketState {
  buckets: Bucket[];
  presets: BucketPreset[];
  loading: boolean;

  loadBuckets: () => Promise<void>;
  addBucket: (bucket: Omit<Bucket, 'id'>) => Promise<Bucket>;
  updateBucket: (id: string, updates: Partial<Bucket>) => Promise<void>;
  deleteBucket: (id: string) => Promise<void>;
  reorderBuckets: (orderedIds: string[]) => Promise<void>;
  applyPreset: (presetId: string) => Promise<void>;
  getBucketTotals: (transactions: { bucketId: string | null; debit: number; credit: number }[]) => Map<string, { debit: number; credit: number }>;
}

export const useBucketStore = create<BucketState>((set, get) => ({
  buckets: [],
  presets: DEFAULT_PRESETS,
  loading: false,

  loadBuckets: async () => {
    set({ loading: true });
    const buckets = await db.getAllBuckets();
    set({ buckets, loading: false });
  },

  addBucket: async (bucket) => {
    const newBucket: Bucket = { ...bucket, id: nanoid() };
    await db.putBucket(newBucket);
    set(state => ({ buckets: [...state.buckets, newBucket] }));
    return newBucket;
  },

  updateBucket: async (id, updates) => {
    const bucket = get().buckets.find(b => b.id === id);
    if (!bucket) return;
    const updated = { ...bucket, ...updates };
    await db.putBucket(updated);
    set(state => ({
      buckets: state.buckets.map(b => b.id === id ? updated : b),
    }));
  },

  deleteBucket: async (id) => {
    await db.deleteBucket(id);
    set(state => ({
      buckets: state.buckets.filter(b => b.id !== id),
    }));
  },

  reorderBuckets: async (orderedIds) => {
    const buckets = get().buckets;
    const reordered = orderedIds.map((id, i) => {
      const bucket = buckets.find(b => b.id === id)!;
      return { ...bucket, order: i };
    });
    await Promise.all(reordered.map(b => db.putBucket(b)));
    set({ buckets: reordered });
  },

  applyPreset: async (presetId) => {
    const preset = get().presets.find(p => p.id === presetId);
    if (!preset) return;
    const newBuckets: Bucket[] = preset.buckets.map(b => ({ ...b, id: nanoid() }));
    await Promise.all(newBuckets.map(b => db.putBucket(b)));
    set(state => ({ buckets: [...state.buckets, ...newBuckets] }));
  },

  getBucketTotals: (transactions) => {
    const totals = new Map<string, { debit: number; credit: number }>();
    for (const tx of transactions) {
      const key = tx.bucketId ?? 'uncategorized';
      const current = totals.get(key) ?? { debit: 0, credit: 0 };
      totals.set(key, {
        debit: current.debit + tx.debit,
        credit: current.credit + tx.credit,
      });
    }
    return totals;
  },
}));
```

**Step 3: History store (undo/redo)**

```typescript
// src/stores/historyStore.ts
import { create } from 'zustand';
import type { HistoryEntry } from '../types';

interface HistoryState {
  past: HistoryEntry[];
  future: HistoryEntry[];

  push: (entry: HistoryEntry) => void;
  undo: () => HistoryEntry | null;
  redo: () => HistoryEntry | null;
  clear: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

const MAX_HISTORY = 50;

export const useHistoryStore = create<HistoryState>((set, get) => ({
  past: [],
  future: [],

  push: (entry) => {
    set(state => ({
      past: [...state.past.slice(-MAX_HISTORY + 1), entry],
      future: [], // clear future on new action
    }));
  },

  undo: () => {
    const { past } = get();
    if (past.length === 0) return null;
    const entry = past[past.length - 1];
    set(state => ({
      past: state.past.slice(0, -1),
      future: [entry, ...state.future],
    }));
    return entry;
  },

  redo: () => {
    const { future } = get();
    if (future.length === 0) return null;
    const entry = future[0];
    set(state => ({
      past: [...state.past, entry],
      future: state.future.slice(1),
    }));
    return entry;
  },

  clear: () => set({ past: [], future: [] }),
  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,
}));
```

**Step 4: UI store**

```typescript
// src/stores/uiStore.ts
import { create } from 'zustand';

interface UIState {
  // Date filter
  dateRange: { start: string | null; end: string | null };
  periodFilter: 'all' | 'this-month' | 'last-month' | 'this-week' | 'custom';

  // Modals
  showUpload: boolean;
  showBucketManager: boolean;
  showRuleManager: boolean;
  showCharts: boolean;
  editingTransactionId: string | null;

  // Actions
  setDateRange: (range: { start: string | null; end: string | null }) => void;
  setPeriodFilter: (period: UIState['periodFilter']) => void;
  setShowUpload: (show: boolean) => void;
  setShowBucketManager: (show: boolean) => void;
  setShowRuleManager: (show: boolean) => void;
  setShowCharts: (show: boolean) => void;
  setEditingTransactionId: (id: string | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  dateRange: { start: null, end: null },
  periodFilter: 'all',
  showUpload: false,
  showBucketManager: false,
  showRuleManager: false,
  showCharts: false,
  editingTransactionId: null,

  setDateRange: (range) => set({ dateRange: range }),
  setPeriodFilter: (period) => set({ periodFilter: period }),
  setShowUpload: (show) => set({ showUpload: show }),
  setShowBucketManager: (show) => set({ showBucketManager: show }),
  setShowRuleManager: (show) => set({ showRuleManager: show }),
  setShowCharts: (show) => set({ showCharts: show }),
  setEditingTransactionId: (id) => set({ editingTransactionId: id }),
}));
```

**Step 5: Verify types compile**

```bash
npx tsc --noEmit
```

**Step 6: Commit**

```bash
git add src/stores/
git commit -m "feat: add Zustand stores for transactions, buckets, history, UI"
```

---

### Task 5: Excel Parser & Column Mapper Logic

**Files:**
- Create: `src/lib/excelParser.ts`

**Step 1: Implement Excel parsing**

```typescript
// src/lib/excelParser.ts
import * as XLSX from 'xlsx';
import type { ColumnMapping, Transaction } from '../types';

export interface ParsedSheet {
  headers: string[];
  rows: Record<string, unknown>[];
  sheetName: string;
}

export interface ValidationError {
  rowIndex: number;
  field: string;
  value: unknown;
  message: string;
}

export interface ParseResult {
  transactions: Omit<Transaction, 'id' | 'bucketId'>[];
  errors: ValidationError[];
  totalRows: number;
}

/**
 * Parse an Excel/CSV file and return headers + raw rows.
 */
export function parseFile(file: File): Promise<ParsedSheet> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);
        const headers = jsonData.length > 0 ? Object.keys(jsonData[0]) : [];
        resolve({ headers, rows: jsonData, sheetName });
      } catch (err) {
        reject(new Error(`Failed to parse file: ${(err as Error).message}`));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Auto-detect column mapping by matching common header names.
 */
export function autoDetectMapping(headers: string[]): ColumnMapping {
  const lower = headers.map(h => h.toLowerCase().trim());
  
  const datePatterns = ['date', 'transaction date', 'txn date', 'posting date', 'value date'];
  const descPatterns = ['description', 'narration', 'particulars', 'details', 'transaction description', 'remarks'];
  const debitPatterns = ['debit', 'withdrawal', 'debit amount', 'dr', 'amount debited'];
  const creditPatterns = ['credit', 'deposit', 'credit amount', 'cr', 'amount credited'];
  const categoryPatterns = ['category', 'type', 'transaction type'];

  const find = (patterns: string[]): string | null => {
    for (const p of patterns) {
      const idx = lower.findIndex(h => h.includes(p));
      if (idx !== -1) return headers[idx];
    }
    return null;
  };

  return {
    date: find(datePatterns),
    description: find(descPatterns),
    debit: find(debitPatterns),
    credit: find(creditPatterns),
    category: find(categoryPatterns),
  };
}

/**
 * Convert raw rows to Transaction objects using the provided column mapping.
 * Returns valid transactions and any validation errors.
 */
export function mapRowsToTransactions(
  rows: Record<string, unknown>[],
  mapping: ColumnMapping
): ParseResult {
  const transactions: Omit<Transaction, 'id' | 'bucketId'>[] = [];
  const errors: ValidationError[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowErrors: ValidationError[] = [];

    // Parse date
    let date = '';
    if (mapping.date) {
      const rawDate = row[mapping.date];
      if (rawDate instanceof Date) {
        date = rawDate.toISOString().split('T')[0];
      } else if (typeof rawDate === 'string') {
        const parsed = new Date(rawDate);
        if (isNaN(parsed.getTime())) {
          rowErrors.push({ rowIndex: i, field: 'date', value: rawDate, message: 'Invalid date format' });
        } else {
          date = parsed.toISOString().split('T')[0];
        }
      } else if (typeof rawDate === 'number') {
        // Excel serial date number
        const excelEpoch = new Date(1899, 11, 30);
        const parsed = new Date(excelEpoch.getTime() + rawDate * 86400000);
        date = parsed.toISOString().split('T')[0];
      } else {
        rowErrors.push({ rowIndex: i, field: 'date', value: rawDate, message: 'Missing date' });
      }
    }

    // Parse description
    const description = mapping.description ? String(row[mapping.description] ?? '').trim() : '';
    if (!description) {
      rowErrors.push({ rowIndex: i, field: 'description', value: '', message: 'Missing description' });
    }

    // Parse debit
    let debit = 0;
    if (mapping.debit) {
      const raw = row[mapping.debit];
      const parsed = typeof raw === 'number' ? raw : parseFloat(String(raw ?? '0').replace(/[^0-9.-]/g, ''));
      debit = isNaN(parsed) ? 0 : Math.abs(parsed);
    }

    // Parse credit
    let credit = 0;
    if (mapping.credit) {
      const raw = row[mapping.credit];
      const parsed = typeof raw === 'number' ? raw : parseFloat(String(raw ?? '0').replace(/[^0-9.-]/g, ''));
      credit = isNaN(parsed) ? 0 : Math.abs(parsed);
    }

    // Parse category
    const category = mapping.category ? String(row[mapping.category] ?? '').trim() : '';

    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
    }

    // Still include the row even with errors (user can fix them)
    transactions.push({ date, description, debit, credit, category });
  }

  return { transactions, errors, totalRows: rows.length };
}
```

**Step 2: Verify types compile**

```bash
npx tsc --noEmit
```

**Step 3: Commit**

```bash
git add src/lib/excelParser.ts
git commit -m "feat: add Excel parser with column auto-detection"
```

---

### Task 6: Auto-Categorizer Engine

**Files:**
- Create: `src/lib/categorizer.ts`

**Step 1: Implement categorizer**

```typescript
// src/lib/categorizer.ts
import type { CategorizationRule, Transaction } from '../types';

/**
 * Apply categorization rules to a list of transactions.
 * Rules are matched by case-insensitive substring match on description.
 * First matching rule wins.
 */
export function categorizeTransactions(
  transactions: Omit<Transaction, 'id' | 'bucketId'>[],
  rules: CategorizationRule[]
): (Omit<Transaction, 'id'> & { bucketId: string | null })[] {
  return transactions.map(tx => {
    const matchingRule = rules.find(rule =>
      tx.description.toLowerCase().includes(rule.pattern.toLowerCase())
    );
    return {
      ...tx,
      bucketId: matchingRule?.bucketId ?? null,
    };
  });
}

/**
 * Default categorization rules for common Indian merchants/services.
 */
export const DEFAULT_RULES: Omit<CategorizationRule, 'id' | 'bucketId'>[] = [
  // Food & Dining
  { pattern: 'swiggy' },
  { pattern: 'zomato' },
  { pattern: 'uber eats' },
  { pattern: 'dominos' },
  { pattern: 'mcdonalds' },
  { pattern: 'starbucks' },
  { pattern: 'restaurant' },
  { pattern: 'cafe' },
  // Shopping
  { pattern: 'amazon' },
  { pattern: 'flipkart' },
  { pattern: 'myntra' },
  { pattern: 'ajio' },
  { pattern: 'meesho' },
  // Transport
  { pattern: 'uber' },
  { pattern: 'ola' },
  { pattern: 'rapido' },
  { pattern: 'metro' },
  { pattern: 'petrol' },
  { pattern: 'fuel' },
  // Bills
  { pattern: 'electricity' },
  { pattern: 'broadband' },
  { pattern: 'airtel' },
  { pattern: 'jio' },
  { pattern: 'vodafone' },
  { pattern: 'insurance' },
  // Entertainment
  { pattern: 'netflix' },
  { pattern: 'spotify' },
  { pattern: 'hotstar' },
  { pattern: 'prime video' },
  { pattern: 'youtube' },
  // Income
  { pattern: 'salary' },
  { pattern: 'interest' },
  { pattern: 'dividend' },
  { pattern: 'refund' },
];
```

Note: The `DEFAULT_RULES` don't have `bucketId` because the bucket IDs are only known after the user creates buckets. The implementer should add logic to match these patterns to buckets by name when applying a preset.

**Step 2: Commit**

```bash
git add src/lib/categorizer.ts
git commit -m "feat: add auto-categorization engine with default rules"
```

---

### Task 7: Export Functionality

**Files:**
- Create: `src/lib/exporter.ts`

**Step 1: Implement exporter**

```typescript
// src/lib/exporter.ts
import * as XLSX from 'xlsx';
import type { Transaction, Bucket } from '../types';

export function exportToExcel(
  transactions: Transaction[],
  buckets: Bucket[],
  filename: string = 'spend-drop-export.xlsx'
): void {
  const bucketMap = new Map(buckets.map(b => [b.id, b.name]));

  const data = transactions.map(tx => ({
    Date: tx.date,
    Description: tx.description,
    Debit: tx.debit || '',
    Credit: tx.credit || '',
    Category: tx.category,
    Bucket: tx.bucketId ? bucketMap.get(tx.bucketId) ?? 'Unknown' : 'Uncategorized',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');

  // Add summary sheet
  const summaryData = buckets.map(bucket => {
    const bucketTxs = transactions.filter(t => t.bucketId === bucket.id);
    return {
      Bucket: `${bucket.emoji} ${bucket.name}`,
      'Total Debit': bucketTxs.reduce((sum, t) => sum + t.debit, 0),
      'Total Credit': bucketTxs.reduce((sum, t) => sum + t.credit, 0),
      'Transaction Count': bucketTxs.length,
    };
  });
  const summarySheet = XLSX.utils.json_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  XLSX.writeFile(workbook, filename);
}

export function exportToCSV(
  transactions: Transaction[],
  buckets: Bucket[],
  filename: string = 'spend-drop-export.csv'
): void {
  const bucketMap = new Map(buckets.map(b => [b.id, b.name]));

  const data = transactions.map(tx => ({
    Date: tx.date,
    Description: tx.description,
    Debit: tx.debit || '',
    Credit: tx.credit || '',
    Category: tx.category,
    Bucket: tx.bucketId ? bucketMap.get(tx.bucketId) ?? 'Unknown' : 'Uncategorized',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
```

**Step 2: Commit**

```bash
git add src/lib/exporter.ts
git commit -m "feat: add Excel/CSV export with summary sheet"
```

---

### Task 8: Date Utilities

**Files:**
- Create: `src/lib/dateUtils.ts`

**Step 1: Implement date helpers**

```typescript
// src/lib/dateUtils.ts
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, subMonths, format } from 'date-fns';

export type PeriodFilter = 'all' | 'this-month' | 'last-month' | 'this-week' | 'custom';

export function getDateRange(period: PeriodFilter): { start: string | null; end: string | null } {
  const now = new Date();

  switch (period) {
    case 'this-month':
      return {
        start: format(startOfMonth(now), 'yyyy-MM-dd'),
        end: format(endOfMonth(now), 'yyyy-MM-dd'),
      };
    case 'last-month': {
      const lastMonth = subMonths(now, 1);
      return {
        start: format(startOfMonth(lastMonth), 'yyyy-MM-dd'),
        end: format(endOfMonth(lastMonth), 'yyyy-MM-dd'),
      };
    }
    case 'this-week':
      return {
        start: format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
        end: format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
      };
    case 'all':
    case 'custom':
    default:
      return { start: null, end: null };
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'dd MMM yyyy');
}
```

**Step 2: Commit**

```bash
git add src/lib/dateUtils.ts
git commit -m "feat: add date utility functions"
```

---

### Task 9: Shared UI Components

**Files:**
- Create: `src/components/shared/Modal.tsx`
- Create: `src/components/shared/Button.tsx`
- Create: `src/components/shared/Toast.tsx`
- Create: `src/components/shared/EmojiPicker.tsx`
- Create: `src/components/shared/ColorPicker.tsx`

**Step 1: Modal component**

A reusable modal with backdrop, close button, and keyboard escape support. Uses React portal.

**Step 2: Button component**

Styled button with variants: `primary`, `secondary`, `danger`, `ghost`. Sizes: `sm`, `md`, `lg`.

**Step 3: Toast component**

Simple toast notification system using Zustand or a lightweight toast library. Shows success/error/info messages.

**Step 4: EmojiPicker component**

A grid of common emoji options (food, transport, money, shopping, entertainment, etc.) — NOT a full emoji picker, just ~30 relevant emojis in a popover.

**Step 5: ColorPicker component**

A grid of ~12 preset colors (Tailwind palette) for bucket customization.

**Step 6: Commit**

```bash
git add src/components/shared/
git commit -m "feat: add shared UI components (Modal, Button, Toast, EmojiPicker, ColorPicker)"
```

---

### Task 10: Upload Zone & Column Mapper

**Files:**
- Create: `src/components/upload/UploadZone.tsx`
- Create: `src/components/upload/ColumnMapper.tsx`
- Create: `src/components/upload/ValidationReport.tsx`

**Step 1: UploadZone component**

- Full-page drop zone that accepts `.xlsx`, `.xls`, `.csv` files
- Click-to-browse fallback
- Shows file name and size after selection
- Calls `parseFile()` from `excelParser.ts`
- On success, opens `ColumnMapper`

**Step 2: ColumnMapper component**

- Shows detected headers in dropdown selects
- Auto-fills using `autoDetectMapping()`
- User can override each mapping (Date, Description, Debit, Credit, Category)
- "Preview" button shows first 5 rows with the mapping applied
- "Import" button triggers `mapRowsToTransactions()` and then auto-categorization
- Shows `ValidationReport` for any errors

**Step 3: ValidationReport component**

- Lists row-level errors grouped by field
- Each error shows: row number, field name, current value, error message
- "Fix" button lets user edit the value inline
- "Skip Row" button removes the row from import
- "Import Anyway" button imports all rows (including ones with errors)

**Step 4: Commit**

```bash
git add src/components/upload/
git commit -m "feat: add file upload zone, column mapper, and validation report"
```

---

### Task 11: Kanban Board (Drag & Drop Core)

**Files:**
- Create: `src/components/board/KanbanBoard.tsx`
- Create: `src/components/board/BucketColumn.tsx`
- Create: `src/components/board/TransactionCard.tsx`
- Create: `src/components/board/UncategorizedPool.tsx`

**Step 1: KanbanBoard component**

- Wraps everything in `<DndContext>` from `@dnd-kit/core`
- Horizontal scrolling container with `overflow-x-auto`
- First section: `UncategorizedPool` (transactions with `bucketId === null`)
- Then one `BucketColumn` per bucket, ordered by `bucket.order`
- Handles `onDragEnd` event: extracts `active.id` (transaction) and `over.id` (bucket), calls `moveToBucket()`
- Pushes undo entry to `historyStore` on every move
- Shows drag overlay with `<DragOverlay>` for visual feedback

**Step 2: BucketColumn component**

- Uses `useDroppable` from `@dnd-kit/core`
- Shows bucket header: emoji + name + total (debit sum)
- Visual highlight when card is being dragged over (border color change)
- Lists `TransactionCard` components for all transactions in this bucket
- Shows "empty bucket" placeholder when no transactions

**Step 3: TransactionCard component**

- Uses `useDraggable` from `@dnd-kit/core`
- Shows: description (bold), amount (debit in red with minus, credit in green with plus), date (small text)
- Click to open `TransactionEditor` (inline edit)
- Right-click or kebab menu: Edit, Delete, Move to... (bucket submenu)
- Visual states: normal, dragging (semi-transparent + shadow), disabled

**Step 4: UncategorizedPool component**

- Special bucket column for `bucketId === null`
- Header: "Uncategorized" with transaction count
- Search/filter bar to find specific transactions in the pool
- Collapsible/expandable

**Step 5: Commit**

```bash
git add src/components/board/
git commit -m "feat: add Kanban board with drag-and-drop"
```

---

### Task 12: Bucket Management

**Files:**
- Create: `src/components/buckets/BucketManager.tsx`
- Create: `src/components/buckets/BucketForm.tsx`
- Create: `src/components/buckets/PresetSelector.tsx`

**Step 1: BucketManager component**

- Modal/panel that lists all buckets
- Each bucket row shows: emoji, name, color swatch, transaction count, total amount
- Actions per bucket: Edit, Delete (with confirmation — warns if bucket has transactions)
- "Add Bucket" button opens `BucketForm`
- Drag to reorder buckets (optional, can use up/down arrows instead)

**Step 2: BucketForm component**

- Form fields: Name (text), Emoji (EmojiPicker), Color (ColorPicker)
- Reused for both create and edit (pre-fills when editing)
- Validation: name is required, name must be unique

**Step 3: PresetSelector component**

- Shows available presets (Personal Finance, Business)
- Preview of buckets in each preset
- "Apply Preset" button adds all preset buckets (does NOT replace existing)
- Warning if buckets with same names already exist

**Step 4: Commit**

```bash
git add src/components/buckets/
git commit -m "feat: add bucket management with presets"
```

---

### Task 13: Transaction Editor (Inline Edit)

**Files:**
- Create: `src/components/transactions/TransactionEditor.tsx`
- Create: `src/components/transactions/TransactionList.tsx`

**Step 1: TransactionEditor component**

- Opens as a popover or modal when clicking a transaction card
- Editable fields: date (date picker), description (text), debit (number), credit (number), category (text), bucket (dropdown)
- Save/Cancel buttons
- Pushes undo entry for edits

**Step 2: TransactionList component**

- Alternative table/list view of all transactions (not Kanban)
- Sortable columns: date, description, debit, credit, bucket
- Inline editing by clicking a cell
- Bulk select with checkboxes + bulk actions (move to bucket, delete)

**Step 3: Commit**

```bash
git add src/components/transactions/
git commit -m "feat: add transaction editor and list view"
```

---

### Task 14: Auto-Categorization Rules Manager

**Files:**
- Create: `src/components/rules/RuleManager.tsx`
- Create: `src/components/rules/RuleForm.tsx`

**Step 1: RuleManager component**

- Lists all categorization rules
- Each rule shows: pattern, target bucket name
- Actions: Edit, Delete
- "Add Rule" button
- "Apply Rules" button — re-runs all rules against uncategorized transactions
- Toggle to auto-apply rules on import

**Step 2: RuleForm component**

- Form: Pattern (text input with "contains" logic), Target Bucket (dropdown)
- "Test" button shows how many current transactions would match
- Save/Cancel

**Step 3: Commit**

```bash
git add src/components/rules/
git commit -m "feat: add auto-categorization rules manager"
```

---

### Task 15: Charts & Visualizations

**Files:**
- Create: `src/components/charts/SpendingOverview.tsx`
- Create: `src/components/charts/PieChart.tsx`
- Create: `src/components/charts/BarChart.tsx`

**Step 1: SpendingOverview component**

- Dashboard panel/modal showing spending analytics
- Summary cards at top: Total Debit, Total Credit, Net, Transaction Count
- Contains `PieChart` and `BarChart` components
- Respects current date filter

**Step 2: PieChart component (Recharts)**

- Pie chart of spending by bucket
- Each slice colored by bucket color
- Labels show bucket name + percentage
- Tooltip shows exact amount
- Legend with bucket names

**Step 3: BarChart component (Recharts)**

- Bar chart of spending by month (or week if date range is small)
- Stacked bars by bucket (optional) or simple total bars
- X-axis: time period, Y-axis: amount in INR

**Step 4: Commit**

```bash
git add src/components/charts/
git commit -m "feat: add spending charts with Recharts"
```

---

### Task 16: Date Filter

**Files:**
- Create: `src/components/filters/DateFilter.tsx`

**Step 1: DateFilter component**

- Quick period buttons: All, This Month, Last Month, This Week
- Custom date range: Start date picker + End date picker
- Updates `uiStore.dateRange` and `uiStore.periodFilter`
- Board and charts react to filter changes

**Step 2: Commit**

```bash
git add src/components/filters/
git commit -m "feat: add date filter with period presets"
```

---

### Task 17: Header & App Layout

**Files:**
- Create: `src/components/layout/Header.tsx`
- Modify: `src/App.tsx`

**Step 1: Header component**

- App title: "Spend Drop" with logo/icon
- Action buttons: Upload, Manage Buckets, Rules, Charts, Export
- Undo/Redo buttons (with keyboard shortcut indicators: Ctrl+Z / Ctrl+Y)
- Date filter integrated or as a toolbar row below

**Step 2: App.tsx - Main layout**

- On first load: show `UploadZone`
  - If no transactions exist, show full-page upload prompt
  - If transactions exist, show Kanban board
- Load data from IndexedDB on mount
- Register keyboard shortcuts (Ctrl+Z, Ctrl+Y)
- Render: Header -> DateFilter -> KanbanBoard
- Modals rendered conditionally based on `uiStore` state

**Step 3: Commit**

```bash
git add src/components/layout/ src/App.tsx
git commit -m "feat: add app layout with header and modal routing"
```

---

### Task 18: Undo/Redo Integration

**Files:**
- Create: `src/hooks/useUndoRedo.ts`

**Step 1: Implement undo/redo hook**

```typescript
// src/hooks/useUndoRedo.ts
import { useEffect, useCallback } from 'react';
import { useHistoryStore } from '../stores/historyStore';
import { useTransactionStore } from '../stores/transactionStore';

export function useUndoRedo() {
  const { undo, redo, canUndo, canRedo } = useHistoryStore();
  const { updateTransaction } = useTransactionStore();

  const handleUndo = useCallback(async () => {
    const entry = undo();
    if (!entry) return;
    // Restore the "before" state
    await updateTransaction(entry.transactionId, entry.before);
  }, [undo, updateTransaction]);

  const handleRedo = useCallback(async () => {
    const entry = redo();
    if (!entry) return;
    // Apply the "after" state
    await updateTransaction(entry.transactionId, entry.after);
  }, [redo, updateTransaction]);

  // Register keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'z') {
        e.preventDefault();
        handleUndo();
      }
      if (e.ctrlKey && e.key === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleUndo, handleRedo]);

  return { handleUndo, handleRedo, canUndo: canUndo(), canRedo: canRedo() };
}
```

**Step 2: Commit**

```bash
git add src/hooks/
git commit -m "feat: add undo/redo hook with keyboard shortcuts"
```

---

### Task 19: Integration & Polish

**Step 1: Wire everything together in App.tsx**

- Ensure all modals open/close correctly via `uiStore`
- Ensure Kanban board filters by date range
- Ensure bucket totals update in real-time
- Ensure export includes all current transactions (respecting filter)

**Step 2: Add empty states**

- No transactions: full-page upload prompt with instructions
- Empty bucket: subtle placeholder text
- No charts data: "Upload transactions to see charts"

**Step 3: Add loading states**

- File parsing: spinner/progress indicator
- IndexedDB operations: subtle loading indicator

**Step 4: Add confirmation dialogs**

- Delete transaction: "Are you sure?"
- Delete bucket with transactions: "This bucket has N transactions. They will become uncategorized."
- Clear all data: "This will delete all transactions, buckets, and rules."

**Step 5: Style polish**

- Consistent spacing and typography
- Card hover/focus states
- Smooth drag animations
- Responsive scroll behavior on the Kanban board
- Color-coded amounts (red for debit, green for credit)

**Step 6: Commit**

```bash
git add .
git commit -m "feat: wire up full app integration and polish"
```

---

### Task 20: Final Testing & Cleanup

**Step 1: Manual test checklist**

Run through each of these scenarios:

1. Upload a sample Excel file -> verify column auto-detection
2. Override column mapping manually -> verify import
3. Check validation errors appear for bad rows -> fix inline -> re-import
4. Create buckets from preset -> verify they appear on board
5. Create a custom bucket -> verify emoji + color
6. Drag a card from Uncategorized to a bucket -> verify bucket total updates
7. Drag a card between buckets -> verify both totals update
8. Edit a transaction inline -> verify changes persist after reload
9. Delete a transaction -> verify it disappears and totals update
10. Undo a drag -> verify card returns to previous bucket
11. Redo the undo -> verify card moves back
12. Ctrl+Z / Ctrl+Y keyboard shortcuts work
13. Apply auto-categorization rules -> verify matching transactions move
14. Create a new rule -> test it -> apply it
15. Open charts -> verify pie chart and bar chart render correctly
16. Filter by "This Month" -> verify board and charts update
17. Filter by custom date range -> verify
18. Export to Excel -> open file -> verify data and summary sheet
19. Export to CSV -> verify data
20. Reload page -> verify all data persists from IndexedDB
21. Delete all data -> verify clean slate

**Step 2: Fix any issues found**

**Step 3: Remove unused boilerplate**

- Remove default Vite assets (vite.svg, react.svg)
- Clean up unused CSS
- Update page title in `index.html` to "Spend Drop"
- Add favicon

**Step 4: Final commit**

```bash
git add .
git commit -m "chore: final cleanup and testing pass"
```

---

## Dependency Graph

```
Task 1  (scaffolding)
  +-- Task 2  (types)
       +-- Task 3  (IndexedDB)
       |    +-- Task 4  (stores)
       |         +-- Task 11 (Kanban board)
       |         |    +-- Task 18 (undo/redo)
       |         +-- Task 12 (bucket management)
       |         +-- Task 13 (transaction editor)
       |         +-- Task 14 (rules manager)
       +-- Task 5  (Excel parser)
       |    +-- Task 10 (upload UI)
       +-- Task 6  (categorizer)
       +-- Task 7  (exporter)
       +-- Task 8  (date utils)
            +-- Task 16 (date filter)

Task 9  (shared components) -- no deps, can start in parallel with Task 3-8

Task 15 (charts) -- depends on Task 4 (stores)
Task 17 (header/layout) -- depends on Task 9, 16
Task 19 (integration) -- depends on all above
Task 20 (testing) -- depends on Task 19
```

## Key npm Packages

| Package | Version | Purpose |
|---------|---------|---------|
| `react` | ^18 | UI framework |
| `react-dom` | ^18 | React DOM renderer |
| `typescript` | ^5 | Type safety |
| `vite` | ^5+ | Build tool |
| `tailwindcss` | ^4 | Styling |
| `@tailwindcss/vite` | ^4 | Tailwind Vite plugin |
| `zustand` | ^4 | State management |
| `@dnd-kit/core` | ^6 | Drag and drop |
| `@dnd-kit/sortable` | ^8 | Sortable lists |
| `@dnd-kit/utilities` | ^3 | DnD utilities |
| `xlsx` | ^0.18 | Excel/CSV parsing & export |
| `idb` | ^8 | IndexedDB wrapper |
| `nanoid` | ^5 | Unique ID generation |
| `recharts` | ^2 | Charts |
| `date-fns` | ^3 | Date utilities |

## Open Questions (Out of Scope for V1)

- Multi-file upload (upload multiple months at once)
- Cloud sync / user accounts
- Mobile responsive layout
- Recurring transaction detection
- Budget limits per bucket
- Dark mode
- PWA support
