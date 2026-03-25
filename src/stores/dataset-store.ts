import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Dataset } from '@/types';
import { idbStorage } from '@/lib/storage';

interface DatasetState {
  datasets: Dataset[];
  addDataset: (dataset: Dataset) => void;
  removeDataset: (id: string) => void;
  getDataset: (id: string) => Dataset | undefined;
  updateDataset: (id: string, updates: Partial<Dataset>) => void;
}

export const useDatasetStore = create<DatasetState>()(
  persist(
    (set, get) => ({
      datasets: [],

      addDataset: (dataset) =>
        set((state) => ({
          datasets: [...state.datasets, dataset],
        })),

      removeDataset: (id) =>
        set((state) => ({
          datasets: state.datasets.filter((d) => d.id !== id),
        })),

      getDataset: (id) => {
        return get().datasets.find((d) => d.id === id);
      },

      updateDataset: (id, updates) =>
        set((state) => ({
          datasets: state.datasets.map((d) =>
            d.id === id ? { ...d, ...updates, updatedAt: new Date().toISOString() } : d
          ),
        })),
    }),
    {
      name: 'datavis-datasets',
      storage: createJSONStorage(() => idbStorage),
    }
  )
);
