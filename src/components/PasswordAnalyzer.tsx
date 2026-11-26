import React, { useState } from 'react';
import { Eye, EyeOff, RotateCcw, Lock } from 'lucide-react';
import type { PasswordAnalysisResult } from '../utils/passwordAnalysis';
import type { BreachCheckState } from '../utils/reportBuilder';
import { StrengthMeter } from './StrengthMeter';

interface PasswordAnalyzerProps {
  password: string;
  onPasswordChange: (value: string) => void;
  onClear: () => void;
  analysis: PasswordAnalysisResult;
  breachState: BreachCheckState;
}

const SAMPLE_PASSWORDS = [
  { label: 'Sample: Weak', value: 'pass12' },
  { label: 'Sample: Sequence', value: 'abcd1234qwerty' },
  { label: 'Sample: Passphrase', value: 'velvet-cypress-lantern-94!' },
];

export const PasswordAnalyzer: React.FC<PasswordAnalyzerProps> = ({
  password,
  onPasswordChange,
  onClear,
  analysis,
  breachState,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const breachSummaryLabel = (() => {
    switch (breachState.status) {
      case 'exposed':
        return `Exposed (${breachState.count.toLocaleString()})`;
      case 'safe':
        return 'Not Found';
      case 'loading':
        return 'Checking...';
      case 'unavailable':
        return 'Unavailable';
      default:
        return analysis.isEmpty ? 'Awaiting Input' : 'Not Checked';
    }
  })();

  const breachSummaryColor =
    breachState.status === 'exposed'
      ? 'text-[#A9232B]'
      : breachState.status === 'safe'
        ? 'text-[#1E563B]'
        : 'text-[#17251D]';

  return (
    <section
      id="analyzer"
      aria-labelledby="analyzer-heading"
      className="scroll-mt-20 rounded-xl border border-[#D4AD70]/45 bg-[#F5EBD8] p-6 text-[#17251D] sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#173D2D]/15 pb-5">
        <div>
          <h2 id="analyzer-heading" className="font-display text-3xl font-bold text-[#173D2D]">
            Password Strength Analyzer
          </h2>
          <p className="mt-1 text-sm text-[#17251D]/80">
            Real-time local pattern, dictionary, and entropy evaluation. Never use real personal
            passwords when testing demonstrations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {SAMPLE_PASSWORDS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => onPasswordChange(sample.value)}
              className="rounded-md border border-[#173D2D]/25 bg-transparent px-3 py-1.5 text-xs font-medium text-[#173D2D] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#173D2D] hover:bg-[#173D2D]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173D2D] cursor-pointer"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="password-analyzer-input"
            className="block text-sm font-semibold text-[#173D2D]"
          >
            Enter Password to Evaluate
          </label>
          <div className="mt-2 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#173D2D]/55"
                aria-hidden="true"
              />
              <input
                id="password-analyzer-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                placeholder="Type or paste a test password or passphrase..."
                autoComplete="new-password"
                spellCheck={false}
                className="font-mono-tabular w-full rounded-lg border border-[#173D2D]/30 bg-white/80 py-3 pr-12 pl-10 text-base text-[#17251D] placeholder:font-sans placeholder:text-sm placeholder:text-[#17251D]/45 focus:border-[#173D2D] focus:ring-2 focus:ring-[#173D2D]/20 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[#173D2D]/75 transition-colors duration-150 hover:bg-[#173D2D]/10 hover:text-[#173D2D] focus-visible:outline-2 focus-visible:outline-[#173D2D] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={onClear}
              disabled={!password}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#173D2D]/30 px-4 py-3 text-sm font-semibold text-[#173D2D] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#173D2D] hover:text-[#F5EBD8] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173D2D] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Clear Input</span>
            </button>
          </div>
        </div>

        <StrengthMeter
          score={analysis.score}
          classification={analysis.classification}
          crackTimeDisplay={analysis.crackTimeDisplay}
          isEmpty={analysis.isEmpty}
          disclaimer={analysis.disclaimer}
        />

        {/* Assessment Dashboard Executive Strip (flat divider layout, no nested cards) */}
        <div
          aria-label="Security assessment summary"
          className="grid grid-cols-2 gap-4 border-t border-[#173D2D]/15 pt-5 sm:grid-cols-4"
        >
          <div>
            <p className="text-xs font-medium text-[#17251D]/70">Overall Score</p>
            <p className="font-mono-tabular mt-1 text-xl font-bold text-[#173D2D]">
              {analysis.score} / 100
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#17251D]/70">Character Length</p>
            <p className="font-mono-tabular mt-1 text-xl font-bold text-[#173D2D]">
              {analysis.length} chars
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#17251D]/70">Security Checks</p>
            <p className="font-mono-tabular mt-1 text-xl font-bold text-[#173D2D]">
              {analysis.passedCount} / {analysis.totalChecks}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#17251D]/70">Breach Exposure</p>
            <p className={`mt-1 text-base font-bold ${breachSummaryColor}`}>
              {breachSummaryLabel}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
