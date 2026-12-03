import { useState } from 'react';
import type { Transaction, ColumnMapping, ValidationError } from '../../types';
import type { ParsedSheet } from '../../lib/excelParser';
import { mapRowsToTransactions } from '../../lib/excelParser';
import { Button } from '../shared/Button';

interface ColumnMapperProps {
  sheet: ParsedSheet;
  initialMapping: ColumnMapping;
  onComplete: (transactions: Omit<Transaction, 'id' | 'bucketId'>[], errors: ValidationError[], mapping: ColumnMapping) => void;
}

export function ColumnMapper({ sheet, initialMapping, onComplete }: ColumnMapperProps) {
  const [mapping, setMapping] = useState<ColumnMapping>(initialMapping);
  const [preview, setPreview] = useState<Record<string, unknown>[]>([]);
  const [errors, setErrors] = useState<ValidationError[]>([]);

  const handleMappingChange = (field: keyof ColumnMapping, value: string) => {
    setMapping((prev: ColumnMapping) => ({ ...prev, [field]: value || null }));
  };

  const handlePreview = () => {
    const result = mapRowsToTransactions(sheet.rows, mapping);
    setPreview(sheet.rows.slice(0, 5));
    setErrors(result.errors);
  };

  const handleImport = () => {
    const result = mapRowsToTransactions(sheet.rows, mapping);
    onComplete(result.transactions, result.errors, mapping);
  };

  const fields: { key: keyof ColumnMapping; label: string }[] = [
    { key: 'date', label: 'Date' },
    { key: 'description', label: 'Details' },
    { key: 'refNo', label: 'Ref No/Cheque No' },
    { key: 'debit', label: 'Debit' },
    { key: 'credit', label: 'Credit' },
    { key: 'balance', label: 'Balance' },
    { key: 'category', label: 'Category' },
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-transparent p-6">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/25 blur-3xl dark:bg-blue-600/20" />
      <div className="pointer-events-none absolute right-0 top-1/4 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl dark:bg-indigo-500/15" />

      <div className="relative z-10 max-w-4xl mx-auto rounded-2xl border border-blue-200/70 bg-white/80 p-6 shadow-xl shadow-blue-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08] dark:shadow-none">
        <h2 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">Map Columns</h2>
        <p className="text-slate-600 dark:text-white/60 mb-6">Sheet: <span className="font-medium text-slate-900 dark:text-white">{sheet.sheetName}</span> — {sheet.rows.length} rows</p>

        <div className="space-y-4 mb-6">
          {fields.map(({ key, label }) => (
            <div key={key} className="flex items-center gap-4">
              <label className="w-36 text-sm font-medium text-slate-700 dark:text-white/80">{label}</label>
              <select
                value={mapping[key] ?? ''}
                onChange={(e) => handleMappingChange(key, e.target.value)}
                className="flex-1 border border-blue-200/80 dark:border-white/15 rounded-lg px-3 py-2 bg-white/90 text-slate-900 dark:bg-slate-900/80 dark:text-white"
              >
                <option value="">— Not mapped —</option>
                {sheet.headers.map((h: string) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <div className="flex gap-3 mb-6">
          <Button
            variant="secondary"
            onClick={handlePreview}
            leftIcon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            }
          >
            Preview Rows
          </Button>
          <Button
            variant="primary"
            onClick={handleImport}
            leftIcon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            }
          >
            Import Transactions
          </Button>
        </div>

        {preview.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold mb-2 text-slate-900 dark:text-white">Preview (first 5 rows)</h3>
            <div className="overflow-x-auto border border-blue-200/70 dark:border-white/10 rounded-lg bg-white/70 dark:bg-white/[0.04]">
              <table className="w-full text-sm">
                <thead className="bg-blue-50/80 dark:bg-slate-800">
                  <tr>
                    {sheet.headers.map((h: string) => (
                      <th key={h} className="px-3 py-2 text-left text-slate-700 dark:text-slate-300">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.map((row, i) => (
                    <tr key={i} className="border-t border-blue-100/80 dark:border-white/10">
                      {sheet.headers.map((h: string) => (
                        <td key={h} className="px-3 py-2 text-slate-900 dark:text-slate-100">{String(row[h] ?? '')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {errors.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold mb-2 text-red-600 dark:text-red-400">{errors.length} validation errors</h3>
            <ul className="space-y-1 text-sm text-red-700 dark:text-red-400">
              {errors.slice(0, 10).map((err, i) => (
                <li key={i}>Row {err.rowIndex + 1}: {err.field} — {err.message}</li>
              ))}
              {errors.length > 10 && <li>...and {errors.length - 10} more</li>}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
