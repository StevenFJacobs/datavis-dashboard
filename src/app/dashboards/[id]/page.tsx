'use client';

import { use, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { LayoutDashboard, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { toast } from '@/components/ui/toast';
import { DashboardGrid } from '@/components/dashboard/dashboard-grid';
import { useDashboardStore } from '@/stores/dashboard-store';
import { useChartStore } from '@/stores/chart-store';
import type { DashboardLayoutItem } from '@/types';

export default function DashboardDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const dashboard = useDashboardStore((s) => s.getDashboard(id));
  const updateDashboard = useDashboardStore((s) => s.updateDashboard);
  const removeDashboard = useDashboardStore((s) => s.removeDashboard);
  const charts = useChartStore((s) => s.charts);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAddChartModal, setShowAddChartModal] = useState(false);

  const existingChartIds = new Set(dashboard?.layout.items.map((i) => i.chartId) || []);
  const availableCharts = charts.filter((c) => !existingChartIds.has(c.id));

  const handleLayoutChange = useCallback(
    (items: DashboardLayoutItem[]) => {
      if (!dashboard) return;
      updateDashboard(id, {
        layout: { ...dashboard.layout, items },
      });
    },
    [id, dashboard, updateDashboard]
  );

  const handleAddChart = useCallback(
    (chartId: string) => {
      if (!dashboard) return;

      const maxY = dashboard.layout.items.reduce(
        (max, item) => Math.max(max, item.y + item.h),
        0
      );

      const newItem: DashboardLayoutItem = {
        chartId,
        i: chartId,
        x: 0,
        y: maxY,
        w: 6,
        h: 4,
      };

      updateDashboard(id, {
        layout: {
          ...dashboard.layout,
          items: [...dashboard.layout.items, newItem],
        },
      });

      toast('Chart added to dashboard', 'success');
      setShowAddChartModal(false);
    },
    [id, dashboard, updateDashboard]
  );

  const handleRemoveChart = useCallback(
    (chartId: string) => {
      if (!dashboard) return;
      updateDashboard(id, {
        layout: {
          ...dashboard.layout,
          items: dashboard.layout.items.filter((item) => item.chartId !== chartId),
        },
      });
      toast('Chart removed from dashboard', 'success');
    },
    [id, dashboard, updateDashboard]
  );

  const handleDelete = useCallback(() => {
    if (!dashboard) return;
    removeDashboard(dashboard.id);
    toast(`Dashboard "${dashboard.name}" deleted`, 'success');
    router.push('/dashboards');
  }, [dashboard, removeDashboard, router]);

  if (!dashboard) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <LayoutDashboard size={32} className="mb-3" style={{ color: 'var(--color-text-tertiary)' }} />
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Dashboard not found.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {dashboard.name}
          </h1>
          {dashboard.description && (
            <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
              {dashboard.description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowAddChartModal(true)}>
            <Plus size={12} />
            Add Chart
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setShowDeleteModal(true)}>
            <Trash2 size={12} />
            Delete
          </Button>
        </div>
      </div>

      {dashboard.layout.items.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 rounded-lg border border-dashed"
          style={{ borderColor: 'var(--color-border-default)' }}
        >
          <LayoutDashboard size={32} className="mb-3" style={{ color: 'var(--color-text-tertiary)' }} />
          <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>
            No charts added to this dashboard yet.
          </p>
          {charts.length > 0 ? (
            <Button variant="primary" size="sm" onClick={() => setShowAddChartModal(true)}>
              <Plus size={14} />
              Add Chart
            </Button>
          ) : (
            <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
              Create some charts first, then add them here.
            </p>
          )}
        </div>
      ) : (
        <DashboardGrid
          layout={dashboard.layout}
          onLayoutChange={handleLayoutChange}
          onRemoveChart={handleRemoveChart}
        />
      )}

      {/* Add Chart Modal */}
      <Modal
        open={showAddChartModal}
        onClose={() => setShowAddChartModal(false)}
        title="Add Chart to Dashboard"
      >
        <div className="space-y-2">
          {availableCharts.length === 0 ? (
            <p className="text-sm py-4 text-center" style={{ color: 'var(--color-text-tertiary)' }}>
              {charts.length === 0
                ? 'No charts created yet. Create a chart first.'
                : 'All charts are already in this dashboard.'}
            </p>
          ) : (
            availableCharts.map((chart) => (
              <button
                key={chart.id}
                onClick={() => handleAddChart(chart.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors duration-150"
                style={{
                  color: 'var(--color-text-secondary)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
                  e.currentTarget.style.color = 'var(--color-text-primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--color-text-secondary)';
                }}
              >
                <div>
                  <div className="text-sm font-medium">{chart.name}</div>
                  <div className="text-xs capitalize" style={{ color: 'var(--color-text-tertiary)' }}>
                    {chart.config.chartType} chart
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </Modal>

      {/* Delete Dashboard Modal */}
      <Modal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Dashboard"
      >
        <div className="space-y-4">
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Are you sure you want to delete &quot;{dashboard.name}&quot;? This action cannot
            be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleDelete}
              style={{ backgroundColor: '#EB5757' }}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
