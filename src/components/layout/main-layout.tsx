'use client';

import { Sidebar } from './sidebar';
import { Breadcrumbs } from './breadcrumbs';
import { ThemeProvider } from './theme-provider';
import { ToastContainer } from '@/components/ui/toast';

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top bar with breadcrumbs */}
          <header
            className="flex items-center h-12 px-6 border-b shrink-0"
            style={{
              backgroundColor: 'var(--color-bg-primary)',
              borderColor: 'var(--color-border-subtle)',
            }}
          >
            <Breadcrumbs />
          </header>
          {/* Main content area */}
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </div>
      </div>
      <ToastContainer />
    </ThemeProvider>
  );
}
