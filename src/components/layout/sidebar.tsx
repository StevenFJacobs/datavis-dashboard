'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Database,
  BarChart3,
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
  Plus,
  Home,
} from 'lucide-react';
import { useSidebarStore } from '@/stores/sidebar-store';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { SidebarSection } from './sidebar-section';

const NAV_SECTIONS = [
  {
    key: 'datasets',
    label: 'Datasets',
    icon: Database,
    href: '/datasets',
    createHref: '/datasets',
    createLabel: 'Upload Dataset',
  },
  {
    key: 'charts',
    label: 'Charts',
    icon: BarChart3,
    href: '/charts',
    createHref: '/charts/new',
    createLabel: 'New Chart',
  },
  {
    key: 'dashboards',
    label: 'Dashboards',
    icon: LayoutDashboard,
    href: '/dashboards',
    createHref: '/dashboards',
    createLabel: 'New Dashboard',
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { collapsed, toggleCollapsed } = useSidebarStore();

  return (
    <motion.aside
      className="relative flex flex-col h-full border-r select-none"
      style={{
        backgroundColor: 'var(--color-bg-secondary)',
        borderColor: 'var(--color-border-subtle)',
      }}
      animate={{ width: collapsed ? 56 : 240 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
    >
      {/* Header */}
      <div
        className="flex items-center h-12 px-3 border-b"
        style={{ borderColor: 'var(--color-border-subtle)' }}
      >
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              className="text-sm font-semibold truncate"
              style={{ color: 'var(--color-text-primary)' }}
            >
              DataVis
            </motion.span>
          )}
        </AnimatePresence>
        <button
          onClick={toggleCollapsed}
          className="ml-auto flex items-center justify-center w-7 h-7 rounded-md transition-colors duration-150"
          style={{ color: 'var(--color-text-secondary)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Home link */}
      <div className="px-2 pt-2">
        <Link
          href="/"
          className="flex items-center gap-2 px-2 h-8 rounded-md text-sm transition-colors duration-150"
          style={{
            color: pathname === '/' ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
            backgroundColor: pathname === '/' ? 'var(--color-bg-hover)' : 'transparent',
          }}
          onMouseEnter={(e) => {
            if (pathname !== '/') {
              e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
              e.currentTarget.style.color = 'var(--color-text-primary)';
            }
          }}
          onMouseLeave={(e) => {
            if (pathname !== '/') {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--color-text-secondary)';
            }
          }}
        >
          <Home size={16} className="shrink-0" />
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.1 }}
                className="truncate"
              >
                Home
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </div>

      {/* Navigation sections */}
      <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-1" aria-label="Main navigation">
        {NAV_SECTIONS.map((section) => (
          <SidebarSection
            key={section.key}
            sectionKey={section.key}
            label={section.label}
            icon={section.icon}
            href={section.href}
            createHref={section.createHref}
            createLabel={section.createLabel}
            isActive={pathname.startsWith(section.href)}
            collapsed={collapsed}
          />
        ))}
      </nav>

      {/* Footer */}
      <div
        className="flex items-center justify-center h-12 border-t px-2"
        style={{ borderColor: 'var(--color-border-subtle)' }}
      >
        <ThemeToggle />
      </div>
    </motion.aside>
  );
}
