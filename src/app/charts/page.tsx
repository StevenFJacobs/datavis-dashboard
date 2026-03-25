'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  BarChart3,
  LineChart,
  AreaChart,
  PieChart,
  ScatterChart,
  Grid3x3,
  Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useChartStore } from '@/stores/chart-store';
import type { ChartType } from '@/types';

const CHART_ICONS: Record<ChartType, typeof BarChart3> = {
  bar: BarChart3,
  line: LineChart,
  area: AreaChart,
  pie: PieChart,
  scatter: ScatterChart,
  heatmap: Grid3x3,
};

export default function ChartsPage() {
  const charts = useChartStore((s) => s.charts);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            Charts
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
            Create and manage your visualizations.
          </p>
        </div>
        <Link href="/charts/new">
          <Button variant="primary" size="md">
            <Plus size={14} />
            New Chart
          </Button>
        </Link>
      </div>

      {charts.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 rounded-lg border border-dashed"
          style={{ borderColor: 'var(--color-border-default)' }}
        >
          <BarChart3 size={32} className="mb-3" style={{ color: 'var(--color-text-tertiary)' }} />
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            No charts created yet.
          </p>
          <Link href="/charts/new" className="mt-4">
            <Button variant="primary" size="sm">
              <Plus size={14} />
              Create Chart
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {charts.map((chart) => {
            const Icon = CHART_ICONS[chart.config.chartType] || BarChart3;
            return (
              <Link
                key={chart.id}
                href={`/charts/${chart.id}`}
                className="rounded-lg border p-4 transition-colors duration-150"
                style={{
                  borderColor: 'var(--color-border-subtle)',
                  backgroundColor: 'var(--color-bg-surface)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-border-default)';
                  e.currentTarget.style.backgroundColor = 'var(--color-bg-elevated)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-border-subtle)';
                  e.currentTarget.style.backgroundColor = 'var(--color-bg-surface)';
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon size={14} style={{ color: '#5E6AD2' }} />
                  <span
                    className="text-sm font-medium truncate"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {chart.name}
                  </span>
                </div>
                <div className="text-xs capitalize" style={{ color: 'var(--color-text-tertiary)' }}>
                  {chart.config.chartType} chart
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
