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

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.match(/\.(xlsx|xls|csv)$/)) {
      setError('Please upload an Excel or CSV file');
      return;
    }
    setError('');
    setFileName(file.name);
    try {
      const { sheet } = await parseFile(file);
      const mapping = autoDetectMapping(sheet.headers);
      onParsed(sheet, mapping);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [onParsed]);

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

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`w-full max-w-lg border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
          isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleInputChange}
          className="hidden"
          id="file-upload"
        />
        <label htmlFor="file-upload" className="cursor-pointer block">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-xl font-semibold mb-2">Drop your Excel file here</h3>
          <p className="text-gray-500 mb-4">or click to browse</p>
          <p className="text-sm text-gray-400">Supports .xlsx, .xls, .csv</p>
        </label>
      </div>
      {fileName && (
        <p className="mt-4 text-sm text-gray-600">Selected: {fileName}</p>
      )}
      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
