'use client';

import { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Save, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { ChartTypeSelector } from '@/components/charts/chart-type-selector';
import { FieldMapper } from '@/components/charts/field-mapper';
import { ChartRenderer } from '@/components/charts/chart-renderer';
import { ChartCustomizationPanel } from '@/components/charts/chart-customization';
import { useDatasetStore } from '@/stores/dataset-store';
import { useChartStore } from '@/stores/chart-store';
import type { ChartType, FieldMapping, ChartCustomization } from '@/types';
import { DEFAULT_FIELD_MAPPING, DEFAULT_CUSTOMIZATION } from '@/types';

export default function NewChartPage() {
  const router = useRouter();
  const datasets = useDatasetStore((s) => s.datasets);
  const getDataset = useDatasetStore((s) => s.getDataset);
  const addChart = useChartStore((s) => s.addChart);

  const [selectedDatasetId, setSelectedDatasetId] = useState<string>('');
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [fieldMapping, setFieldMapping] = useState<FieldMapping>({ ...DEFAULT_FIELD_MAPPING });
  const [customization, setCustomization] = useState<ChartCustomization>({
    ...DEFAULT_CUSTOMIZATION,
  });
  const [chartName, setChartName] = useState('');

  const selectedDataset = useMemo(
    () => (selectedDatasetId ? getDataset(selectedDatasetId) : undefined),
    [selectedDatasetId, getDataset]
  );

  const handleDatasetChange = useCallback((id: string) => {
    setSelectedDatasetId(id);
    setFieldMapping({ ...DEFAULT_FIELD_MAPPING });
  }, []);

  const handleSave = useCallback(() => {
    if (!selectedDatasetId) {
      toast('Please select a dataset', 'error');
      return;
    }
    if (!fieldMapping.xAxis || !fieldMapping.yAxis) {
      toast('Please map at least X-axis and Y-axis fields', 'error');
      return;
    }

    const name = chartName.trim() || `${chartType} chart`;
    const now = new Date().toISOString();
    const id = Math.random().toString(36).slice(2, 11);

    addChart({
      id,
      name,
      datasetId: selectedDatasetId,
      config: {
        chartType,
        fieldMapping,
        customization,
      },
      createdAt: now,
      updatedAt: now,
    });

    toast(`Chart "${name}" saved`, 'success');
    router.push(`/charts/${id}`);
  }, [selectedDatasetId, fieldMapping, chartName, chartType, customization, addChart, router]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-6xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-lg font-semibold"
            style={{ color: 'var(--color-text-primary)' }}
          >
            New Chart
          </h1>
          <p
            className="text-sm mt-0.5"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            Select a dataset and configure your visualization.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={handleSave}>
          <Save size={14} />
          Save Chart
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
        {/* Left panel: configuration */}
        <div className="space-y-6">
          {/* Chart name */}
          <div className="space-y-1">
            <label
              className="text-xs font-medium uppercase tracking-wide"
              style={{ color: 'var(--color-text-tertiary)' }}
              htmlFor="chart-name"
            >
              Chart Name
            </label>
            <input
              id="chart-name"
              type="text"
              value={chartName}
              onChange={(e) => setChartName(e.target.value)}
              placeholder="My Chart"
              className="w-full h-8 px-2.5 rounded-md border text-sm outline-none transition-colors duration-150"
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                borderColor: 'var(--color-border-default)',
                color: 'var(--color-text-primary)',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#5E6AD2';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-border-default)';
              }}
            />
          </div>

          {/* Dataset selector */}
          <div className="space-y-1">
            <label
              className="text-xs font-medium uppercase tracking-wide"
              style={{ color: 'var(--color-text-tertiary)' }}
              htmlFor="dataset-select"
            >
              Dataset
            </label>
            {datasets.length === 0 ? (
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-md border border-dashed text-xs"
                style={{
                  borderColor: 'var(--color-border-default)',
                  color: 'var(--color-text-tertiary)',
                }}
              >
                <Database size={14} />
                No datasets uploaded yet. Upload one first.
              </div>
            ) : (
              <select
                id="dataset-select"
                value={selectedDatasetId}
                onChange={(e) => handleDatasetChange(e.target.value)}
                className="w-full h-8 px-2.5 rounded-md border text-sm outline-none transition-colors duration-150 cursor-pointer"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  borderColor: 'var(--color-border-default)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <option value="">Select a dataset...</option>
                {datasets.map((ds) => (
                  <option key={ds.id} value={ds.id}>
                    {ds.name} ({ds.rowCount} rows)
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Chart type */}
          <ChartTypeSelector value={chartType} onChange={setChartType} />

          {/* Field mapping */}
          {selectedDataset && (
            <FieldMapper
              columns={selectedDataset.columns}
              mapping={fieldMapping}
              onChange={setFieldMapping}
            />
          )}

          {/* Customization */}
          <ChartCustomizationPanel
            value={customization}
            onChange={setCustomization}
          />
        </div>

        {/* Right panel: chart preview */}
        <div
          className="rounded-lg border p-4"
          style={{
            borderColor: 'var(--color-border-subtle)',
            backgroundColor: 'var(--color-bg-surface)',
          }}
        >
          <ChartRenderer
            data={selectedDataset?.rows || []}
            config={{
              chartType,
              fieldMapping,
              customization,
            }}
            minHeight={400}
          />
        </div>
      </div>
    </motion.div>
  );
}
