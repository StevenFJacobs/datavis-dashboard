import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface SidebarState {
  collapsed: boolean;
  toggleCollapsed: () => void;
  setCollapsed: (collapsed: boolean) => void;
  /** Track which sections are expanded */
  expandedSections: Record<string, boolean>;
  toggleSection: (section: string) => void;
}

export const useSidebarStore = create<SidebarState>()(
  persist(
    (set) => ({
      collapsed: false,
      expandedSections: {
        datasets: true,
        charts: true,
        dashboards: true,
      },

      toggleCollapsed: () =>
        set((state) => ({ collapsed: !state.collapsed })),

      setCollapsed: (collapsed) => set({ collapsed }),

      toggleSection: (section) =>
        set((state) => ({
          expandedSections: {
            ...state.expandedSections,
            [section]: !state.expandedSections[section],
          },
        })),
    }),
    {
      name: 'datavis-sidebar',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
