'use client';

import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  ExternalLink,
  Github,
  OctagonAlert,
  ShieldCheck,
} from 'lucide-react';
import { validateScanUrl } from '../lib/urlValidation';
import { AnimatedNumber } from './AnimatedNumber';
import { LiveContrastStudio } from './LiveContrastStudio';
import { AccessCheckLogo } from './Logo';
import { ScoreGauge } from './ScoreGauge';
import { SpotlightCard } from './SpotlightCard';

interface LandingPageProps {
  onStartScan: (url: string) => void;
  onOpenDashboard: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  isSignedIn: boolean;
}

const RULE_MARQUEE = [
  'image-alt · WCAG 1.1.1 (A)',
  'color-contrast · WCAG 1.4.3 (AA)',
  'label · WCAG 1.3.1 (A)',
  'button-name · WCAG 4.1.2 (A)',
  'link-name · WCAG 2.4.4 (A)',
  'aria-valid-attr-value · WCAG 4.1.2 (A)',
  'heading-order · WCAG 1.3.1 (A)',
  'html-has-lang · WCAG 3.1.1 (A)',
  'focus-visible · WCAG 2.4.7 (AA)',
  'landmark-one-main · WCAG 1.3.1 (A)',
];

const WORKFLOW_STEPS = [
  {
    index: '01',
    title: 'Submit a public URL',
    description:
      'Enter any http:// or https:// page. AccessCheck validates syntax and rejects private, loopback, or internal hosts before scanning begins.',
  },
  {
    index: '02',
    title: 'Deterministic auditing',
    description:
      'The scanning engine inspects rendered content with axe-core rules available for the selected WCAG target.',
  },
  {
    index: '03',
    title: 'Human explanations',
    description:
      'Every violation translates technical DOM jargon into who is impacted, why it matters, and side-by-side HTML/CSS repair code.',
  },
  {
    index: '04',
    title: 'Reports & regressions',
    description:
      'Export HTML, JSON, or CSV reports, preserve scan history, and compare audits to verify resolved issues and catch new regressions.',
  },
];

const SEVERITY_GUIDE = [
  {
    name: 'Critical',
    weight: '12 pts base',
    accent: 'text-[#F87171]',
    description:
      'Stops core content or controls from working — missing alt text, unlabeled inputs, or invalid ARIA references.',
  },
  {
    name: 'Serious',
    weight: '7 pts base',
    accent: 'text-[#FB923C]',
    description:
      'Creates severe reading or navigation barriers — low contrast, unnamed links, missing lang attribute, or removed focus outlines.',
  },
  {
    name: 'Moderate',
    weight: '4 pts base',
    accent: 'text-[#F2D479]',
    description:
      'Weakens page structure and slows assistive navigation — skipped heading ranks or missing main landmarks.',
  },
  {
    name: 'Minor',
    weight: '1.5 pts base',
    accent: 'text-[#CCC3B0]',
    description:
      'Targeted refinements and region organization improvements that elevate consistency across assistive tools.',
  },
];

interface LabRule {
  id: string;
  tabLabel: string;
  wcag: string;
  beforeScore: number;
  afterScore: number;
  summary: string;
  beforeCode: string;
  afterCode: string;
}

const LAB_RULES: LabRule[] = [
  {
    id: 'contrast',
    tabLabel: 'Color Contrast',
    wcag: 'WCAG 1.4.3 (AA)',
    beforeScore: 72,
    afterScore: 96,
    summary:
      'Muted text over obsidian falls to a 2.1:1 ratio. Lifting the foreground to warm ivory raises readability to 16.4:1.',
    beforeCode: `<p style="color: #4b473f; background: #0e0d0a;">\n  Renew your library membership online.\n</p>`,
    afterCode: `<p style="color: #f7f3e8; background: #0e0d0a;">\n  Renew your library membership online.\n</p>`,
  },
  {
    id: 'label',
    tabLabel: 'Form Labels',
    wcag: 'WCAG 1.3.1 (A)',
    beforeScore: 68,
    afterScore: 95,
    summary:
      'Placeholder text disappears on input. Pairing a visible <label for> with a matching id keeps every form field unambiguous.',
    beforeCode: `<input type="email" placeholder="Email address" />`,
    afterCode: `<label for="member-email">Email address</label>\n<input id="member-email" type="email" />`,
  },
  {
    id: 'button',
    tabLabel: 'Accessible Names',
    wcag: 'WCAG 4.1.2 (A)',
    beforeScore: 64,
    afterScore: 94,
    summary:
      'An icon-only control reads simply as "button". Adding an aria-label reveals its exact purpose to screen reader users.',
    beforeCode: `<button class="icon-btn">\n  <svg>...</svg>\n</button>`,
    afterCode: `<button class="icon-btn" aria-label="Save bookmark">\n  <svg aria-hidden="true">...</svg>\n</button>`,
  },
];

export function LandingPage({
  onStartScan,
  onOpenDashboard,
  onOpenAuth,
  isSignedIn,
}: LandingPageProps) {
  const [urlInput, setUrlInput] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [activeLabId, setActiveLabId] = useState<string>('contrast');
  const [labFixed, setLabFixed] = useState<boolean>(false);

  const activeLab = LAB_RULES.find((r) => r.id === activeLabId) ?? LAB_RULES[0];

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = validateScanUrl(urlInput);
    if (!result.valid || !result.normalizedUrl) {
      setUrlError(result.error ?? 'Enter a valid website URL.');
      return;
    }
    setUrlError(null);
    onStartScan(result.normalizedUrl);
  };

  return (
    <div className="min-h-screen bg-[#070706] text-[#F7F3E8] flex flex-col overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-[#D4AF37] focus:text-[#090806] focus:px-4 focus:py-2 focus:rounded-md focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#070706]/82 backdrop-blur-lg border-b border-[#D4AF37]/15">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-[#F7F3E8] whitespace-nowrap shrink-0"
          >
            <AccessCheckLogo size={32} />
            <span>AccessCheck</span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-sm font-medium text-[#CCC3B0]"
          >
            <a
              href="#live-lab"
              className="hover:text-[#F2D479] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Live Lab
            </a>
            <a
              href="#atelier"
              className="hover:text-[#F2D479] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Contrast
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#F2D479] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Workflow
            </a>
            <a
              href="#scoring"
              className="hover:text-[#F2D479] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Scoring
            </a>
          </nav>

          <button
            type="button"
            onClick={isSignedIn ? onOpenDashboard : () => onOpenAuth('login')}
            className="gold-button-luxe px-4 py-2 text-sm font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSignedIn ? 'Open Dashboard' : 'Sign In'}
          </button>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {/* Obsidian & Animated Gold-Gradient Score Gauges Hero */}
        <section id="top" className="relative min-h-[82vh] gold-grid-backdrop flex flex-col justify-between overflow-hidden">
          {/* Animated Gold-Gradient Score Gauges Backdrop */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-10 -right-14 opacity-30 animate-float-gentle">
              <ScoreGauge score={94} size={280} strokeWidth={10} label="WCAG AA" />
            </div>
            <div className="hidden md:block absolute bottom-24 right-[30%] opacity-22">
              <ScoreGauge score={87} size={184} strokeWidth={8} label="Audit" />
            </div>
            <div className="hidden lg:block absolute top-16 left-[42%] opacity-16">
              <ScoreGauge score={78} size={148} strokeWidth={7} label="Contrast" />
            </div>
            <div className="hidden sm:block absolute bottom-16 left-10 opacity-18">
              <ScoreGauge score={96} size={160} strokeWidth={7} label="Passed" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-[#070706]/35 via-transparent to-[#070706]/80" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto w-full px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <p className="text-sm font-medium text-[#F2D479] tracking-wide mb-5">
                Open-source web accessibility auditing
              </p>

              <h1 className="font-display text-balance font-bold tracking-tight text-[#F7F3E8] leading-[1.06] text-[clamp(2.5rem,4.8vw,4.25rem)]">
                Make the web <span className="gold-text-accent">unmistakably</span>{' '}
                accessible
              </h1>

              <p className="mt-6 text-base lg:text-lg leading-relaxed text-[#D8D0BE] max-w-xl">
                AccessCheck checks public websites for accessibility barriers, explains each finding
                in plain language, and equips your team with copy-ready HTML and CSS fixes.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-10 max-w-xl">
                <label
                  htmlFor="hero-scan-url"
                  className="block text-sm font-medium text-[#F7F3E8] mb-2.5"
                >
                  Run a preview audit on any public URL
                </label>
                <div className="flex flex-col sm:flex-row gap-3 p-1.5 rounded-xl bg-[#0E0D0A]/90 border border-[#D4AF37]/30 backdrop-blur-md shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]">
                  <input
                    id="hero-scan-url"
                    type="url"
                    value={urlInput}
                    onChange={(e) => {
                      setUrlInput(e.target.value);
                      if (urlError) setUrlError(null);
                    }}
                    placeholder="https://civic-library.org"
                    aria-invalid={Boolean(urlError)}
                    aria-describedby={urlError ? 'hero-url-error' : 'hero-url-hint'}
                    className="flex-1 min-h-12 px-4 rounded-lg bg-transparent text-[#F7F3E8] placeholder:text-[#8E8675] text-sm focus:outline-none focus:ring-2 focus:ring-[#F2D479]/60"
                  />
                  <button
                    type="submit"
                    className="group gold-button-luxe min-h-12 px-6 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Scan Website</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
                {urlError ? (
                  <p id="hero-url-error" role="alert" className="mt-2.5 text-sm text-[#F87171] font-medium">
                    {urlError}
                  </p>
                ) : (
                  <p id="hero-url-hint" className="mt-2.5 text-xs text-[#A39A87]">
                    Scans require a signed-in account and the API/scanner services to be running.
                    Private and localhost hosts are rejected.
                  </p>
                )}
              </form>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#CCC3B0]">
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="font-medium text-[#F2D479] hover:text-[#FFF1BE] hover:underline underline-offset-4 cursor-pointer"
                >
                  Sign in to dashboard
                </button>
                <span aria-hidden="true" className="text-[#4F4736]">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="font-medium text-[#F7F3E8] hover:text-[#F2D479] hover:underline underline-offset-4 cursor-pointer"
                >
                  Create free account
                </button>
              </div>
            </motion.div>

            {/* Floating Live Audit Preview Panel */}
            <motion.div
              initial={{ opacity: 0, y: 26, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="animate-float-gentle atelier-card relative rounded-2xl p-6 sm:p-7 backdrop-blur-xl bg-[#0D0C09]/82 overflow-hidden">
                {/* Optical Gold Scan Sweep */}
                <div
                  aria-hidden="true"
                  className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-transparent via-[#F2D479]/14 to-transparent"
                />

                <div className="relative flex items-center justify-between gap-4 pb-5 border-b border-[#2A251C]">
                  <div>
                    <div className="text-xs font-medium text-[#F2D479]">Example report preview</div>
                    <div className="mt-0.5 font-display text-2xl font-semibold text-[#F7F3E8]">
                      civic-library.org
                    </div>
                    <div className="mt-0.5 text-xs text-[#A39A87] font-mono tabular-nums">
                      WCAG 2.2 AA · 49 checks passed
                    </div>
                  </div>
                  <ScoreGauge score={87} size={96} strokeWidth={7} label="Score" />
                </div>

                <div className="relative mt-5 space-y-3">
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#16140F]/80 border border-[#2A251C]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle2 className="h-4 w-4 text-[#4ADE80] shrink-0" aria-hidden="true" />
                      <span className="text-sm text-[#F7F3E8] truncate">Image alternative text</span>
                    </div>
                    <span className="text-xs font-mono text-[#4ADE80] shrink-0">Passed</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#16140F]/80 border border-[#2A251C]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle2 className="h-4 w-4 text-[#4ADE80] shrink-0" aria-hidden="true" />
                      <span className="text-sm text-[#F7F3E8] truncate">Associated form labels</span>
                    </div>
                    <span className="text-xs font-mono text-[#4ADE80] shrink-0">Passed</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#231910]/80 border border-[#6E441A]/60">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <OctagonAlert className="h-4 w-4 text-[#FB923C] shrink-0" aria-hidden="true" />
                      <span className="text-sm text-[#F7F3E8] truncate">Color contrast ratio</span>
                    </div>
                    <span className="text-xs font-mono text-[#FB923C] shrink-0">2 nodes</span>
                  </div>
                </div>

                <div className="relative mt-5 pt-4 border-t border-[#2A251C] flex items-center justify-between text-xs">
                  <span className="text-[#A39A87]">Progress vs baseline scan</span>
                  <span className="font-mono tabular-nums font-semibold text-[#F2D479]">
                    +24 points
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 4-column animated KPI ribbon */}
          <div className="relative z-10 border-t border-[#D4AF37]/15 bg-[#0A0907]/85 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-6 py-7 grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <div className="font-mono text-3xl font-semibold gold-text-accent">
                  <AnimatedNumber value={11} />
                </div>
                <div className="mt-1 text-sm text-[#CCC3B0]">WCAG rule explanations bundled</div>
              </div>
              <div>
                <div className="font-mono text-3xl font-semibold gold-text-accent">
                  <AnimatedNumber value={4} />
                </div>
                <div className="mt-1 text-sm text-[#CCC3B0]">Severity tiers: Critical to Minor</div>
              </div>
              <div>
                <div className="font-mono text-3xl font-semibold gold-text-accent">
                  <AnimatedNumber value={3} />
                </div>
                <div className="mt-1 text-sm text-[#CCC3B0]">Export formats: HTML, JSON, CSV</div>
              </div>
              <div>
                <div className="font-mono text-3xl font-semibold gold-text-accent">AA</div>
                <div className="mt-1 text-sm text-[#CCC3B0]">Built for high-contrast clarity</div>
              </div>
            </div>
          </div>
        </section>

        {/* Continuous Rule Marquee (pause on hover) */}
        <div
          aria-hidden="true"
          className="marquee-wrapper border-b border-[#2A251C] bg-[#0D0C09] py-4 overflow-hidden select-none"
        >
          <div className="animate-marquee flex items-center gap-10 pr-10 text-xs font-mono text-[#A39A87]">
            {[...RULE_MARQUEE, ...RULE_MARQUEE].map((item, idx) => (
              <span key={`${item}-${idx}`} className="inline-flex items-center gap-10 whitespace-nowrap">
                <span className="hover:text-[#F2D479] transition-colors">{item}</span>
                <span className="text-[#D4AF37]/40">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* Interactive Rule Lab */}
        <section id="live-lab" className="relative gold-grid-backdrop overflow-x-clip">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 lg:py-28">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12"
            >
              <div className="max-w-2xl min-w-0">
                <p className="text-sm font-medium text-[#F2D479] mb-2">Interactive rule lab</p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F7F3E8] text-balance leading-[1.12]">
                  See the lift of a <span className="gold-text-accent">single fix</span>
                </h2>
                <p className="mt-3 text-base text-[#CCC3B0] leading-relaxed">
                  Select a violation and apply the recommended repair to feel how automated audits
                  turn cryptic warnings into clear improvements.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Sample accessibility rules"
                className="relative flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#14120E] border border-[#2A251C] self-start max-w-full"
              >
                {LAB_RULES.map((rule) => {
                  const selected = rule.id === activeLabId;
                  return (
                    <button
                      key={rule.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        setActiveLabId(rule.id);
                        setLabFixed(false);
                      }}
                      className={`relative px-3 sm:px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        selected ? 'text-[#090806]' : 'text-[#CCC3B0] hover:text-[#F7F3E8]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="labTabPill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-md gold-button-luxe"
                        />
                      )}
                      <span className="relative z-10">{rule.tabLabel}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch min-w-0">
              <div className="min-w-0 w-full max-w-full lg:col-span-7 atelier-card rounded-2xl p-5 sm:p-8 flex flex-col justify-between gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-b border-[#2A251C] pb-4 min-w-0">
                  <div className="text-sm text-[#CCC3B0] min-w-0">
                    <span className="font-semibold text-[#F7F3E8]">{activeLab.tabLabel}</span>
                    <span aria-hidden="true" className="mx-2 text-[#4F4736]">
                      ·
                    </span>
                    <span className="font-mono text-xs text-[#F2D479]">{activeLab.wcag}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLabFixed((prev) => !prev)}
                    className={`min-h-10 px-4 rounded-md text-xs font-semibold transition-all cursor-pointer max-w-full ${
                      labFixed
                        ? 'border border-[#4ADE80]/45 bg-[#112317] text-[#4ADE80] hover:bg-[#162E1E]'
                        : 'gold-button-luxe'
                    }`}
                  >
                    {labFixed ? 'Revert to Broken Example' : 'Apply Recommended Fix'}
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeLab.id}-${labFixed ? 'fixed' : 'broken'}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-5 min-w-0 w-full"
                  >
                    <div className="rounded-xl border border-[#2A251C] bg-[#0A0907] p-5 sm:p-7 min-h-[148px] flex items-center justify-center min-w-0 overflow-hidden">
                      {activeLab.id === 'contrast' && (
                        <div className="text-center max-w-md space-y-2 min-w-0">
                          <p
                            className={`font-display text-lg sm:text-xl font-medium transition-colors duration-300 ${
                              labFixed ? 'text-[#F7F3E8]' : 'text-[#4B473F]'
                            }`}
                          >
                            Renew your library membership online before Friday to keep access.
                          </p>
                          <p className="text-xs font-mono text-[#A39A87]">
                            {labFixed
                              ? 'Contrast ratio: 16.4:1 (WCAG AAA Pass)'
                              : 'Contrast ratio: 2.1:1 (Fails WCAG AA)'}
                          </p>
                        </div>
                      )}

                      {activeLab.id === 'label' && (
                        <div className="w-full max-w-sm space-y-2 min-w-0">
                          {labFixed && (
                            <label
                              htmlFor="lab-preview-email"
                              className="block text-sm font-medium text-[#F7F3E8]"
                            >
                              Email address
                            </label>
                          )}
                          <input
                            id="lab-preview-email"
                            type="email"
                            readOnly
                            value={labFixed ? 'reader@civic-library.org' : ''}
                            placeholder={labFixed ? undefined : 'Email address'}
                            className="w-full min-h-11 px-3.5 rounded-md border border-[#3A3427] bg-[#14130F] text-sm text-[#F7F3E8] placeholder:text-[#787163]"
                          />
                          <p className="text-xs font-mono text-[#A39A87]">
                            {labFixed
                              ? 'Explicit label remains visible while typing.'
                              : 'Placeholder vanishes on typing — assistive tools lack a stable label.'}
                          </p>
                        </div>
                      )}

                      {activeLab.id === 'button' && (
                        <div className="text-center space-y-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => setLabFixed((prev) => !prev)}
                            aria-label={labFixed ? 'Save bookmark' : undefined}
                            className={`h-12 px-5 rounded-md border inline-flex items-center justify-center gap-2 text-sm font-medium transition-colors cursor-pointer ${
                              labFixed
                                ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F2D479]'
                                : 'border-[#3A3427] bg-[#181611] text-[#CCC3B0]'
                            }`}
                          >
                            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                            {labFixed && <span>Save bookmark</span>}
                          </button>
                          <p className="text-xs font-mono text-[#A39A87]">
                            {labFixed
                              ? 'Screen reader announces: "Save bookmark, button"'
                              : 'Screen reader announces: "button" (no action named)'}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="w-full max-w-full min-w-0 bg-[#060605] border border-[#2A251C] rounded-xl p-4 overflow-x-auto">
                      <div
                        className={`text-xs font-semibold mb-2 ${
                          labFixed ? 'text-[#4ADE80]' : 'text-[#F87171]'
                        }`}
                      >
                        {labFixed ? 'After — accessible markup' : 'Before — detected violation'}
                      </div>
                      <pre className="text-xs sm:text-sm font-mono text-[#F7F3E8] leading-relaxed whitespace-pre-wrap break-words sm:whitespace-pre">
                        <code>{labFixed ? activeLab.afterCode : activeLab.beforeCode}</code>
                      </pre>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <SpotlightCard className="min-w-0 w-full max-w-full lg:col-span-5 rounded-2xl p-5 sm:p-8 flex flex-col items-center justify-between text-center gap-6">
                <div>
                  <div className="text-xs font-medium text-[#A39A87]">Simulated page score</div>
                  <div className="mt-5">
                    <ScoreGauge
                      score={labFixed ? activeLab.afterScore : activeLab.beforeScore}
                      size={168}
                      strokeWidth={11}
                      label={labFixed ? 'Improved' : 'Needs fix'}
                    />
                  </div>
                </div>

                <p className="text-sm text-[#CCC3B0] leading-relaxed max-w-sm">
                  {activeLab.summary}
                </p>

                <div className="w-full pt-5 border-t border-[#2A251C] flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="text-[#A39A87]">Estimated score lift</span>
                  <span className="font-mono tabular-nums font-semibold gold-text-accent">
                    +{activeLab.afterScore - activeLab.beforeScore} points
                  </span>
                </div>
              </SpotlightCard>
            </div>
          </div>
        </section>

        {/* Live Contrast Studio & Code Illustration Split */}
        <section id="atelier" className="bg-[#0C0B08] border-y border-[#2A251C]">
          <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28 grid lg:grid-cols-12 gap-8 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-[#090908] min-h-[340px]"
            >
              <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center pb-20">
                <div className="flex w-full flex-col items-center px-8">
                  <div className="w-full max-w-[310px] aspect-[16/10] rounded-xl border border-[#D4AF37]/35 bg-[#11100D] p-4 shadow-[0_0_60px_rgba(212,175,55,0.08)]">
                    <div className="flex items-center gap-1.5 border-b border-[#2A261E] pb-3">
                      <span className="h-2 w-2 rounded-full bg-[#D4AF37]/80" />
                      <span className="h-2 w-2 rounded-full bg-[#8D7C50]/60" />
                      <span className="h-2 w-2 rounded-full bg-[#514A38]" />
                      <Code2 className="ml-auto h-4 w-4 text-[#D4AF37]" />
                    </div>
                    <div className="mt-5 space-y-2.5 font-mono text-xs">
                      <p className="text-[#8D8678]">
                        <span className="mr-3 text-[#514A38]">01</span>
                        <span className="text-[#D4AF37]">&lt;main&gt;</span>
                      </p>
                      <p className="pl-5 text-[#C9C1AF]">
                        <span className="text-[#8D7C50]">Run</span> accessibility scan
                      </p>
                      <p className="text-[#8D8678]">
                        <span className="mr-3 text-[#514A38]">02</span>
                        <span className="text-[#D4AF37]">&lt;button</span>{' '}
                        <span className="text-[#C9C1AF]">aria-label=</span>
                      </p>
                      <p className="pl-5 text-[#9BBD91]">&quot;Search&quot; /&gt;</p>
                      <p className="text-[#8D8678]">
                        <span className="mr-3 text-[#514A38]">03</span>
                        <span className="text-[#D4AF37]">&lt;/main&gt;</span>
                      </p>
                    </div>
                  </div>
                  <div className="h-8 w-16 bg-gradient-to-b from-[#77705D] to-[#2B281F]" />
                  <div className="h-2 w-32 rounded-full bg-[#77705D]" />
                </div>
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#070706]/92 via-[#070706]/25 to-transparent"
              />
              <div className="absolute bottom-6 left-6 right-6 space-y-2">
                <p className="text-xs font-medium text-[#F2D479]">Code-level insight</p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F7F3E8] leading-tight">
                  Accessibility, made visible
                </h2>
                <p className="text-sm text-[#D8D0BE] leading-relaxed">
                  Every finding connects a real barrier to a clear, actionable fix.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 flex"
            >
              <div className="w-full">
                <LiveContrastStudio />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Workflow Cards with Cursor Spotlight */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl mb-14"
          >
            <p className="text-sm font-medium text-[#F2D479] mb-2">Workflow</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F7F3E8] text-balance leading-[1.12]">
              From a single URL to <span className="gold-text-accent">lasting clarity</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {WORKFLOW_STEPS.map((step, idx) => (
              <motion.div
                key={step.index}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="flex"
              >
                <SpotlightCard className="p-6 flex flex-col w-full">
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#F2D479] mb-5">
                    {step.index}
                  </span>
                  <h3 className="font-display text-xl font-semibold text-[#F7F3E8]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#CCC3B0]">
                    {step.description}
                  </p>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-6">
          <div className="h-px gold-hairline" aria-hidden="true" />
        </div>

        {/* Transparent Scoring Methodology */}
        <section id="scoring" className="max-w-7xl mx-auto px-6 py-20 lg:py-28">
          <div className="grid lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-[#F2D479] mb-2">Scoring methodology</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F7F3E8] text-balance">
                Documented scoring, honestly scoped
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#CCC3B0]">
                Every scan starts at 100 and deducts weighted penalties by severity and affected
                element count.
              </p>
              <div className="mt-6 p-4 rounded-xl border border-[#D4AF37]/30 bg-[#14110A] flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-[#F2D479] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-sm text-[#CCC3B0] leading-relaxed">
                  Scores are <strong className="font-semibold text-[#F7F3E8]">not</strong> official
                  WCAG certifications or legal guarantees. Combine automated audits with manual
                  testing.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap gap-6 text-sm font-medium">
                <a
                  href="https://github.com/dequelabs/axe-core"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#F2D479] hover:text-[#FFF1BE] hover:underline underline-offset-4"
                >
                  <span>axe-core docs</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href="https://www.w3.org/WAI/standards-guidelines/wcag/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#F2D479] hover:text-[#FFF1BE] hover:underline underline-offset-4"
                >
                  <span>W3C WCAG 2.2</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 border-t border-[#2A251C] divide-y divide-[#2A251C]">
              {SEVERITY_GUIDE.map((item) => (
                <div
                  key={item.name}
                  className="py-5 grid sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                >
                  <div className={`sm:col-span-3 font-display text-xl font-semibold ${item.accent}`}>
                    {item.name}
                  </div>
                  <div className="sm:col-span-3 font-mono tabular-nums text-xs text-[#A39A87]">
                    {item.weight}
                  </div>
                  <p className="sm:col-span-6 text-sm text-[#CCC3B0] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing Band */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#211B0D] via-[#120F09] to-[#070706] border-t border-[#D4AF37]/30">
          <div className="max-w-7xl mx-auto px-6 py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F7F3E8] text-balance leading-[1.12]">
                Build an inclusive web, <span className="gold-text-accent">one audit</span> at a time
              </h2>
              <p className="mt-4 text-base text-[#D8D0BE] leading-relaxed">
                Open the full AccessCheck workspace — dashboard trends, simulated audits, issue
                explanations, scan comparisons, and downloadable reports.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={onOpenDashboard}
                className="gold-button-luxe min-h-12 px-7 rounded-lg text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                Open Dashboard
              </button>
              <a
                href="https://github.com/dequelabs/axe-core"
                target="_blank"
                rel="noreferrer"
                className="min-h-12 px-5 rounded-lg border border-[#D4AF37]/45 text-[#F7F3E8] text-sm font-medium hover:bg-[#D4AF37]/10 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Github className="h-4 w-4 text-[#F2D479]" aria-hidden="true" />
                <span>View axe-core</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#070706] border-t border-[#2A251C]">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#A39A87]">
          <div>
            <span className="font-display text-base font-semibold text-[#F7F3E8]">AccessCheck</span>
            <span aria-hidden="true" className="mx-2 text-[#4F4736]">
              ·
            </span>
            <span>Making the Web Accessible to Everyone</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="hover:text-[#F2D479] hover:underline underline-offset-4 cursor-pointer"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hover:text-[#F2D479] hover:underline underline-offset-4 cursor-pointer"
            >
              Sign In
            </button>
            <span>Specification v1.0 · January 2027</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
