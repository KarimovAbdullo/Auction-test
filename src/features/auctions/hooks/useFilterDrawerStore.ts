import { create } from 'zustand'

interface FilterDrawerState {
  isOpen: boolean
  toggle: () => void
  close: () => void
}

export const useFilterDrawerStore = create<FilterDrawerState>((set) => ({
  isOpen: false,
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
  close: () => set({ isOpen: false }),
}))
