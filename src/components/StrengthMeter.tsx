import React from 'react';
import { ShieldAlert, ShieldCheck, ShieldHalf, Shield } from 'lucide-react';
import type { StrengthClassification } from '../utils/passwordAnalysis';

interface StrengthMeterProps {
  score: number;
  classification: StrengthClassification;
  crackTimeDisplay: string;
  isEmpty: boolean;
  disclaimer: string;
}

function getStrengthTheme(classification: StrengthClassification) {
  switch (classification) {
    case 'Very Weak':
      return {
        barColor: 'bg-[#A9232B]',
        textColor: 'text-[#A9232B]',
        Icon: ShieldAlert,
      };
    case 'Weak':
      return {
        barColor: 'bg-[#B8323A]',
        textColor: 'text-[#A9232B]',
        Icon: ShieldAlert,
      };
    case 'Medium':
      return {
        barColor: 'bg-[#9E6B1E]',
        textColor: 'text-[#7A5111]',
        Icon: ShieldHalf,
      };
    case 'Strong':
      return {
        barColor: 'bg-[#244B38]',
        textColor: 'text-[#1E563B]',
        Icon: ShieldCheck,
      };
    case 'Very Strong':
      return {
        barColor: 'bg-[#173D2D]',
        textColor: 'text-[#173D2D]',
        Icon: ShieldCheck,
      };
    case 'Awaiting Input':
    default:
      return {
        barColor: 'bg-[#173D2D]/25',
        textColor: 'text-[#17251D]/70',
        Icon: Shield,
      };
  }
}

export const StrengthMeter: React.FC<StrengthMeterProps> = ({
  score,
  classification,
  crackTimeDisplay,
  isEmpty,
  disclaimer,
}) => {
  const { barColor, textColor, Icon } = getStrengthTheme(classification);
  const clampedScore = Math.min(100, Math.max(0, score));

  return (
    <div className="space-y-3" aria-live="polite">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex items-center gap-2">
          <Icon className={`h-5 w-5 ${textColor}`} aria-hidden="true" />
          <span className="text-sm font-medium text-[#17251D]/75">Strength Rating:</span>
          <span className={`text-base font-bold ${textColor}`} data-testid="strength-classification">
            {classification}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#17251D]">
          <span className="whitespace-nowrap">
            Score:{' '}
            <strong className="font-mono-tabular text-base font-bold" data-testid="strength-score">
              {clampedScore}
            </strong>
            <span className="font-mono-tabular text-[#17251D]/65"> / 100</span>
          </span>
          <span className="hidden sm:inline text-[#17251D]/40" aria-hidden="true">
            |
          </span>
          <span className="whitespace-nowrap">
            Est. Offline Crack Time:{' '}
            <strong className="font-mono-tabular font-semibold" data-testid="crack-time">
              {isEmpty ? '—' : crackTimeDisplay}
            </strong>
          </span>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label="Password strength score"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clampedScore}
        className="h-2.5 w-full overflow-hidden rounded-full bg-[#173D2D]/15"
      >
        <div
          className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-out ${barColor}`}
          style={{ transform: `scaleX(${clampedScore / 100})` }}
        />
      </div>

      <p className="text-xs leading-relaxed text-[#17251D]/75">{disclaimer}</p>
    </div>
  );
};
