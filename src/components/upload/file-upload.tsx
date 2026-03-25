'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { DropZone } from './drop-zone';
import { parseCSV } from '@/lib/parsers/csv-parser';
import { parseXLSX } from '@/lib/parsers/xlsx-parser';
import { useDatasetStore } from '@/stores/dataset-store';
import { toast } from '@/components/ui/toast';
import type { Dataset } from '@/types';

interface FileUploadProps {
  onUploadComplete?: (dataset: Dataset) => void;
}

export function FileUpload({ onUploadComplete }: FileUploadProps) {
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const addDataset = useDatasetStore((s) => s.addDataset);

  const handleFileSelect = useCallback(
    async (file: File) => {
      setParsing(true);
      setError(null);

      try {
        const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
        let dataset: Dataset;

        if (ext === '.csv') {
          const result = await parseCSV(file);
          dataset = result.dataset;
        } else if (ext === '.xlsx' || ext === '.xls') {
          const result = await parseXLSX(file);
          dataset = result.dataset;
        } else {
          setError('Unsupported file type. Please use .csv or .xlsx.');
          setParsing(false);
          return;
        }

        addDataset(dataset);
        toast(`Dataset "${dataset.name}" uploaded (${dataset.rowCount} rows)`, 'success');
        onUploadComplete?.(dataset);
      } catch (err: unknown) {
        const message =
          err && typeof err === 'object' && 'message' in err
            ? String((err as { message: string }).message)
            : 'Failed to parse file.';
        setError(message);
        toast(message, 'error');
      } finally {
        setParsing(false);
      }
    },
    [addDataset, onUploadComplete]
  );

  return (
    <div className="space-y-3">
      <DropZone onFileSelect={handleFileSelect} disabled={parsing} />

      {parsing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-2 text-sm"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          <Loader2 size={14} className="animate-spin" />
          Parsing file...
        </motion.div>
      )}

      {error && !parsing && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs"
          style={{ color: '#EB5757' }}
          role="alert"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
}
