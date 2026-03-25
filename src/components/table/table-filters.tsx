'use client';

import { Search, X } from 'lucide-react';

interface TableFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  columnFilters: Record<string, string>;
  onColumnFilterChange: (key: string, value: string) => void;
}

export function TableSearchBar({
  searchQuery,
  onSearchChange,
}: Pick<TableFiltersProps, 'searchQuery' | 'onSearchChange'>) {
  return (
    <div className="relative">
      <Search
        size={14}
        className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
        style={{ color: 'var(--color-text-tertiary)' }}
      />
      <input
        type="text"
        placeholder="Search all data..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        className="h-7 pl-8 pr-7 w-56 text-xs rounded-md border bg-transparent transition-colors duration-150"
        style={{
          color: 'var(--color-text-primary)',
          borderColor: 'var(--color-border-default)',
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = '#5E6AD2';
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = 'var(--color-border-default)';
        }}
        aria-label="Search all data"
      />
      {searchQuery && (
        <button
          className="absolute right-2 top-1/2 -translate-y-1/2"
          onClick={() => onSearchChange('')}
          style={{ color: 'var(--color-text-tertiary)' }}
          aria-label="Clear search"
        >
          <X size={12} />
        </button>
      )}
    </div>
  );
}

export function ColumnFilterInput({
  columnKey,
  value,
  onChange,
}: {
  columnKey: string;
  value: string;
  onChange: (key: string, value: string) => void;
}) {
  return (
    <input
      type="text"
      placeholder="Filter..."
      value={value}
      onChange={(e) => onChange(columnKey, e.target.value)}
      className="h-6 w-full px-1.5 text-xs rounded border bg-transparent transition-colors duration-150"
      style={{
        color: 'var(--color-text-primary)',
        borderColor: 'var(--color-border-subtle)',
      }}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = '#5E6AD2';
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = 'var(--color-border-subtle)';
      }}
      onClick={(e) => e.stopPropagation()}
      aria-label={`Filter column ${columnKey}`}
    />
  );
}
