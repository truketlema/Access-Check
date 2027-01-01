import type { ScoreBreakdown, Severity, Violation } from '../types';

export const SEVERITY_WEIGHTS: Record<Severity, number> = {
  critical: 12,
  serious: 7,
  moderate: 4,
  minor: 1.5,
};

export const SEVERITY_ORDER: Record<Severity, number> = {
  critical: 0,
  serious: 1,
  moderate: 2,
  minor: 3,
};

export const SEVERITY_META: Record<
  Severity,
  {
    label: string;
    shortDescription: string;
    textClass: string;
    bgClass: string;
    borderClass: string;
    hex: string;
  }
> = {
  critical: {
    label: 'Critical',
    shortDescription: 'Prevents core content or controls from being used.',
    textClass: 'text-[#F87171]',
    bgClass: 'bg-[#2A1414]',
    borderClass: 'border-[#5C2323]',
    hex: '#EF4444',
  },
  serious: {
    label: 'Serious',
    shortDescription: 'Creates significant barriers for people with disabilities.',
    textClass: 'text-[#FB923C]',
    bgClass: 'bg-[#291A0F]',
    borderClass: 'border-[#5E3619]',
    hex: '#F97316',
  },
  moderate: {
    label: 'Moderate',
    shortDescription: 'Slows navigation or makes page structure harder to interpret.',
    textClass: 'text-[#F2CE63]',
    bgClass: 'bg-[#241E0D]',
    borderClass: 'border-[#574518]',
    hex: '#D4AF37',
  },
  minor: {
    label: 'Minor',
    shortDescription: 'Smaller usability refinements and structural best practices.',
    textClass: 'text-[#C9C1AF]',
    bgClass: 'bg-[#1B1915]',
    borderClass: 'border-[#3A352A]',
    hex: '#A89F8D',
  },
};

/**
 * Simplified, documented scoring formula (FR-08).
 * This score is a relative automated testing indicator and NOT an official WCAG compliance score.
 */
export function calculateScoreBreakdown(
  violations: Violation[],
  passedChecks = 42,
  incompleteChecks = 3
): ScoreBreakdown {
  let criticalPenalty = 0;
  let seriousPenalty = 0;
  let moderatePenalty = 0;
  let minorPenalty = 0;

  for (const v of violations) {
    if (v.status === 'fixed') continue;
    const nodeFactor = Math.min(2.2, 1 + Math.max(0, v.nodes.length - 1) * 0.25);
    const penalty = SEVERITY_WEIGHTS[v.severity] * nodeFactor;
    if (v.severity === 'critical') criticalPenalty += penalty;
    if (v.severity === 'serious') seriousPenalty += penalty;
    if (v.severity === 'moderate') moderatePenalty += penalty;
    if (v.severity === 'minor') minorPenalty += penalty;
  }

  const totalPenalty = criticalPenalty + seriousPenalty + moderatePenalty + minorPenalty;
  const rawScore = Math.max(0, Math.min(100, Math.round(100 - totalPenalty)));

  return {
    score: rawScore,
    criticalPenalty: Math.round(criticalPenalty * 10) / 10,
    seriousPenalty: Math.round(seriousPenalty * 10) / 10,
    moderatePenalty: Math.round(moderatePenalty * 10) / 10,
    minorPenalty: Math.round(minorPenalty * 10) / 10,
    passedChecks,
    incompleteChecks,
  };
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return 'Strong baseline';
  if (score >= 75) return 'Moderate gaps';
  if (score >= 55) return 'Needs attention';
  return 'High barrier risk';
}

export function countViolationsBySeverity(violations: Violation[]) {
  const counts = {
    total: 0,
    critical: 0,
    serious: 0,
    moderate: 0,
    minor: 0,
    nodes: 0,
  };

  for (const v of violations) {
    counts.total += 1;
    counts[v.severity] += 1;
    counts.nodes += v.nodes.length;
  }

  return counts;
}

export function sortViolationsBySeverity(violations: Violation[]): Violation[] {
  return [...violations].sort((a, b) => {
    const diff = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
    if (diff !== 0) return diff;
    return b.nodes.length - a.nodes.length;
  });
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
