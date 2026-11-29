import * as XLSX from 'xlsx';
import type { ColumnMapping, Transaction } from '../types';

// Sentinel error so callers can detect password-protected files
export class PasswordRequiredError extends Error {
  constructor() {
    super('File is password-protected');
    this.name = 'PasswordRequiredError';
  }
}

const PASSWORD_PROTECTED_ERROR = 'This file is password-protected. Enter its password above and upload it again.';
const UNSUPPORTED_ENCRYPTION_ERROR = 'This file uses an encryption format that cannot be opened here. Save an unprotected copy or export it as CSV, then upload that copy.';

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

export function parseFile(file: File, password?: string): Promise<{ sheet: ParsedSheet; data: ArrayBuffer }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const fileData = e.target?.result;
      if (!(fileData instanceof ArrayBuffer)) {
        reject(new Error('Failed to read file'));
        return;
      }

      let data = fileData;
      try {
        let workbook: XLSX.WorkBook;
        try {
          workbook = XLSX.read(new Uint8Array(data), {
            type: 'array',
            cellDates: true,
          });
        } catch (err) {
          const message = (err as Error).message;
          const encrypted = /password-protected|encrypted/i.test(message);

          if (!password && encrypted) {
            throw new Error(PASSWORD_PROTECTED_ERROR);
          }

          if (password && encrypted) {
            try {
              workbook = XLSX.read(new Uint8Array(data), {
                type: 'array',
                cellDates: true,
                password,
              });
              data = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
            } catch {
              if (!file.name.toLowerCase().endsWith('.xlsx')) {
                throw new Error(UNSUPPORTED_ENCRYPTION_ERROR);
              }

              try {
                const { default: XlsxPopulate } = await import('xlsx-populate/browser/xlsx-populate.js');
                const protectedWorkbook = await XlsxPopulate.fromDataAsync(data, { password });
                data = await protectedWorkbook.outputAsync({ type: 'arraybuffer' }) as ArrayBuffer;
                workbook = XLSX.read(new Uint8Array(data), { type: 'array', cellDates: true });
              } catch {
                throw new Error('Could not open this file with that password. Check the password; if it is correct, the file may use an unsupported encryption format.');
              }
            }
          } else {
            throw err;
          }
        }

        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
        const headers = jsonData.length > 0 ? Object.keys(jsonData[0]) : [];
        resolve({ sheet: { headers, rows: jsonData, sheetName }, data });
      } catch (err) {
        const message = (err as Error).message;
        reject(message === PASSWORD_PROTECTED_ERROR || message === UNSUPPORTED_ENCRYPTION_ERROR || message.startsWith('Could not open this file')
          ? new Error(message)
          : new Error(`Failed to parse file: ${message}`));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

export function autoDetectMapping(headers: string[]): ColumnMapping {
  const lower = headers.map(h => h.toLowerCase().trim());

  const datePatterns = ['date', 'transaction date', 'txn date', 'posting date', 'value date', 'date'];
  const descPatterns = ['details', 'description', 'narration', 'particulars', 'transaction details', 'remarks', 'description'];
  const refNoPatterns = ['ref no/cheque no', 'ref no', 'cheque no', 'reference no', 'ref no/cheque no'];
  const debitPatterns = ['debit', 'withdrawal', 'debit amount', 'dr', 'amount debited', 'debit'];
  const creditPatterns = ['credit', 'deposit', 'credit amount', 'cr', 'amount credited', 'credit'];
  const balancePatterns = ['balance', 'closing balance', 'available balance', 'balance'];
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
    refNo: find(refNoPatterns),
    debit: find(debitPatterns),
    credit: find(creditPatterns),
    balance: find(balancePatterns),
    category: find(categoryPatterns),
  };
}

function parseAmount(raw: unknown): number {
  if (typeof raw === 'number') return Math.abs(raw);
  const cleaned = String(raw ?? '0').replace(/[^0-9.-]/g, '');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : Math.abs(parsed);
}

function parseDate(raw: unknown): string {
  if (raw instanceof Date) {
    return raw.toISOString().split('T')[0];
  }
  if (typeof raw === 'string') {
    const cleaned = raw.trim();
    if (!cleaned) return '';
    const parsed = new Date(cleaned);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().split('T')[0];
    }
    const parts = cleaned.split(/[\/\-\.]/);
    if (parts.length === 3) {
      const [a, b, c] = parts.map(Number);
      const year = c > 100 ? c : (a > 100 ? a : 2000 + a);
      const month = c > 100 ? a : (a > 100 ? c : a);
      const day = c > 100 ? b : b;
      const d = new Date(year, month - 1, day);
      if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
    }
  }
  if (typeof raw === 'number') {
    const excelEpoch = new Date(1899, 11, 30);
    const parsed = new Date(excelEpoch.getTime() + raw * 86400000);
    return parsed.toISOString().split('T')[0];
  }
  return '';
}

export function mapRowsToTransactions(
  rows: Record<string, unknown>[],
  mapping: ColumnMapping
): ParseResult {
  const transactions: Omit<Transaction, 'id' | 'bucketId'>[] = [];
  const errors: ValidationError[] = [];

  let current: Omit<Transaction, 'id' | 'bucketId'> | null = null;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowErrors: ValidationError[] = [];

    const rawDate = mapping.date ? row[mapping.date] : '';
    const hasDate = !!rawDate && String(rawDate).trim() !== '';

    if (hasDate) {
      const date = parseDate(rawDate);
      if (!date) {
        rowErrors.push({ rowIndex: i, field: 'date', value: rawDate, message: 'Invalid date format' });
      }

      const description = mapping.description ? String(row[mapping.description] ?? '').trim() : '';
      const refNo = mapping.refNo ? String(row[mapping.refNo] ?? '').trim() : '';
      const debit = mapping.debit ? parseAmount(row[mapping.debit]) : 0;
      const credit = mapping.credit ? parseAmount(row[mapping.credit]) : 0;
      const balance = mapping.balance ? parseAmount(row[mapping.balance]) : undefined;
      const category = mapping.category ? String(row[mapping.category] ?? '').trim() : '';

      if (!description && !debit && !credit) {
        rowErrors.push({ rowIndex: i, field: 'description', value: '', message: 'Missing description and amount' });
      }

      current = { date, description, debit, credit, category, refNo: refNo || undefined, balance };

      if (rowErrors.length > 0) {
        errors.push(...rowErrors);
      }

      transactions.push(current);
    } else if (current && mapping.description) {
      const continuation = String(row[mapping.description] ?? '').trim();
      if (continuation) {
        current.description += ' ' + continuation;
        transactions[transactions.length - 1] = current;
      }
    }
  }

  return { transactions, errors, totalRows: rows.length };
}
