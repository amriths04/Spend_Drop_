import { create } from 'zustand';
import * as db from '../db';
import type { GroupedDay } from '../types';

interface GroupedDaysState {
  groupedDays: Map<string, GroupedDay>;
  loading: boolean;

  loadGroupedDays: () => Promise<void>;
  isGrouped: (date: string) => boolean;
  toggleGrouped: (date: string) => Promise<void>;
  autoMarkGrouped: (date: string, allCategorized: boolean) => Promise<void>;
  clearGroupedDays: () => void;
}

export const useGroupedDaysStore = create<GroupedDaysState>((set, get) => ({
  groupedDays: new Map(),
  loading: false,

  loadGroupedDays: async () => {
    set({ loading: true });
    const days = await db.getAllGroupedDays();
    const map = new Map<string, GroupedDay>();
    for (const d of days) {
      map.set(d.date, d);
    }
    set({ groupedDays: map, loading: false });
  },

  isGrouped: (date: string) => {
    const day = get().groupedDays.get(date);
    return day?.grouped ?? false;
  },

  toggleGrouped: async (date: string) => {
    const current = get().groupedDays.get(date);
    const newGrouped = !current?.grouped;
    const newDay: GroupedDay = { date, grouped: newGrouped, updatedAt: Date.now() };
    await db.putGroupedDay(date, newGrouped);
    set(state => {
      const newMap = new Map(state.groupedDays);
      newMap.set(date, newDay);
      return { groupedDays: newMap };
    });
  },

  autoMarkGrouped: async (date: string, allCategorized: boolean) => {
    if (!allCategorized) return;
    const current = get().groupedDays.get(date);
    if (current?.grouped) return;
    const newDay: GroupedDay = { date, grouped: true, updatedAt: Date.now() };
    await db.putGroupedDay(date, true);
    set(state => {
      const newMap = new Map(state.groupedDays);
      newMap.set(date, newDay);
      return { groupedDays: newMap };
    });
  },

  clearGroupedDays: () => {
    set({ groupedDays: new Map() });
  },
}));