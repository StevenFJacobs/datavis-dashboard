'use client';

import { memo, useMemo } from 'react';
import type { ChartCustomization, FieldMapping, Row } from '@/types';
import { getHeatmapData } from './chart-utils';

interface HeatmapChartRendererProps {
  data: Row[];
  fieldMapping: FieldMapping;
  customization: ChartCustomization;
}

export const HeatmapChartRenderer = memo(function HeatmapChartRenderer({
  data,
  fieldMapping,
  customization,
}: HeatmapChartRendererProps) {
  const { xAxis, yAxis, color } = fieldMapping;
  const { xAxisLabel, yAxisLabel, showTooltip } = customization;
  const accentColor = customization.colors[0] || '#5E6AD2';

  const { matrix, xLabels, yLabels, maxValue } = useMemo(
    () => getHeatmapData(data, xAxis, yAxis, color),
    [data, xAxis, yAxis, color]
  );

  if (!xAxis || !yAxis || matrix.length === 0) return null;

  const cellSize = Math.min(
    Math.floor(500 / Math.max(xLabels.length, 1)),
    Math.floor(350 / Math.max(yLabels.length, 1)),
    60
  );
  const labelWidth = 80;
  const labelHeight = 30;

  const getOpacity = (value: number) => {
    if (maxValue === 0) return 0.1;
    return 0.1 + (value / maxValue) * 0.9;
  };

  return (
    <div className="w-full h-full flex items-center justify-center overflow-auto">
      <div className="inline-block">
        {/* X-axis label */}
        {xAxisLabel && (
          <div
            className="text-center text-xs mb-1"
            style={{ color: 'var(--color-text-tertiary)', marginLeft: labelWidth }}
          >
            {xAxisLabel}
          </div>
        )}

        <div className="flex">
          {/* Y-axis labels */}
          <div className="flex flex-col justify-end" style={{ marginTop: labelHeight }}>
            {yAxisLabel && (
              <div
                className="text-xs mb-1 text-right pr-2"
                style={{ color: 'var(--color-text-tertiary)', width: labelWidth }}
              >
                {yAxisLabel}
              </div>
            )}
            {yLabels.map((label) => (
              <div
                key={label}
                className="text-xs text-right pr-2 truncate"
                style={{
                  height: cellSize,
                  lineHeight: `${cellSize}px`,
                  width: labelWidth,
                  color: 'var(--color-text-secondary)',
                }}
                title={label}
              >
                {label}
              </div>
            ))}
          </div>

          <div>
            {/* X-axis labels */}
            <div className="flex" style={{ height: labelHeight }}>
              {xLabels.map((label) => (
                <div
                  key={label}
                  className="text-xs text-center truncate"
                  style={{
                    width: cellSize,
                    color: 'var(--color-text-secondary)',
                    lineHeight: `${labelHeight}px`,
                  }}
                  title={label}
                >
                  {label}
                </div>
              ))}
            </div>

            {/* Heatmap grid */}
            {yLabels.map((yLabel) => (
              <div key={yLabel} className="flex">
                {xLabels.map((xLabel) => {
                  const cell = matrix.find(
                    (m) => m.x === xLabel && m.y === yLabel
                  );
                  const value = cell?.value || 0;

                  return (
                    <div
                      key={`${xLabel}-${yLabel}`}
                      className="border relative group"
                      style={{
                        width: cellSize,
                        height: cellSize,
                        backgroundColor: accentColor,
                        opacity: getOpacity(value),
                        borderColor: 'var(--color-bg-primary)',
                        borderWidth: 1,
                        borderRadius: 2,
                      }}
                    >
                      {showTooltip && (
                        <div
                          className="absolute z-20 hidden group-hover:block bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 rounded text-xs whitespace-nowrap pointer-events-none"
                          style={{
                            backgroundColor: 'var(--color-bg-elevated)',
                            border: '1px solid var(--color-border-default)',
                            color: 'var(--color-text-primary)',
                          }}
                        >
                          {xLabel} / {yLabel}: {value}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});
