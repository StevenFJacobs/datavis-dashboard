'use client';

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type ReactNode,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface DropdownItem {
  key: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  onSelect: () => void;
}

interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right';
}

export function Dropdown({ trigger, items, align = 'left' }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Close on click outside
  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open]);

  const enabledItems = items.filter((i) => !i.disabled);

  const handleKeyDown = useCallback(
    (e: ReactKeyboardEvent) => {
      if (!open) {
        if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setOpen(true);
          setActiveIndex(0);
        }
        return;
      }

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setActiveIndex((prev) => {
            const next = prev + 1 >= enabledItems.length ? 0 : prev + 1;
            return next;
          });
          break;
        case 'ArrowUp':
          e.preventDefault();
          setActiveIndex((prev) => {
            const next = prev - 1 < 0 ? enabledItems.length - 1 : prev - 1;
            return next;
          });
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          if (activeIndex >= 0 && activeIndex < enabledItems.length) {
            enabledItems[activeIndex].onSelect();
            setOpen(false);
            setActiveIndex(-1);
          }
          break;
        case 'Escape':
          setOpen(false);
          setActiveIndex(-1);
          break;
      }
    },
    [open, activeIndex, enabledItems]
  );

  // Scroll focused item into view
  useEffect(() => {
    if (activeIndex >= 0 && itemRefs.current[activeIndex]) {
      itemRefs.current[activeIndex]?.focus();
    }
  }, [activeIndex]);

  return (
    <div ref={containerRef} className="relative inline-block" onKeyDown={handleKeyDown}>
      <div
        onClick={() => {
          setOpen((o) => !o);
          if (!open) setActiveIndex(-1);
        }}
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {trigger}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.15 }}
            className={`absolute z-50 mt-1 min-w-[180px] rounded-lg border py-1 shadow-lg ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
            style={{
              backgroundColor: 'var(--color-bg-elevated)',
              borderColor: 'var(--color-border-default)',
            }}
            role="menu"
          >
            {items.map((item, index) => {
              const isActive =
                enabledItems[activeIndex]?.key === item.key;

              return (
                <button
                  key={item.key}
                  ref={(el) => {
                    const enabledIdx = enabledItems.findIndex(
                      (ei) => ei.key === item.key
                    );
                    if (enabledIdx >= 0) {
                      itemRefs.current[enabledIdx] = el;
                    }
                  }}
                  role="menuitem"
                  tabIndex={-1}
                  disabled={item.disabled}
                  className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-left transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{
                    color: item.danger
                      ? '#EB5757'
                      : isActive
                      ? 'var(--color-text-primary)'
                      : 'var(--color-text-secondary)',
                    backgroundColor: isActive ? 'var(--color-bg-hover)' : 'transparent',
                  }}
                  onMouseEnter={(e) => {
                    if (!item.disabled) {
                      e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
                      if (!item.danger) {
                        e.currentTarget.style.color = 'var(--color-text-primary)';
                      }
                    }
                    const enabledIdx = enabledItems.findIndex(
                      (ei) => ei.key === item.key
                    );
                    if (enabledIdx >= 0) setActiveIndex(enabledIdx);
                  }}
                  onMouseLeave={(e) => {
                    if (!item.disabled) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      if (!item.danger) {
                        e.currentTarget.style.color = 'var(--color-text-secondary)';
                      }
                    }
                  }}
                  onClick={() => {
                    if (!item.disabled) {
                      item.onSelect();
                      setOpen(false);
                      setActiveIndex(-1);
                    }
                  }}
                >
                  {item.icon && <span className="shrink-0 w-4 h-4 flex items-center justify-center">{item.icon}</span>}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
