import { useMemo, useState } from 'react';
import { ArrowRight, GitCompareArrows, RotateCcw, Search, Trash2 } from 'lucide-react';
import type { ScanRecord } from '../types';
import { compareScans } from '../lib/api';
import { formatDateTime, formatShortDate } from '../lib/scoring';
import { ScoreValue, SeverityLabel } from './SeverityLabel';

interface HistoryViewProps {
  scans: ScanRecord[];
  initialCompareScanId?: string | null;
  onOpenScan: (scan: ScanRecord) => void;
  onRescan: (url: string) => void;
  onDeleteScan: (scanId: string) => void;
}

export function HistoryView({
  scans,
  initialCompareScanId,
  onOpenScan,
  onRescan,
  onDeleteScan,
}: HistoryViewProps) {
  const completedScans = useMemo(
    () => scans.filter((s) => s.status === 'completed'),
    [scans]
  );

  const [tab, setTab] = useState<'history' | 'compare'>(
    initialCompareScanId ? 'compare' : 'history'
  );
  const [searchQuery, setSearchQuery] = useState('');

  const defaultCurrentId = initialCompareScanId || completedScans[0]?.id || '';
  const defaultBaseline = useMemo(() => {
    const curr = completedScans.find((s) => s.id === defaultCurrentId);
    if (!curr) return completedScans[1]?.id ?? '';
    const sameDomain = completedScans.find(
      (s) => s.domain === curr.domain && s.id !== curr.id
    );
    return sameDomain?.id ?? completedScans.find((s) => s.id !== curr.id)?.id ?? '';
  }, [completedScans, defaultCurrentId]);

  const [baselineId, setBaselineId] = useState(defaultBaseline);
  const [currentId, setCurrentId] = useState(defaultCurrentId);

  const filteredScans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scans.filter(
      (s) =>
        !q ||
        s.domain.toLowerCase().includes(q) ||
        s.url.toLowerCase().includes(q) ||
        s.pageTitle.toLowerCase().includes(q)
    );
  }, [scans, searchQuery]);

  const comparison = useMemo(() => {
    const base = completedScans.find((s) => s.id === baselineId);
    const curr = completedScans.find((s) => s.id === currentId);
    if (!base || !curr || base.id === curr.id) return null;
    return compareScans(base, curr);
  }, [completedScans, baselineId, currentId]);

  return (
    <div className="space-y-8 animate-rise-1">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F1E6]">
            Scan History &amp; Comparison
          </h1>
          <p className="mt-1.5 text-sm text-[#C9C1AF]">
            Review past accessibility audits and compare any two completed scans to verify fixes or
            spot new regressions.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="History view mode"
          className="inline-flex p-1 bg-[#16140F] border border-[#2A261E] rounded-md self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'history'}
            onClick={() => setTab('history')}
            className={`px-4 py-1.5 text-sm font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'history'
                ? 'bg-[#D4AF37] text-[#090909] font-semibold'
                : 'text-[#C9C1AF] hover:text-[#F5F1E6]'
            }`}
          >
            All Scans ({scans.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'compare'}
            onClick={() => setTab('compare')}
            className={`px-4 py-1.5 text-sm font-medium rounded transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              tab === 'compare'
                ? 'bg-[#D4AF37] text-[#090909] font-semibold'
                : 'text-[#C9C1AF] hover:text-[#F5F1E6]'
            }`}
          >
            <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
            <span>Compare Scans</span>
          </button>
        </div>
      </div>

      {tab === 'history' ? (
        <section className="bg-[#12110F] border border-[#2A261E] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#2A261E] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <Search
                className="h-4 w-4 text-[#9E9684] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by website or URL…"
                aria-label="Filter scan history"
                className="w-full min-h-9 pl-9 pr-3 rounded-md border border-[#3A3427] text-sm text-[#F5F1E6] bg-[#0B0A08] placeholder:text-[#7D7666] focus:border-[#ECC963]"
              />
            </div>
            <span className="text-xs text-[#9E9684] tabular-nums">
              Showing {filteredScans.length} of {scans.length} scans
            </span>
          </div>

          {filteredScans.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#9E9684]">
              No scans match your search filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#2A261E] bg-[#16140F] text-xs font-semibold text-[#C9C1AF]">
                    <th scope="col" className="px-6 py-3">Website</th>
                    <th scope="col" className="px-4 py-3">Date</th>
                    <th scope="col" className="px-4 py-3 text-right">Score</th>
                    <th scope="col" className="px-4 py-3 text-right">Issues</th>
                    <th scope="col" className="px-4 py-3 text-right">Critical</th>
                    <th scope="col" className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#221F18]">
                  {filteredScans.map((scan) => (
                    <tr key={scan.id} className="hover:bg-[#191712] transition-colors">
                      <td className="px-6 py-3.5">
                        <div className="font-medium text-[#F5F1E6]">{scan.domain}</div>
                        <div className="text-xs text-[#9E9684] truncate max-w-xs">{scan.url}</div>
                      </td>
                      <td className="px-4 py-3.5 text-[#C9C1AF] tabular-nums whitespace-nowrap">
                        {formatDateTime(scan.scannedAt)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {scan.status === 'failed' ? (
                          <span className="text-[#F87171] font-medium">Failed</span>
                        ) : (
                          <ScoreValue score={scan.score} size="sm" />
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[#F5F1E6]">
                        {scan.status === 'failed' ? '—' : scan.counts.total}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[#F87171]">
                        {scan.status === 'failed' ? '—' : scan.counts.critical}
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onOpenScan(scan)}
                            className="text-[#ECC963] font-medium hover:underline underline-offset-4 cursor-pointer"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => onRescan(scan.url)}
                            aria-label={`Re-scan ${scan.domain}`}
                            className="text-[#C9C1AF] hover:text-[#ECC963] p-1 cursor-pointer"
                          >
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteScan(scan.id)}
                            aria-label={`Delete scan for ${scan.domain}`}
                            className="text-[#9E9684] hover:text-[#F87171] p-1 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <div className="space-y-6">
          <div className="bg-[#12110F] border border-[#D4AF37]/25 rounded-xl p-6 grid md:grid-cols-11 gap-4 items-end">
            <div className="md:col-span-5">
              <label
                htmlFor="baseline-scan"
                className="block text-sm font-medium text-[#F5F1E6] mb-1.5"
              >
                Earlier (baseline) scan
              </label>
              <select
                id="baseline-scan"
                value={baselineId}
                onChange={(e) => setBaselineId(e.target.value)}
                className="w-full min-h-11 px-3 rounded-md border border-[#3A3427] bg-[#0B0A08] text-sm text-[#F5F1E6] focus:border-[#ECC963]"
              >
                {completedScans.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.domain} · {formatShortDate(s.scannedAt)} · {s.score}/100
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden md:flex md:col-span-1 justify-center pb-3 text-[#ECC963]">
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </div>

            <div className="md:col-span-5">
              <label
                htmlFor="current-scan"
                className="block text-sm font-medium text-[#F5F1E6] mb-1.5"
              >
                Newer scan
              </label>
              <select
                id="current-scan"
                value={currentId}
                onChange={(e) => setCurrentId(e.target.value)}
                className="w-full min-h-11 px-3 rounded-md border border-[#3A3427] bg-[#0B0A08] text-sm text-[#F5F1E6] focus:border-[#ECC963]"
              >
                {completedScans.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.domain} · {formatShortDate(s.scannedAt)} · {s.score}/100
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!comparison ? (
            <div className="bg-[#12110F] border border-[#2A261E] rounded-xl p-10 text-center text-sm text-[#C9C1AF]">
              Select two different completed scans above to compare results.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#12110F] border border-[#2A261E] rounded-xl p-5">
                  <div className="text-xs text-[#9E9684]">Score change</div>
                  <div
                    className={`mt-2 font-mono tabular-nums text-3xl font-bold ${
                      comparison.scoreDelta > 0
                        ? 'text-[#4ADE80]'
                        : comparison.scoreDelta < 0
                          ? 'text-[#F87171]'
                          : 'text-[#F5F1E6]'
                    }`}
                  >
                    {comparison.scoreDelta > 0 ? `+${comparison.scoreDelta}` : comparison.scoreDelta}
                  </div>
                  <div className="mt-1 text-xs text-[#C9C1AF] tabular-nums">
                    {comparison.baseline.score} → {comparison.current.score}
                  </div>
                </div>
                <div className="bg-[#12110F] border border-[#2A261E] rounded-xl p-5">
                  <div className="text-xs text-[#9E9684]">Resolved rules</div>
                  <div className="mt-2 font-mono tabular-nums text-3xl font-bold text-[#4ADE80]">
                    {comparison.resolvedRules.length}
                  </div>
                  <div className="mt-1 text-xs text-[#C9C1AF]">No longer detected</div>
                </div>
                <div className="bg-[#12110F] border border-[#2A261E] rounded-xl p-5">
                  <div className="text-xs text-[#9E9684]">Newly detected</div>
                  <div className="mt-2 font-mono tabular-nums text-3xl font-bold text-[#F87171]">
                    {comparison.newRules.length}
                  </div>
                  <div className="mt-1 text-xs text-[#C9C1AF]">Introduced since baseline</div>
                </div>
                <div className="bg-[#12110F] border border-[#2A261E] rounded-xl p-5">
                  <div className="text-xs text-[#9E9684]">Persistent rules</div>
                  <div className="mt-2 font-mono tabular-nums text-3xl font-bold text-[#ECC963]">
                    {comparison.persistentRules.length}
                  </div>
                  <div className="mt-1 text-xs text-[#C9C1AF]">Still present in both scans</div>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <section className="bg-[#12110F] border border-[#2A261E] rounded-xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#2A261E] bg-[#122117] font-display text-sm font-semibold text-[#4ADE80]">
                    Resolved issues ({comparison.resolvedRules.length})
                  </div>
                  {comparison.resolvedRules.length === 0 ? (
                    <p className="p-5 text-sm text-[#9E9684]">
                      No issues resolved between these scans.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#221F18]">
                      {comparison.resolvedRules.map((v) => (
                        <li key={v.ruleId} className="px-5 py-4 space-y-1">
                          <div className="flex items-center gap-2 text-xs text-[#9E9684]">
                            <SeverityLabel severity={v.severity} />
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{v.ruleId}</span>
                          </div>
                          <div className="text-sm font-medium text-[#F5F1E6]">{v.title}</div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="bg-[#12110F] border border-[#2A261E] rounded-xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#2A261E] bg-[#261414] font-display text-sm font-semibold text-[#F87171]">
                    Newly detected issues ({comparison.newRules.length})
                  </div>
                  {comparison.newRules.length === 0 ? (
                    <p className="p-5 text-sm text-[#9E9684]">No new rule violations introduced.</p>
                  ) : (
                    <ul className="divide-y divide-[#221F18]">
                      {comparison.newRules.map((v) => (
                        <li key={v.ruleId} className="px-5 py-4 space-y-1">
                          <div className="flex items-center gap-2 text-xs text-[#9E9684]">
                            <SeverityLabel severity={v.severity} />
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{v.ruleId}</span>
                          </div>
                          <div className="text-sm font-medium text-[#F5F1E6]">{v.title}</div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
