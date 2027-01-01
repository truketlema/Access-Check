import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  Download,
  GitCompareArrows,
  RotateCcw,
  Search,
} from 'lucide-react';
import type { ScanRecord, Severity, Violation } from '../types';
import { downloadReportCsv, downloadReportHtml, downloadReportJson } from '../lib/reportExport';
import { formatDateTime, getScoreLabel, sortViolationsBySeverity } from '../lib/scoring';
import { ScoreGauge } from './ScoreGauge';
import { IssueStatusLabel, SeverityLabel } from './SeverityLabel';

interface ScanResultsViewProps {
  scan: ScanRecord;
  onSelectIssue: (violation: Violation) => void;
  onRescan: (url: string) => void;
  onCompare: (scan: ScanRecord) => void;
  onBack: () => void;
  onNotify: (message: string) => void;
}

export function ScanResultsView({
  scan,
  onSelectIssue,
  onRescan,
  onCompare,
  onBack,
  onNotify,
}: ScanResultsViewProps) {
  const [severityFilter, setSeverityFilter] = useState<'all' | Severity>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredViolations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return sortViolationsBySeverity(scan.violations).filter((v) => {
      if (severityFilter !== 'all' && v.severity !== severityFilter) return false;
      if (
        query &&
        !v.title.toLowerCase().includes(query) &&
        !v.ruleId.toLowerCase().includes(query) &&
        !v.wcagCriterion.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [scan.violations, severityFilter, searchQuery]);

  if (scan.status === 'failed') {
    return (
      <div className="max-w-3xl space-y-6 animate-rise-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C9C1AF] hover:text-[#ECC963] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to scan history</span>
        </button>

        <div className="bg-[#12110F] border border-[#5C2323] rounded-xl p-8 space-y-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-6 w-6 text-[#F87171] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h1 className="font-display text-2xl font-semibold text-[#F5F1E6]">
                Scan did not complete
              </h1>
              <p className="mt-1 text-sm text-[#9E9684]">{scan.url}</p>
            </div>
          </div>
          <p className="text-sm text-[#C9C1AF] leading-relaxed">{scan.errorMessage}</p>
          <p className="text-xs text-[#9E9684]">
            Incomplete scans are recorded with a failed status so they are never mistaken for clean
            accessibility audits (NFR-04).
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onRescan(scan.url)}
              className="min-h-10 px-4 rounded-md bg-[#D4AF37] text-[#090909] text-sm font-semibold hover:bg-[#ECC963] inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Retry Scan</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-rise-1">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#C9C1AF] hover:text-[#ECC963] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back</span>
          </button>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F1E6] break-words">
            {scan.domain}
          </h1>
          <p className="mt-1.5 text-sm text-[#C9C1AF] break-all">
            {scan.url} · Scanned {formatDateTime(scan.scannedAt)} · WCAG 2.2 Level{' '}
            {scan.wcagTarget}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onCompare(scan)}
            className="min-h-10 px-3.5 rounded-md border border-[#3A3427] bg-[#12110F] text-sm font-medium text-[#F5F1E6] hover:border-[#D4AF37]/50 hover:text-[#ECC963] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
          >
            <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
            <span>Compare</span>
          </button>
          <button
            type="button"
            onClick={() => onRescan(scan.url)}
            className="min-h-10 px-3.5 rounded-md border border-[#3A3427] bg-[#12110F] text-sm font-medium text-[#F5F1E6] hover:border-[#D4AF37]/50 hover:text-[#ECC963] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Re-scan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              downloadReportHtml(scan);
              onNotify('Downloaded HTML accessibility report.');
            }}
            className="gold-button-luxe min-h-10 px-4 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download HTML</span>
          </button>
        </div>
      </div>

      {/* Summary Banner with Live Gauge */}
      <section className="atelier-card rounded-2xl p-6 grid grid-cols-2 lg:grid-cols-5 gap-6 items-center">
        <div className="col-span-2 lg:col-span-1 flex items-center gap-4">
          <ScoreGauge score={scan.score} size={92} strokeWidth={7} label="Score" />
          <div className="lg:hidden">
            <div className="text-sm font-medium text-[#F5F1E6]">{getScoreLabel(scan.score)}</div>
            <div className="text-xs text-[#9E9684]">Automated indicator</div>
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#9E9684]">Critical</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-[#F87171]">
            {scan.counts.critical}
          </div>
          <div className="mt-0.5 text-xs text-[#9E9684]">
            -{scan.scoreBreakdown.criticalPenalty} pts
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#9E9684]">Serious</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-[#FB923C]">
            {scan.counts.serious}
          </div>
          <div className="mt-0.5 text-xs text-[#9E9684]">
            -{scan.scoreBreakdown.seriousPenalty} pts
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#9E9684]">Moderate &amp; minor</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-[#ECC963]">
            {scan.counts.moderate + scan.counts.minor}
          </div>
          <div className="mt-0.5 text-xs text-[#9E9684]">
            {scan.counts.moderate} mod · {scan.counts.minor} min
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#9E9684]">Passed / review</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-[#4ADE80]">
            {scan.scoreBreakdown.passedChecks}
          </div>
          <div className="mt-0.5 text-xs text-[#9E9684]">
            {scan.scoreBreakdown.incompleteChecks} need manual check
          </div>
        </div>
      </section>

      <p className="text-xs text-[#9E9684] leading-relaxed">
        Score methodology note: Simplified automated indicator, not an official WCAG compliance
        certification. Export raw data as{' '}
        <button
          type="button"
          onClick={() => {
            downloadReportJson(scan);
            onNotify('Downloaded JSON accessibility report.');
          }}
          className="font-medium text-[#ECC963] hover:underline underline-offset-2 cursor-pointer"
        >
          JSON
        </button>{' '}
        or{' '}
        <button
          type="button"
          onClick={() => {
            downloadReportCsv(scan);
            onNotify('Downloaded CSV accessibility report.');
          }}
          className="font-medium text-[#ECC963] hover:underline underline-offset-2 cursor-pointer"
        >
          CSV
        </button>
        .
      </p>

      {/* Filters & Violations List */}
      <section className="atelier-card rounded-2xl overflow-hidden">
        <div className="p-4 sm:px-6 border-b border-[#2A261E] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter violations by severity"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#1A1813] border border-[#2A261E] rounded-md"
          >
            {(['all', 'critical', 'serious', 'moderate', 'minor'] as const).map((level) => {
              const count = level === 'all' ? scan.counts.total : scan.counts[level];
              const active = severityFilter === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSeverityFilter(level)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors capitalize whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#D4AF37] text-[#090909] font-semibold'
                      : 'text-[#C9C1AF] hover:text-[#F5F1E6]'
                  }`}
                >
                  {level} <span className="font-mono tabular-nums">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="h-4 w-4 text-[#9E9684] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search rule or WCAG ID…"
              aria-label="Search detected violations"
              className="w-full min-h-9 pl-9 pr-3 rounded-md border border-[#3A3427] text-sm text-[#F5F1E6] bg-[#0B0A08] placeholder:text-[#7D7666] focus:border-[#ECC963]"
            />
          </div>
        </div>

        {filteredViolations.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#F5F1E6]">
              No matching violations in this filter
            </p>
            <p className="mt-1 text-sm text-[#9E9684]">
              Clear your search text or select &ldquo;All&rdquo; to inspect every detected issue.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#221F18]">
            {filteredViolations.map((violation) => (
              <button
                key={violation.id}
                type="button"
                onClick={() => onSelectIssue(violation)}
                className="group w-full text-left px-6 py-4 hover:bg-[#191712] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9E9684]">
                    <SeverityLabel severity={violation.severity} />
                    <span aria-hidden="true" className="text-[#4A4333]">
                      ·
                    </span>
                    <span className="font-mono text-[#C9C1AF]">
                      WCAG {violation.wcagCriterion} ({violation.wcagLevel})
                    </span>
                    <span aria-hidden="true" className="text-[#4A4333]">
                      ·
                    </span>
                    <span className="font-mono">{violation.ruleId}</span>
                  </div>
                  <div className="font-display font-semibold text-lg text-[#F5F1E6] group-hover:text-[#ECC963] transition-colors">
                    {violation.title}
                  </div>
                  <div className="text-xs text-[#9E9684] font-mono truncate max-w-2xl">
                    {violation.nodes[0]?.target ?? 'document'}
                  </div>
                </div>

                <div className="flex items-center gap-5 shrink-0">
                  <span className="text-xs text-[#C9C1AF] font-mono tabular-nums whitespace-nowrap">
                    {violation.nodes.length} node{violation.nodes.length === 1 ? '' : 's'}
                  </span>
                  <IssueStatusLabel status={violation.status} />
                  <ChevronRight
                    className="h-4 w-4 text-[#6E6758] group-hover:text-[#ECC963] group-hover:translate-x-0.5 transition-all"
                    aria-hidden="true"
                  />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
