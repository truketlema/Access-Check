import type {
  DashboardMetrics,
  IssueStatus,
  ScanComparison,
  ScanRecord,
  UserProfile,
  Violation,
  WcagLevel,
  WebsiteSummary,
} from '../types';
import {
  formatShortDate,
  sortViolationsBySeverity,
} from './scoring';

/** Django REST Framework routes used by the live API and shown in profile settings. */
export const API_ENDPOINTS = {
  register: 'POST /api/auth/register/',
  login: 'POST /api/auth/login/',
  logout: 'POST /api/auth/logout/',
  profile: 'GET/PATCH /api/auth/me/',
  dashboard: 'GET /api/dashboard/',
  createScan: 'POST /api/scans/',
  listScans: 'GET /api/scans/',
  getScan: 'GET /api/scans/{id}/',
  getViolations: 'GET /api/scans/{id}/violations/',
  updateViolation: 'PATCH /api/scans/{id}/violations/{violationId}/',
  getReport: 'GET /api/reports/{id}/',
  downloadReport: 'GET /api/reports/{id}/download/',
} as const;

const LEGACY_DEMO_STORAGE_KEYS = [
  'accesscheck_user_v2',
  'accesscheck_session_v1',
  'accesscheck_scans_v1',
] as const;

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000/api').replace(
  /\/$/,
  ''
);
const AUTH_STORAGE_KEY = 'accesscheck_auth_v1';

interface AuthSession {
  access: string;
  refresh: string;
}

function readAuthSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const session: unknown = JSON.parse(raw);
    if (
      !session ||
      typeof session !== 'object' ||
      !('access' in session) ||
      !('refresh' in session) ||
      typeof session.access !== 'string' ||
      typeof session.refresh !== 'string'
    ) {
      return null;
    }
    return { access: session.access, refresh: session.refresh };
  } catch {
    return null;
  }
}

function writeAuthSession(session: AuthSession | null) {
  if (typeof window === 'undefined') return;
  if (session) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  } else {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}

export function hasApiSession(): boolean {
  return readAuthSession() !== null;
}

async function refreshApiSession(): Promise<boolean> {
  if (refreshInProgress) return refreshInProgress;
  refreshInProgress = performApiSessionRefresh();
  try {
    return await refreshInProgress;
  } finally {
    refreshInProgress = null;
  }
}

let refreshInProgress: Promise<boolean> | null = null;

async function performApiSessionRefresh(): Promise<boolean> {
  const session = readAuthSession();
  if (!session) return false;

  const response = await fetch(`${API_BASE_URL}/auth/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh: session.refresh }),
  });
  if (!response.ok) {
    writeAuthSession(null);
    return false;
  }

  const tokens: { access: string; refresh?: string } = await response.json();
  writeAuthSession({ access: tokens.access, refresh: tokens.refresh ?? session.refresh });
  return true;
}

function apiErrorMessage(payload: unknown, statusCode: number): string {
  if (payload && typeof payload === 'object') {
    if ('detail' in payload && typeof payload.detail === 'string') return payload.detail;
    for (const value of Object.values(payload)) {
      if (typeof value === 'string') return value;
      if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
    }
  }
  return `The request failed (${statusCode}). Please try again.`;
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const makeRequest = async (accessToken?: string) => {
    const headers = new Headers(init.headers);
    if (init.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
    try {
      return await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error(
          `Cannot reach the AccessCheck API at ${API_BASE_URL}. Start the backend services and try again.`
        );
      }
      throw error;
    }
  };

  let session = readAuthSession();
  let response = await makeRequest(session?.access);
  if (
    response.status === 401 &&
    !['/auth/register/', '/auth/login/', '/auth/logout/', '/auth/refresh/'].includes(path)
  ) {
    if (await refreshApiSession()) {
      session = readAuthSession();
      response = await makeRequest(session?.access);
    }
  }

  if (!response.ok) {
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    throw new Error(apiErrorMessage(payload, response.status));
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function registerApiUser(input: {
  name: string;
  email: string;
  password: string;
  organization: string;
}): Promise<UserProfile> {
  const result = await apiRequest<{ access: string; refresh: string; user: UserProfile }>(
    '/auth/register/',
    { method: 'POST', body: JSON.stringify(input) }
  );
  writeAuthSession({ access: result.access, refresh: result.refresh });
  return result.user;
}

export async function loginApiUser(input: {
  email: string;
  password: string;
}): Promise<UserProfile> {
  const result = await apiRequest<{ access: string; refresh: string; user: UserProfile }>(
    '/auth/login/',
    { method: 'POST', body: JSON.stringify(input) }
  );
  writeAuthSession({ access: result.access, refresh: result.refresh });
  return result.user;
}

export async function logoutApiUser(): Promise<void> {
  const session = readAuthSession();
  try {
    if (session) {
      await apiRequest<void>('/auth/logout/', {
        method: 'POST',
        body: JSON.stringify({ refresh: session.refresh }),
      });
    }
  } finally {
    writeAuthSession(null);
  }
}

export function clearApiSession() {
  writeAuthSession(null);
}

export function clearLegacyDemoData() {
  if (typeof window === 'undefined') return;
  try {
    LEGACY_DEMO_STORAGE_KEYS.forEach((key) => window.localStorage.removeItem(key));
  } catch (error) {
    console.warn('Could not clear legacy demo data from local storage.', error);
  }
}

export function getApiUser(): Promise<UserProfile> {
  return apiRequest<UserProfile>('/auth/me/');
}

export function updateApiUser(user: UserProfile): Promise<UserProfile> {
  return apiRequest<UserProfile>('/auth/me/', {
    method: 'PATCH',
    body: JSON.stringify({
      name: user.name,
      email: user.email,
      role: user.role,
      organization: user.organization,
      preferences: user.preferences,
    }),
  });
}

export function getApiScans(): Promise<ScanRecord[]> {
  return apiRequest<ScanRecord[]>('/scans/');
}

export async function createApiScan(url: string, wcagTarget: WcagLevel): Promise<ScanRecord> {
  let scan = await apiRequest<ScanRecord>('/scans/', {
    method: 'POST',
    body: JSON.stringify({ url, wcagTarget }),
  });
  const deadline = Date.now() + 90000;
  while (scan.status === 'queued' || scan.status === 'running') {
    if (Date.now() >= deadline) {
      throw new Error('The scan is taking longer than expected. Check scan history for its status.');
    }
    await new Promise((resolve) => window.setTimeout(resolve, 1500));
    scan = await apiRequest<ScanRecord>(`/scans/${scan.id}/`);
  }
  return scan;
}

export function deleteApiScan(scanId: string): Promise<void> {
  return apiRequest<void>(`/scans/${scanId}/`, { method: 'DELETE' });
}

export async function updateApiViolation(
  scanId: string,
  violationId: string,
  issueStatus: IssueStatus
): Promise<ScanRecord> {
  return apiRequest<ScanRecord>(`/scans/${scanId}/violations/${violationId}/`, {
    method: 'PATCH',
    body: JSON.stringify({ status: issueStatus }),
  });
}

export function computeDashboardMetrics(scans: ScanRecord[]): DashboardMetrics {
  const completed = [...scans]
    .filter((s) => s.status === 'completed')
    .sort((a, b) => new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime());

  const byDomain = new Map<string, ScanRecord[]>();
  for (const scan of completed) {
    const list = byDomain.get(scan.domain) ?? [];
    list.push(scan);
    byDomain.set(scan.domain, list);
  }

  const websites: WebsiteSummary[] = Array.from(byDomain.entries()).map(([domain, list]) => {
    const latest = list[0];
    const previous = list[1] ?? null;
    return {
      domain,
      latestUrl: latest.url,
      latestScore: latest.score,
      previousScore: previous ? previous.score : null,
      totalScans: list.length,
      latestViolations: latest.counts.total,
      lastScannedAt: latest.scannedAt,
    };
  });

  const latestPerSite = websites
    .map((w) => byDomain.get(w.domain)?.[0])
    .filter((s): s is ScanRecord => Boolean(s));

  const severityTotals = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  let totalViolations = 0;

  for (const siteScan of latestPerSite) {
    severityTotals.critical += siteScan.counts.critical;
    severityTotals.serious += siteScan.counts.serious;
    severityTotals.moderate += siteScan.counts.moderate;
    severityTotals.minor += siteScan.counts.minor;
    totalViolations += siteScan.counts.total;
  }

  const chronological = [...completed].reverse();
  const trendPoints = chronological.map((scan) => ({
    label: formatShortDate(scan.scannedAt),
    date: scan.scannedAt,
    score: scan.score,
    violations: scan.counts.total,
    domain: scan.domain,
  }));

  const averageScore =
    latestPerSite.length > 0
      ? Math.round(latestPerSite.reduce((sum, s) => sum + s.score, 0) / latestPerSite.length)
      : 0;

  return {
    totalWebsites: websites.length,
    totalScans: completed.length,
    latestScore: completed[0]?.score ?? null,
    averageScore,
    totalViolations,
    severityTotals,
    trendPoints,
    recentScans: scans.slice(0, 6),
    websites,
  };
}

export function compareScans(baseline: ScanRecord, current: ScanRecord): ScanComparison {
  const baseMap = new Map(baseline.violations.map((v) => [v.ruleId, v]));
  const currMap = new Map(current.violations.map((v) => [v.ruleId, v]));

  const resolvedRules: Violation[] = [];
  const newRules: Violation[] = [];
  const persistentRules: ScanComparison['persistentRules'] = [];

  for (const [ruleId, baseViolation] of baseMap.entries()) {
    const currViolation = currMap.get(ruleId);
    if (!currViolation) {
      resolvedRules.push(baseViolation);
    } else {
      persistentRules.push({
        baseline: baseViolation,
        current: currViolation,
        nodeDelta: currViolation.nodes.length - baseViolation.nodes.length,
      });
    }
  }

  for (const [ruleId, currViolation] of currMap.entries()) {
    if (!baseMap.has(ruleId)) {
      newRules.push(currViolation);
    }
  }

  return {
    baseline,
    current,
    scoreDelta: current.score - baseline.score,
    violationDelta: current.counts.total - baseline.counts.total,
    resolvedRules: sortViolationsBySeverity(resolvedRules),
    newRules: sortViolationsBySeverity(newRules),
    persistentRules,
  };
}
