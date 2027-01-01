export type Severity = 'critical' | 'serious' | 'moderate' | 'minor';

export type WcagLevel = 'A' | 'AA' | 'AAA';

export type IssueStatus = 'open' | 'fixed' | 'review';

export type ReportFormat = 'html' | 'json' | 'csv';

export type RouteView =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'new-scan'
  | 'scan-results'
  | 'issue-details'
  | 'reports'
  | 'history'
  | 'profile';

export type ScanStatus = 'queued' | 'running' | 'completed' | 'failed';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  organization: string;
  joinedAt: string;
  preferences: {
    defaultWcagTarget: WcagLevel;
    defaultReportFormat: ReportFormat;
    includeMinorByDefault: boolean;
  };
}

export interface AffectedNode {
  id: string;
  target: string;
  htmlSnippet: string;
  failureSummary: string;
}

export interface RuleDefinition {
  ruleId: string;
  title: string;
  severity: Severity;
  wcagCriterion: string;
  wcagLevel: WcagLevel;
  wcagTitle: string;
  wcagUrl: string;
  axeRuleUrl: string;
  category: 'Images' | 'Contrast' | 'Forms' | 'ARIA' | 'Navigation' | 'Structure';
  whatItIs: string;
  whyItMatters: string;
  whoIsAffected: string[];
  solutionSummary: string;
  recommendedSteps: string[];
  beforeHtml: string;
  afterHtml: string;
}

export interface Violation {
  id: string;
  scanId: string;
  ruleId: string;
  title: string;
  description: string;
  severity: Severity;
  wcagCriterion: string;
  wcagLevel: WcagLevel;
  category: RuleDefinition['category'];
  status: IssueStatus;
  nodes: AffectedNode[];
}

export interface ScoreBreakdown {
  score: number;
  criticalPenalty: number;
  seriousPenalty: number;
  moderatePenalty: number;
  minorPenalty: number;
  passedChecks: number;
  incompleteChecks: number;
}

export interface ScanRecord {
  id: string;
  websiteId: string;
  url: string;
  domain: string;
  pageTitle: string;
  scannedAt: string;
  durationMs: number;
  status: ScanStatus;
  errorMessage?: string;
  wcagTarget: WcagLevel;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  counts: {
    total: number;
    critical: number;
    serious: number;
    moderate: number;
    minor: number;
    nodes: number;
  };
  violations: Violation[];
}

export interface ScanComparison {
  baseline: ScanRecord;
  current: ScanRecord;
  scoreDelta: number;
  violationDelta: number;
  resolvedRules: Violation[];
  newRules: Violation[];
  persistentRules: Array<{
    baseline: Violation;
    current: Violation;
    nodeDelta: number;
  }>;
}

export interface WebsiteSummary {
  domain: string;
  latestUrl: string;
  latestScore: number;
  previousScore: number | null;
  totalScans: number;
  latestViolations: number;
  lastScannedAt: string;
}

export interface DashboardMetrics {
  totalWebsites: number;
  totalScans: number;
  latestScore: number | null;
  averageScore: number;
  totalViolations: number;
  severityTotals: {
    critical: number;
    serious: number;
    moderate: number;
    minor: number;
  };
  trendPoints: Array<{
    label: string;
    date: string;
    score: number;
    violations: number;
    domain: string;
  }>;
  recentScans: ScanRecord[];
  websites: WebsiteSummary[];
}
