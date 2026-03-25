'use client';

import { ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';
import { ColumnFilterInput } from './table-filters';
import type { Column } from '@/types';

export type SortDirection = 'asc' | 'desc' | null;

interface SortConfig {
  key: string;
  direction: SortDirection;
}

interface TableHeaderProps {
  columns: Column[];
  visibleKeys: Set<string>;
  sortConfig: SortConfig | null;
  onSort: (key: string) => void;
  columnFilters: Record<string, string>;
  onColumnFilterChange: (key: string, value: string) => void;
  showSelection: boolean;
  allSelected: boolean;
  someSelected: boolean;
  onSelectAll: () => void;
}

export function TableHeader({
  columns,
  visibleKeys,
  sortConfig,
  onSort,
  columnFilters,
  onColumnFilterChange,
  showSelection,
  allSelected,
  someSelected,
  onSelectAll,
}: TableHeaderProps) {
  const visibleColumns = columns.filter((col) => visibleKeys.has(col.key));

  return (
    <thead>
      <tr
        className="border-b"
        style={{ borderColor: 'var(--color-border-subtle)' }}
      >
        {showSelection && (
          <th className="w-10 px-3 py-2">
            <input
              type="checkbox"
              checked={allSelected}
              ref={(el) => {
                if (el) el.indeterminate = someSelected && !allSelected;
              }}
              onChange={onSelectAll}
              className="rounded border cursor-pointer accent-[#5E6AD2]"
              aria-label="Select all rows"
            />
          </th>
        )}
        {visibleColumns.map((col) => {
          const isSorted = sortConfig?.key === col.key;
          const direction = isSorted ? sortConfig.direction : null;

          return (
            <th key={col.key} className="text-left">
              <button
                className="flex items-center gap-1 w-full px-4 py-2 text-xs font-medium uppercase tracking-wider cursor-pointer transition-colors duration-150"
                style={{ color: 'var(--color-text-tertiary)' }}
                onClick={() => onSort(col.key)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-text-primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = isSorted
                    ? '#5E6AD2'
                    : 'var(--color-text-tertiary)';
                }}
                aria-label={`Sort by ${col.name}`}
                aria-sort={
                  direction === 'asc'
                    ? 'ascending'
                    : direction === 'desc'
                    ? 'descending'
                    : 'none'
                }
              >
                <span className="truncate">{col.name}</span>
                <span className="shrink-0">
                  {direction === 'asc' ? (
                    <ArrowUp size={12} style={{ color: '#5E6AD2' }} />
                  ) : direction === 'desc' ? (
                    <ArrowDown size={12} style={{ color: '#5E6AD2' }} />
                  ) : (
                    <ArrowUpDown size={12} className="opacity-30" />
                  )}
                </span>
              </button>
              <div className="px-4 pb-1.5">
                <ColumnFilterInput
                  columnKey={col.key}
                  value={columnFilters[col.key] || ''}
                  onChange={onColumnFilterChange}
                />
              </div>
            </th>
          );
        })}
      </tr>
    </thead>
  );
}
