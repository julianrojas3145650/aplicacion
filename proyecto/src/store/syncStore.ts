import { create } from 'zustand';

interface SyncState {
  isSyncing: boolean;
  lastSyncAt: number | null;
  errorMessage: string | null;
  setIsSyncing: (isSyncing: boolean) => void;
  setLastSyncAt: (timestamp: number) => void;
  setErrorMessage: (errorMessage: string | null) => void;
}

export const useSyncStore = create<SyncState>((set) => ({
  isSyncing: false,
  lastSyncAt: null,
  errorMessage: null,
  setIsSyncing: (isSyncing) => set({ isSyncing }),
  setLastSyncAt: (timestamp) => set({ lastSyncAt: timestamp }),
  setErrorMessage: (errorMessage) => set({ errorMessage }),
}));
