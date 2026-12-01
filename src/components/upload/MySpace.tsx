import { useState, useCallback, useEffect } from 'react';
import { parseFile, autoDetectMapping } from '../../lib/excelParser';
import * as XLSX from 'xlsx';
import { useToastStore } from '../shared/Toast';
import { ToastMessages } from '../../utils/toastMessages';
import { PasswordPromptModal } from '../shared/PasswordPromptModal';
import type { ParsedSheet, ColumnMapping, UploadedFile } from '../../types';

interface MySpaceProps {
  onParsed: (sheet: ParsedSheet, mapping: ColumnMapping, fileInfo: { name: string; size: number; type: string }, data: ArrayBuffer) => void;
  file: UploadedFile | null;
  onDeleteFile: () => void;
}

export function MySpace({ onParsed, file, onDeleteFile }: MySpaceProps) {
  const addToast = useToastStore(state => state.addToast);

  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);
  const [previewData, setPreviewData] = useState<Record<string, unknown>[]>([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    setIsFlipped(!!file);
  }, [file]);

  // Password modal state
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [passwordModalError, setPasswordModalError] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const processFile = useCallback(async (file: File, password?: string) => {
    setError('');
    try {
      const { sheet, data } = await parseFile(file, password);
      const mapping = autoDetectMapping(sheet.headers);
      onParsed(sheet, mapping, { name: file.name, size: file.size, type: file.type }, data);
      setPendingFile(null);
      setPasswordModalError('');
    } catch (err) {
      const msg = (err as Error).message;
      const isPasswordError =
        msg.includes('password-protected') ||
        msg.includes('Enter its password') ||
        msg.includes('incorrect') ||
        msg.includes('Could not open');
      if (isPasswordError && !password) {
        setPendingFile(file);
        setPasswordModalError('');
      } else if (isPasswordError && password) {
        setPasswordModalError(msg.includes('Could not open') || msg.includes('incorrect')
          ? 'Incorrect password. Please try again.'
          : msg);
      } else {
        setError(msg);
      }
    }
  }, [onParsed]);

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.match(/\.(xlsx|xls|csv)$/)) {
      addToast({ message: ToastMessages.UPLOAD_FILE_REQUIRED, type: 'error' });
      return;
    }
    await processFile(file);
  }, [processFile, addToast]);

  const handlePasswordSubmit = useCallback(async (password: string) => {
    if (!pendingFile) return;
    setPasswordLoading(true);
    try {
      await processFile(pendingFile, password);
    } finally {
      setPasswordLoading(false);
    }
  }, [pendingFile, processFile]);

  const handlePasswordCancel = useCallback(() => {
    setPendingFile(null);
    setPasswordModalError('');
  }, []);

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

  const handlePreviewFile = async (file: UploadedFile) => {
    setPreviewFile(file);
    setPreviewLoading(true);
    try {
      const data = new Uint8Array(file.data);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
      setPreviewData(jsonData.slice(0, 50));
    } catch {
      setPreviewData([]);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleClosePreview = () => {
    setPreviewFile(null);
    setPreviewData([]);
  };

  const handleDelete = () => {
    onDeleteFile();
    setIsFlipped(false);
    setError('');
  };

  return (
    <div
      className="relative min-h-screen overflow-x-hidden
      bg-gradient-to-br from-white via-blue-100/85 to-sky-100
      dark:from-slate-950 dark:via-blue-950 dark:to-slate-900
      p-6"
    >
      {/* Background glow effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/25 blur-3xl dark:bg-blue-600/20" />
      <div className="pointer-events-none absolute right-0 top-1/4 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl dark:bg-indigo-500/15" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl dark:bg-sky-500/10" />

      <div className="relative z-10 max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <p className="text-sm font-medium uppercase tracking-wider text-blue-600 dark:text-blue-300">
            Statements & Files
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Space
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-white/50">
            Upload your Excel or CSV bank statement. Only one file at a time.
          </p>
        </div>

        {/* Flip Card */}
        <div className="perspective-1000">
          <div
            className={`relative w-full h-[320px] transition-transform duration-700 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Front Face - Upload Zone */}
            <div className="absolute inset-0 backface-hidden w-full h-full rounded-2xl border border-blue-200/70 bg-white/80 p-8 shadow-xl shadow-blue-900/5 backdrop-blur-xl before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl before:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1px_0_rgba(59,130,246,0.06)] dark:border-white/10 dark:bg-white/[0.08] dark:shadow-none dark:before:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(0,0,0,0.15)] flex items-center justify-center">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/30 to-transparent dark:via-white/40" />
              <div className="max-w-xl w-full mx-auto space-y-4 relative z-10">
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`w-full border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${isDragging
                      ? 'border-indigo-500 bg-indigo-500/10 scale-[1.01] shadow-lg shadow-indigo-500/10 dark:bg-indigo-900/30'
                      : 'border-indigo-200/80 bg-white/50 hover:border-indigo-400 hover:bg-indigo-50/40 hover:shadow-md dark:border-white/15 dark:bg-white/[0.03] dark:hover:border-indigo-400/50 dark:hover:bg-white/[0.06]'
                    }`}
                >
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleInputChange}
                    className="hidden"
                    id="my-space-upload"
                  />
                  <label htmlFor="my-space-upload" className="cursor-pointer flex flex-col items-center">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500/15 via-blue-500/15 to-violet-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-400/30 flex items-center justify-center mb-4 shadow-sm group-hover:scale-105 transition-transform">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                    </div>
                    <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                      Drop your statement here
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-white/50 mt-1 mb-4">
                      or choose a spreadsheet from your computer
                    </p>

                    {/* Stylish prominent Upload Button */}
                    <div className="mb-4">
                      <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/25 border border-indigo-400/30 transition-all active:scale-[0.98]">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Browse & Upload Statement
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-semibold tracking-wider px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">.XLSX</span>
                      <span className="text-[11px] font-semibold tracking-wider px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">.XLS</span>
                      <span className="text-[11px] font-semibold tracking-wider px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">.CSV</span>
                    </div>
                  </label>
                </div>
                {error && (
                  <div className="flex items-center justify-center gap-2 text-sm text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 p-2.5 rounded-xl border border-rose-200 dark:border-rose-900/40">
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {error}
                  </div>
                )}
              </div>
            </div>

            {/* Back Face - Uploaded File Card */}
            <div className="absolute inset-0 backface-hidden w-full h-full rotate-y-180 rounded-2xl border border-blue-200/70 bg-white/80 p-6 shadow-xl shadow-blue-900/5 backdrop-blur-xl before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl before:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1px_0_rgba(59,130,246,0.06)] dark:border-white/10 dark:bg-white/[0.08] dark:shadow-none dark:before:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(0,0,0,0.15)] flex flex-col">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/30 to-transparent dark:via-white/40" />
              <div className="flex items-center justify-between mb-4 w-full">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Uploaded File</h3>
                  {file && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-medium">
                      Ready
                    </span>
                  )}
                </div>
                <button
                  onClick={handleDelete}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-rose-600 dark:text-rose-400 hover:text-white hover:bg-rose-600 dark:hover:bg-rose-600 rounded-lg transition-colors border border-rose-500/20 cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Remove
                </button>
              </div>
              {file && (
                <div className="flex-1 flex flex-col overflow-hidden">
                  <button
                    onClick={() => handlePreviewFile(file)}
                    className="flex items-center gap-3 p-3.5 rounded-xl border border-blue-200/60 bg-white/85 hover:border-indigo-300 dark:border-white/10 dark:bg-white/[0.06] dark:hover:border-white/20 transition-all text-left w-full"
                  >
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/15 to-blue-500/15 border border-indigo-400/30 flex items-center justify-center flex-shrink-0">
                      <svg className="w-6 h-6 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-white/50 mt-0.5">
                        {(file.size / 1024).toFixed(1)} KB • {new Date(file.uploadDate).toLocaleDateString()}
                      </p>
                    </div>
                    <svg className="w-5 h-5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                  <div className="mt-4 pt-4 border-t border-blue-100 dark:border-white/10">
                    <p className="text-xs text-slate-500 dark:text-white/50 text-center">
                      Click to preview first 50 rows
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hint text */}
        <p className="text-center text-xs text-slate-500 dark:text-white/40 mt-2">
          {isFlipped ? 'Click "Remove" to upload a new file' : 'Upload a statement to get started'}
        </p>
        {file && (
          <p className="text-center text-xs text-slate-500 dark:text-white/40 mt-1">
            Note: This upload is linked to your bucket transactions. Removing it will also delete its transactions on the Buckets page.
          </p>
        )}
      </div>

      {previewFile && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={handleClosePreview}>
          <div className="bg-white dark:bg-slate-900 border border-blue-200/70 dark:border-white/10 rounded-2xl shadow-2xl max-w-5xl w-full max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-blue-100 dark:border-white/10">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">{previewFile.name}</h3>
                <p className="text-sm text-slate-500 dark:text-white/50">Preview (first 50 rows)</p>
              </div>
              <button onClick={handleClosePreview} className="text-slate-500 hover:text-slate-700 dark:text-white/60 dark:hover:text-white text-xl leading-none px-2 cursor-pointer">×</button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              {previewLoading ? (
                <p className="text-center text-slate-500 dark:text-white/50 py-8">Loading preview...</p>
              ) : previewData.length === 0 ? (
                <p className="text-center text-slate-500 dark:text-white/50 py-8">No data to preview</p>
              ) : (
                <div className="overflow-x-auto border border-blue-100 dark:border-white/10 rounded-lg">
                  <table className="w-full text-sm">
                    <thead className="bg-blue-50/80 dark:bg-slate-800">
                      <tr>
                        {Object.keys(previewData[0]).map((h) => (
                          <th key={h} className="px-3 py-2 text-left text-slate-700 dark:text-slate-300">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewData.map((row, i) => (
                        <tr key={i} className="border-t border-blue-100/70 dark:border-white/10">
                          {Object.keys(previewData[0]).map((h) => (
                            <td key={h} className="px-3 py-2 text-slate-900 dark:text-slate-100">{String(row[h] ?? '')}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Password prompt modal — appears automatically when file is password-protected */}
      {pendingFile && (
        <PasswordPromptModal
          fileName={pendingFile.name}
          onSubmit={handlePasswordSubmit}
          onCancel={handlePasswordCancel}
          error={passwordModalError}
          loading={passwordLoading}
        />
      )}
    </div>
  );
}