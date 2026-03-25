'use client';

import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Plus, type LucideIcon } from 'lucide-react';
import { useSidebarStore } from '@/stores/sidebar-store';

interface SidebarSectionProps {
  sectionKey: string;
  label: string;
  icon: LucideIcon;
  href: string;
  createHref: string;
  createLabel: string;
  isActive: boolean;
  collapsed: boolean;
}

export function SidebarSection({
  sectionKey,
  label,
  icon: Icon,
  href,
  createHref,
  createLabel,
  isActive,
  collapsed,
}: SidebarSectionProps) {
  const { expandedSections, toggleSection } = useSidebarStore();
  const isExpanded = expandedSections[sectionKey] ?? true;

  if (collapsed) {
    return (
      <Link
        href={href}
        className="flex items-center justify-center h-8 w-full rounded-md transition-colors duration-150"
        style={{
          color: isActive ? '#5E6AD2' : 'var(--color-text-secondary)',
          backgroundColor: isActive ? 'var(--color-accent-muted, rgba(94, 106, 210, 0.15))' : 'transparent',
        }}
        onMouseEnter={(e) => {
          if (!isActive) {
            e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
            e.currentTarget.style.color = 'var(--color-text-primary)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive) {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--color-text-secondary)';
          }
        }}
        aria-label={label}
      >
        <Icon size={16} />
      </Link>
    );
  }

  return (
    <div>
      {/* Section header */}
      <div className="flex items-center group">
        <button
          onClick={() => toggleSection(sectionKey)}
          className="flex items-center gap-2 flex-1 px-2 h-7 rounded-md text-xs font-medium uppercase tracking-wider transition-colors duration-150"
          style={{ color: 'var(--color-text-tertiary)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--color-text-secondary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--color-text-tertiary)';
          }}
          aria-expanded={isExpanded}
          aria-controls={`sidebar-section-${sectionKey}`}
        >
          <motion.div
            animate={{ rotate: isExpanded ? 0 : -90 }}
            transition={{ duration: 0.15 }}
          >
            <ChevronDown size={12} />
          </motion.div>
          <span>{label}</span>
        </button>
        <Link
          href={createHref}
          className="opacity-0 group-hover:opacity-100 flex items-center justify-center w-6 h-6 rounded-md transition-all duration-150"
          style={{ color: 'var(--color-text-tertiary)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--color-text-primary)';
            e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--color-text-tertiary)';
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
          aria-label={createLabel}
        >
          <Plus size={14} />
        </Link>
      </div>

      {/* Section items */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            id={`sidebar-section-${sectionKey}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="overflow-hidden"
          >
            <Link
              href={href}
              className="flex items-center gap-2 px-2 pl-6 h-8 rounded-md text-sm transition-colors duration-150"
              style={{
                color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                backgroundColor: isActive ? 'var(--color-bg-hover)' : 'transparent',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
                  e.currentTarget.style.color = 'var(--color-text-primary)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--color-text-secondary)';
                }
              }}
            >
              <Icon size={16} className="shrink-0" />
              <span className="truncate">All {label}</span>
              {isActive && (
                <motion.div
                  layoutId="sidebar-active-indicator"
                  className="absolute left-0 w-0.5 h-5 rounded-r"
                  style={{ backgroundColor: '#5E6AD2' }}
                  transition={{ duration: 0.15 }}
                />
              )}
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
