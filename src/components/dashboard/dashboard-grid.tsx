'use client';

import { memo, useCallback, useMemo } from 'react';
import { ResponsiveGridLayout, useContainerWidth } from 'react-grid-layout';
import type { Layout } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { ChartCard } from './chart-card';
import { useChartStore } from '@/stores/chart-store';
import { useDatasetStore } from '@/stores/dataset-store';
import type { DashboardLayout, DashboardLayoutItem } from '@/types';

interface DashboardGridProps {
  layout: DashboardLayout;
  onLayoutChange: (items: DashboardLayoutItem[]) => void;
  onRemoveChart: (chartId: string) => void;
}

export const DashboardGrid = memo(function DashboardGrid({
  layout,
  onLayoutChange,
  onRemoveChart,
}: DashboardGridProps) {
  const getChart = useChartStore((s) => s.getChart);
  const getDataset = useDatasetStore((s) => s.getDataset);
  const { width, containerRef } = useContainerWidth({ initialWidth: 1200 });

  const rglLayouts = useMemo(
    () => ({
      lg: layout.items.map((item) => ({
        i: item.i,
        x: item.x,
        y: item.y,
        w: item.w,
        h: item.h,
        minW: 3,
        minH: 3,
      })),
    }),
    [layout.items]
  );

  const handleLayoutChange = useCallback(
    (newLayout: Layout) => {
      const updated: DashboardLayoutItem[] = newLayout.map((l) => {
        const existing = layout.items.find((item) => item.i === l.i);
        return {
          chartId: existing?.chartId || l.i,
          i: l.i,
          x: l.x,
          y: l.y,
          w: l.w,
          h: l.h,
        };
      });
      onLayoutChange(updated);
    },
    [layout.items, onLayoutChange]
  );

  if (layout.items.length === 0) {
    return null;
  }

  return (
    <div ref={containerRef}>
      {width > 0 && (
        <ResponsiveGridLayout
          className="layout"
          width={width}
          layouts={rglLayouts}
          breakpoints={{ lg: 1024, md: 768, sm: 480 }}
          cols={{ lg: layout.columns, md: 8, sm: 4 }}
          rowHeight={layout.rowHeight}
          margin={[12, 12] as const}
          onLayoutChange={handleLayoutChange}
        >
          {layout.items.map((item) => {
            const chart = getChart(item.chartId);
            const dataset = chart ? getDataset(chart.datasetId) : undefined;

            return (
              <div key={item.i} className="drag-handle cursor-move">
                {chart ? (
                  <ChartCard
                    chart={chart}
                    data={dataset?.rows || []}
                    onRemove={() => onRemoveChart(item.chartId)}
                  />
                ) : (
                  <div
                    className="w-full h-full rounded-lg border flex items-center justify-center"
                    style={{
                      borderColor: 'var(--color-border-subtle)',
                      backgroundColor: 'var(--color-bg-surface)',
                    }}
                  >
                    <span className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
                      Chart not found
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </ResponsiveGridLayout>
      )}
    </div>
  );
});
