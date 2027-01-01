import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ScanSearch,
  UserCircle,
  X,
} from 'lucide-react';
import type { RouteView, UserProfile } from '../types';
import { AccessCheckLogo } from './Logo';

interface AppShellProps {
  activeView: RouteView;
  breadcrumbs: string[];
  user: UserProfile;
  onNavigate: (view: RouteView) => void;
  onSignOut: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ view: RouteView; label: string; icon: typeof LayoutDashboard }> = [
  { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { view: 'new-scan', label: 'New Scan', icon: ScanSearch },
  { view: 'history', label: 'Scan History', icon: History },
  { view: 'reports', label: 'Reports', icon: FileText },
  { view: 'profile', label: 'Profile', icon: UserCircle },
];

export function AppShell({
  activeView,
  breadcrumbs,
  user,
  onNavigate,
  onSignOut,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const resolvedNavView: RouteView =
    activeView === 'scan-results' || activeView === 'issue-details' ? 'history' : activeView;

  const handleSelectNav = (view: RouteView) => {
    setMobileMenuOpen(false);
    onNavigate(view);
  };

  return (
    <div className="min-h-screen bg-[#070706] text-[#F7F3E8] flex">
      <a
        href="#workspace-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-[#D4AF37] focus:text-[#090806] focus:px-4 focus:py-2 focus:rounded-md focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs lg:hidden no-print"
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        aria-label="Workspace navigation"
        className={`no-print fixed lg:sticky top-0 left-0 z-50 lg:z-20 h-screen w-64 shrink-0 bg-[#0C0B09] border-r border-[#2A251C] flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-[#2A251C] flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleSelectNav('landing')}
            className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-[#F7F3E8] hover:text-[#F2D479] transition-colors cursor-pointer whitespace-nowrap"
          >
            <AccessCheckLogo size={30} />
            <span>AccessCheck</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-md text-[#CCC3B0] hover:bg-[#1C1A15] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Primary sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = resolvedNavView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleSelectNav(item.view)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative w-full min-h-10 px-3 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive ? 'text-[#F2D479]' : 'text-[#CCC3B0] hover:text-[#F7F3E8]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebarActivePill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-[#D4AF37]/14 border border-[#D4AF37]/32"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#2A251C] p-4 space-y-3">
          <button
            type="button"
            onClick={() => handleSelectNav('profile')}
            className="w-full flex items-center gap-3 text-left rounded-lg p-1.5 hover:bg-[#181611] transition-colors cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="h-10 w-10 rounded-lg border border-[#D4AF37]/40 bg-[#16140F] flex items-center justify-center text-sm font-semibold text-[#ECC963] shrink-0"
            >
              {user.name.trim().charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <div className="text-sm font-medium text-[#F7F3E8] truncate">{user.name}</div>
              <div className="text-xs text-[#A39A87] truncate">{user.role}</div>
            </div>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full min-h-9 px-3 rounded-md flex items-center gap-2 text-sm font-medium text-[#A39A87] hover:bg-[#181611] hover:text-[#F2D479] transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area with subtle golden atmosphere */}
      <div className="flex-1 min-w-0 flex flex-col gold-grid-backdrop">
        <header className="no-print sticky top-0 z-10 h-16 bg-[#070706]/88 backdrop-blur-lg border-b border-[#D4AF37]/15 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-md text-[#CCC3B0] hover:bg-[#181611] shrink-0 cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <nav aria-label="Breadcrumb" className="min-w-0">
              <ol className="flex items-center gap-2 text-sm min-w-0">
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <li key={`${crumb}-${idx}`} className="flex items-center gap-2 min-w-0">
                      {idx > 0 && (
                        <span aria-hidden="true" className="text-[#59503E] shrink-0">
                          /
                        </span>
                      )}
                      <span
                        className={`truncate ${
                          isLast ? 'font-semibold text-[#F2D479]' : 'text-[#A39A87]'
                        }`}
                      >
                        {crumb}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>

          <button
            type="button"
            onClick={() => handleSelectNav('new-scan')}
            className="gold-button-luxe min-h-10 px-4 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Scan</span>
          </button>
        </header>

        <main
          id="workspace-main"
          className="flex-1 px-4 sm:px-6 lg:px-8 py-8 max-w-6xl w-full mx-auto"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
