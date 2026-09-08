import { useEffect, useState } from 'react';
import { ToastMessages } from './utils/toastMessages';
import { useTransactionStore } from './stores/transactionStore';
import { useBucketStore } from './stores/bucketStore';
import { useUIStore } from './stores/uiStore';
import { useFileStore } from './stores/fileStore';
import { Header } from './components/layout/Header';
import { BucketsView } from './components/board/BucketsView';
import { ColumnMapper } from './components/upload/ColumnMapper';
import { TransactionEditor } from './components/transactions/TransactionEditor';
import { RulesPage } from './pages/RulesPage';
import { MySpace } from './components/upload/MySpace';
import { SpendingOverview } from './components/charts/SpendingOverview';
import { ToastContainer } from './components/shared/Toast';
import { useToastStore } from './components/shared/Toast';
import { mapRowsToTransactions } from './lib/excelParser';
import type { ColumnMapping, ValidationError, Transaction, UploadedFile } from './types';
import type { ParsedSheet } from './lib/excelParser';

type Tab = 'myspace' | 'buckets' | 'rules' | 'charts';

function App() {
  const [currentTab, setCurrentTab] = useState<Tab>('myspace');
  const [showMapper, setShowMapper] = useState(false);
  const [parsedSheet, setParsedSheet] = useState<ParsedSheet | null>(null);
  const [columnMapping, setColumnMapping] = useState<ColumnMapping | null>(null);
  const [pendingFile, setPendingFile] = useState<{ name: string; size: number; type: string; data: ArrayBuffer; mapping: ColumnMapping } | null>(null);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);

  const { loadTransactions, moveToBucket, deleteTransaction, transactions, clearTransactionsByFile } = useTransactionStore();
  const { loadBuckets, loadRules, buckets: currentBuckets } = useBucketStore();
  const { darkMode } = useUIStore();
  const { loadFiles, files, deleteFile } = useFileStore();
  const addToast = useToastStore(state => state.addToast);

  useEffect(() => {
    loadTransactions();
    loadBuckets();
    loadRules();
    loadFiles();
  }, [loadTransactions, loadBuckets, loadRules, loadFiles]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const handleParsed = (sheet: ParsedSheet, mapping: ColumnMapping, fileInfo?: { name: string; size: number; type: string }, data?: ArrayBuffer) => {
    setParsedSheet(sheet);
    setColumnMapping(mapping);
    setPendingFile(fileInfo ? { ...fileInfo, data: data ?? new ArrayBuffer(0), mapping } : null);
    setShowMapper(true);
  };

  const handleImportComplete = async (
    importedTransactions: Omit<Transaction, 'id' | 'bucketId'>[],
    _errors: ValidationError[],
    mapping: ColumnMapping
  ) => {
    if (importedTransactions.length === 0) {
      addToast({ message: ToastMessages.NO_VALID_TRANSACTIONS, type: 'error' });
      return;
    }

    if (pendingFile) {
      await useFileStore.getState().addFile({ ...pendingFile, mapping });
      setPendingFile(null);
    }

    setParsedSheet(null);
    setColumnMapping(null);
    setShowMapper(false);
    setCurrentTab('myspace');
    addToast({ message: ToastMessages.IMPORT_COMPLETED, type: 'success' });
  };

  const handleSelectFile = async (file: UploadedFile) => {
    if (activeFileId === file.id) {
      setActiveFileId(null);
      await clearTransactionsByFile(file.id);
      return;
    }

    if (activeFileId) {
      await clearTransactionsByFile(activeFileId);
    }

    try {
      const data = new Uint8Array(file.data);
      const workbook = await import('xlsx').then(m => m.read(data, { type: 'array' }));
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData = await import('xlsx').then(m => m.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' }));
      const result = mapRowsToTransactions(jsonData, file.mapping);
      const withIds = result.transactions.map(t => ({ ...t, id: crypto.randomUUID(), bucketId: null, fileId: file.id }));
      await useTransactionStore.getState().addTransactions(withIds);
      setActiveFileId(file.id);
      addToast({ message: ToastMessages.FILE_ACTIVATED, type: 'success' });
    } catch {
      addToast({ message: ToastMessages.FAILED_TO_ACTIVATE, type: 'error' });
    }
  };

  const handleDeleteFile = async (id: string) => {
    await clearTransactionsByFile(id);
    await deleteFile(id);
    if (activeFileId === id) setActiveFileId(null);
    addToast({ message: ToastMessages.FILE_REMOVED, type: 'warning' });
  };

  const handleClearAll = async () => {
    await useTransactionStore.getState().clearTransactionsByFile(activeFileId ?? '');
    await useFileStore.getState().clearFiles();
    setActiveFileId(null);
    addToast({ message: ToastMessages.ALL_DATA_CLEARED, type: 'warning' });
  };

  const activeTransactions = activeFileId ? transactions.filter(t => t.fileId === activeFileId) : [];

  const handleMoveTransaction = async (transactionId: string, bucketId: string | null) => {
    await moveToBucket(transactionId, bucketId);
  };

  const handleEditTransaction = (id: string) => {
    useUIStore.getState().setEditingTransactionId(id);
  };

  const handleDeleteTransaction = async (id: string) => {
    await deleteTransaction(id);
    addToast({ message: ToastMessages.TRANSACTION_DELETED, type: 'warning' });
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <Header currentTab={currentTab} onTabChange={setCurrentTab} />
      <main className="flex-1 overflow-y-auto pt-[26px]">
        {showMapper && parsedSheet && columnMapping && (
          <ColumnMapper
            sheet={parsedSheet}
            initialMapping={columnMapping}
            onComplete={handleImportComplete}
          />
        )}
        {!showMapper && (
          <>
            {currentTab === 'myspace' && (
              <MySpace
                onParsed={handleParsed}
                files={files}
                activeFileId={activeFileId}
                onSelectFile={handleSelectFile}
                onDeleteFile={handleDeleteFile}
                onClearAll={handleClearAll}
              />
            )}
            {currentTab === 'buckets' && (
              <BucketsView
                transactions={activeTransactions}
                buckets={currentBuckets}
                onMoveTransaction={handleMoveTransaction}
                onEditTransaction={handleEditTransaction}
                onDeleteTransaction={handleDeleteTransaction}
              />
            )}
            {currentTab === 'rules' && (
              <RulesPage />
            )}
            {currentTab === 'charts' && (
              <SpendingOverview transactions={activeTransactions} buckets={currentBuckets} />
            )}
          </>
        )}
      </main>

      <TransactionEditor />
      <ToastContainer />
    </div>
  );
}

export default App;
