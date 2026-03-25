'use client';

import { use, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { BarChart3, Trash2, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { toast } from '@/components/ui/toast';
import { ChartRenderer } from '@/components/charts/chart-renderer';
import { useChartStore } from '@/stores/chart-store';
import { useDatasetStore } from '@/stores/dataset-store';

export default function ChartDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const chart = useChartStore((s) => s.getChart(id));
  const removeChart = useChartStore((s) => s.removeChart);
  const getDataset = useDatasetStore((s) => s.getDataset);

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const dataset = chart ? getDataset(chart.datasetId) : undefined;

  const handleDelete = useCallback(() => {
    if (!chart) return;
    removeChart(chart.id);
    toast(`Chart "${chart.name}" deleted`, 'success');
    router.push('/charts');
  }, [chart, removeChart, router]);

  if (!chart) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <BarChart3 size={32} className="mb-3" style={{ color: 'var(--color-text-tertiary)' }} />
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Chart not found.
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
          <h1
            className="text-lg font-semibold"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {chart.name}
          </h1>
          <p
            className="text-sm mt-0.5 capitalize"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {chart.config.chartType} chart
            {dataset ? ` \u00B7 ${dataset.name}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/charts/new`)}
          >
            <Pencil size={12} />
            New Chart
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowDeleteModal(true)}
          >
            <Trash2 size={12} />
            Delete
          </Button>
        </div>
      </div>

      <div
        className="rounded-lg border p-4"
        style={{
          borderColor: 'var(--color-border-subtle)',
          backgroundColor: 'var(--color-bg-surface)',
        }}
      >
        <ChartRenderer
          data={dataset?.rows || []}
          config={chart.config}
          minHeight={500}
        />
      </div>

      {/* Delete confirmation modal */}
      <Modal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Chart"
      >
        <div className="space-y-4">
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Are you sure you want to delete &quot;{chart.name}&quot;? This action cannot be
            undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDeleteModal(false)}
            >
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
