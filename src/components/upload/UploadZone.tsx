import { useState, useCallback } from 'react';
import { parseFile, autoDetectMapping } from '../../lib/excelParser';
import type { ParsedSheet, ColumnMapping } from '../../types';

interface UploadZoneProps {
  onParsed: (sheet: ParsedSheet, mapping: ColumnMapping) => void;
}

export function UploadZone({ onParsed }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [filePassword, setFilePassword] = useState('');

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.match(/\.(xlsx|xls|csv)$/)) {
      setError('Please upload an Excel or CSV file');
      return;
    }
    setError('');
    setFileName(file.name);
    try {
      const { sheet } = await parseFile(file, filePassword || undefined);
      const mapping = autoDetectMapping(sheet.headers);
      onParsed(sheet, mapping);
      setFilePassword('');
    } catch (err) {
      setError((err as Error).message);
    }
  }, [onParsed, filePassword]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  }, [handleFile]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-6">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`w-full max-w-xl border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 ${
          isDragging
            ? 'border-indigo-500 bg-indigo-500/10 scale-[1.01] shadow-xl shadow-indigo-500/10 dark:bg-indigo-900/30'
            : 'border-indigo-200/80 bg-white/70 hover:border-indigo-400 hover:bg-indigo-50/40 hover:shadow-lg dark:border-white/15 dark:bg-white/[0.04] dark:hover:border-indigo-400/50'
        }`}
      >
        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleInputChange}
          className="hidden"
          id="file-upload"
        />
        <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500/15 via-blue-500/15 to-violet-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-400/30 flex items-center justify-center mb-4 shadow-sm group-hover:scale-105 transition-transform">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
          </div>
          <h3 className="text-xl font-bold mb-1 text-slate-900 dark:text-white">Drop your statement file here</h3>
          <p className="text-sm text-slate-500 dark:text-white/50 mb-4">or choose an Excel/CSV file from your computer</p>
          
          <div className="mb-4">
            <span className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/25 border border-indigo-400/30 transition-all active:scale-[0.98]">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Browse &amp; Upload File
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">.XLSX</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">.XLS</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">.CSV</span>
          </div>
        </label>
      </div>
      <div className="mt-4 w-full max-w-xl text-left">
        <label htmlFor="statement-password" className="mb-1 block text-sm font-medium text-slate-700 dark:text-white/80">
          File password <span className="font-normal text-slate-500 dark:text-white/50">(optional)</span>
        </label>
        <input
          id="statement-password"
           type="password"
           autoComplete="new-password"
           data-lpignore="true"
           data-1p-ignore
          value={filePassword}
          onChange={(e) => setFilePassword(e.target.value)}
          placeholder="Leave blank if the file has no password"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-white/15 dark:bg-slate-900 dark:text-white"
        />
        <p className="mt-1 text-xs text-slate-500 dark:text-white/50">Your password is not saved. An unlocked copy is stored in this browser for previews.</p>
      </div>
      {fileName && (
        <p className="mt-4 text-sm font-medium text-slate-700 dark:text-white/80">Selected: {fileName}</p>
      )}
      {error && (
        <p className="mt-2 text-sm text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900/40">{error}</p>
      )}
    </div>
  );
}
