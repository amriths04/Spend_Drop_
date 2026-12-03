import { create } from 'zustand';
import type { UploadedFile } from '../types';
import type { ColumnMapping } from '../types';
import * as db from '../db';

interface FileState {
  file: UploadedFile | null;
  loading: boolean;

  loadFiles: () => Promise<void>;
  getFile: () => Promise<UploadedFile | undefined>;
  addFile: (fileData: { name: string; size: number; type: string } & { data: ArrayBuffer; mapping: ColumnMapping } & { id?: string }) => Promise<void>;
  deleteFile: () => Promise<void>;
  clearFiles: () => Promise<void>;
}

export const useFileStore = create<FileState>((set, get) => ({
  file: null,
  loading: false,

  loadFiles: async () => {
    set({ loading: true });
    const files = await db.getAllFiles();
    set({ file: files[0] ?? null, loading: false });
  },

  getFile: async () => {
    return get().file ?? undefined;
  },

  addFile: async (fileData) => {
    const file: UploadedFile = {
      ...fileData,
      id: fileData.id ?? crypto.randomUUID(),
      uploadDate: Date.now(),
    };
    await db.putFile(file);
    set({ file });
  },

  deleteFile: async () => {
    const currentFile = get().file;
    if (currentFile) {
      await db.deleteFile(currentFile.id);
    }
    set({ file: null });
  },

  clearFiles: async () => {
    const currentFile = get().file;
    if (currentFile) {
      await db.deleteFile(currentFile.id);
    }
    set({ file: null });
  },
}));
