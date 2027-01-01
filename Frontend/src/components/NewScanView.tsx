import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Lock, ScanSearch } from 'lucide-react';
import type { ScanRecord, WcagLevel } from '../types';
import { createApiScan } from '../lib/api';
import { validateScanUrl } from '../lib/urlValidation';

interface NewScanViewProps {
  defaultWcagTarget: WcagLevel;
  prefillUrl?: string;
  autoStart?: boolean;
  onScanComplete: (scan: ScanRecord) => void;
  onClearPrefill?: () => void;
}

const SCAN_STAGES = [
  'Validating URL format and checking network safety rules',
  'Launching headless browser viewport and loading page content',
  'Running axe-core automated accessibility rules',
  'Mapping violations to WCAG criteria and generating explanations',
];

const QUICK_EXAMPLES = [
  'https://civic-library.org',
  'https://nordic-transit.example/departures',
  'https://freshmarket-web.example',
  'https://open-docs.example/getting-started',
];

export function NewScanView({
  defaultWcagTarget,
  prefillUrl = '',
  autoStart = false,
  onScanComplete,
  onClearPrefill,
}: NewScanViewProps) {
  const [urlInput, setUrlInput] = useState(prefillUrl);
  const [wcagTarget, setWcagTarget] = useState<WcagLevel>(defaultWcagTarget);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);

  const runScan = async (targetUrl: string) => {
    const validation = validateScanUrl(targetUrl);
    if (!validation.valid || !validation.normalizedUrl) {
      setError(validation.error ?? 'Please enter a valid public URL.');
      return;
    }

    setError(null);
    setIsScanning(true);
    setStageIndex(0);

    const normalized = validation.normalizedUrl;

    const timers = [
      window.setTimeout(() => setStageIndex(1), 500),
      window.setTimeout(() => setStageIndex(2), 1150),
      window.setTimeout(() => setStageIndex(3), 1800),
    ];

    try {
      const record = await createApiScan(normalized, wcagTarget);
      timers.forEach((timer) => window.clearTimeout(timer));
      setStageIndex(SCAN_STAGES.length - 1);
      setIsScanning(false);
      onScanComplete(record);
    } catch (err) {
      timers.forEach((timer) => window.clearTimeout(timer));
      setIsScanning(false);
      setError(err instanceof Error ? err.message : 'Unable to complete the scan.');
    }
  };

  useEffect(() => {
    if (prefillUrl) {
      setUrlInput(prefillUrl);
      if (autoStart) {
        onClearPrefill?.();
        void runScan(prefillUrl);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillUrl, autoStart]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void runScan(urlInput);
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8 animate-rise-1">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F1E6]">
          New Accessibility Scan
        </h1>
        <p className="mt-2 text-sm text-[#C9C1AF] leading-relaxed">
          Submit a single publicly accessible page URL to inspect automated accessibility issues,
          severity classifications, and actionable remediation code.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="atelier-card rounded-2xl p-6 sm:p-8 space-y-6"
      >
        <div>
          <label htmlFor="scan-url-input" className="block text-sm font-medium text-[#F5F1E6] mb-2">
            Website URL
          </label>
          <input
            id="scan-url-input"
            type="url"
            disabled={isScanning}
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              if (error) setError(null);
            }}
            placeholder="https://example.org"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'scan-url-error' : 'scan-url-help'}
            className="w-full min-h-12 px-4 rounded-md border border-[#3A3427] bg-[#0B0A08] text-[#F5F1E6] placeholder:text-[#7D7666] text-sm focus:border-[#ECC963] disabled:opacity-60"
          />
          {error ? (
            <p
              id="scan-url-error"
              role="alert"
              className="mt-2 text-sm font-medium text-[#F87171] flex items-start gap-1.5"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </p>
          ) : (
            <p id="scan-url-help" className="mt-2 text-xs text-[#9E9684]">
              Try entering <code className="font-mono text-[#C9C1AF]">http://localhost:8080</code>{' '}
              or <code className="font-mono text-[#C9C1AF]">http://192.168.1.1</code> to verify SSRF
              rejection.
            </p>
          )}
        </div>

        <div>
          <span className="block text-xs font-medium text-[#C9C1AF] mb-2">Sample URLs</span>
          <div className="flex flex-wrap gap-2">
            {QUICK_EXAMPLES.map((sample) => (
              <button
                key={sample}
                type="button"
                disabled={isScanning}
                onClick={() => {
                  setUrlInput(sample);
                  setError(null);
                }}
                className="px-3 py-1.5 text-xs font-mono text-[#C9C1AF] bg-[#1A1813] border border-[#2A261E] hover:border-[#D4AF37]/50 hover:text-[#ECC963] rounded-md transition-colors cursor-pointer disabled:opacity-50"
              >
                {sample.replace('https://', '')}
              </button>
            ))}
          </div>
        </div>

        <fieldset disabled={isScanning}>
          <legend className="text-sm font-medium text-[#F5F1E6] mb-2">
            WCAG evaluation target
          </legend>
          <div className="grid grid-cols-3 gap-3 max-w-md">
            {(['A', 'AA', 'AAA'] as WcagLevel[]).map((level) => {
              const selected = wcagTarget === level;
              return (
                <label
                  key={level}
                  className={`min-h-11 px-4 rounded-md border flex items-center justify-center text-sm font-medium cursor-pointer transition-colors ${
                    selected
                      ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#ECC963]'
                      : 'border-[#3A3427] bg-[#0B0A08] text-[#C9C1AF] hover:border-[#D4AF37]/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="wcag-level"
                    value={level}
                    checked={selected}
                    onChange={() => setWcagTarget(level)}
                    className="sr-only"
                  />
                  <span>Level {level}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={isScanning}
            className="gold-button-luxe min-h-12 px-6 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isScanning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Scanning page…</span>
              </>
            ) : (
              <>
                <ScanSearch className="h-4 w-4" aria-hidden="true" />
                <span>Start Accessibility Scan</span>
              </>
            )}
          </button>
          <span className="text-xs text-[#9E9684]">
            Single-page scan mode (multi-page crawling deferred per SRS)
          </span>
        </div>
      </form>

      {isScanning && (
        <section
          aria-live="polite"
          aria-label="Scan progress"
          className="bg-[#12110F] border border-[#D4AF37]/35 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-[#F5F1E6]">
              Audit in progress for {urlInput}
            </h2>
            <span className="font-mono tabular-nums text-xs text-[#ECC963]">
              Step {stageIndex + 1} of {SCAN_STAGES.length}
            </span>
          </div>

          <div className="h-2.5 w-full bg-[#1E1C16] rounded-full overflow-hidden">
            <div
              className="relative h-full bg-gradient-to-r from-[#B38B22] via-[#D4AF37] to-[#F2CE63] transition-all duration-300 overflow-hidden progress-sheen"
              style={{ width: `${((stageIndex + 1) / SCAN_STAGES.length) * 100}%` }}
            />
          </div>

          <ol className="space-y-2.5 pt-1">
            {SCAN_STAGES.map((stage, idx) => {
              const done = idx < stageIndex;
              const active = idx === stageIndex;
              return (
                <li key={stage} className="flex items-center gap-2.5 text-sm">
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-[#4ADE80] shrink-0" aria-hidden="true" />
                  ) : active ? (
                    <Loader2 className="h-4 w-4 text-[#ECC963] animate-spin shrink-0" aria-hidden="true" />
                  ) : (
                    <span
                      className="h-4 w-4 rounded-full border border-[#3A3427] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={
                      done
                        ? 'text-[#C9C1AF]'
                        : active
                          ? 'font-medium text-[#F5F1E6]'
                          : 'text-[#7D7666]'
                    }
                  >
                    {stage}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <aside className="p-5 rounded-xl border border-[#2A261E] bg-[#12110F] flex items-start gap-3">
        <Lock className="h-5 w-5 text-[#ECC963] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-sm text-[#C9C1AF] leading-relaxed space-y-1">
          <p className="font-medium text-[#F5F1E6]">URL safety and scan execution</p>
          <p>
            The API and isolated browser worker validate public HTTP/HTTPS destinations and block
            private, loopback, link-local, and internal addresses to reduce SSRF risk. Scans use
            Playwright and axe-core against the submitted public page.
          </p>
        </div>
      </aside>
    </div>
  );
}
