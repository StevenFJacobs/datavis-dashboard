'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Columns3, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Column } from '@/types';

interface ColumnToggleProps {
  columns: Column[];
  visibleKeys: Set<string>;
  onToggle: (key: string) => void;
  onShowAll: () => void;
  onHideAll: () => void;
}

export function ColumnToggle({
  columns,
  visibleKeys,
  onToggle,
  onShowAll,
  onHideAll,
}: ColumnToggleProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen((o) => !o)}
        aria-label="Toggle columns"
        aria-expanded={open}
      >
        <Columns3 size={14} />
        Columns
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 z-50 mt-1 w-56 rounded-lg border py-1 shadow-lg"
            style={{
              backgroundColor: 'var(--color-bg-elevated)',
              borderColor: 'var(--color-border-default)',
            }}
          >
            <div
              className="flex items-center justify-between px-3 py-1.5 border-b mb-1"
              style={{ borderColor: 'var(--color-border-subtle)' }}
            >
              <button
                onClick={onShowAll}
                className="text-xs transition-colors duration-150"
                style={{ color: 'var(--color-text-secondary)' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--color-text-primary)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--color-text-secondary)'; }}
              >
                Show all
              </button>
              <button
                onClick={onHideAll}
                className="text-xs transition-colors duration-150"
                style={{ color: 'var(--color-text-secondary)' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--color-text-primary)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--color-text-secondary)'; }}
              >
                Hide all
              </button>
            </div>

            <div className="max-h-64 overflow-y-auto">
              {columns.map((col) => {
                const visible = visibleKeys.has(col.key);
                return (
                  <button
                    key={col.key}
                    className="flex items-center gap-2 w-full px-3 py-1.5 text-xs text-left transition-colors duration-150"
                    style={{
                      color: visible
                        ? 'var(--color-text-primary)'
                        : 'var(--color-text-tertiary)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                    onClick={() => onToggle(col.key)}
                  >
                    {visible ? <Eye size={12} /> : <EyeOff size={12} />}
                    <span className="truncate">{col.name}</span>
                    <span
                      className="ml-auto text-xs"
                      style={{ color: 'var(--color-text-tertiary)' }}
                    >
                      {col.type}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
