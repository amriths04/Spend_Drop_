import type { ValidationError } from '../../lib/excelParser';

interface ValidationReportProps {
  errors: ValidationError[];
}

export function ValidationReport({ errors }: ValidationReportProps) {
  if (errors.length === 0) return null;

  return (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg p-4">
      <h3 className="font-semibold text-red-800 dark:text-red-200 mb-2">Validation Errors ({errors.length})</h3>
      <ul className="space-y-1 text-sm text-red-700 dark:text-red-300">
        {errors.map((err, i) => (
          <li key={i}>
            Row {err.rowIndex + 1}: <span className="font-medium">{err.field}</span> — {err.message}
            {err.value !== undefined && <span className="text-red-500 dark:text-red-400"> (value: {String(err.value)})</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
