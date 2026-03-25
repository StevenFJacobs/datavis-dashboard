'use client';

import { useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { TableHeader, type SortDirection } from './table-header';
import { TableSearchBar } from './table-filters';
import { TablePagination } from './table-pagination';
import { ColumnToggle } from './column-toggle';
import { Button } from '@/components/ui/button';
import type { Column, Row, CellValue } from '@/types';

interface SortConfig {
  key: string;
  direction: SortDirection;
}

interface DataTableProps {
  columns: Column[];
  rows: Row[];
  /** Called when bulk delete is triggered. Receives array of row _id values. */
  onBulkDelete?: (ids: string[]) => void;
}

function matchesSearch(row: Row, columns: Column[], query: string): boolean {
  const lowerQuery = query.toLowerCase();
  for (const col of columns) {
    const val = row[col.key];
    if (val != null && String(val).toLowerCase().includes(lowerQuery)) {
      return true;
    }
  }
  return false;
}

function matchesColumnFilters(
  row: Row,
  columnFilters: Record<string, string>
): boolean {
  for (const [key, filter] of Object.entries(columnFilters)) {
    if (!filter) continue;
    const val = row[key];
    if (val == null || !String(val).toLowerCase().includes(filter.toLowerCase())) {
      return false;
    }
  }
  return true;
}

function compareCellValues(a: CellValue, b: CellValue, direction: SortDirection): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;

  const mult = direction === 'desc' ? -1 : 1;

  if (typeof a === 'number' && typeof b === 'number') {
    return (a - b) * mult;
  }

  return String(a).localeCompare(String(b)) * mult;
}

export function DataTable({ columns, rows, onBulkDelete }: DataTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(
    () => new Set(columns.map((c) => c.key))
  );
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  // Filter rows
  const filteredRows = useMemo(() => {
    let result = rows;

    if (searchQuery) {
      result = result.filter((row) => matchesSearch(row, columns, searchQuery));
    }

    if (Object.values(columnFilters).some(Boolean)) {
      result = result.filter((row) => matchesColumnFilters(row, columnFilters));
    }

    return result;
  }, [rows, columns, searchQuery, columnFilters]);

  // Sort rows
  const sortedRows = useMemo(() => {
    if (!sortConfig || !sortConfig.direction) return filteredRows;

    return [...filteredRows].sort((a, b) =>
      compareCellValues(a[sortConfig.key], b[sortConfig.key], sortConfig.direction)
    );
  }, [filteredRows, sortConfig]);

  // Paginate
  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, safePage, pageSize]);

  const visibleColumns = useMemo(
    () => columns.filter((c) => visibleKeys.has(c.key)),
    [columns, visibleKeys]
  );

  // Handlers
  const handleSort = useCallback((key: string) => {
    setSortConfig((prev) => {
      if (!prev || prev.key !== key) return { key, direction: 'asc' };
      if (prev.direction === 'asc') return { key, direction: 'desc' };
      return null;
    });
    setCurrentPage(1);
  }, []);

  const handleColumnFilterChange = useCallback((key: string, value: string) => {
    setColumnFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  }, [totalPages]);

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  }, []);

  const handleToggleColumn = useCallback((key: string) => {
    setVisibleKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        // Don't allow hiding all columns
        if (next.size > 1) next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }, []);

  const handleShowAll = useCallback(() => {
    setVisibleKeys(new Set(columns.map((c) => c.key)));
  }, [columns]);

  const handleHideAll = useCallback(() => {
    // Keep at least the first column
    setVisibleKeys(new Set([columns[0]?.key].filter(Boolean)));
  }, [columns]);

  const handleSelectRow = useCallback((id: string) => {
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectedRows((prev) => {
      if (prev.size === paginatedRows.length) {
        return new Set();
      }
      return new Set(paginatedRows.map((r) => r._id));
    });
  }, [paginatedRows]);

  const handleBulkDelete = useCallback(() => {
    if (onBulkDelete) {
      onBulkDelete(Array.from(selectedRows));
      setSelectedRows(new Set());
    }
  }, [onBulkDelete, selectedRows]);

  const allSelected = paginatedRows.length > 0 && selectedRows.size === paginatedRows.length;
  const someSelected = selectedRows.size > 0;

  return (
    <div
      className="rounded-lg border overflow-hidden"
      style={{ borderColor: 'var(--color-border-subtle)' }}
    >
      {/* Toolbar */}
      <div
        className="flex items-center justify-between gap-3 px-4 py-2 border-b"
        style={{
          borderColor: 'var(--color-border-subtle)',
          backgroundColor: 'var(--color-bg-surface)',
        }}
      >
        <div className="flex items-center gap-2">
          <TableSearchBar
            searchQuery={searchQuery}
            onSearchChange={(q) => {
              setSearchQuery(q);
              setCurrentPage(1);
            }}
          />
          {someSelected && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2"
            >
              <span
                className="text-xs font-mono"
                style={{
                  color: '#5E6AD2',
                  fontFamily: 'var(--font-jetbrains-mono)',
                }}
              >
                {selectedRows.size} selected
              </span>
              {onBulkDelete && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleBulkDelete}
                  aria-label="Delete selected rows"
                >
                  <Trash2 size={12} style={{ color: '#EB5757' }} />
                </Button>
              )}
            </motion.div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span
            className="text-xs font-mono"
            style={{
              color: 'var(--color-text-tertiary)',
              fontFamily: 'var(--font-jetbrains-mono)',
            }}
          >
            {sortedRows.length} rows
          </span>
          <ColumnToggle
            columns={columns}
            visibleKeys={visibleKeys}
            onToggle={handleToggleColumn}
            onShowAll={handleShowAll}
            onHideAll={handleHideAll}
          />
        </div>
      </div>

      {/* Table */}
      <div
        className="overflow-x-auto"
        style={{ backgroundColor: 'var(--color-bg-surface)' }}
      >
        <table className="w-full text-sm" role="table">
          <TableHeader
            columns={columns}
            visibleKeys={visibleKeys}
            sortConfig={sortConfig}
            onSort={handleSort}
            columnFilters={columnFilters}
            onColumnFilterChange={handleColumnFilterChange}
            showSelection={true}
            allSelected={allSelected}
            someSelected={someSelected}
            onSelectAll={handleSelectAll}
          />
          <tbody>
            {paginatedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleColumns.length + 1}
                  className="px-4 py-12 text-center text-sm"
                  style={{ color: 'var(--color-text-tertiary)' }}
                >
                  {searchQuery || Object.values(columnFilters).some(Boolean)
                    ? 'No rows match the current filters.'
                    : 'No data available.'}
                </td>
              </tr>
            ) : (
              paginatedRows.map((row) => {
                const isSelected = selectedRows.has(row._id);
                return (
                  <tr
                    key={row._id}
                    className="border-b transition-colors duration-100"
                    style={{
                      borderColor: 'var(--color-border-subtle)',
                      backgroundColor: isSelected
                        ? 'rgba(94, 106, 210, 0.08)'
                        : 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = isSelected
                        ? 'rgba(94, 106, 210, 0.08)'
                        : 'transparent';
                    }}
                  >
                    <td className="w-10 px-3 py-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectRow(row._id)}
                        className="rounded border cursor-pointer accent-[#5E6AD2]"
                        aria-label={`Select row ${row._id}`}
                      />
                    </td>
                    {visibleColumns.map((col) => (
                      <td
                        key={col.key}
                        className="px-4 py-2 font-mono"
                        style={{
                          color: 'var(--color-text-primary)',
                          fontFamily: 'var(--font-jetbrains-mono)',
                        }}
                      >
                        {row[col.key] != null ? String(row[col.key]) : ''}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div
        className="border-t"
        style={{
          borderColor: 'var(--color-border-subtle)',
          backgroundColor: 'var(--color-bg-surface)',
        }}
      >
        <TablePagination
          currentPage={safePage}
          totalPages={totalPages}
          pageSize={pageSize}
          totalRows={sortedRows.length}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>
    </div>
  );
}
