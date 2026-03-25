'use client';

import { memo, useMemo } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { ChartCustomization, FieldMapping, Row } from '@/types';
import { getScatterData, getLegendProps } from './chart-utils';

interface ScatterChartRendererProps {
  data: Row[];
  fieldMapping: FieldMapping;
  customization: ChartCustomization;
}

export const ScatterChartRenderer = memo(function ScatterChartRenderer({
  data,
  fieldMapping,
  customization,
}: ScatterChartRendererProps) {
  const { xAxis, yAxis } = fieldMapping;
  const { colors, legendPosition, xAxisLabel, yAxisLabel, showGrid, showTooltip } =
    customization;

  const scatterData = useMemo(
    () => getScatterData(data, xAxis, yAxis),
    [data, xAxis, yAxis]
  );

  if (!xAxis || !yAxis || scatterData.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ScatterChart margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-subtle)" />}
        <XAxis
          dataKey="x"
          type="number"
          tick={{ fill: 'var(--color-text-secondary)', fontSize: 11 }}
          axisLine={{ stroke: 'var(--color-border-default)' }}
          tickLine={false}
          name={xAxisLabel || xAxis}
          label={
            xAxisLabel
              ? { value: xAxisLabel, position: 'insideBottom', offset: -5, fill: 'var(--color-text-tertiary)', fontSize: 11 }
              : undefined
          }
        />
        <YAxis
          dataKey="y"
          type="number"
          tick={{ fill: 'var(--color-text-secondary)', fontSize: 11 }}
          axisLine={{ stroke: 'var(--color-border-default)' }}
          tickLine={false}
          name={yAxisLabel || yAxis}
          label={
            yAxisLabel
              ? { value: yAxisLabel, angle: -90, position: 'insideLeft', fill: 'var(--color-text-tertiary)', fontSize: 11 }
              : undefined
          }
        />
        {showTooltip && (
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border-default)',
              borderRadius: 8,
              fontSize: 12,
              color: 'var(--color-text-primary)',
            }}
          />
        )}
        {legendPosition !== 'none' && <Legend {...getLegendProps(legendPosition)} />}
        <Scatter
          name={yAxis}
          data={scatterData}
          fill={colors[0]}
        />
      </ScatterChart>
    </ResponsiveContainer>
  );
});
