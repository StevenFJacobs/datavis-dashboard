'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Database,
  BarChart3,
  LayoutDashboard,
  Upload,
  Plus,
  ChevronRight,
  FileSpreadsheet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDatasetStore } from '@/stores/dataset-store';
import { useChartStore } from '@/stores/chart-store';
import { useDashboardStore } from '@/stores/dashboard-store';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export default function HomePage() {
  const datasets = useDatasetStore((s) => s.datasets);
  const charts = useChartStore((s) => s.charts);
  const dashboards = useDashboardStore((s) => s.dashboards);

  const recentDatasets = [...datasets]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const recentDashboards = [...dashboards]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const isEmpty = datasets.length === 0 && charts.length === 0 && dashboards.length === 0;

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="max-w-4xl mx-auto space-y-8"
    >
      {/* Welcome */}
      <motion.div variants={item}>
        <h1
          className="text-2xl font-semibold"
          style={{ color: 'var(--color-text-primary)' }}
        >
          Welcome to DataVis
        </h1>
        <p
          className="mt-1 text-sm"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Upload spreadsheet data, build charts, and create dashboards.
        </p>
      </motion.div>

      {/* Quick actions */}
      <motion.div variants={item} className="flex gap-3">
        <Link href="/datasets">
          <Button variant="primary" size="md">
            <Upload size={14} />
            Upload Dataset
          </Button>
        </Link>
        <Link href="/charts/new">
          <Button variant="outline" size="md">
            <Plus size={14} />
            New Chart
          </Button>
        </Link>
      </motion.div>

      {/* Stats grid */}
      <motion.div variants={item} className="grid grid-cols-3 gap-4">
        <StatCard
          icon={<Database size={18} />}
          label="Datasets"
          count={datasets.length}
          href="/datasets"
        />
        <StatCard
          icon={<BarChart3 size={18} />}
          label="Charts"
          count={charts.length}
          href="/charts"
        />
        <StatCard
          icon={<LayoutDashboard size={18} />}
          label="Dashboards"
          count={dashboards.length}
          href="/dashboards"
        />
      </motion.div>

      {/* Recent datasets */}
      {recentDatasets.length > 0 && (
        <motion.div variants={item}>
          <div className="flex items-center justify-between mb-3">
            <h2
              className="text-sm font-medium"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              Recent Datasets
            </h2>
            <Link href="/datasets">
              <Button variant="ghost" size="sm">
                View all
                <ChevronRight size={12} />
              </Button>
            </Link>
          </div>
          <div className="space-y-1">
            {recentDatasets.map((ds) => (
              <Link
                key={ds.id}
                href={`/datasets/${ds.id}`}
                className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors duration-150"
                style={{ color: 'var(--color-text-primary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <FileSpreadsheet
                  size={14}
                  style={{ color: 'var(--color-text-tertiary)' }}
                  className="shrink-0"
                />
                <span className="truncate flex-1">{ds.name}</span>
                <span
                  className="text-xs shrink-0"
                  style={{
                    color: 'var(--color-text-tertiary)',
                    fontFamily: 'var(--font-jetbrains-mono)',
                  }}
                >
                  {ds.rowCount} rows
                </span>
                <span
                  className="text-xs shrink-0"
                  style={{ color: 'var(--color-text-tertiary)' }}
                >
                  {formatDate(ds.createdAt)}
                </span>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {/* Recent dashboards */}
      {recentDashboards.length > 0 && (
        <motion.div variants={item}>
          <div className="flex items-center justify-between mb-3">
            <h2
              className="text-sm font-medium"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              Recent Dashboards
            </h2>
            <Link href="/dashboards">
              <Button variant="ghost" size="sm">
                View all
                <ChevronRight size={12} />
              </Button>
            </Link>
          </div>
          <div className="space-y-1">
            {recentDashboards.map((d) => (
              <Link
                key={d.id}
                href={`/dashboards/${d.id}`}
                className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors duration-150"
                style={{ color: 'var(--color-text-primary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <LayoutDashboard
                  size={14}
                  style={{ color: 'var(--color-text-tertiary)' }}
                  className="shrink-0"
                />
                <span className="truncate flex-1">{d.name}</span>
                <span
                  className="text-xs shrink-0"
                  style={{ color: 'var(--color-text-tertiary)' }}
                >
                  {d.layout.items.length} charts
                </span>
                <span
                  className="text-xs shrink-0"
                  style={{ color: 'var(--color-text-tertiary)' }}
                >
                  {formatDate(d.updatedAt)}
                </span>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {/* Empty state */}
      {isEmpty && (
        <motion.div
          variants={item}
          className="flex flex-col items-center justify-center py-16 rounded-lg border border-dashed"
          style={{ borderColor: 'var(--color-border-default)' }}
        >
          <Database
            size={32}
            className="mb-3"
            style={{ color: 'var(--color-text-tertiary)' }}
          />
          <p
            className="text-sm"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            No data yet. Upload a dataset to get started.
          </p>
          <Link href="/datasets" className="mt-4">
            <Button variant="primary" size="sm">
              <Upload size={14} />
              Upload Dataset
            </Button>
          </Link>
        </motion.div>
      )}
    </motion.div>
  );
}

function StatCard({
  icon,
  label,
  count,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  count: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-4 py-3 rounded-lg border transition-colors duration-150"
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: 'var(--color-border-subtle)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--color-border-default)';
        e.currentTarget.style.backgroundColor = 'var(--color-bg-elevated)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--color-border-subtle)';
        e.currentTarget.style.backgroundColor = 'var(--color-bg-surface)';
      }}
    >
      <div style={{ color: '#5E6AD2' }}>{icon}</div>
      <div>
        <div
          className="text-lg font-semibold"
          style={{
            color: 'var(--color-text-primary)',
            fontFamily: 'var(--font-jetbrains-mono)',
          }}
        >
          {count}
        </div>
        <div
          className="text-xs"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {label}
        </div>
      </div>
    </Link>
  );
}
