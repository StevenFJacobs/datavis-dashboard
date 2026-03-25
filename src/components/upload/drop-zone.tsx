'use client';

import { useState, useRef, useCallback, type DragEvent } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ACCEPTED_TYPES = [
  'text/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];
const ACCEPTED_EXTENSIONS = ['.csv', '.xlsx', '.xls'];

interface DropZoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

function isAcceptedFile(file: File): boolean {
  if (ACCEPTED_TYPES.includes(file.type)) return true;
  const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
  return ACCEPTED_EXTENSIONS.includes(ext);
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DropZone({ onFileSelect, disabled }: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      setError(null);
      if (!isAcceptedFile(file)) {
        setError('Only .csv and .xlsx files are supported.');
        return;
      }
      setSelectedFile(file);
      onFileSelect(file);
    },
    [onFileSelect]
  );

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      // Reset so the same file can be selected again
      if (inputRef.current) inputRef.current.value = '';
    },
    [handleFile]
  );

  return (
    <div className="space-y-2">
      <motion.div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        animate={{
          borderColor: isDragOver ? '#5E6AD2' : 'var(--color-border-default)',
          backgroundColor: isDragOver ? 'rgba(94, 106, 210, 0.06)' : 'transparent',
        }}
        transition={{ duration: 0.15 }}
        className="relative flex flex-col items-center justify-center gap-3 py-10 rounded-lg border-2 border-dashed cursor-pointer"
        style={{
          borderColor: 'var(--color-border-default)',
        }}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label="Upload file. Drag and drop or click to browse."
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={handleInputChange}
          className="hidden"
          aria-hidden="true"
          disabled={disabled}
        />

        {isDragOver ? (
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="flex flex-col items-center gap-2"
          >
            <FileSpreadsheet size={28} style={{ color: '#5E6AD2' }} />
            <p className="text-sm font-medium" style={{ color: '#5E6AD2' }}>
              Drop file here
            </p>
          </motion.div>
        ) : (
          <>
            <Upload size={24} style={{ color: 'var(--color-text-tertiary)' }} />
            <div className="text-center">
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                Drag and drop a file here, or
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="mt-1"
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.click();
                }}
                disabled={disabled}
                type="button"
              >
                Browse files
              </Button>
            </div>
            <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
              Supports .csv and .xlsx files
            </p>
          </>
        )}
      </motion.div>

      {/* Selected file info */}
      {selectedFile && !error && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 px-3 py-2 rounded-md text-sm"
          style={{ backgroundColor: 'var(--color-bg-surface)' }}
        >
          <FileSpreadsheet size={14} style={{ color: '#5E6AD2' }} />
          <span className="truncate" style={{ color: 'var(--color-text-primary)' }}>
            {selectedFile.name}
          </span>
          <span
            className="ml-auto text-xs shrink-0 font-mono"
            style={{ color: 'var(--color-text-tertiary)' }}
          >
            {formatFileSize(selectedFile.size)}
          </span>
        </motion.div>
      )}

      {/* Error */}
      {error && (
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
