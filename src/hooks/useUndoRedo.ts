import { useEffect, useCallback } from 'react';
import { useHistoryStore } from '../stores/historyStore';
import { useTransactionStore } from '../stores/transactionStore';

export function useUndoRedo() {
  const { undo, redo, canUndo, canRedo } = useHistoryStore();
  const { updateTransaction } = useTransactionStore();

  const handleUndo = useCallback(async () => {
    const entry = undo();
    if (!entry) return;
    await updateTransaction(entry.transactionId, entry.before);
  }, [undo, updateTransaction]);

  const handleRedo = useCallback(async () => {
    const entry = redo();
    if (!entry) return;
    await updateTransaction(entry.transactionId, entry.after);
  }, [redo, updateTransaction]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleUndo, handleRedo]);

  return { handleUndo, handleRedo, canUndo: canUndo(), canRedo: canRedo() };
}
