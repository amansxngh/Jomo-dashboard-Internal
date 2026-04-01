import { ReactNode } from 'react';
import { View } from '../../types';

const NAV_ITEMS: Array<{ key: View; label: string }> = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'jobs', label: 'Job Cards' },
  { key: 'products', label: 'Products' },
  { key: 'clients', label: 'Clients' },
  { key: 'pricing', label: 'Pricing Tiers' },
  { key: 'finishedStock', label: 'Finished Stock' },
  { key: 'spares', label: 'Parts & Spares' },
  { key: 'materials', label: 'Materials Receiving' },
  { key: 'production', label: 'Production Logs' },
  { key: 'waste', label: 'Waste Log' },
  { key: 'paper', label: 'Paper Log' },
  { key: 'dispatch', label: 'Dispatch' },
  { key: 'reports', label: 'Reports' },
];

interface AppLayoutProps {
  view: View;
  onViewChange: (view: View) => void;
  topbarAction?: ReactNode;
  children: ReactNode;
}

export function AppLayout({ view, onViewChange, topbarAction, children }: AppLayoutProps) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <p className="eyebrow">Internal Production Dashboard</p>
          <h1>JomoPak</h1>
          <p className="muted sidebar-copy">
            Phase 1 digitisation for job cards, waste, paper usage, and reporting with FSC-ready flags.
          </p>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              className={view === item.key ? 'nav-button active' : 'nav-button'}
              onClick={() => onViewChange(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Operations Overview</p>
            <h2 className="page-heading">Paper bag production control</h2>
          </div>
          <div className="topbar-actions">{topbarAction}</div>
        </header>

        {children}
      </main>
    </div>
  );
}
