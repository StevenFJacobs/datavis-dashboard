'use client';

import { memo, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { ChartCustomization, FieldMapping, Row } from '@/types';
import { getGroupedData, getLegendProps } from './chart-utils';

interface BarChartRendererProps {
  data: Row[];
  fieldMapping: FieldMapping;
  customization: ChartCustomization;
}

export const BarChartRenderer = memo(function BarChartRenderer({
  data,
  fieldMapping,
  customization,
}: BarChartRendererProps) {
  const { xAxis, yAxis, groupBy } = fieldMapping;
  const { colors, legendPosition, xAxisLabel, yAxisLabel, showGrid, showTooltip } =
    customization;

  const { chartData, groupKeys } = useMemo(
    () => getGroupedData(data, xAxis, yAxis, groupBy),
    [data, xAxis, yAxis, groupBy]
  );

  if (!xAxis || !yAxis || chartData.length === 0) {
    return null;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-subtle)" />}
        <XAxis
          dataKey="xValue"
          tick={{ fill: 'var(--color-text-secondary)', fontSize: 11 }}
          axisLine={{ stroke: 'var(--color-border-default)' }}
          tickLine={false}
          label={
            xAxisLabel
              ? { value: xAxisLabel, position: 'insideBottom', offset: -5, fill: 'var(--color-text-tertiary)', fontSize: 11 }
              : undefined
          }
        />
        <YAxis
          tick={{ fill: 'var(--color-text-secondary)', fontSize: 11 }}
          axisLine={{ stroke: 'var(--color-border-default)' }}
          tickLine={false}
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
        {legendPosition !== 'none' && (
          <Legend {...getLegendProps(legendPosition)} />
        )}
        {groupKeys.map((key, i) => (
          <Bar
            key={key}
            dataKey={key}
            fill={colors[i % colors.length]}
            radius={[3, 3, 0, 0]}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
});
