export interface DashboardLayoutItem {
  /** Chart ID this layout item references */
  chartId: string;
  /** Grid position x */
  x: number;
  /** Grid position y */
  y: number;
  /** Grid width in columns */
  w: number;
  /** Grid height in rows */
  h: number;
  /** Unique layout item key (usually same as chartId) */
  i: string;
}

export interface DashboardLayout {
  columns: number;
  rowHeight: number;
  items: DashboardLayoutItem[];
}

export interface Dashboard {
  id: string;
  name: string;
  description: string;
  layout: DashboardLayout;
  createdAt: string;
  updatedAt: string;
}

export const DEFAULT_DASHBOARD_LAYOUT: DashboardLayout = {
  columns: 12,
  rowHeight: 80,
  items: [],
};
