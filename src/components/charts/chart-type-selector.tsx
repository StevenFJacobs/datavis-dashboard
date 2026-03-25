'use client';

import { memo } from 'react';
import {
  BarChart3,
  LineChart,
  AreaChart,
  PieChart,
  ScatterChart,
  Grid3x3,
} from 'lucide-react';
import type { ChartType } from '@/types';

interface ChartTypeOption {
  type: ChartType;
  label: string;
  icon: typeof BarChart3;
}

const CHART_TYPES: ChartTypeOption[] = [
  { type: 'bar', label: 'Bar', icon: BarChart3 },
  { type: 'line', label: 'Line', icon: LineChart },
  { type: 'area', label: 'Area', icon: AreaChart },
  { type: 'pie', label: 'Pie', icon: PieChart },
  { type: 'scatter', label: 'Scatter', icon: ScatterChart },
  { type: 'heatmap', label: 'Heatmap', icon: Grid3x3 },
];

interface ChartTypeSelectorProps {
  value: ChartType;
  onChange: (type: ChartType) => void;
}

export const ChartTypeSelector = memo(function ChartTypeSelector({
  value,
  onChange,
}: ChartTypeSelectorProps) {
  return (
    <div className="space-y-2">
      <label
        className="text-xs font-medium uppercase tracking-wide"
        style={{ color: 'var(--color-text-tertiary)' }}
      >
        Chart Type
      </label>
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Chart type">
        {CHART_TYPES.map(({ type, label, icon: Icon }) => {
          const selected = value === type;
          return (
            <button
              key={type}
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(type)}
              className="flex flex-col items-center gap-1.5 px-3 py-3 rounded-lg border transition-colors duration-150"
              style={{
                borderColor: selected ? '#5E6AD2' : 'var(--color-border-subtle)',
                backgroundColor: selected
                  ? 'rgba(94, 106, 210, 0.1)'
                  : 'var(--color-bg-surface)',
                color: selected ? '#5E6AD2' : 'var(--color-text-secondary)',
              }}
              onMouseEnter={(e) => {
                if (!selected) {
                  e.currentTarget.style.borderColor = 'var(--color-border-default)';
                  e.currentTarget.style.backgroundColor = 'var(--color-bg-elevated)';
                }
              }}
              onMouseLeave={(e) => {
                if (!selected) {
                  e.currentTarget.style.borderColor = 'var(--color-border-subtle)';
                  e.currentTarget.style.backgroundColor = 'var(--color-bg-surface)';
                }
              }}
            >
              <Icon size={20} />
              <span className="text-xs font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
});
