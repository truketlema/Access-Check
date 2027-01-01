'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  clearLegacyDemoData,
  clearApiSession,
  computeDashboardMetrics,
  createApiScan,
  deleteApiScan,
  getApiScans,
  getApiUser,
  hasApiSession,
  logoutApiUser,
  updateApiUser,
  updateApiViolation,
} from '@/lib/api';
import type { IssueStatus, RouteView, ScanRecord, UserProfile, Violation } from '@/types';
import { AppShell } from './AppShell';
import { AuthPage } from './AuthPage';
import { DashboardView } from './DashboardView';
import { HistoryView } from './HistoryView';
import { IssueDetailsView } from './IssueDetailsView';
import { LandingPage } from './LandingPage';
import { NewScanView } from './NewScanView';
import { ProfileView } from './ProfileView';
import { ReportsView } from './ReportsView';
import { ScanResultsView } from './ScanResultsView';

export function AccessCheckApp() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [signedIn, setSignedIn] = useState<boolean>(false);
  const [view, setView] = useState<RouteView>('landing');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const [selectedScanId, setSelectedScanId] = useState<string | null>(null);
  const [selectedViolationId, setSelectedViolationId] = useState<string | null>(null);
  const [compareScanId, setCompareScanId] = useState<string | null>(null);

  const [prefillUrl, setPrefillUrl] = useState('');
  const [autoStartScan, setAutoStartScan] = useState(false);
  const [resumeScanAfterAuth, setResumeScanAfterAuth] = useState(false);

  const [announcement, setAnnouncement] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const hydrate = async () => {
      clearLegacyDemoData();
      if (hasApiSession()) {
        try {
          const [profile, serverScans] = await Promise.all([getApiUser(), getApiScans()]);
          if (!cancelled) {
            setUser(profile);
            setScans(serverScans);
            setSignedIn(true);
          }
        } catch (error) {
          clearApiSession();
          if (!cancelled) {
            setUser(null);
            setScans([]);
            setSignedIn(false);
            setView('landing');
            setAnnouncement(
              error instanceof Error
                ? `Could not restore your server session: ${error.message}`
                : 'Could not restore your server session.'
            );
          }
        }
      } else if (!cancelled) {
        setUser(null);
        setScans([]);
        setSignedIn(false);
      }
    };
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  const notify = (message: string) => {
    setAnnouncement(message);
  };

  useEffect(() => {
    if (!announcement) return;
    const timer = window.setTimeout(() => setAnnouncement(null), 3200);
    return () => window.clearTimeout(timer);
  }, [announcement]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [view]);

  const metrics = useMemo(() => computeDashboardMetrics(scans), [scans]);

  const activeScan = useMemo(
    () => scans.find((s) => s.id === selectedScanId) ?? scans[0] ?? null,
    [scans, selectedScanId]
  );

  const activeViolation = useMemo(() => {
    if (!activeScan) return null;
    return activeScan.violations.find((v) => v.id === selectedViolationId) ?? null;
  }, [activeScan, selectedViolationId]);

  const handleOpenDashboard = () => {
    if (signedIn) {
      setView('dashboard');
    } else {
      handleOpenAuth('login');
    }
  };

  const handleHeroStartScan = (url: string) => {
    setPrefillUrl(url);
    if (signedIn) {
      setAutoStartScan(true);
      setView('new-scan');
    } else {
      setResumeScanAfterAuth(true);
      setAuthMode('login');
      setView('auth');
    }
  };

  const handleOpenAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setView('auth');
  };

  const handleAuthSuccess = async (profile: UserProfile, message: string) => {
    let loadError: string | null = null;
    setUser(profile);
    setSignedIn(true);
    setScans([]);
    try {
      setScans(await getApiScans());
    } catch (error) {
      loadError =
        error instanceof Error
          ? `Signed in, but could not load scan history: ${error.message}`
          : 'Signed in, but could not load scan history.';
    }
    setView(resumeScanAfterAuth ? 'new-scan' : 'dashboard');
    if (resumeScanAfterAuth) setAutoStartScan(true);
    setResumeScanAfterAuth(false);
    notify(loadError ?? message);
  };

  const handleSignOut = () => {
    void logoutApiUser().catch((error: unknown) => {
      notify(
        error instanceof Error
          ? `Signed out locally; server token revocation failed: ${error.message}`
          : 'Signed out locally; server token revocation failed.'
      );
    });
    setSignedIn(false);
    setUser(null);
    setScans([]);
    setView('landing');
    notify('Signed out of AccessCheck.');
  };

  const handleScanComplete = (newScan: ScanRecord) => {
    setScans((prev) => [newScan, ...prev]);
    setSelectedScanId(newScan.id);
    setSelectedViolationId(null);
    setView('scan-results');
    if (newScan.status === 'failed') {
      notify(`Scan failed for ${newScan.domain}.`);
    } else {
      notify(`Scan complete for ${newScan.domain} — score ${newScan.score}/100.`);
    }
  };

  const handleOpenScan = (scan: ScanRecord) => {
    setSelectedScanId(scan.id);
    setSelectedViolationId(null);
    setView('scan-results');
  };

  const handleSelectIssue = (violation: Violation) => {
    setSelectedViolationId(violation.id);
    setView('issue-details');
  };

  const handleRescan = (url: string) => {
    setPrefillUrl(url);
    setAutoStartScan(true);
    setView('new-scan');
  };

  const handleCompare = (scan: ScanRecord) => {
    setCompareScanId(scan.id);
    setView('history');
  };

  const handleDeleteScan = async (scanId: string) => {
    try {
      await deleteApiScan(scanId);
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Could not remove this scan.');
      return;
    }
    setScans((prev) => prev.filter((s) => s.id !== scanId));
    if (selectedScanId === scanId) {
      setSelectedScanId(null);
    }
    notify('Removed scan from local history.');
  };

  const handleStatusChange = async (status: IssueStatus) => {
    if (!activeScan || !activeViolation) return;
    try {
      const updatedScan = await updateApiViolation(activeScan.id, activeViolation.id, status);
      setScans((prev) => prev.map((scan) => (scan.id === updatedScan.id ? updatedScan : scan)));
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Could not update this issue.');
      return;
    }
    notify(
      status === 'fixed'
        ? 'Marked issue as fixed and recalculated score.'
        : status === 'review'
          ? 'Marked issue for manual review.'
          : 'Re-opened accessibility issue.'
    );
  };

  const breadcrumbs = useMemo(() => {
    switch (view) {
      case 'dashboard':
        return ['Workspace', 'Dashboard'];
      case 'new-scan':
        return ['Workspace', 'New Scan'];
      case 'scan-results':
        return ['Scan History', activeScan?.domain ?? 'Results'];
      case 'issue-details':
        return [
          'Scan History',
          activeScan?.domain ?? 'Results',
          activeViolation?.ruleId ?? 'Issue',
        ];
      case 'reports':
        return ['Workspace', 'Reports'];
      case 'history':
        return ['Workspace', 'Scan History'];
      case 'profile':
        return ['Workspace', 'Profile'];
      default:
        return ['AccessCheck'];
    }
  }, [view, activeScan, activeViolation]);

  const toastBanner = announcement ? (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-5 right-5 z-50 max-w-sm bg-[#16140F] text-[#F5F1E6] text-sm px-4 py-3 rounded-lg shadow-xl border border-[#D4AF37]/50"
    >
      {announcement}
    </div>
  ) : null;

  if (view === 'landing') {
    return (
      <>
        <LandingPage
          onStartScan={handleHeroStartScan}
          onOpenDashboard={handleOpenDashboard}
          onOpenAuth={handleOpenAuth}
          isSignedIn={signedIn}
        />
        {toastBanner}
      </>
    );
  }

  if (view === 'auth') {
    return (
      <>
        <AuthPage
          initialMode={authMode}
          onSuccess={handleAuthSuccess}
          onBack={() => setView('landing')}
        />
        {toastBanner}
      </>
    );
  }

  if (!signedIn || !user) {
    return (
      <>
        <LandingPage
          onStartScan={handleHeroStartScan}
          onOpenDashboard={handleOpenDashboard}
          onOpenAuth={handleOpenAuth}
          isSignedIn={false}
        />
        {toastBanner}
      </>
    );
  }

  return (
    <>
      <AppShell
        activeView={view}
        breadcrumbs={breadcrumbs}
        user={user}
        onNavigate={(nextView) => {
          if (nextView === 'history') setCompareScanId(null);
          if (nextView === 'new-scan') {
            setPrefillUrl('');
            setAutoStartScan(false);
          }
          setView(nextView);
        }}
        onSignOut={handleSignOut}
      >
        {view === 'dashboard' && (
          <DashboardView
            metrics={metrics}
            onStartNewScan={() => setView('new-scan')}
            onOpenScan={handleOpenScan}
            onOpenHistory={() => {
              setCompareScanId(null);
              setView('history');
            }}
          />
        )}

        {view === 'new-scan' && (
          <NewScanView
            defaultWcagTarget={user.preferences.defaultWcagTarget}
            prefillUrl={prefillUrl}
            autoStart={autoStartScan}
            onScanComplete={handleScanComplete}
            onClearPrefill={() => setAutoStartScan(false)}
          />
        )}

        {view === 'scan-results' && activeScan && (
          <ScanResultsView
            scan={activeScan}
            onSelectIssue={handleSelectIssue}
            onRescan={handleRescan}
            onCompare={handleCompare}
            onBack={() => setView('history')}
            onNotify={notify}
          />
        )}

        {view === 'issue-details' && activeScan && activeViolation && (
          <IssueDetailsView
            scan={activeScan}
            violation={activeViolation}
            onStatusChange={handleStatusChange}
            onBack={() => setView('scan-results')}
          />
        )}

        {view === 'reports' && (
          <ReportsView
            scans={scans}
            defaultFormat={user.preferences.defaultReportFormat}
            onOpenScan={handleOpenScan}
            onNotify={notify}
          />
        )}

        {view === 'history' && (
          <HistoryView
            scans={scans}
            initialCompareScanId={compareScanId}
            onOpenScan={handleOpenScan}
            onRescan={handleRescan}
            onDeleteScan={handleDeleteScan}
          />
        )}

        {view === 'profile' && (
          <ProfileView
            user={user}
            onSave={async (updated) => {
              setUser(await updateApiUser(updated));
              notify('Updated profile preferences.');
            }}
          />
        )}
      </AppShell>
      {toastBanner}
    </>
  );
}
