'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { LayoutDashboard, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { toast } from '@/components/ui/toast';
import { useDashboardStore } from '@/stores/dashboard-store';
import { DEFAULT_DASHBOARD_LAYOUT } from '@/types';

export default function DashboardsPage() {
  const dashboards = useDashboardStore((s) => s.dashboards);
  const addDashboard = useDashboardStore((s) => s.addDashboard);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');

  const handleCreate = useCallback(() => {
    const name = newName.trim();
    if (!name) {
      toast('Please enter a dashboard name', 'error');
      return;
    }

    const now = new Date().toISOString();
    const id = Math.random().toString(36).slice(2, 11);

    addDashboard({
      id,
      name,
      description: '',
      layout: { ...DEFAULT_DASHBOARD_LAYOUT, items: [] },
      createdAt: now,
      updatedAt: now,
    });

    toast(`Dashboard "${name}" created`, 'success');
    setNewName('');
    setShowCreateModal(false);
  }, [newName, addDashboard]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            Dashboards
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
            Organize your charts into dashboards.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={() => setShowCreateModal(true)}>
          <Plus size={14} />
          New Dashboard
        </Button>
      </div>

      {dashboards.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 rounded-lg border border-dashed"
          style={{ borderColor: 'var(--color-border-default)' }}
        >
          <LayoutDashboard size={32} className="mb-3" style={{ color: 'var(--color-text-tertiary)' }} />
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            No dashboards created yet.
          </p>
          <Button
            variant="primary"
            size="sm"
            className="mt-4"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={14} />
            Create Dashboard
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {dashboards.map((dashboard) => (
            <Link
              key={dashboard.id}
              href={`/dashboards/${dashboard.id}`}
              className="rounded-lg border p-4 transition-colors duration-150"
              style={{
                borderColor: 'var(--color-border-subtle)',
                backgroundColor: 'var(--color-bg-surface)',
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
              <div className="flex items-center gap-2 mb-2">
                <LayoutDashboard size={14} style={{ color: '#5E6AD2' }} />
                <span
                  className="text-sm font-medium truncate"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {dashboard.name}
                </span>
              </div>
              <div className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
                {dashboard.layout.items.length} chart{dashboard.layout.items.length !== 1 ? 's' : ''}
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Create Dashboard Modal */}
      <Modal
        open={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setNewName('');
        }}
        title="Create Dashboard"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label
              className="text-xs"
              style={{ color: 'var(--color-text-secondary)' }}
              htmlFor="dashboard-name"
            >
              Dashboard Name
            </label>
            <input
              id="dashboard-name"
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="My Dashboard"
              autoFocus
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
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreate();
              }}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowCreateModal(false);
                setNewName('');
              }}
            >
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleCreate}>
              Create
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
