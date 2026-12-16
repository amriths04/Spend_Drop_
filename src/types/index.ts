export interface Transaction {
  id: string;
  date: string;
  description: string;
  rawDescription?: string;
  debit: number;
  credit: number;
  category: string;
  bucketId: string | null;
  refNo?: string;
  balance?: number;
  fileId?: string;
  fingerprint?: string;
  dedupKey?: string;
  rowIndex?: number;
}

export interface GroupedDay {
  date: string;
  grouped: boolean;
  updatedAt: number;
}

export interface Bucket {
  id: string;
  name: string;
  emoji: string;
  color: string;
  order: number;
  isDefault: boolean;
}

export interface CategorizationRule {
  id: string;
  pattern: string;
  bucketId: string | null;
}

export interface BucketPreset {
  id: string;
  name: string;
  emoji?: string;
  buckets: Omit<Bucket, 'id'>[];
}

export interface ColumnMapping {
  date: string | null;
  description: string | null;
  refNo: string | null;
  debit: string | null;
  credit: string | null;
  balance: string | null;
  category: string | null;
}

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadDate: number;
  data: ArrayBuffer;
  mapping: ColumnMapping;
}

export interface HistoryEntry {
  type: 'MOVE' | 'EDIT' | 'DELETE' | 'BULK_CATEGORIZE';
  timestamp: number;
  before: Partial<Transaction>;
  after: Partial<Transaction>;
  transactionId: string;
}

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
