'use client';

import { memo, useCallback } from 'react';
import type { ChartCustomization as ChartCustomizationType, LegendPosition } from '@/types';
import { DEFAULT_CHART_COLORS } from '@/types';

interface ChartCustomizationProps {
  value: ChartCustomizationType;
  onChange: (customization: ChartCustomizationType) => void;
}

const LEGEND_POSITIONS: { value: LegendPosition; label: string }[] = [
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
  { value: 'none', label: 'None' },
];

export const ChartCustomizationPanel = memo(function ChartCustomizationPanel({
  value,
  onChange,
}: ChartCustomizationProps) {
  const update = useCallback(
    (patch: Partial<ChartCustomizationType>) => {
      onChange({ ...value, ...patch });
    },
    [value, onChange]
  );

  const handleColorChange = useCallback(
    (index: number, color: string) => {
      const newColors = [...value.colors];
      newColors[index] = color;
      update({ colors: newColors });
    },
    [value.colors, update]
  );

  return (
    <div className="space-y-4">
      <label
        className="text-xs font-medium uppercase tracking-wide"
        style={{ color: 'var(--color-text-tertiary)' }}
      >
        Customization
      </label>

      {/* Title */}
      <div className="space-y-1">
        <label
          className="text-xs"
          style={{ color: 'var(--color-text-secondary)' }}
          htmlFor="chart-title"
        >
          Chart Title
        </label>
        <input
          id="chart-title"
          type="text"
          value={value.title}
          onChange={(e) => update({ title: e.target.value })}
          placeholder="Untitled Chart"
          className="w-full h-8 px-2.5 rounded-md border text-sm outline-none transition-colors duration-150"
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            borderColor: 'var(--color-border-default)',
            color: 'var(--color-text-primary)',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = '#5E6AD2';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = 'var(--color-border-default)';
          }}
        />
      </div>

      {/* Axis Labels */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label
            className="text-xs"
            style={{ color: 'var(--color-text-secondary)' }}
            htmlFor="x-axis-label"
          >
            X-Axis Label
          </label>
          <input
            id="x-axis-label"
            type="text"
            value={value.xAxisLabel}
            onChange={(e) => update({ xAxisLabel: e.target.value })}
            placeholder="X Axis"
            className="w-full h-8 px-2.5 rounded-md border text-sm outline-none transition-colors duration-150"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              borderColor: 'var(--color-border-default)',
              color: 'var(--color-text-primary)',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#5E6AD2';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'var(--color-border-default)';
            }}
          />
        </div>
        <div className="space-y-1">
          <label
            className="text-xs"
            style={{ color: 'var(--color-text-secondary)' }}
            htmlFor="y-axis-label"
          >
            Y-Axis Label
          </label>
          <input
            id="y-axis-label"
            type="text"
            value={value.yAxisLabel}
            onChange={(e) => update({ yAxisLabel: e.target.value })}
            placeholder="Y Axis"
            className="w-full h-8 px-2.5 rounded-md border text-sm outline-none transition-colors duration-150"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              borderColor: 'var(--color-border-default)',
              color: 'var(--color-text-primary)',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#5E6AD2';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'var(--color-border-default)';
            }}
          />
        </div>
      </div>

      {/* Legend Position */}
      <div className="space-y-1">
        <label
          className="text-xs"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Legend Position
        </label>
        <div className="flex gap-1">
          {LEGEND_POSITIONS.map(({ value: pos, label }) => (
            <button
              key={pos}
              onClick={() => update({ legendPosition: pos })}
              className="flex-1 h-7 rounded-md text-xs font-medium transition-colors duration-150 border"
              style={{
                borderColor:
                  value.legendPosition === pos
                    ? '#5E6AD2'
                    : 'var(--color-border-subtle)',
                backgroundColor:
                  value.legendPosition === pos
                    ? 'rgba(94, 106, 210, 0.1)'
                    : 'transparent',
                color:
                  value.legendPosition === pos
                    ? '#5E6AD2'
                    : 'var(--color-text-secondary)',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            className="text-xs"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            Series Colors
          </label>
          <button
            onClick={() => update({ colors: [...DEFAULT_CHART_COLORS] })}
            className="text-xs transition-colors duration-150"
            style={{ color: 'var(--color-text-tertiary)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--color-text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--color-text-tertiary)';
            }}
          >
            Reset
          </button>
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {value.colors.slice(0, 8).map((color, i) => (
            <label
              key={i}
              className="relative w-7 h-7 rounded-md border cursor-pointer overflow-hidden"
              style={{ borderColor: 'var(--color-border-default)' }}
              title={`Color ${i + 1}: ${color}`}
            >
              <div
                className="absolute inset-0"
                style={{ backgroundColor: color }}
              />
              <input
                type="color"
                value={color}
                onChange={(e) => handleColorChange(i, e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                aria-label={`Series color ${i + 1}`}
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
});
