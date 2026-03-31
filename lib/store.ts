import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AnalysisSession } from '@/types';

interface AppState {
  session: AnalysisSession | null;
  history: AnalysisSession[];
  setSession: (session: AnalysisSession) => void;
  loadHistorySession: (id: string) => void;
  clearHistory: () => void;
  reset: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      session: null,
      history: [],
      
      setSession: (session) => set((state) => {
        // Only keep the last 5 sessions in history
        const newHistory = [session, ...state.history.filter(s => s.id !== session.id)].slice(0, 5);
        return { session, history: newHistory };
      }),
      
      loadHistorySession: (id) => set((state) => {
        const found = state.history.find(s => s.id === id);
        return found ? { session: found } : state;
      }),

      clearHistory: () => set({ history: [] }),
      
      reset: () => set({ session: null }),
    }),
    {
      name: 'variant-analyzer-storage', // key in localStorage
    }
  )
);
