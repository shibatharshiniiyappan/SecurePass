import React from 'react';
import { CheckCircle2, AlertTriangle, MinusCircle } from 'lucide-react';
import type { ChecklistItem } from '../utils/passwordAnalysis';

interface SecurityChecklistProps {
  checklist: ChecklistItem[];
  isEmpty: boolean;
  passedCount: number;
  totalChecks: number;
}

export const SecurityChecklist: React.FC<SecurityChecklistProps> = ({
  checklist,
  isEmpty,
  passedCount,
  totalChecks,
}) => {
  return (
    <section
      aria-labelledby="checklist-heading"
      className="rounded-xl border border-[#D4AD70]/45 bg-[#F5EBD8] p-6 text-[#17251D] sm:p-7"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#173D2D]/15 pb-4">
        <h2 id="checklist-heading" className="font-display text-2xl font-bold text-[#173D2D]">
          Smart Security Checklist
        </h2>
        <span className="font-mono-tabular text-xs font-semibold text-[#173D2D]/80">
          {isEmpty ? 'Awaiting Input' : `${passedCount} of ${totalChecks} Passed`}
        </span>
      </div>

      <ul className="mt-4 divide-y divide-[#173D2D]/12" data-testid="security-checklist">
        {checklist.map((item) => {
          const statusLabel = isEmpty ? 'Pending' : item.passed ? 'Pass' : 'Warning';

          return (
            <li key={item.id} className="py-3.5 first:pt-1 last:pb-1">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  {isEmpty ? (
                    <MinusCircle
                      className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#173D2D]/40"
                      aria-hidden="true"
                    />
                  ) : item.passed ? (
                    <CheckCircle2
                      className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#1E6B47]"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertTriangle
                      className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#A9232B]"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-[#17251D]">{item.label}</p>
                    <p className="mt-0.5 text-xs text-[#17251D]/75">{item.detail}</p>
                    {!isEmpty && !item.passed && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#A9232B]">
                        Why this matters: {item.whyItMatters}
                      </p>
                    )}
                  </div>
                </div>

                <span
                  className={`text-xs font-bold whitespace-nowrap shrink-0 ${
                    isEmpty
                      ? 'text-[#17251D]/50'
                      : item.passed
                        ? 'text-[#1E6B47]'
                        : 'text-[#A9232B]'
                  }`}
                >
                  {statusLabel}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
