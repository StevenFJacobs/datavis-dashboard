'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Upload, Trash2, FileSpreadsheet, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { toast } from '@/components/ui/toast';
import { FileUpload } from '@/components/upload/file-upload';
import { useDatasetStore } from '@/stores/dataset-store';
import type { Dataset } from '@/types';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function DatasetsPage() {
  const datasets = useDatasetStore((s) => s.datasets);
  const removeDataset = useDatasetStore((s) => s.removeDataset);
  const [showUpload, setShowUpload] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Dataset | null>(null);

  const handleUploadComplete = () => {
    setShowUpload(false);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      removeDataset(deleteTarget.id);
      toast(`Dataset "${deleteTarget.name}" deleted`, 'info');
      setDeleteTarget(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-lg font-semibold"
            style={{ color: 'var(--color-text-primary)' }}
          >
            Datasets
          </h1>
          <p
            className="text-sm mt-0.5"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            Upload and manage your spreadsheet data.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => setShowUpload((s) => !s)}
        >
          <Upload size={14} />
          Upload
        </Button>
      </div>

      {/* Upload section */}
      <AnimatePresence>
        {showUpload && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div
              className="rounded-lg border p-4"
              style={{
                borderColor: 'var(--color-border-default)',
                backgroundColor: 'var(--color-bg-surface)',
              }}
            >
              <FileUpload onUploadComplete={handleUploadComplete} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dataset list */}
      {datasets.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 rounded-lg border border-dashed"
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
            No datasets uploaded yet.
          </p>
          {!showUpload && (
            <Button
              variant="primary"
              size="sm"
              className="mt-4"
              onClick={() => setShowUpload(true)}
            >
              <Upload size={14} />
              Upload a file
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-1">
          {[...datasets].reverse().map((ds) => (
            <motion.div
              key={ds.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="group flex items-center gap-3 rounded-md border transition-colors duration-150"
              style={{
                borderColor: 'var(--color-border-subtle)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
                e.currentTarget.style.borderColor = 'var(--color-border-default)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.borderColor = 'var(--color-border-subtle)';
              }}
            >
              <Link
                href={`/datasets/${ds.id}`}
                className="flex items-center gap-3 flex-1 min-w-0 px-4 py-3"
              >
                <FileSpreadsheet
                  size={16}
                  style={{ color: 'var(--color-text-tertiary)' }}
                  className="shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div
                    className="text-sm font-medium truncate"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {ds.name}
                  </div>
                  <div
                    className="text-xs mt-0.5"
                    style={{ color: 'var(--color-text-tertiary)' }}
                  >
                    {ds.columns.length} columns &middot; {formatDate(ds.createdAt)}
                  </div>
                </div>
                <span
                  className="text-xs font-mono shrink-0"
                  style={{
                    color: 'var(--color-text-tertiary)',
                    fontFamily: 'var(--font-jetbrains-mono)',
                  }}
                >
                  {ds.rowCount} rows
                </span>
                <ChevronRight
                  size={14}
                  style={{ color: 'var(--color-text-tertiary)' }}
                  className="shrink-0"
                />
              </Link>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setDeleteTarget(ds);
                }}
                className="px-3 py-3 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shrink-0"
                style={{ color: 'var(--color-text-tertiary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#EB5757';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--color-text-tertiary)';
                }}
                aria-label={`Delete dataset ${ds.name}`}
              >
                <Trash2 size={14} />
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Delete confirmation modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Dataset"
      >
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Are you sure you want to delete{' '}
          <span style={{ color: 'var(--color-text-primary)' }}>
            &ldquo;{deleteTarget?.name}&rdquo;
          </span>
          ? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2 mt-5">
          <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(null)}>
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
      </Modal>
    </motion.div>
  );
}
