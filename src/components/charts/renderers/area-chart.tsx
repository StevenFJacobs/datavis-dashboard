'use client';

import { memo, useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { ChartCustomization, FieldMapping, Row } from '@/types';
import { getGroupedData, getLegendProps } from './chart-utils';

interface AreaChartRendererProps {
  data: Row[];
  fieldMapping: FieldMapping;
  customization: ChartCustomization;
}

export const AreaChartRenderer = memo(function AreaChartRenderer({
  data,
  fieldMapping,
  customization,
}: AreaChartRendererProps) {
  const { xAxis, yAxis, groupBy } = fieldMapping;
  const { colors, legendPosition, xAxisLabel, yAxisLabel, showGrid, showTooltip } =
    customization;

  const { chartData, groupKeys } = useMemo(
    () => getGroupedData(data, xAxis, yAxis, groupBy),
    [data, xAxis, yAxis, groupBy]
  );

  if (!xAxis || !yAxis || chartData.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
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
        {legendPosition !== 'none' && <Legend {...getLegendProps(legendPosition)} />}
        {groupKeys.map((key, i) => (
          <Area
            key={key}
            type="monotone"
            dataKey={key}
            stroke={colors[i % colors.length]}
            fill={colors[i % colors.length]}
            fillOpacity={0.15}
            strokeWidth={2}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
});
