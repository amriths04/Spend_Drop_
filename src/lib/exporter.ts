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
