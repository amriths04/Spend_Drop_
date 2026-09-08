import { create } from 'zustand';
import type { UploadedFile } from '../types';
import type { ColumnMapping } from '../types';
import * as db from '../db';

interface FileState {
  files: UploadedFile[];
  loading: boolean;

  loadFiles: () => Promise<void>;
  getFile: (id: string) => Promise<UploadedFile | undefined>;
  addFile: (fileData: { name: string; size: number; type: string } & { data: ArrayBuffer; mapping: ColumnMapping }) => Promise<void>;
  deleteFile: (id: string) => Promise<void>;
  clearFiles: () => Promise<void>;
}

export const useFileStore = create<FileState>((set, get) => ({
  files: [],
  loading: false,

  loadFiles: async () => {
    set({ loading: true });
    const files = await db.getAllFiles();
    set({ files, loading: false });
  },

  getFile: async (id) => {
    return db.getFile(id);
  },

  addFile: async (fileData) => {
    const file: UploadedFile = {
      ...fileData,
      id: crypto.randomUUID(),
      uploadDate: Date.now(),
    };
    await db.putFile(file);
    set(state => ({ files: [...state.files, file] }));
  },

  deleteFile: async (id) => {
    await db.deleteFile(id);
    set(state => ({ files: state.files.filter(f => f.id !== id) }));
  },

  clearFiles: async () => {
    const allFiles = get().files;
    await Promise.all(allFiles.map(f => db.deleteFile(f.id)));
    set({ files: [] });
  },
}));
