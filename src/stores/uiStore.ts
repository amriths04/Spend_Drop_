import { create } from 'zustand';

function getInitialDarkMode(): boolean {
  if (typeof window === 'undefined') return false;
  const stored = localStorage.getItem('theme');
  if (stored === 'dark') return true;
  if (stored === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

interface UIState {
  dateRange: { start: string | null; end: string | null };
  periodFilter: 'all' | 'this-month' | 'last-month' | 'this-week' | 'custom';
  editingTransactionId: string | null;
  darkMode: boolean;

  setDateRange: (range: { start: string | null; end: string | null }) => void;
  setPeriodFilter: (period: UIState['periodFilter']) => void;
  setEditingTransactionId: (id: string | null) => void;
  setDarkMode: (darkMode: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  dateRange: { start: null, end: null },
  periodFilter: 'all',
  editingTransactionId: null,
  darkMode: getInitialDarkMode(),

  setDateRange: (range) => set({ dateRange: range }),
  setPeriodFilter: (period) => set({ periodFilter: period }),
  setEditingTransactionId: (id) => set({ editingTransactionId: id }),
  setDarkMode: (darkMode) => set({ darkMode }),
}));
