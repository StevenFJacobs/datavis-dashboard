'use client';

import { memo } from 'react';
import { BarChart3 } from 'lucide-react';
import type { ChartConfig, Row } from '@/types';
import { BarChartRenderer } from './renderers/bar-chart';
import { LineChartRenderer } from './renderers/line-chart';
import { AreaChartRenderer } from './renderers/area-chart';
import { PieChartRenderer } from './renderers/pie-chart';
import { ScatterChartRenderer } from './renderers/scatter-chart';
import { HeatmapChartRenderer } from './renderers/heatmap-chart';

interface ChartRendererProps {
  data: Row[];
  config: ChartConfig;
  /** Minimum height for the chart container */
  minHeight?: number;
}

export const ChartRenderer = memo(function ChartRenderer({
  data,
  config,
  minHeight = 350,
}: ChartRendererProps) {
  const { chartType, fieldMapping, customization } = config;

  const hasRequiredFields = fieldMapping.xAxis && fieldMapping.yAxis;

  if (!hasRequiredFields) {
    return (
      <div
        className="flex flex-col items-center justify-center rounded-lg border border-dashed"
        style={{
          minHeight,
          borderColor: 'var(--color-border-default)',
        }}
      >
        <BarChart3
          size={28}
          className="mb-2"
          style={{ color: 'var(--color-text-tertiary)' }}
        />
        <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
          Map X-axis and Y-axis fields to see a preview
        </p>
      </div>
    );
  }

  const commonProps = {
    data,
    fieldMapping,
    customization,
  };

  return (
    <div className="w-full" style={{ minHeight }}>
      {customization.title && (
        <h3
          className="text-sm font-semibold text-center mb-2"
          style={{ color: 'var(--color-text-primary)' }}
        >
          {customization.title}
        </h3>
      )}
      <div style={{ width: '100%', height: minHeight }}>
        {chartType === 'bar' && <BarChartRenderer {...commonProps} />}
        {chartType === 'line' && <LineChartRenderer {...commonProps} />}
        {chartType === 'area' && <AreaChartRenderer {...commonProps} />}
        {chartType === 'pie' && <PieChartRenderer {...commonProps} />}
        {chartType === 'scatter' && <ScatterChartRenderer {...commonProps} />}
        {chartType === 'heatmap' && <HeatmapChartRenderer {...commonProps} />}
      </div>
    </div>
  );
});
