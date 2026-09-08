import { useState } from 'react';
import type { Transaction, ColumnMapping, ValidationError } from '../../types';
import type { ParsedSheet } from '../../lib/excelParser';
import { mapRowsToTransactions } from '../../lib/excelParser';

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
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Map Columns</h2>
      <p className="text-gray-600 dark:text-gray-300 mb-4">Sheet: <span className="font-medium">{sheet.sheetName}</span> — {sheet.rows.length} rows</p>

      <div className="space-y-4 mb-6">
        {fields.map(({ key, label }) => (
          <div key={key} className="flex items-center gap-4">
             <label className="w-32 text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
             <select
               value={mapping[key] ?? ''}
               onChange={(e) => handleMappingChange(key, e.target.value)}
               className="flex-1 border dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-800"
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
        <button onClick={handlePreview} className="px-4 py-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">Preview</button>
        <button onClick={handleImport} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Import</button>
      </div>

      {preview.length > 0 && (
        <div className="mb-6">
          <h3 className="font-semibold mb-2">Preview (first 5 rows)</h3>
          <div className="overflow-x-auto border rounded-lg">
            <table className="w-full text-sm">
               <thead className="bg-gray-50 dark:bg-gray-800">
                 <tr>
                   {sheet.headers.map((h: string) => (
                     <th key={h} className="px-3 py-2 text-left text-gray-700 dark:text-gray-300">{h}</th>
                   ))}
                 </tr>
               </thead>
               <tbody>
                 {preview.map((row, i) => (
                   <tr key={i} className="border-t dark:border-gray-700">
                    {sheet.headers.map((h: string) => (
                      <td key={h} className="px-3 py-2">{String(row[h] ?? '')}</td>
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
  );
}
