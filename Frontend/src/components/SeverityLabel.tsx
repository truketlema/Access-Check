import { AlertCircle, AlertTriangle, CheckCircle2, Clock, Info, OctagonAlert } from 'lucide-react';
import type { IssueStatus, Severity } from '../types';
import { SEVERITY_META } from '../lib/scoring';

interface SeverityLabelProps {
  severity: Severity;
  className?: string;
}

export function SeverityLabel({ severity, className = '' }: SeverityLabelProps) {
  const meta = SEVERITY_META[severity];

  const Icon =
    severity === 'critical'
      ? OctagonAlert
      : severity === 'serious'
        ? AlertTriangle
        : severity === 'moderate'
          ? AlertCircle
          : Info;

  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap ${meta.textClass} ${className}`}>
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

export function IssueStatusLabel({ status }: { status: IssueStatus }) {
  if (status === 'fixed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4ADE80] whitespace-nowrap">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Marked fixed</span>
      </span>
    );
  }
  if (status === 'review') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F2CE63] whitespace-nowrap">
        <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Needs review</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C9C1AF] whitespace-nowrap">
      <span>Open</span>
    </span>
  );
}

export function ScoreValue({ score, size = 'md' }: { score: number; size?: 'sm' | 'md' | 'lg' }) {
  const colorClass =
    score >= 90
      ? 'text-[#4ADE80]'
      : score >= 75
        ? 'text-[#ECC963]'
        : score >= 55
          ? 'text-[#FB923C]'
          : 'text-[#F87171]';

  const sizeClass =
    size === 'lg'
      ? 'text-4xl font-bold tracking-tight'
      : size === 'sm'
        ? 'text-base font-semibold'
        : 'text-2xl font-bold tracking-tight';

  return (
    <span className={`font-mono tabular-nums ${sizeClass} ${colorClass}`}>
      {score}
      <span className="text-[#9E9684] font-normal text-[0.62em]">/100</span>
    </span>
  );
}
