'use client';

import { memo } from 'react';
import { X } from 'lucide-react';
import { ChartRenderer } from '@/components/charts/chart-renderer';
import type { Chart, Row } from '@/types';

interface ChartCardProps {
  chart: Chart;
  data: Row[];
  onRemove?: () => void;
}

export const ChartCard = memo(function ChartCard({
  chart,
  data,
  onRemove,
}: ChartCardProps) {
  return (
    <div
      className="w-full h-full rounded-lg border overflow-hidden flex flex-col"
      style={{
        borderColor: 'var(--color-border-subtle)',
        backgroundColor: 'var(--color-bg-surface)',
      }}
    >
      {/* Card header */}
      <div
        className="flex items-center justify-between px-3 py-2 border-b shrink-0"
        style={{ borderColor: 'var(--color-border-subtle)' }}
      >
        <span
          className="text-xs font-medium truncate"
          style={{ color: 'var(--color-text-primary)' }}
        >
          {chart.name}
        </span>
        {onRemove && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="shrink-0 p-0.5 rounded transition-colors duration-150"
            style={{ color: 'var(--color-text-tertiary)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#EB5757';
              e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--color-text-tertiary)';
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
            aria-label={`Remove ${chart.name} from dashboard`}
          >
            <X size={12} />
          </button>
        )}
      </div>

      {/* Chart content */}
      <div className="flex-1 p-2 min-h-0">
        <ChartRenderer
          data={data}
          config={chart.config}
          minHeight={200}
        />
      </div>
    </div>
  );
});
