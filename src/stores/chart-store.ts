import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Chart } from '@/types';
import { idbStorage } from '@/lib/storage';

interface ChartState {
  charts: Chart[];
  addChart: (chart: Chart) => void;
  updateChart: (id: string, updates: Partial<Chart>) => void;
  removeChart: (id: string) => void;
  getChart: (id: string) => Chart | undefined;
}

export const useChartStore = create<ChartState>()(
  persist(
    (set, get) => ({
      charts: [],

      addChart: (chart) =>
        set((state) => ({
          charts: [...state.charts, chart],
        })),

      updateChart: (id, updates) =>
        set((state) => ({
          charts: state.charts.map((c) =>
            c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
          ),
        })),

      removeChart: (id) =>
        set((state) => ({
          charts: state.charts.filter((c) => c.id !== id),
        })),

      getChart: (id) => {
        return get().charts.find((c) => c.id === id);
      },
    }),
    {
      name: 'datavis-charts',
      storage: createJSONStorage(() => idbStorage),
    }
  )
);
