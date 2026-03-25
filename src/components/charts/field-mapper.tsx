'use client';

import { memo, useCallback, useState } from 'react';
import { GripVertical, X, Columns3 } from 'lucide-react';
import type { Column, FieldMapping } from '@/types';

type FieldZone = 'xAxis' | 'yAxis' | 'groupBy' | 'color';

const ZONES: { key: FieldZone; label: string; description: string }[] = [
  { key: 'xAxis', label: 'X-Axis', description: 'Horizontal axis' },
  { key: 'yAxis', label: 'Y-Axis', description: 'Vertical axis' },
  { key: 'groupBy', label: 'Group By', description: 'Split data into groups' },
  { key: 'color', label: 'Color', description: 'Color encoding' },
];

interface FieldMapperProps {
  columns: Column[];
  mapping: FieldMapping;
  onChange: (mapping: FieldMapping) => void;
}

export const FieldMapper = memo(function FieldMapper({
  columns,
  mapping,
  onChange,
}: FieldMapperProps) {
  const [draggedColumn, setDraggedColumn] = useState<string | null>(null);

  const assignedKeys = new Set(
    Object.values(mapping).filter((v): v is string => v !== null)
  );

  const availableColumns = columns.filter((c) => !assignedKeys.has(c.key));

  const handleAssign = useCallback(
    (zone: FieldZone, columnKey: string) => {
      onChange({ ...mapping, [zone]: columnKey });
    },
    [mapping, onChange]
  );

  const handleRemove = useCallback(
    (zone: FieldZone) => {
      onChange({ ...mapping, [zone]: null });
    },
    [mapping, onChange]
  );

  const handleDragStart = useCallback((columnKey: string) => {
    setDraggedColumn(columnKey);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedColumn(null);
  }, []);

  const handleDrop = useCallback(
    (zone: FieldZone) => {
      if (draggedColumn) {
        handleAssign(zone, draggedColumn);
        setDraggedColumn(null);
      }
    },
    [draggedColumn, handleAssign]
  );

  const getColumnByKey = useCallback(
    (key: string) => columns.find((c) => c.key === key),
    [columns]
  );

  return (
    <div className="space-y-4">
      <label
        className="text-xs font-medium uppercase tracking-wide"
        style={{ color: 'var(--color-text-tertiary)' }}
      >
        Field Mapping
      </label>

      {/* Available columns */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5">
          <Columns3 size={12} style={{ color: 'var(--color-text-tertiary)' }} />
          <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Available Columns
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 min-h-[32px]">
          {availableColumns.length === 0 ? (
            <span className="text-xs py-1 px-2" style={{ color: 'var(--color-text-tertiary)' }}>
              All columns assigned
            </span>
          ) : (
            availableColumns.map((col) => (
              <DraggableField
                key={col.key}
                column={col}
                onDragStart={() => handleDragStart(col.key)}
                onDragEnd={handleDragEnd}
              />
            ))
          )}
        </div>
      </div>

      {/* Drop zones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {ZONES.map((zone) => {
          const assignedKey = mapping[zone.key];
          const assignedCol = assignedKey ? getColumnByKey(assignedKey) : null;

          return (
            <DropZone
              key={zone.key}
              zone={zone.key}
              label={zone.label}
              description={zone.description}
              assignedColumn={assignedCol || null}
              isDragOver={false}
              onDrop={() => handleDrop(zone.key)}
              onRemove={() => handleRemove(zone.key)}
              onClickAssign={(columnKey) => handleAssign(zone.key, columnKey)}
              availableColumns={availableColumns}
            />
          );
        })}
      </div>
    </div>
  );
});

/* ---- Draggable Field Chip ---- */

interface DraggableFieldProps {
  column: Column;
  onDragStart: () => void;
  onDragEnd: () => void;
}

function DraggableField({ column, onDragStart, onDragEnd }: DraggableFieldProps) {
  const typeColor: Record<string, string> = {
    number: '#6FCF97',
    string: '#56CCF2',
    date: '#F2994A',
    currency: '#F2C94C',
  };

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      className="flex items-center gap-1 px-2 py-1 rounded-md border text-xs cursor-grab active:cursor-grabbing select-none"
      style={{
        borderColor: 'var(--color-border-default)',
        backgroundColor: 'var(--color-bg-elevated)',
        color: 'var(--color-text-primary)',
      }}
      title={`${column.name} (${column.type})`}
    >
      <GripVertical size={10} style={{ color: 'var(--color-text-tertiary)' }} />
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: typeColor[column.type] || 'var(--color-text-tertiary)' }}
      />
      <span className="truncate max-w-[100px]">{column.name}</span>
    </div>
  );
}

/* ---- Drop Zone ---- */

interface DropZoneProps {
  zone: FieldZone;
  label: string;
  description: string;
  assignedColumn: Column | null;
  isDragOver: boolean;
  onDrop: () => void;
  onRemove: () => void;
  onClickAssign: (columnKey: string) => void;
  availableColumns: Column[];
}

function DropZone({
  zone,
  label,
  description,
  assignedColumn,
  onDrop,
  onRemove,
  onClickAssign,
  availableColumns,
}: DropZoneProps) {
  const [dragOver, setDragOver] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  return (
    <div
      className="relative rounded-lg border p-2.5 transition-colors duration-150"
      style={{
        borderColor: dragOver
          ? '#5E6AD2'
          : assignedColumn
          ? 'var(--color-border-default)'
          : 'var(--color-border-subtle)',
        backgroundColor: dragOver
          ? 'rgba(94, 106, 210, 0.05)'
          : 'var(--color-bg-surface)',
        borderStyle: assignedColumn ? 'solid' : 'dashed',
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        onDrop();
      }}
    >
      <div className="flex items-center justify-between mb-1">
        <span
          className="text-xs font-medium"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {label}
        </span>
      </div>

      {assignedColumn ? (
        <div
          className="flex items-center justify-between gap-1 px-2 py-1 rounded-md"
          style={{ backgroundColor: 'var(--color-bg-elevated)' }}
        >
          <span
            className="text-xs font-medium truncate"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {assignedColumn.name}
          </span>
          <button
            onClick={onRemove}
            className="shrink-0 p-0.5 rounded transition-colors"
            style={{ color: 'var(--color-text-tertiary)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--color-text-primary)';
              e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--color-text-tertiary)';
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
            aria-label={`Remove ${assignedColumn.name} from ${label}`}
          >
            <X size={12} />
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShowPicker(!showPicker)}
          className="w-full text-left text-xs py-1 px-2 rounded-md transition-colors duration-150"
          style={{ color: 'var(--color-text-tertiary)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          {description} - drop or click to assign
        </button>
      )}

      {/* Click-to-assign picker */}
      {showPicker && !assignedColumn && availableColumns.length > 0 && (
        <div
          className="absolute z-10 left-0 right-0 top-full mt-1 rounded-lg border py-1 shadow-lg"
          style={{
            backgroundColor: 'var(--color-bg-elevated)',
            borderColor: 'var(--color-border-default)',
          }}
        >
          {availableColumns.map((col) => (
            <button
              key={col.key}
              className="w-full text-left px-3 py-1.5 text-xs transition-colors duration-150"
              style={{ color: 'var(--color-text-secondary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
                e.currentTarget.style.color = 'var(--color-text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'var(--color-text-secondary)';
              }}
              onClick={() => {
                onClickAssign(col.key);
                setShowPicker(false);
              }}
            >
              {col.name}{' '}
              <span style={{ color: 'var(--color-text-tertiary)' }}>({col.type})</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
