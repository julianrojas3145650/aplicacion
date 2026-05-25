import { create } from 'zustand';

export type FilterType = 'all' | 'completed' | 'pending';

interface UiState {
  filter: FilterType;
  userName: string;
  setFilter: (filter: FilterType) => void;
  setUserName: (name: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  filter: 'all',
  userName: 'Julian Rojas',
  setFilter: (filter) => set({ filter }),
  setUserName: (name) => set({ userName: name }),
}));
