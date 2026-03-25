'use client';

import { memo, useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  type PieLabelRenderProps,
} from 'recharts';
import type { ChartCustomization, FieldMapping, Row } from '@/types';
import { getPieData, getLegendProps } from './chart-utils';

interface PieChartRendererProps {
  data: Row[];
  fieldMapping: FieldMapping;
  customization: ChartCustomization;
}

export const PieChartRenderer = memo(function PieChartRenderer({
  data,
  fieldMapping,
  customization,
}: PieChartRendererProps) {
  const { xAxis, yAxis } = fieldMapping;
  const { colors, legendPosition, showTooltip } = customization;

  const pieData = useMemo(() => getPieData(data, xAxis, yAxis), [data, xAxis, yAxis]);

  if (!xAxis || !yAxis || pieData.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
        <Pie
          data={pieData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius="75%"
          innerRadius="40%"
          paddingAngle={2}
          strokeWidth={0}
          label={(props: PieLabelRenderProps) =>
            `${props.name ?? ''}: ${((props.percent ?? 0) * 100).toFixed(0)}%`
          }
          labelLine={{ stroke: 'var(--color-text-tertiary)' }}
        >
          {pieData.map((_, i) => (
            <Cell key={i} fill={colors[i % colors.length]} />
          ))}
        </Pie>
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
      </PieChart>
    </ResponsiveContainer>
  );
});
