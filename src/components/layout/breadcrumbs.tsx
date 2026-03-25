'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';
import { useDatasetStore } from '@/stores/dataset-store';
import { useChartStore } from '@/stores/chart-store';
import { useDashboardStore } from '@/stores/dashboard-store';

const ROUTE_LABELS: Record<string, string> = {
  datasets: 'Datasets',
  charts: 'Charts',
  dashboards: 'Dashboards',
  new: 'New',
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);
  const datasets = useDatasetStore((s) => s.datasets);
  const charts = useChartStore((s) => s.charts);
  const dashboards = useDashboardStore((s) => s.dashboards);

  if (segments.length === 0) return null;

  const crumbs = segments.map((segment, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/');
    let label = ROUTE_LABELS[segment];

    // Resolve entity names from stores when displaying an ID segment
    if (!label) {
      const parentSegment = segments[index - 1];
      if (parentSegment === 'datasets') {
        const ds = datasets.find((d) => d.id === segment);
        label = ds?.name || segment;
      } else if (parentSegment === 'charts') {
        const ch = charts.find((c) => c.id === segment);
        label = ch?.name || segment;
      } else if (parentSegment === 'dashboards') {
        const db = dashboards.find((d) => d.id === segment);
        label = db?.name || segment;
      } else {
        label = decodeURIComponent(segment);
      }
    }

    const isLast = index === segments.length - 1;
    return { href, label, isLast };
  });

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm">
      <Link
        href="/"
        className="flex items-center transition-colors duration-150"
        style={{ color: 'var(--color-text-tertiary)' }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = 'var(--color-text-primary)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = 'var(--color-text-tertiary)';
        }}
        aria-label="Home"
      >
        <Home size={14} />
      </Link>
      {crumbs.map((crumb) => (
        <span key={crumb.href} className="flex items-center gap-1">
          <ChevronRight
            size={12}
            className="shrink-0"
            style={{ color: 'var(--color-text-tertiary)' }}
          />
          {crumb.isLast ? (
            <span
              className="truncate max-w-[200px]"
              style={{ color: 'var(--color-text-primary)' }}
              aria-current="page"
            >
              {crumb.label}
            </span>
          ) : (
            <Link
              href={crumb.href}
              className="transition-colors duration-150 truncate max-w-[200px]"
              style={{ color: 'var(--color-text-tertiary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--color-text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--color-text-tertiary)';
              }}
            >
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
