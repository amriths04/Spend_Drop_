import { useEffect, useState } from 'react';
import { ToastMessages } from './utils/toastMessages';
import { useTransactionStore } from './stores/transactionStore';
import { useBucketStore } from './stores/bucketStore';
import { useUIStore } from './stores/uiStore';
import { useFileStore } from './stores/fileStore';
import { Header } from './components/layout/Header';
import { BucketsPage } from './pages/BucketsPage';
import { ColumnMapper } from './components/upload/ColumnMapper';
import { TransactionEditor } from './components/transactions/TransactionEditor';
import { RulesPage } from './pages/RulesPage';
import { MySpace } from './components/upload/MySpace';
import { SpendingOverview } from './components/charts/SpendingOverview';
import { HelpPage } from './pages/HelpPage';
import { ToastContainer } from './components/shared/Toast';
import { useToastStore } from './components/shared/Toast';
import type { ColumnMapping, ValidationError, Transaction } from './types';
import type { ParsedSheet } from './lib/excelParser';

type Tab = 'myspace' | 'buckets' | 'rules' | 'charts' | 'help';

function App() {
  const [currentTab, setCurrentTab] = useState<Tab>('myspace');
  const [showMapper, setShowMapper] = useState(false);
  const [parsedSheet, setParsedSheet] = useState<ParsedSheet | null>(null);
  const [columnMapping, setColumnMapping] = useState<ColumnMapping | null>(null);
  const [pendingFile, setPendingFile] = useState<{ name: string; size: number; type: string; data: ArrayBuffer; mapping: ColumnMapping } | null>(null);

  const { loadTransactions, transactions, addTransactions } = useTransactionStore();
  const { loadBuckets, loadRules, buckets } = useBucketStore();
  const { darkMode } = useUIStore();
  const { loadFiles, file, deleteFile } = useFileStore();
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

    const fileId = crypto.randomUUID();
    const withIds = importedTransactions.map(t => ({ ...t, id: crypto.randomUUID(), bucketId: null, fileId }));
    await addTransactions(withIds);

    if (pendingFile) {
      await useFileStore.getState().addFile({ ...pendingFile, id: fileId, mapping });
      setPendingFile(null);
    }

    setParsedSheet(null);
    setColumnMapping(null);
    setShowMapper(false);
    setCurrentTab('myspace');
    addToast({ message: ToastMessages.IMPORT_COMPLETED, type: 'success' });
  };

  const handleDeleteFile = async () => {
    if (file) {
      await useTransactionStore.getState().clearTransactionsByFile(file.id);
      await deleteFile();
      addToast({ message: ToastMessages.FILE_REMOVED, type: 'warning' });
    }
  };

  return (
    <div className="h-dvh flex flex-col overflow-hidden bg-gradient-to-br from-white via-blue-100/85 to-indigo-100/80 dark:from-slate-950 dark:via-blue-950 dark:to-slate-900">
      <Header currentTab={currentTab} onTabChange={setCurrentTab} />
      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scroll-pt-14 md:scroll-pt-16">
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
                file={file}
                onDeleteFile={handleDeleteFile}
              />
            )}
            {currentTab === 'buckets' && (
              <BucketsPage />
            )}
            {currentTab === 'rules' && (
              <RulesPage />
            )}
            {currentTab === 'charts' && (
              <SpendingOverview transactions={transactions} buckets={buckets} />
            )}
            {currentTab === 'help' && (
              <HelpPage onNavigate={setCurrentTab} />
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
