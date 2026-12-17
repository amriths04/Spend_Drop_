import { useEffect, useState, Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { ToastMessages } from './utils/toastMessages';
import { useTransactionStore } from './stores/transactionStore';
import { useBucketStore } from './stores/bucketStore';
import { useUIStore } from './stores/uiStore';
import { useFileStore } from './stores/fileStore';
import { useGroupedDaysStore } from './stores/groupedDaysStore';
import { Header } from './components/layout/Header';
import { useAutoCloseOnRouteChange } from './hooks/useAutoCloseOnRouteChange';
const BucketsPage = lazy(() => import('./pages/BucketsPage').then(m => ({ default: m.BucketsPage })));
const ColumnMapper = lazy(() => import('./components/upload/ColumnMapper').then(m => ({ default: m.ColumnMapper })));
const RulesPage = lazy(() => import('./pages/RulesPage').then(m => ({ default: m.RulesPage })));
const MySpace = lazy(() => import('./components/upload/MySpace').then(m => ({ default: m.MySpace })));
const SpendingOverview = lazy(() => import('./components/charts/SpendingOverview').then(m => ({ default: m.SpendingOverview })));
const HelpPage = lazy(() => import('./pages/HelpPage').then(m => ({ default: m.HelpPage })));
const CalendarPage = lazy(() => import('./pages/CalendarPage').then(m => ({ default: m.CalendarPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const SignInPage = lazy(() => import('./pages/SignInPage').then(m => ({ default: m.SignInPage })));
import { ToastContainer } from './components/shared/Toast';
import { useToastStore } from './components/shared/Toast';
import { Modal } from './components/shared/Modal';
import { Button } from './components/shared/Button';
import type { ColumnMapping, ValidationError, Transaction } from './types';
import type { ParsedSheet } from './lib/excelParser';

type Tab = 'myspace' | 'buckets' | 'rules' | 'charts' | 'help' | 'calendar' | 'profile';

import { useAuth } from './contexts/AuthContext';

interface PartialMatch {
  newTx: Omit<Transaction, 'id' | 'bucketId'>;
  existing: { debit: number; credit: number; id: string; fingerprint: string };
}

function App() {
  const navigate = useNavigate();
  const [showMapper, setShowMapper] = useState(false);
  const [parsedSheet, setParsedSheet] = useState<ParsedSheet | null>(null);
  const [columnMapping, setColumnMapping] = useState<ColumnMapping | null>(null);
  const [pendingFile, setPendingFile] = useState<{ name: string; size: number; type: string; data: ArrayBuffer; mapping: ColumnMapping } | null>(null);
  const [partialMatches, setPartialMatches] = useState<PartialMatch[] | null>(null);
  const [resolvingIndex, setResolvingIndex] = useState(0);
  const location = useLocation();
  const currentTab = (location.pathname.replace(/^\//, '') || 'buckets') as Tab;

  const { loadTransactions, transactions, addTransactions, clearAllTransactions } = useTransactionStore();
  const { loadBuckets, loadRules, buckets, clearBuckets } = useBucketStore();
  const { darkMode } = useUIStore();
  const { loadFiles, file, deleteFile, clearFiles } = useFileStore();
  const { loadGroupedDays, clearGroupedDays } = useGroupedDaysStore();
  const { user, loading, onSignOut } = useAuth();

  useEffect(() => {
    if (!user) return;
    loadTransactions();
    loadBuckets();
    loadRules();
    loadFiles();
    loadGroupedDays();
  }, [user, loadTransactions, loadBuckets, loadRules, loadFiles, loadGroupedDays]);

  // Clear all stores on sign out
  useEffect(() => {
    const unsubscribe = onSignOut(() => {
      clearAllTransactions();
      clearBuckets();
      clearFiles();
      clearGroupedDays();
    });
    return unsubscribe;
  }, [onSignOut, clearAllTransactions, clearBuckets, clearFiles, clearGroupedDays]);

  // Close the import mapper modal when switching tabs or pages
  useAutoCloseOnRouteChange(showMapper, () => setShowMapper(false));
  
  const addToast = useToastStore(state => state.addToast);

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
    const result = await addTransactions(withIds);

    if (result.partialMatches && result.partialMatches.length > 0) {
      setPartialMatches(result.partialMatches);
      setResolvingIndex(0);
      return;
    }

    if (pendingFile) {
      await useFileStore.getState().addFile({ ...pendingFile, id: fileId, mapping });
      setPendingFile(null);
    }

    setParsedSheet(null);
    setColumnMapping(null);
    setShowMapper(false);
    navigate('/buckets');
    
    if (result.skipped > 0) {
      addToast({ message: `Imported ${result.imported} new, skipped ${result.skipped} duplicates`, type: 'info' });
    } else {
      addToast({ message: ToastMessages.IMPORT_COMPLETED, type: 'success' });
    }
  };

  const handlePartialMatchResolve = async (action: 'keep' | 'update' | 'import-both') => {
    if (!partialMatches || resolvingIndex >= partialMatches.length) return;

    const match = partialMatches[resolvingIndex];
    const fileId = crypto.randomUUID();

    if (action === 'update') {
      // Update existing transaction with new amounts
      await useTransactionStore.getState().updateTransaction(match.existing.id, {
        debit: match.newTx.debit,
        credit: match.newTx.credit,
      });
    } else if (action === 'import-both') {
      // Import new transaction as separate entry
      const newTx = { ...match.newTx, id: crypto.randomUUID(), bucketId: null, fileId };
      await useTransactionStore.getState().addTransactions([newTx]);
    }
    // 'keep' does nothing - keeps existing

    const nextIndex = resolvingIndex + 1;
    if (nextIndex >= partialMatches.length) {
      // All resolved, proceed with file save
      setPartialMatches(null);
      setResolvingIndex(0);
      
      if (pendingFile) {
        await useFileStore.getState().addFile({ ...pendingFile, id: fileId, mapping: columnMapping! });
        setPendingFile(null);
      }

      setParsedSheet(null);
      setColumnMapping(null);
      setShowMapper(false);
      navigate('/buckets');
      addToast({ message: ToastMessages.IMPORT_COMPLETED, type: 'success' });
    } else {
      setResolvingIndex(nextIndex);
    }
  };

  const handleDeleteFile = async () => {
    if (file) {
      await useTransactionStore.getState().clearTransactionsByFile(file.id);
      await deleteFile();
      addToast({ message: ToastMessages.FILE_REMOVED, type: 'warning' });
    }
  };

  const currentMatch = partialMatches?.[resolvingIndex];

  return (
    <div className="h-dvh flex flex-col overflow-hidden bg-gradient-to-br from-white via-blue-100/85 to-indigo-100/80 dark:from-slate-950 dark:via-blue-950 dark:to-slate-900">
      <Header currentTab={currentTab} />
      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scroll-pt-14 md:scroll-pt-16">
        {showMapper && parsedSheet && columnMapping && (
          <Suspense fallback={null}>
            <ColumnMapper
              sheet={parsedSheet}
              initialMapping={columnMapping}
              onComplete={handleImportComplete}
            />
          </Suspense>
        )}
        {!showMapper && (
          <Suspense fallback={<div className="flex items-center justify-center h-full text-slate-500">Loading…</div>}>
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">Loading session…</p>
                </div>
              </div>
            ) : !user ? (
              <Routes>
                <Route path="signin" element={<SignInPage />} />
                <Route path="*" element={<Navigate to="/signin" replace />} />
              </Routes>
            ) : (
              <Routes>
                <Route index element={<Navigate to="/buckets" replace />} />
                <Route path="myspace" element={<MySpace onParsed={handleParsed} file={file} onDeleteFile={handleDeleteFile} />} />
                <Route path="buckets" element={<BucketsPage />} />
                <Route path="rules" element={<RulesPage />} />
                <Route path="charts" element={<SpendingOverview transactions={transactions} buckets={buckets} />} />
                <Route path="help" element={<HelpPage />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Routes>
            )}
          </Suspense>
        )}
      </main>

      <ToastContainer />
      
      {partialMatches && currentMatch && (
        <Modal
          isOpen={true}
          onClose={() => {}}
          title="Amount Changed - Choose Action"
          size="md"
          showClose={false}
        >
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-white/70">
              A transaction with the same date and description exists but with different amounts.
            </p>
            <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <div className="text-center">
                <p className="text-xs text-slate-500 dark:text-white/50">Existing</p>
                <p className="font-mono text-sm">{currentMatch.existing.debit > 0 ? `−${currentMatch.existing.debit}` : `+${currentMatch.existing.credit}`}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-slate-500 dark:text-white/50">New</p>
                <p className="font-mono text-sm">{currentMatch.newTx.debit > 0 ? `−${currentMatch.newTx.debit}` : `+${currentMatch.newTx.credit}`}</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-white/70">
              {currentMatch.newTx.description} · {currentMatch.newTx.date}
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => handlePartialMatchResolve('keep')} className="flex-1">
                Keep Existing
              </Button>
              <Button variant="secondary" onClick={() => handlePartialMatchResolve('update')} className="flex-1">
                Update Amount
              </Button>
              <Button variant="primary" onClick={() => handlePartialMatchResolve('import-both')} className="flex-1">
                Import Both
              </Button>
            </div>
            <p className="text-xs text-slate-500 dark:text-white/50 text-center">
              {resolvingIndex + 1} of {partialMatches.length}
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default App;
