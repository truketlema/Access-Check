import { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { getRuleById } from '../data/rulesLibrary';
import type { ReportFormat, ScanRecord } from '../types';
import { downloadReportCsv, downloadReportHtml, downloadReportJson } from '../lib/reportExport';
import { formatDateTime, formatShortDate, getScoreLabel } from '../lib/scoring';
import { ScoreValue, SeverityLabel } from './SeverityLabel';

interface ReportsViewProps {
  scans: ScanRecord[];
  defaultFormat: ReportFormat;
  onOpenScan: (scan: ScanRecord) => void;
  onNotify: (message: string) => void;
}

export function ReportsView({ scans, defaultFormat, onOpenScan, onNotify }: ReportsViewProps) {
  const completedScans = scans.filter((s) => s.status === 'completed');
  const [selectedId, setSelectedId] = useState<string>(completedScans[0]?.id ?? '');

  const selectedScan =
    completedScans.find((s) => s.id === selectedId) ?? completedScans[0] ?? null;

  const handleExport = (scan: ScanRecord, format: ReportFormat) => {
    if (format === 'html') downloadReportHtml(scan);
    if (format === 'json') downloadReportJson(scan);
    if (format === 'csv') downloadReportCsv(scan);
    onNotify(`Downloaded ${format.toUpperCase()} report for ${scan.domain}.`);
  };

  if (!selectedScan) {
    return (
      <div className="bg-[#12110F] border border-[#2A261E] rounded-xl p-12 text-center">
        <h1 className="font-display text-2xl font-semibold text-[#F5F1E6]">No reports available</h1>
        <p className="mt-2 text-sm text-[#C9C1AF]">
          Complete an accessibility scan to generate viewable and downloadable reports.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-rise-1">
      <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F1E6]">
            Accessibility Reports
          </h1>
          <p className="mt-1.5 text-sm text-[#C9C1AF]">
            Preview formatted reports or export HTML, JSON, and CSV summaries for sharing and
            audits.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-10 px-3.5 rounded-md border border-[#3A3427] bg-[#12110F] text-sm font-medium text-[#F5F1E6] hover:border-[#D4AF37]/50 hover:text-[#ECC963] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Print</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport(selectedScan, defaultFormat)}
            className="gold-button-luxe min-h-10 px-4 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download {defaultFormat.toUpperCase()}</span>
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <aside className="no-print lg:col-span-4 bg-[#12110F] border border-[#2A261E] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#2A261E] bg-[#16140F] text-xs font-semibold text-[#C9C1AF]">
            Generated reports ({completedScans.length})
          </div>
          <div className="divide-y divide-[#221F18] max-h-[34rem] overflow-y-auto">
            {completedScans.map((scan) => {
              const active = scan.id === selectedScan.id;
              return (
                <button
                  key={scan.id}
                  type="button"
                  onClick={() => setSelectedId(scan.id)}
                  className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                    active ? 'bg-[#D4AF37]/12' : 'hover:bg-[#191712]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`font-medium text-sm truncate ${
                        active ? 'text-[#ECC963]' : 'text-[#F5F1E6]'
                      }`}
                    >
                      {scan.domain}
                    </span>
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#F5F1E6] shrink-0">
                      {scan.score}/100
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-[#9E9684] tabular-nums">
                    {formatShortDate(scan.scannedAt)} · {scan.counts.total} issue
                    {scan.counts.total === 1 ? '' : 's'}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <article className="print-container lg:col-span-8 atelier-card rounded-2xl p-6 sm:p-8 space-y-6">
          <header className="border-b border-[#2A261E] pb-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#ECC963]">
                AccessCheck Accessibility Report · WCAG 2.2 Level {selectedScan.wcagTarget}
              </span>
              <button
                type="button"
                onClick={() => onOpenScan(selectedScan)}
                className="no-print text-xs font-medium text-[#ECC963] hover:underline underline-offset-2 cursor-pointer"
              >
                Open interactive results
              </button>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F1E6] break-all">
              {selectedScan.url}
            </h2>
            <p className="text-sm text-[#C9C1AF]">
              {selectedScan.pageTitle} · Audited {formatDateTime(selectedScan.scannedAt)}
            </p>

            <div className="no-print pt-2 flex flex-wrap gap-2.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => handleExport(selectedScan, 'html')}
                className="px-3 py-1.5 rounded border border-[#3A3427] text-[#F5F1E6] hover:border-[#D4AF37]/50 hover:text-[#ECC963] cursor-pointer"
              >
                Export HTML
              </button>
              <button
                type="button"
                onClick={() => handleExport(selectedScan, 'json')}
                className="px-3 py-1.5 rounded border border-[#3A3427] text-[#F5F1E6] hover:border-[#D4AF37]/50 hover:text-[#ECC963] cursor-pointer"
              >
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => handleExport(selectedScan, 'csv')}
                className="px-3 py-1.5 rounded border border-[#3A3427] text-[#F5F1E6] hover:border-[#D4AF37]/50 hover:text-[#ECC963] cursor-pointer"
              >
                Export CSV
              </button>
            </div>
          </header>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-2">
            <div>
              <div className="text-xs text-[#9E9684]">Score</div>
              <div className="mt-1">
                <ScoreValue score={selectedScan.score} size="md" />
              </div>
              <div className="text-xs text-[#9E9684]">{getScoreLabel(selectedScan.score)}</div>
            </div>
            <div>
              <div className="text-xs text-[#9E9684]">Violations</div>
              <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-[#F5F1E6]">
                {selectedScan.counts.total}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#9E9684]">Critical / Serious</div>
              <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-[#F87171]">
                {selectedScan.counts.critical + selectedScan.counts.serious}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#9E9684]">Affected Elements</div>
              <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-[#ECC963]">
                {selectedScan.counts.nodes}
              </div>
            </div>
          </div>

          <p className="text-xs text-[#C9C1AF] bg-[#181611] border border-[#2A261E] rounded-md p-3.5 leading-relaxed">
            Disclaimer: This automated score is a simplified testing indicator, not an official
            WCAG compliance certification. Combine automated checks with manual assistive
            technology testing.
          </p>

          <div className="divide-y divide-[#221F18] border-t border-[#2A261E]">
            {selectedScan.violations.map((v) => {
              const rule = getRuleById(v.ruleId);
              return (
                <section key={v.id} className="py-5 space-y-2.5 print-break-inside-avoid">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9E9684]">
                    <SeverityLabel severity={v.severity} />
                    <span aria-hidden="true" className="text-[#4A4333]">
                      ·
                    </span>
                    <span className="font-mono text-[#C9C1AF]">WCAG {v.wcagCriterion}</span>
                    <span aria-hidden="true" className="text-[#4A4333]">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">
                      {v.nodes.length} element{v.nodes.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-lg text-[#F5F1E6]">{v.title}</h3>
                  <p className="text-sm text-[#C9C1AF] leading-relaxed">{rule.whatItIs}</p>
                  <p className="text-sm text-[#F5F1E6] leading-relaxed">
                    <span className="font-semibold text-[#ECC963]">Suggested fix:</span>{' '}
                    {rule.solutionSummary}
                  </p>
                </section>
              );
            })}
          </div>
        </article>
      </div>
    </div>
  );
}
