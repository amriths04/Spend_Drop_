import { useState, useCallback } from 'react';
import { parseFile, autoDetectMapping } from '../../lib/excelParser';
import * as XLSX from 'xlsx';
import { Button } from '../shared/Button';
import { useToastStore } from '../shared/Toast';
import { ToastMessages } from '../../utils/toastMessages';
import type { ParsedSheet, ColumnMapping, UploadedFile } from '../../types';

interface MySpaceProps {
  onParsed: (sheet: ParsedSheet, mapping: ColumnMapping, fileInfo: { name: string; size: number; type: string }, data: ArrayBuffer) => void;
  files: UploadedFile[];
  activeFileId: string | null;
  onSelectFile: (file: UploadedFile) => void;
  onDeleteFile: (id: string) => void;
  onClearAll: () => void;
}

export function MySpace({ onParsed, files, activeFileId, onSelectFile, onDeleteFile, onClearAll }: MySpaceProps) {
  const addToast = useToastStore(state => state.addToast);

  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);
  const [previewData, setPreviewData] = useState<Record<string, unknown>[]>([]);
  const [previewLoading, setPreviewLoading] = useState(false);

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.match(/\.(xlsx|xls|csv)$/)) {
      addToast({ message: ToastMessages.UPLOAD_FILE_REQUIRED, type: 'error' });
      return;
    }
    setError('');
    try {
      const { sheet, data } = await parseFile(file);
      const mapping = autoDetectMapping(sheet.headers);
      onParsed(sheet, mapping, { name: file.name, size: file.size, type: file.type }, data);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [onParsed, addToast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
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

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100">Upload File</h3>
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`w-full max-w-lg mx-auto border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
             isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 hover:border-gray-400 dark:border-gray-600 dark:hover:border-gray-500'
          }`}
        >
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleInputChange}
            className="hidden"
            id="my-space-upload"
          />
          <label htmlFor="my-space-upload" className="cursor-pointer block">
            <div className="text-4xl mb-2">📊</div>
            <p className="font-medium text-gray-900 dark:text-gray-100">Drop Excel/CSV here or click to browse</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Supports .xlsx, .xls, .csv</p>
          </label>
        </div>
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        )}
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <div className="panel">
          <div className="panel-header">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">Files ({files.length})</h3>
            {files.length > 0 && (
              <Button size="sm" variant="secondary" onClick={onClearAll}>Clear All Data</Button>
            )}
          </div>
          <div className="panel-body space-y-2 max-h-64 overflow-y-auto">
            {files.map(file => (
              <div key={file.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 border rounded-lg">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <input
                    type="radio"
                    name="active-file"
                    checked={activeFileId === file.id}
                    onChange={() => onSelectFile(file)}
                    className="h-4 w-4 text-blue-600"
                  />
                  <div className="flex-1 min-w-0">
                    <button
                      onClick={() => handlePreviewFile(file)}
                      className="font-medium truncate text-left text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      {file.name}
                    </button>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {(file.size / 1024).toFixed(1)} KB • {new Date(file.uploadDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onDeleteFile(file.id)}
                  className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 text-sm ml-3"
                >
                  Delete
                </button>
              </div>
            ))}
            {files.length === 0 && (
              <p className="text-center text-gray-500 py-4 dark:text-gray-400">No files uploaded yet</p>
            )}
          </div>
        </div>
      </div>

      {previewFile && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={handleClosePreview}>
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl max-w-5xl w-full max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">{previewFile.name}</h3>
                 <p className="text-sm text-gray-500 dark:text-gray-400">Preview (first 50 rows)</p>
              </div>
              <button onClick={handleClosePreview} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-xl leading-none px-2">×</button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              {previewLoading ? (
                 <p className="text-center text-gray-500 dark:text-gray-400 py-8">Loading preview...</p>
              ) : previewData.length === 0 ? (
                 <p className="text-center text-gray-500 dark:text-gray-400 py-8">No data to preview</p>
              ) : (
                <div className="overflow-x-auto border rounded-lg">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        {Object.keys(previewData[0]).map((h) => (
                          <th key={h} className="px-3 py-2 text-left text-gray-700 dark:text-gray-300">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewData.map((row, i) => (
                        <tr key={i} className="border-t dark:border-gray-700">
                          {Object.keys(previewData[0]).map((h) => (
                            <td key={h} className="px-3 py-2 text-gray-900 dark:text-gray-100">{String(row[h] ?? '')}</td>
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
    </div>
  );
}
