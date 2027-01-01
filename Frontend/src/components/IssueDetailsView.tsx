import { ArrowLeft, ExternalLink } from 'lucide-react';
import { getRuleById } from '../data/rulesLibrary';
import type { IssueStatus, ScanRecord, Violation } from '../types';
import { CodeBlock } from './CodeBlock';
import { SeverityLabel } from './SeverityLabel';

interface IssueDetailsViewProps {
  scan: ScanRecord;
  violation: Violation;
  onStatusChange: (status: IssueStatus) => void;
  onBack: () => void;
}

export function IssueDetailsView({
  scan,
  violation,
  onStatusChange,
  onBack,
}: IssueDetailsViewProps) {
  const rule = getRuleById(violation.ruleId);

  return (
    <div className="max-w-4xl space-y-8 animate-rise-1">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#C9C1AF] hover:text-[#ECC963] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to {scan.domain} results</span>
        </button>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#9E9684] mb-2">
          <SeverityLabel severity={violation.severity} />
          <span aria-hidden="true" className="text-[#4A4333]">
            ·
          </span>
          <span className="font-mono text-[#C9C1AF]">
            WCAG {rule.wcagCriterion} — {rule.wcagTitle} (Level {rule.wcagLevel})
          </span>
          <span aria-hidden="true" className="text-[#4A4333]">
            ·
          </span>
          <span className="font-mono">{rule.ruleId}</span>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F1E6]">
          {violation.title}
        </h1>
      </div>

      <section
        aria-label="Issue triage status"
        className="atelier-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="text-sm font-medium text-[#F5F1E6]">Review status</div>
          <div className="text-xs text-[#9E9684]">
            Marking an issue fixed updates this scan score locally for planning.
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#1A1813] border border-[#2A261E] rounded-md shrink-0">
          {([
            { id: 'open', label: 'Open' },
            { id: 'review', label: 'Needs review' },
            { id: 'fixed', label: 'Marked fixed' },
          ] as Array<{ id: IssueStatus; label: string }>).map((option) => {
            const active = violation.status === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onStatusChange(option.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#D4AF37] text-[#090909] font-semibold'
                    : 'text-[#C9C1AF] hover:text-[#F5F1E6]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="atelier-card rounded-2xl p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#F5F1E6]">What the issue is</h2>
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#C9C1AF]">
            {rule.whatItIs}
          </p>
        </div>

        <div className="border-t border-[#2A261E] pt-6">
          <h2 className="font-display text-xl font-semibold text-[#F5F1E6]">Why it matters</h2>
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#C9C1AF]">
            {rule.whyItMatters}
          </p>
        </div>

        <div className="border-t border-[#2A261E] pt-6">
          <h2 className="font-display text-xl font-semibold text-[#F5F1E6]">Who may be affected</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#C9C1AF] list-disc pl-5">
            {rule.whoIsAffected.map((group) => (
              <li key={group}>{group}</li>
            ))}
          </ul>
        </div>

        <div className="border-t border-[#2A261E] pt-6 flex flex-wrap gap-6 text-sm font-medium">
          <a
            href={rule.wcagUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[#ECC963] hover:text-[#F5DC86] hover:underline underline-offset-4"
          >
            <span>W3C Understanding WCAG {rule.wcagCriterion}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={rule.axeRuleUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[#ECC963] hover:text-[#F5DC86] hover:underline underline-offset-4"
          >
            <span>axe-core rule documentation</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="bg-[#12110F] border border-[#2A261E] rounded-xl p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#F5F1E6]">
            Recommended solution
          </h2>
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#C9C1AF]">
            {rule.solutionSummary}
          </p>
          <ol className="mt-4 space-y-2 text-sm text-[#C9C1AF] list-decimal pl-5">
            {rule.recommendedSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          <CodeBlock label="Before (problematic example)" code={rule.beforeHtml} tone="before" />
          <CodeBlock label="After (recommended example)" code={rule.afterHtml} tone="after" />
        </div>
      </section>

      <section className="bg-[#12110F] border border-[#2A261E] rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-[#F5F1E6]">
            Affected page elements
          </h2>
          <span className="font-mono tabular-nums text-xs text-[#ECC963]">
            {violation.nodes.length} element{violation.nodes.length === 1 ? '' : 's'} flagged
          </span>
        </div>

        <div className="divide-y divide-[#2A261E] border-t border-[#2A261E]">
          {violation.nodes.map((node, idx) => (
            <div key={node.id} className="py-5 space-y-3">
              <div className="text-xs font-medium text-[#9E9684]">
                Element {idx + 1} · Selector:{' '}
                <code className="font-mono text-[#ECC963]">{node.target}</code>
              </div>
              <CodeBlock label="Detected HTML snippet" code={node.htmlSnippet} />
              <p className="text-sm text-[#C9C1AF]">{node.failureSummary}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
