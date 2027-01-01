import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Plus } from 'lucide-react';
import type { DashboardMetrics, ScanRecord } from '../types';
import { SEVERITY_META, formatShortDate, getScoreLabel } from '../lib/scoring';
import { AnimatedNumber } from './AnimatedNumber';
import { ScoreGauge } from './ScoreGauge';
import { ScoreValue } from './SeverityLabel';
import { SpotlightCard } from './SpotlightCard';

interface DashboardViewProps {
  metrics: DashboardMetrics;
  onStartNewScan: () => void;
  onOpenScan: (scan: ScanRecord) => void;
  onOpenHistory: () => void;
}

export function DashboardView({
  metrics,
  onStartNewScan,
  onOpenScan,
  onOpenHistory,
}: DashboardViewProps) {
  const severityChartData = [
    { name: 'Critical', count: metrics.severityTotals.critical, color: SEVERITY_META.critical.hex },
    { name: 'Serious', count: metrics.severityTotals.serious, color: SEVERITY_META.serious.hex },
    { name: 'Moderate', count: metrics.severityTotals.moderate, color: SEVERITY_META.moderate.hex },
    { name: 'Minor', count: metrics.severityTotals.minor, color: SEVERITY_META.minor.hex },
  ];

  if (metrics.totalScans === 0) {
    return (
      <div className="atelier-card rounded-2xl p-12 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#F7F3E8]">
          No accessibility scans yet
        </h1>
        <p className="mt-2 text-sm text-[#CCC3B0] max-w-md mx-auto leading-relaxed">
          Submit a public website URL to run your first audit, inspect severity breakdowns, and
          track score improvements over time.
        </p>
        <button
          type="button"
          onClick={onStartNewScan}
          className="gold-button-luxe mt-6 min-h-11 px-5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Run First Scan</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Banner Summary */}
      <div className="relative overflow-hidden atelier-card rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div
          aria-hidden="true"
          className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-[#F2D479]/10 to-transparent"
        />
        <div className="relative space-y-2.5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F7F3E8]">
            Accessibility <span className="gold-text-accent">Overview</span>
          </h1>
          <p className="text-sm text-[#CCC3B0] max-w-xl leading-relaxed">
            Monitoring {metrics.totalWebsites} website
            {metrics.totalWebsites === 1 ? '' : 's'} across {metrics.totalScans} completed scan
            {metrics.totalScans === 1 ? '' : 's'}.
          </p>
          <button
            type="button"
            onClick={onOpenHistory}
            className="group pt-1 text-sm font-medium text-[#F2D479] hover:text-[#FFF1BE] hover:underline underline-offset-4 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <span>Compare previous scans</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="relative flex items-center gap-5 shrink-0">
          <ScoreGauge
            score={metrics.averageScore}
            size={112}
            strokeWidth={8}
            label="Avg score"
          />
          <div className="hidden sm:block text-sm space-y-1">
            <div className="text-[#A39A87]">Portfolio health</div>
            <div className="font-display text-xl font-semibold text-[#F7F3E8]">
              {getScoreLabel(metrics.averageScore)}
            </div>
            <div className="text-xs text-[#F2D479] font-mono tabular-nums">
              {metrics.severityTotals.critical} critical open
            </div>
          </div>
        </div>
      </div>

      {/* 4-column interactive Spotlight KPI strip */}
      <section aria-label="Key metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SpotlightCard className="p-5">
          <div className="text-xs font-medium text-[#A39A87]">Websites scanned</div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#F7F3E8]">
            <AnimatedNumber value={metrics.totalWebsites} />
          </div>
          <div className="mt-1 text-xs text-[#CCC3B0]">
            {metrics.totalScans} total completed runs
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5">
          <div className="text-xs font-medium text-[#A39A87]">Latest scan score</div>
          <div className="mt-2">
            {metrics.latestScore !== null ? (
              <span className="font-mono text-3xl font-bold gold-text-accent">
                <AnimatedNumber value={metrics.latestScore} suffix="/100" />
              </span>
            ) : (
              <span className="text-2xl font-bold text-[#6E6758]">—</span>
            )}
          </div>
          <div className="mt-1 text-xs text-[#CCC3B0]">
            {metrics.latestScore !== null ? getScoreLabel(metrics.latestScore) : 'No completed scan'}
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5">
          <div className="text-xs font-medium text-[#A39A87]">Active violations</div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#F2D479]">
            <AnimatedNumber value={metrics.totalViolations} />
          </div>
          <div className="mt-1 text-xs text-[#CCC3B0]">Latest scan of each site</div>
        </SpotlightCard>

        <SpotlightCard className="p-5">
          <div className="text-xs font-medium text-[#A39A87]">Critical &amp; serious</div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#F87171]">
            <AnimatedNumber
              value={metrics.severityTotals.critical + metrics.severityTotals.serious}
            />
          </div>
          <div className="mt-1 text-xs text-[#CCC3B0]">
            {metrics.severityTotals.critical} critical · {metrics.severityTotals.serious} serious
          </div>
        </SpotlightCard>
      </section>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-12 gap-6">
        <section
          aria-labelledby="trend-heading"
          className="lg:col-span-7 atelier-card rounded-2xl p-6"
        >
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <div>
              <h2 id="trend-heading" className="font-display text-2xl font-semibold text-[#F7F3E8]">
                Accessibility score trend
              </h2>
              <p className="text-xs text-[#A39A87] mt-0.5">
                Simplified 0–100 indicator across chronological scans
              </p>
            </div>
            <span className="font-mono tabular-nums text-xs text-[#F2D479]">
              Avg {metrics.averageScore}/100
            </span>
          </div>

          <div
            className="h-64 w-full"
            role="img"
            aria-label="Area chart of accessibility scores across scans"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={metrics.trendPoints}
                margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
              >
                <defs>
                  <linearGradient id="goldAreaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F2D479" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#2A251C" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#CCC3B0', fontSize: 12 }}
                  axisLine={{ stroke: '#3A3427' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#A39A87', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#15130E',
                    borderRadius: 10,
                    border: '1px solid rgba(242, 212, 121, 0.4)',
                    fontSize: 13,
                    color: '#F7F3E8',
                  }}
                  itemStyle={{ color: '#F2D479' }}
                  labelStyle={{ color: '#CCC3B0', marginBottom: 2 }}
                  formatter={(value: unknown) => [`${value}/100`, 'Score']}
                  labelFormatter={(_, payload) => {
                    const row = payload?.[0]?.payload as { domain?: string; label?: string } | undefined;
                    return row ? `${row.domain} (${row.label})` : '';
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#F2D479"
                  strokeWidth={2.5}
                  fill="url(#goldAreaGradient)"
                  dot={{ r: 4, fill: '#F2D479', strokeWidth: 2, stroke: '#11100C' }}
                  activeDot={{ r: 6, fill: '#FFF3C4', stroke: '#D4AF37', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section
          aria-labelledby="severity-heading"
          className="lg:col-span-5 atelier-card rounded-2xl p-6"
        >
          <div className="mb-5">
            <h2 id="severity-heading" className="font-display text-2xl font-semibold text-[#F7F3E8]">
              Issues by severity
            </h2>
            <p className="text-xs text-[#A39A87] mt-0.5">
              Grouped from the latest scan of each monitored site
            </p>
          </div>

          <div
            className="h-64 w-full"
            role="img"
            aria-label="Bar chart showing violation counts by severity category"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={severityChartData}
                margin={{ top: 8, right: 12, left: -18, bottom: 4 }}
              >
                <CartesianGrid stroke="#2A251C" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#CCC3B0', fontSize: 12 }}
                  axisLine={{ stroke: '#3A3427' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#A39A87', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(242, 212, 121, 0.06)' }}
                  contentStyle={{
                    backgroundColor: '#15130E',
                    borderRadius: 10,
                    border: '1px solid rgba(242, 212, 121, 0.4)',
                    fontSize: 13,
                    color: '#F7F3E8',
                  }}
                  itemStyle={{ color: '#F7F3E8' }}
                  formatter={(value: unknown) => [String(value), 'Violations']}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
                  {severityChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Recent Scanning Activity Table */}
      <section
        aria-labelledby="recent-scans-heading"
        className="atelier-card rounded-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#2A251C] flex items-center justify-between gap-4">
          <h2 id="recent-scans-heading" className="font-display text-2xl font-semibold text-[#F7F3E8]">
            Recent scanning activity
          </h2>
          <button
            type="button"
            onClick={onOpenHistory}
            className="text-sm font-medium text-[#F2D479] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            View all history
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-[#2A251C] bg-[#14120E] text-xs font-semibold text-[#CCC3B0]">
                <th scope="col" className="px-6 py-3">Website</th>
                <th scope="col" className="px-4 py-3">Scanned</th>
                <th scope="col" className="px-4 py-3">Target</th>
                <th scope="col" className="px-4 py-3 text-right">Score</th>
                <th scope="col" className="px-4 py-3 text-right">Violations</th>
                <th scope="col" className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#221E16]">
              {metrics.recentScans.map((scan) => (
                <tr key={scan.id} className="hover:bg-[#1C1913] transition-colors">
                  <td className="px-6 py-3.5">
                    <div className="font-medium text-[#F7F3E8]">{scan.domain}</div>
                    <div className="text-xs text-[#A39A87] truncate max-w-xs">{scan.url}</div>
                  </td>
                  <td className="px-4 py-3.5 text-[#CCC3B0] tabular-nums whitespace-nowrap">
                    {formatShortDate(scan.scannedAt)}
                  </td>
                  <td className="px-4 py-3.5 text-[#CCC3B0] whitespace-nowrap">
                    WCAG {scan.wcagTarget}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    {scan.status === 'failed' ? (
                      <span className="text-[#F87171] font-medium">Failed</span>
                    ) : (
                      <ScoreValue score={scan.score} size="sm" />
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[#F7F3E8] whitespace-nowrap">
                    {scan.status === 'failed' ? '—' : scan.counts.total}
                  </td>
                  <td className="px-6 py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onOpenScan(scan)}
                      className="text-sm font-medium text-[#F2D479] hover:text-[#FFF1BE] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Open report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
