import { supabase } from '../lib/supabase';
import type { Transaction, Bucket, CategorizationRule, UploadedFile } from '../types';

const BATCH_SIZE = 500;

async function userId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

async function batchUpsert<T extends { user_id: string }>(table: string, rows: T[]): Promise<void> {
  const uid = await userId();
  if (!uid || rows.length === 0) return;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const { error } = await supabase.from(table).upsert(batch);
    if (error) throw error;
  }
}

export async function getAllTransactions(): Promise<Transaction[]> {
  const uid = await userId();
  if (!uid) return [];
  const { data, error } = await supabase.from('transactions').select('*').eq('user_id', uid);
  if (error) throw error;
  return (data ?? []).map(r => ({
    id: r.id,
    date: r.date,
    description: r.description,
    rawDescription: r.raw_description ?? undefined,
    debit: Number(r.debit),
    credit: Number(r.credit),
    category: r.category ?? '',
    bucketId: r.bucket_id,
    refNo: r.ref_no ?? undefined,
    balance: r.balance == null ? undefined : Number(r.balance),
    fileId: r.file_id ?? undefined,
    fingerprint: r.fingerprint ?? undefined,
    dedupKey: r.dedup_key ?? undefined,
    rowIndex: r.row_index ?? undefined,
  }));
}

export async function getTransactionsPaginated(page: number, pageSize: number = 100): Promise<Transaction[]> {
  const uid = await userId();
  if (!uid) return [];
  const from = page * pageSize;
  const to = from + pageSize - 1;
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', uid)
    .order('date', { ascending: false })
    .range(from, to);
  if (error) throw error;
  return (data ?? []).map(r => ({
    id: r.id,
    date: r.date,
    description: r.description,
    rawDescription: r.raw_description ?? undefined,
    debit: Number(r.debit),
    credit: Number(r.credit),
    category: r.category ?? '',
    bucketId: r.bucket_id,
    refNo: r.ref_no ?? undefined,
    balance: r.balance == null ? undefined : Number(r.balance),
    fileId: r.file_id ?? undefined,
    fingerprint: r.fingerprint ?? undefined,
    dedupKey: r.dedup_key ?? undefined,
    rowIndex: r.row_index ?? undefined,
  }));
}

export async function putTransaction(tx: Transaction): Promise<void> {
  const uid = await userId();
  if (!uid) return;
  const { error } = await supabase.from('transactions').upsert({
    id: tx.id, user_id: uid, date: tx.date, description: tx.description,
    raw_description: tx.rawDescription ?? null, debit: tx.debit, credit: tx.credit,
    category: tx.category, bucket_id: tx.bucketId, ref_no: tx.refNo ?? null,
    balance: tx.balance ?? null, file_id: tx.fileId ?? null, fingerprint: tx.fingerprint ?? null,
    dedup_key: tx.dedupKey ?? null,
    row_index: tx.rowIndex ?? null,
  });
  if (error) throw error;
}

export async function putManyTransactions(txs: Transaction[]): Promise<void> {
  const uid = await userId();
  if (!uid || txs.length === 0) return;
  const rows = txs.map(tx => ({
    id: tx.id, user_id: uid, date: tx.date, description: tx.description,
    raw_description: tx.rawDescription ?? null, debit: tx.debit, credit: tx.credit,
    category: tx.category, bucket_id: tx.bucketId, ref_no: tx.refNo ?? null,
    balance: tx.balance ?? null, file_id: tx.fileId ?? null, fingerprint: tx.fingerprint ?? null,
    dedup_key: tx.dedupKey ?? null,
    row_index: tx.rowIndex ?? null,
  }));
  await batchUpsert('transactions', rows);
}

export async function checkDedupKeysExist(dedupKeys: string[]): Promise<Set<string>> {
  const uid = await userId();
  if (!uid || dedupKeys.length === 0) return new Set();
  const existing = new Set<string>();
  for (let i = 0; i < dedupKeys.length; i += BATCH_SIZE) {
    const batch = dedupKeys.slice(i, i + BATCH_SIZE);
    const { data, error } = await supabase
      .from('transactions')
      .select('dedup_key')
      .eq('user_id', uid)
      .in('dedup_key', batch);
    if (error) throw error;
    for (const row of data ?? []) {
      if (row.dedup_key) existing.add(row.dedup_key);
    }
  }
  return existing;
}

export async function checkFingerprintsExist(fingerprints: string[]): Promise<Set<string>> {
  const uid = await userId();
  if (!uid || fingerprints.length === 0) return new Set();
  const existing = new Set<string>();
  for (let i = 0; i < fingerprints.length; i += BATCH_SIZE) {
    const batch = fingerprints.slice(i, i + BATCH_SIZE);
    const { data, error } = await supabase
      .from('transactions')
      .select('fingerprint')
      .eq('user_id', uid)
      .in('fingerprint', batch);
    if (error) throw error;
    for (const row of data ?? []) {
      if (row.fingerprint) existing.add(row.fingerprint);
    }
  }
  return existing;
}

export async function findPartialMatches(dateDescPairs: Array<{ date: string; description: string }>): Promise<Map<string, { debit: number; credit: number; id: string; fingerprint: string }>> {
  const uid = await userId();
  if (!uid || dateDescPairs.length === 0) return new Map();
  
  const results = new Map<string, { debit: number; credit: number; id: string; fingerprint: string }>();
  
  for (let i = 0; i < dateDescPairs.length; i += BATCH_SIZE) {
    const batch = dateDescPairs.slice(i, i + BATCH_SIZE);
    const orQuery = batch.map(p => `and(date.eq.${p.date},description.eq.${p.description})`).join(',');
    
    const { data, error } = await supabase
      .from('transactions')
      .select('id, date, description, debit, credit, fingerprint')
      .eq('user_id', uid)
      .or(orQuery);
    if (error) throw error;
    for (const row of data ?? []) {
      if (row.fingerprint) {
        const key = `${row.date}|${row.description}`;
        results.set(key, { debit: Number(row.debit), credit: Number(row.credit), id: row.id, fingerprint: row.fingerprint });
      }
    }
  }
  return results;
}

export async function deleteTransaction(id: string): Promise<void> {
  const uid = await userId();
  if (!uid) return;
  await supabase.from('transactions').delete().eq('id', id).eq('user_id', uid);
}

export async function getAllBuckets(): Promise<Bucket[]> {
  const uid = await userId();
  if (!uid) return [];
  const { data, error } = await supabase.from('buckets').select('*').eq('user_id', uid).order('order');
  if (error) throw error;
  return (data ?? []).map(r => ({
    id: r.id, name: r.name, emoji: r.emoji ?? '', color: r.color ?? '',
    order: r.order, isDefault: r.is_default ?? false,
  }));
}

export async function putBucket(bucket: Bucket): Promise<void> {
  const uid = await userId();
  if (!uid) return;
  const { error } = await supabase.from('buckets').upsert({
    id: bucket.id, user_id: uid, name: bucket.name, emoji: bucket.emoji,
    color: bucket.color, 'order': bucket.order, is_default: bucket.isDefault,
  });
  if (error) throw error;
}

export async function deleteBucket(id: string): Promise<void> {
  const uid = await userId();
  if (!uid) return;
  await supabase.from('buckets').delete().eq('id', id).eq('user_id', uid);
}

export async function getAllRules(): Promise<CategorizationRule[]> {
  const uid = await userId();
  if (!uid) return [];
  const { data, error } = await supabase.from('rules').select('*').eq('user_id', uid);
  if (error) throw error;
  return (data ?? []).map(r => ({ id: r.id, pattern: r.pattern, bucketId: r.bucket_id }));
}

export async function clearAllRules(): Promise<void> {
  const uid = await userId();
  if (!uid) return;
  await supabase.from('rules').delete().eq('user_id', uid);
}

export async function clearAllBuckets(): Promise<void> {
  const uid = await userId();
  if (!uid) return;
  await supabase.from('buckets').delete().eq('user_id', uid);
}

export async function putRule(rule: CategorizationRule): Promise<void> {
  const uid = await userId();
  if (!uid) return;
  const { error } = await supabase.from('rules').upsert({
    id: rule.id, user_id: uid, pattern: rule.pattern, bucket_id: rule.bucketId,
  });
  if (error) throw error;
}

export async function deleteRule(id: string): Promise<void> {
  const uid = await userId();
  if (!uid) return;
  await supabase.from('rules').delete().eq('id', id).eq('user_id', uid);
}

export async function clearAllData(): Promise<void> {
  const uid = await userId();
  if (!uid) return;
  await Promise.all([
    supabase.from('transactions').delete().eq('user_id', uid),
    supabase.from('buckets').delete().eq('user_id', uid),
    supabase.from('rules').delete().eq('user_id', uid),
    supabase.from('files').delete().eq('user_id', uid),
    supabase.from('grouped_days').delete().eq('user_id', uid),
  ]);
}

export async function getAllFiles(): Promise<UploadedFile[]> {
  const uid = await userId();
  if (!uid) return [];
  const { data, error } = await supabase.from('files').select('*').eq('user_id', uid);
  if (error) throw error;
  return (data ?? []).map(r => ({
    id: r.id, name: r.name, size: Number(r.size), type: r.type,
    uploadDate: Number(r.upload_date), data: new ArrayBuffer(0), mapping: r.mapping,
  }));
}

export async function getFile(id: string): Promise<UploadedFile | undefined> {
  const uid = await userId();
  if (!uid) return undefined;
  const { data } = await supabase.from('files').select('*').eq('id', id).eq('user_id', uid).single();
  if (!data) return undefined;
  return { id: data.id, name: data.name, size: Number(data.size), type: data.type, uploadDate: Number(data.upload_date), data: new ArrayBuffer(0), mapping: data.mapping };
}

export async function putFile(file: UploadedFile): Promise<void> {
  const uid = await userId();
  if (!uid) return;
  const { error } = await supabase.from('files').upsert({
    id: file.id, user_id: uid, name: file.name, size: file.size, type: file.type,
    upload_date: file.uploadDate, mapping: file.mapping,
  });
  if (error) throw error;
}

export async function deleteFile(id: string): Promise<void> {
  const uid = await userId();
  if (!uid) return;
  await supabase.from('files').delete().eq('id', id).eq('user_id', uid);
}

export async function getAllGroupedDays(): Promise<{ date: string; grouped: boolean; updatedAt: number }[]> {
  const uid = await userId();
  if (!uid) return [];
  const { data, error } = await supabase.from('grouped_days').select('*').eq('user_id', uid);
  if (error) throw error;
  return (data ?? []).map(r => ({ date: r.date, grouped: r.grouped, updatedAt: new Date(r.updated_at).getTime() }));
}

export async function putGroupedDay(date: string, grouped: boolean): Promise<void> {
  const uid = await userId();
  if (!uid) return;
  const { error } = await supabase.from('grouped_days').upsert({
    date, user_id: uid, grouped, updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

export async function getGroupedDay(date: string): Promise<{ date: string; grouped: boolean; updatedAt: number } | undefined> {
  const uid = await userId();
  if (!uid) return undefined;
  const { data } = await supabase.from('grouped_days').select('*').eq('date', date).eq('user_id', uid).single();
  if (!data) return undefined;
  return { date: data.date, grouped: data.grouped, updatedAt: new Date(data.updated_at).getTime() };
}