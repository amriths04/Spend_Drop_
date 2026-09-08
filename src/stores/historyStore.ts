import { create } from 'zustand';
import type { HistoryEntry } from '../types';

interface HistoryState {
  past: HistoryEntry[];
  future: HistoryEntry[];

  push: (entry: HistoryEntry) => void;
  undo: () => HistoryEntry | null;
  redo: () => HistoryEntry | null;
  clear: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

const MAX_HISTORY = 50;

export const useHistoryStore = create<HistoryState>((set, get) => ({
  past: [],
  future: [],

  push: (entry) => {
    set(state => ({
      past: [...state.past.slice(-MAX_HISTORY + 1), entry],
      future: [],
    }));
  },

  undo: () => {
    const { past } = get();
    if (past.length === 0) return null;
    const entry = past[past.length - 1];
    set(state => ({
      past: state.past.slice(0, -1),
      future: [entry, ...state.future],
    }));
    return entry;
  },

  redo: () => {
    const { future } = get();
    if (future.length === 0) return null;
    const entry = future[0];
    set(state => ({
      past: [...state.past, entry],
      future: state.future.slice(1),
    }));
    return entry;
  },

  clear: () => set({ past: [], future: [] }),
  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,
}));
