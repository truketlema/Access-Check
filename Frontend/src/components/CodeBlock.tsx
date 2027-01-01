import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  label: string;
  code: string;
  tone?: 'neutral' | 'before' | 'after';
}

export function CodeBlock({ label, code, tone = 'neutral' }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const labelColor =
    tone === 'before'
      ? 'text-[#F87171]'
      : tone === 'after'
        ? 'text-[#4ADE80]'
        : 'text-[#ECC963]';

  return (
    <div className="border border-[#2A261E] rounded-lg overflow-hidden bg-[#070706]">
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 bg-[#15130F] border-b border-[#2A261E]">
        <span className={`text-xs font-semibold ${labelColor}`}>{label}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C9C1AF] hover:text-[#ECC963] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label={`Copy ${label} code`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
              <span className="text-[#4ADE80]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm leading-relaxed text-[#F5F1E6] font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}
