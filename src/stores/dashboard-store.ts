import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Dashboard } from '@/types';
import { idbStorage } from '@/lib/storage';

interface DashboardState {
  dashboards: Dashboard[];
  addDashboard: (dashboard: Dashboard) => void;
  updateDashboard: (id: string, updates: Partial<Dashboard>) => void;
  removeDashboard: (id: string) => void;
  getDashboard: (id: string) => Dashboard | undefined;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      dashboards: [],

      addDashboard: (dashboard) =>
        set((state) => ({
          dashboards: [...state.dashboards, dashboard],
        })),

      updateDashboard: (id, updates) =>
        set((state) => ({
          dashboards: state.dashboards.map((d) =>
            d.id === id ? { ...d, ...updates, updatedAt: new Date().toISOString() } : d
          ),
        })),

      removeDashboard: (id) =>
        set((state) => ({
          dashboards: state.dashboards.filter((d) => d.id !== id),
        })),

      getDashboard: (id) => {
        return get().dashboards.find((d) => d.id === id);
      },
    }),
    {
      name: 'datavis-dashboards',
      storage: createJSONStorage(() => idbStorage),
    }
  )
);
