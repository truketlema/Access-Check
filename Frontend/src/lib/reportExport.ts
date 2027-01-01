import { getRuleById } from '../data/rulesLibrary';
import type { ScanRecord } from '../types';
import { formatDateTime, getScoreLabel } from './scoring';

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function buildSafeFilename(scan: ScanRecord, ext: string): string {
  const slug = scan.domain.replace(/[^a-z0-9.-]/gi, '-').toLowerCase();
  const datePart = scan.scannedAt.slice(0, 10);
  return `accesscheck-report-${slug}-${datePart}.${ext}`;
}

export function downloadReportJson(scan: ScanRecord) {
  const payload = {
    reportGenerator: 'AccessCheck Frontend Preview',
    disclaimer:
      'Simplified automated testing score. Not an official WCAG compliance certification.',
    scan: {
      id: scan.id,
      url: scan.url,
      pageTitle: scan.pageTitle,
      scannedAt: scan.scannedAt,
      wcagTarget: `WCAG 2.2 Level ${scan.wcagTarget}`,
      score: scan.score,
      scoreSummary: getScoreLabel(scan.score),
      scoreBreakdown: scan.scoreBreakdown,
      counts: scan.counts,
    },
    violations: scan.violations.map((v) => {
      const rule = getRuleById(v.ruleId);
      return {
        ...v,
        explanation: {
          whatItIs: rule.whatItIs,
          whyItMatters: rule.whyItMatters,
          whoIsAffected: rule.whoIsAffected,
          wcagTitle: rule.wcagTitle,
          wcagUrl: rule.wcagUrl,
          solutionSummary: rule.solutionSummary,
          beforeHtml: rule.beforeHtml,
          afterHtml: rule.afterHtml,
        },
      };
    }),
  };

  triggerDownload(
    JSON.stringify(payload, null, 2),
    buildSafeFilename(scan, 'json'),
    'application/json;charset=utf-8'
  );
}

export function downloadReportCsv(scan: ScanRecord) {
  const headers = [
    'Scan URL',
    'Scanned At',
    'Score',
    'Rule ID',
    'Title',
    'Severity',
    'WCAG Criterion',
    'WCAG Level',
    'Status',
    'Affected Nodes',
    'Primary Selector',
    'Recommended Fix',
  ];

  const rows = scan.violations.map((v) => {
    const rule = getRuleById(v.ruleId);
    return [
      scan.url,
      scan.scannedAt,
      scan.score,
      v.ruleId,
      v.title,
      v.severity,
      v.wcagCriterion,
      v.wcagLevel,
      v.status,
      v.nodes.length,
      v.nodes[0]?.target ?? '',
      rule.solutionSummary,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');
  triggerDownload(csv, buildSafeFilename(scan, 'csv'), 'text/csv;charset=utf-8');
}

export function downloadReportHtml(scan: ScanRecord) {
  const issueSections = scan.violations
    .map((v) => {
      const rule = getRuleById(v.ruleId);
      const nodeList = v.nodes
        .map(
          (node) => `
          <div class="node">
            <div class="selector"><code>${escapeHtml(node.target)}</code></div>
            <pre><code>${escapeHtml(node.htmlSnippet)}</code></pre>
            <p class="muted">${escapeHtml(node.failureSummary)}</p>
          </div>`
        )
        .join('');

      return `
      <section class="issue">
        <div class="meta">${escapeHtml(v.severity.toUpperCase())} · WCAG ${escapeHtml(v.wcagCriterion)} (Level ${escapeHtml(v.wcagLevel)}) · Rule: ${escapeHtml(v.ruleId)} · ${v.nodes.length} affected element${v.nodes.length === 1 ? '' : 's'}</div>
        <h3>${escapeHtml(v.title)}</h3>
        <p>${escapeHtml(rule.whatItIs)}</p>
        <p><strong>Why it matters:</strong> ${escapeHtml(rule.whyItMatters)}</p>
        <p><strong>Who may be affected:</strong> ${escapeHtml(rule.whoIsAffected.join(', '))}</p>
        <p><strong>Recommended solution:</strong> ${escapeHtml(rule.solutionSummary)}</p>
        <div class="grid">
          <div>
            <div class="code-label">Before</div>
            <pre><code>${escapeHtml(rule.beforeHtml)}</code></pre>
          </div>
          <div>
            <div class="code-label">After</div>
            <pre><code>${escapeHtml(rule.afterHtml)}</code></pre>
          </div>
        </div>
        ${nodeList}
      </section>`;
    })
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>AccessCheck Report — ${escapeHtml(scan.domain)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; line-height: 1.55; max-width: 920px; margin: 0 auto; padding: 36px 24px; background: #ffffff; }
    header { border-bottom: 1px solid #cbd5e1; padding-bottom: 20px; margin-bottom: 28px; }
    h1 { font-size: 28px; margin: 0 0 6px; }
    h2 { font-size: 20px; margin: 28px 0 12px; }
    h3 { font-size: 17px; margin: 6px 0 8px; }
    .meta { font-size: 13px; color: #475569; margin-bottom: 6px; }
    .summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin: 20px 0; }
    .stat { border: 1px solid #e2e8f0; padding: 14px; border-radius: 6px; background: #f8fafc; }
    .stat-num { font-size: 26px; font-weight: 700; font-variant-numeric: tabular-nums; }
    .disclaimer { font-size: 13px; color: #334155; background: #f1f5f9; padding: 12px 14px; border-radius: 6px; margin-top: 12px; }
    .issue { border-top: 1px solid #e2e8f0; padding: 20px 0; break-inside: avoid; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 12px 0; }
    .code-label { font-size: 12px; font-weight: 600; color: #334155; margin-bottom: 4px; }
    pre { background: #0f172a; color: #f8fafc; padding: 12px; border-radius: 6px; overflow-x: auto; font-size: 12px; margin: 0; }
    .node { border: 1px solid #e2e8f0; padding: 12px; border-radius: 6px; margin-top: 10px; background: #f8fafc; }
    .selector { margin-bottom: 6px; font-size: 13px; }
    .muted { color: #475569; font-size: 13px; margin: 6px 0 0; }
    @media (max-width: 680px) { .summary { grid-template-columns: repeat(2, 1fr); } .grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <header>
    <div class="meta">AccessCheck Accessibility Report · Generated ${escapeHtml(formatDateTime(new Date().toISOString()))}</div>
    <h1>${escapeHtml(scan.url)}</h1>
    <div class="meta">Page title: ${escapeHtml(scan.pageTitle)} · Scanned: ${escapeHtml(formatDateTime(scan.scannedAt))} · Target: WCAG 2.2 Level ${escapeHtml(scan.wcagTarget)}</div>
    <div class="summary">
      <div class="stat"><div class="meta">Score</div><div class="stat-num">${scan.score}/100</div></div>
      <div class="stat"><div class="meta">Violations</div><div class="stat-num">${scan.counts.total}</div></div>
      <div class="stat"><div class="meta">Critical / Serious</div><div class="stat-num">${scan.counts.critical + scan.counts.serious}</div></div>
      <div class="stat"><div class="meta">Affected Elements</div><div class="stat-num">${scan.counts.nodes}</div></div>
    </div>
    <p class="disclaimer">Note: This score is a simplified indicator derived from automated testing rules and is not an official WCAG compliance certification. Combine automated audits with manual keyboard and screen reader verification.</p>
  </header>
  <main>
    <h2>Detected Accessibility Issues</h2>
    ${issueSections || '<p>No automated violations detected in this scan.</p>'}
  </main>
</body>
</html>`;

  triggerDownload(html, buildSafeFilename(scan, 'html'), 'text/html;charset=utf-8');
}
