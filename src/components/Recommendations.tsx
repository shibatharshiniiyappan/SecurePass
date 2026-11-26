import React from 'react';
import { Lightbulb, AlertCircle, CheckCircle2 } from 'lucide-react';

interface RecommendationsProps {
  isEmpty: boolean;
  weaknesses: string[];
  recommendations: string[];
  classification: string;
}

export const Recommendations: React.FC<RecommendationsProps> = ({
  isEmpty,
  weaknesses,
  recommendations,
  classification,
}) => {
  return (
    <section
      aria-labelledby="recommendations-heading"
      className="flex flex-col rounded-xl border border-[#D4AD70]/45 bg-[#F5EBD8] p-6 text-[#17251D] sm:p-7"
    >
      <div className="border-b border-[#173D2D]/15 pb-4">
        <h2 id="recommendations-heading" className="font-display text-2xl font-bold text-[#173D2D]">
          Intelligent Recommendations
        </h2>
        <p className="mt-1 text-xs text-[#17251D]/75">
          Tailored exclusively to the structural findings of your current input.
        </p>
      </div>

      {isEmpty ? (
        <div className="flex flex-1 flex-col justify-center py-8 text-center">
          <Lightbulb className="mx-auto h-7 w-7 text-[#173D2D]/45" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-[#173D2D]">
            Enter a password above to receive tailored guidance
          </p>
          <p className="mt-1 text-xs text-[#17251D]/70">
            Detected weaknesses and specific remediation steps will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-6" data-testid="recommendations-content">
          <div>
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#173D2D]/80">
              {weaknesses.length > 0 ? (
                <AlertCircle className="h-4 w-4 text-[#A9232B]" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-[#1E6B47]" aria-hidden="true" />
              )}
              <span>Detected Weaknesses</span>
            </h3>

            {weaknesses.length > 0 ? (
              <ul className="mt-2.5 space-y-2 border-t border-[#173D2D]/12 pt-2.5">
                {weaknesses.map((item) => (
                  <li key={item} className="text-sm leading-relaxed text-[#A9232B]">
                    &bull; {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2.5 border-t border-[#173D2D]/12 pt-2.5 text-sm text-[#1E563B]">
                No major structural weaknesses detected ({classification} rating).
              </p>
            )}
          </div>

          <div className="border-t border-[#173D2D]/15 pt-5">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#173D2D]/80">
              <Lightbulb className="h-4 w-4 text-[#9E6B1E]" aria-hidden="true" />
              <span>Recommended Actions</span>
            </h3>
            <ul className="mt-3 space-y-2.5" data-testid="recommendations-list">
              {recommendations.map((rec, index) => (
                <li
                  key={rec}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#17251D]"
                >
                  <span className="font-mono-tabular mt-0.5 text-xs font-bold text-[#173D2D]/60">
                    {String(index + 1).padStart(2, '0')}.
                  </span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
};
