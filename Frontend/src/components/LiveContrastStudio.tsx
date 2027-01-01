import { useMemo, useState } from 'react';
import { CheckCircle2, OctagonAlert, Sparkles } from 'lucide-react';

function hexToRgb(hex: string): [number, number, number] | null {
  const cleaned = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  return [
    parseInt(cleaned.slice(0, 2), 16),
    parseInt(cleaned.slice(2, 4), 16),
    parseInt(cleaned.slice(4, 6), 16),
  ];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function computeContrast(fgHex: string, bgHex: string): number {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return 1;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const PRESETS = [
  { label: 'Ivory on Obsidian', fg: '#F7F3E8', bg: '#090909' },
  { label: 'Gold on Charcoal', fg: '#E8C55A', bg: '#14130F' },
  { label: 'Muted on Black (Fail)', fg: '#4B463C', bg: '#0E0D0B' },
  { label: 'Obsidian on Gold', fg: '#0A0907', bg: '#D4AF37' },
];

export function LiveContrastStudio() {
  const [fg, setFg] = useState('#E8C55A');
  const [bg, setBg] = useState('#14130F');

  const ratio = useMemo(() => computeContrast(fg, bg), [fg, bg]);
  const passesAA = ratio >= 4.5;
  const passesAAA = ratio >= 7.0;
  const passesLarge = ratio >= 3.0;

  const handleAutoFix = () => {
    const bgRgb = hexToRgb(bg);
    const bgLum = bgRgb ? relativeLuminance(bgRgb) : 0;
    setFg(bgLum > 0.35 ? '#0A0907' : '#F7F3E8');
  };

  return (
    <div className="atelier-card rounded-2xl p-6 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-semibold text-[#F7F3E8]">
            Live Contrast Atelier
          </h3>
          <p className="text-xs text-[#A39A87] mt-0.5">
            Real WCAG 2.2 luminance ratio engine — pick any colors to test instantly
          </p>
        </div>
        <button
          type="button"
          onClick={handleAutoFix}
          className="min-h-9 px-3.5 rounded-md border border-[#D4AF37]/45 bg-[#D4AF37]/10 text-[#F2D479] text-xs font-semibold hover:bg-[#D4AF37]/20 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Auto-fix to AAA</span>
        </button>
      </div>

      {/* Live Preview Stage */}
      <div
        className="rounded-xl border border-[#2A251C] p-6 sm:p-8 transition-colors duration-300 flex flex-col sm:flex-row sm:items-end justify-between gap-6"
        style={{ backgroundColor: bg, color: fg }}
      >
        <div className="space-y-1.5 max-w-md">
          <div className="font-display text-2xl sm:text-3xl font-semibold leading-tight">
            Clarity is the quietest form of luxury.
          </div>
          <p className="text-sm opacity-90">
            Readable copy ensures every visitor navigates your interface effortlessly.
          </p>
        </div>
        <div className="text-left sm:text-right shrink-0">
          <div className="font-mono tabular-nums text-4xl font-bold leading-none">
            {ratio.toFixed(2)}:1
          </div>
          <div className="mt-1 text-xs font-medium opacity-90">
            {passesAAA ? 'WCAG AAA Pass' : passesAA ? 'WCAG AA Pass' : passesLarge ? 'Large Text Only' : 'Fails WCAG'}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3 p-3 rounded-lg border border-[#2A251C] bg-[#0B0A08]">
          <input
            type="color"
            aria-label="Foreground text color"
            value={hexToRgb(fg) ? fg : '#E8C55A'}
            onChange={(e) => setFg(e.target.value.toUpperCase())}
            className="h-9 w-11 rounded border-0 bg-transparent cursor-pointer shrink-0"
          />
          <div className="flex-1 min-w-0">
            <label htmlFor="contrast-fg" className="block text-[11px] font-medium text-[#A39A87]">
              Foreground text
            </label>
            <input
              id="contrast-fg"
              type="text"
              value={fg}
              onChange={(e) => setFg(e.target.value)}
              className="w-full bg-transparent text-sm font-mono text-[#F7F3E8] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-lg border border-[#2A251C] bg-[#0B0A08]">
          <input
            type="color"
            aria-label="Background surface color"
            value={hexToRgb(bg) ? bg : '#14130F'}
            onChange={(e) => setBg(e.target.value.toUpperCase())}
            className="h-9 w-11 rounded border-0 bg-transparent cursor-pointer shrink-0"
          />
          <div className="flex-1 min-w-0">
            <label htmlFor="contrast-bg" className="block text-[11px] font-medium text-[#A39A87]">
              Background surface
            </label>
            <input
              id="contrast-bg"
              type="text"
              value={bg}
              onChange={(e) => setBg(e.target.value)}
              className="w-full bg-transparent text-sm font-mono text-[#F7F3E8] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Swatch Presets + Live Verdict Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-3 border-t border-[#2A251C]">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setFg(preset.fg);
                setBg(preset.bg);
              }}
              className="px-2.5 py-1 text-xs rounded border border-[#332E22] bg-[#16140F] text-[#CCC3B0] hover:border-[#D4AF37]/50 hover:text-[#F2D479] transition-colors cursor-pointer whitespace-nowrap"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs font-medium shrink-0">
          <span className={`inline-flex items-center gap-1 ${passesAA ? 'text-[#4ADE80]' : 'text-[#F87171]'}`}>
            {passesAA ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <OctagonAlert className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>AA {passesAA ? 'Pass' : 'Fail'}</span>
          </span>
          <span className={`inline-flex items-center gap-1 ${passesAAA ? 'text-[#4ADE80]' : 'text-[#A39A87]'}`}>
            {passesAAA ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <OctagonAlert className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>AAA {passesAAA ? 'Pass' : 'Fail'}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
