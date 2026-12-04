import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type { Bucket, BucketPreset, CategorizationRule } from '../types';
import * as db from '../db';
import { DEFAULT_RULE_GROUPS, type RuleGroup } from '../data/rulePresets';

const DEFAULT_PRESETS: BucketPreset[] = [
  {
    id: 'preset-dracula',
    name: 'Dracula (Recommended)',
    emoji: '🧛',
    buckets: [
      { name: 'Rent', emoji: '🏠', color: '#6366f1', order: 0, isDefault: false },
      { name: 'Utilities', emoji: '💡', color: '#8b5cf6', order: 1, isDefault: false },
      { name: 'Transport', emoji: '🚗', color: '#3b82f6', order: 2, isDefault: false },
      { name: 'Groceries', emoji: '🛒', color: '#22c55e', order: 3, isDefault: false },
      { name: 'Dining Out', emoji: '🍽️', color: '#ef4444', order: 4, isDefault: false },
      { name: 'Snacks', emoji: '🍿', color: '#f59e0b', order: 5, isDefault: false },
      { name: 'Medical', emoji: '🏥', color: '#14b8a6', order: 6, isDefault: false },
      { name: 'Personal', emoji: '🧍', color: '#ec4899', order: 7, isDefault: false },
      { name: 'Others', emoji: '📦', color: '#6b7280', order: 8, isDefault: false },
      { name: 'Entertainment', emoji: '📺', color: '#a855f7', order: 9, isDefault: false },
      { name: 'Income', emoji: '💰', color: '#10b981', order: 10, isDefault: false },
    ],
  },
  {
    id: 'preset-standard',
    name: 'Standard',
    emoji: '📦',
    buckets: [
      { name: 'Housing', emoji: '🏠', color: '#6366f1', order: 0, isDefault: false },
      { name: 'Groceries', emoji: '🛒', color: '#22c55e', order: 1, isDefault: false },
      { name: 'Dining Out', emoji: '🍽️', color: '#ef4444', order: 2, isDefault: false },
      { name: 'Transport', emoji: '🚗', color: '#3b82f6', order: 3, isDefault: false },
      { name: 'Utilities & Bills', emoji: '🧾', color: '#8b5cf6', order: 4, isDefault: false },
      { name: 'Health', emoji: '🏥', color: '#14b8a6', order: 5, isDefault: false },
      { name: 'Savings', emoji: '🏦', color: '#10b981', order: 6, isDefault: false },
      { name: 'Other', emoji: '📦', color: '#6b7280', order: 7, isDefault: false },
    ],
  },
  {
    id: 'preset-student',
    name: 'Student',
    emoji: '🎓',
    buckets: [
      { name: 'Tuition & Fees', emoji: '🎓', color: '#6366f1', order: 0, isDefault: false },
      { name: 'Books & Supplies', emoji: '📚', color: '#f59e0b', order: 1, isDefault: false },
      { name: 'Hostel & Rent', emoji: '🛏️', color: '#8b5cf6', order: 2, isDefault: false },
      { name: 'Food & Canteen', emoji: '🍕', color: '#ef4444', order: 3, isDefault: false },
      { name: 'Transport', emoji: '🚌', color: '#3b82f6', order: 4, isDefault: false },
      { name: 'Subscriptions', emoji: '📱', color: '#ec4899', order: 5, isDefault: false },
      { name: 'Allowance / Income', emoji: '💰', color: '#22c55e', order: 6, isDefault: false },
    ],
  },
  {
    id: 'preset-freelancer',
    name: 'Freelancer',
    emoji: '💼',
    buckets: [
      { name: 'Client Income', emoji: '💵', color: '#22c55e', order: 0, isDefault: false },
      { name: 'Software & Tools', emoji: '💻', color: '#8b5cf6', order: 1, isDefault: false },
      { name: 'Hardware & Gear', emoji: '🖥️', color: '#3b82f6', order: 2, isDefault: false },
      { name: 'Workspace', emoji: '☕', color: '#f59e0b', order: 3, isDefault: false },
      { name: 'Travel & Meetings', emoji: '✈️', color: '#ec4899', order: 4, isDefault: false },
      { name: 'Taxes & Accounting', emoji: '🏛️', color: '#ef4444', order: 5, isDefault: false },
      { name: 'Personal Draw', emoji: '🏦', color: '#14b8a6', order: 6, isDefault: false },
    ],
  },
  {
    id: 'preset-family',
    name: 'Family',
    emoji: '🏠',
    buckets: [
      { name: 'Home & Rent', emoji: '🏠', color: '#6366f1', order: 0, isDefault: false },
      { name: 'Groceries', emoji: '🛒', color: '#22c55e', order: 1, isDefault: false },
      { name: 'Kids & School', emoji: '🎒', color: '#f59e0b', order: 2, isDefault: false },
      { name: 'Healthcare', emoji: '🩺', color: '#14b8a6', order: 3, isDefault: false },
      { name: 'Utilities', emoji: '💡', color: '#8b5cf6', order: 4, isDefault: false },
      { name: 'Family Outings', emoji: '🎉', color: '#ec4899', order: 5, isDefault: false },
      { name: 'Income', emoji: '💰', color: '#10b981', order: 6, isDefault: false },
    ],
  },
  {
    id: 'preset-personal',
    name: 'Personal Finance',
    emoji: '💰',
    buckets: [
      { name: 'Food & Dining', emoji: '🍔', color: '#ef4444', order: 0, isDefault: false },
      { name: 'Shopping', emoji: '🛍', color: '#f59e0b', order: 1, isDefault: false },
      { name: 'Transport', emoji: '🚗', color: '#3b82f6', order: 2, isDefault: false },
      { name: 'Bills', emoji: '🧾', color: '#8b5cf6', order: 3, isDefault: false },
      { name: 'Entertainment', emoji: '🎬', color: '#ec4899', order: 4, isDefault: false },
      { name: 'Income', emoji: '💰', color: '#22c55e', order: 5, isDefault: false },
      { name: 'Other', emoji: '📦', color: '#6b7280', order: 6, isDefault: false },
    ],
  },
  {
    id: 'preset-business',
    name: 'Business',
    emoji: '🏢',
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
  rules: CategorizationRule[];
  ruleGroups: RuleGroup[];
  loading: boolean;

  loadBuckets: () => Promise<void>;
  loadRules: () => Promise<void>;
  addBucket: (bucket: Omit<Bucket, 'id'>) => Promise<Bucket>;
  updateBucket: (id: string, updates: Partial<Bucket>) => Promise<void>;
  deleteBucket: (id: string) => Promise<void>;
  reorderBuckets: (orderedIds: string[]) => Promise<void>;
  applyPreset: (presetId: string) => Promise<void>;
  putRule: (rule: CategorizationRule) => Promise<void>;
  deleteRule: (id: string) => Promise<void>;
  clearRules: () => Promise<void>;
  applyRuleGroups: (groupIds: string[]) => Promise<void>;
  clearBuckets: () => Promise<void>;
  getBucketTotals: (transactions: { bucketId: string | null; debit: number; credit: number }[]) => Map<string, { debit: number; credit: number }>;
}

export const useBucketStore = create<BucketState>((set, get) => ({
  buckets: [],
  presets: DEFAULT_PRESETS,
  ruleGroups: DEFAULT_RULE_GROUPS,
  rules: [],
  loading: false,

  loadBuckets: async () => {
    set({ loading: true });
    const buckets = await db.getAllBuckets();
    set({ buckets, loading: false });
  },

  loadRules: async () => {
    const rules = await db.getAllRules();
    set({ rules: rules.map(r => ({ ...r, bucketId: r.bucketId || null })) });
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
    const existing = get().buckets;
    const existingKeys = new Set(
      existing.map(b => `${b.name}|${b.color}|${b.order}|${b.emoji}`)
    );
    const newBuckets: Bucket[] = preset.buckets
      .filter(b => !existingKeys.has(`${b.name}|${b.color}|${b.order}|${b.emoji}`))
      .map(b => ({ ...b, id: nanoid() }));
    await Promise.all(newBuckets.map(b => db.putBucket(b)));
    set({ buckets: [...existing, ...newBuckets] });
  },

  putRule: async (rule) => {
    console.log('store putRule', rule);
    await db.putRule(rule);
    set(state => ({ rules: [...state.rules, rule] }));
    console.log('store rules updated', get().rules.length);
  },

  deleteRule: async (id) => {
    await db.deleteRule(id);
    set(state => ({
      rules: state.rules.filter(r => r.id !== id),
    }));
  },

  clearRules: async () => {
    await db.clearAllRules();
    await get().loadRules();
  },

  applyRuleGroups: async (groupIds) => {
    const groups = get().ruleGroups.filter(g => groupIds.includes(g.id));
    const bucketMap = new Map(get().buckets.map(b => [b.name.toLowerCase(), b.id]));
    const newRules: CategorizationRule[] = [];

    for (const group of groups) {
      const bucketId = bucketMap.get(group.bucketName.toLowerCase());
      if (!bucketId) continue;
      for (const { pattern } of group.rules) {
        newRules.push({
          id: nanoid(),
          pattern: pattern.toLowerCase(),
          bucketId,
        });
      }
    }

    await Promise.all(newRules.map(r => db.putRule(r)));
    set(state => ({ rules: [...state.rules, ...newRules] }));
  },

  clearBuckets: async () => {
    await db.clearAllBuckets();
    await db.clearAllRules();
    set({ buckets: [], rules: [] });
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
