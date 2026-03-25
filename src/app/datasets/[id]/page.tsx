'use client';

import { use } from 'react';
import { motion } from 'framer-motion';
import { Database } from 'lucide-react';
import Link from 'next/link';
import { useDatasetStore } from '@/stores/dataset-store';
import { DataTable } from '@/components/table/data-table';
import { Button } from '@/components/ui/button';

export default function DatasetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const dataset = useDatasetStore((s) => s.getDataset(id));

  if (!dataset) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Database
          size={32}
          className="mb-3"
          style={{ color: 'var(--color-text-tertiary)' }}
        />
        <p
          className="text-sm"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Dataset not found.
        </p>
        <Link href="/datasets" className="mt-4">
          <Button variant="ghost" size="sm">
            Back to Datasets
          </Button>
        </Link>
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
      <div>
        <h1
          className="text-lg font-semibold"
          style={{ color: 'var(--color-text-primary)' }}
        >
          {dataset.name}
        </h1>
        <p
          className="text-sm mt-0.5"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {dataset.columns.length} columns &middot; {dataset.rowCount} rows
          &middot; Uploaded{' '}
          {new Date(dataset.createdAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </p>
      </div>

      <DataTable columns={dataset.columns} rows={dataset.rows} />
    </motion.div>
  );
}
