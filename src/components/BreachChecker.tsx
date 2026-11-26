import React from 'react';
import { GlobeLock, ShieldAlert, ShieldCheck, AlertTriangle, Loader2 } from 'lucide-react';
import type { BreachCheckState } from '../utils/reportBuilder';

interface BreachCheckerProps {
  password: string;
  hashPrefix: string | null;
  breachState: BreachCheckState;
  onRunBreachCheck: () => void;
}

export const BreachChecker: React.FC<BreachCheckerProps> = ({
  password,
  hashPrefix,
  breachState,
  onRunBreachCheck,
}) => {
  const isLoading = breachState.status === 'loading';

  return (
    <section
      id="breach-checker"
      aria-labelledby="breach-heading"
      className="scroll-mt-20 flex flex-col justify-between rounded-xl border border-[#D4AD70]/35 bg-[#17251D] p-6 text-[#F5EBD8] sm:p-7"
    >
      <div>
        <div className="flex items-start justify-between gap-4 border-b border-[#D4AD70]/20 pb-4">
          <div>
            <h2 id="breach-heading" className="font-display text-2xl font-bold text-[#D4AD70]">
              Known Data Breach Checker
            </h2>
            <p className="mt-1 text-xs text-[#F5EBD8]/75">
              Powered by Have I Been Pwned k-anonymity range API. Only the first 5 characters of a
              local SHA-1 hash leave your browser.
            </p>
          </div>
          <GlobeLock className="h-5 w-5 shrink-0 text-[#D4AD70]" aria-hidden="true" />
        </div>

        {/* Local SHA-1 k-anonymity transparency preview */}
        <div className="mt-5 rounded-lg border border-[#D4AD70]/25 bg-[#173D2D]/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[#F5EBD8]/80">Local SHA-1 k-Anonymity Split</span>
            <span className="text-[#D4AD70]">Zero Raw Password Transmission</span>
          </div>

          {password && hashPrefix ? (
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 font-mono-tabular text-sm">
              <div>
                <span className="text-xs text-[#F5EBD8]/65">Sent Prefix (5 chars): </span>
                <strong className="text-[#D4AD70]" data-testid="sha1-prefix">
                  {hashPrefix}
                </strong>
              </div>
              <div>
                <span className="text-xs text-[#F5EBD8]/65">Kept Local (35 chars): </span>
                <span className="text-[#F5EBD8]/75">&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;</span>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-xs text-[#F5EBD8]/60">
              Enter a password in the analyzer above to compute its local 5-character SHA-1 prefix.
            </p>
          )}
        </div>

        {/* Result display */}
        <div className="mt-5" aria-live="polite" data-testid="breach-result">
          {breachState.status === 'idle' && (
            <div className="rounded-lg border border-[#F5EBD8]/15 bg-[#173D2D]/35 p-4 text-sm text-[#F5EBD8]/80">
              {password
                ? 'Ready to verify against the HIBP breached-password corpus. Click below to query the 5-character prefix range.'
                : 'Awaiting password input before a breach lookup can run.'}
            </div>
          )}

          {breachState.status === 'loading' && (
            <div className="flex items-center gap-3 rounded-lg border border-[#D4AD70]/35 bg-[#244B38]/50 p-4 text-sm text-[#F5EBD8]">
              <Loader2 className="h-4.5 w-4.5 animate-spin text-[#D4AD70]" aria-hidden="true" />
              <span>Fetching padded hash range for prefix {hashPrefix} and comparing locally...</span>
            </div>
          )}

          {breachState.status === 'exposed' && (
            <div className="rounded-lg border border-[#A9232B] bg-[#A9232B]/25 p-4 text-[#F5EBD8]">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="h-5 w-5 shrink-0 text-[#ff8b92]" aria-hidden="true" />
                <span className="text-base font-bold text-[#ffcfd2]">
                  Exposed in Known Data Breaches
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#F5EBD8]">
                This password matched an entry in the Have I Been Pwned corpus{' '}
                <strong className="font-mono-tabular text-[#D4AD70]">
                  {breachState.count.toLocaleString()}
                </strong>{' '}
                time{breachState.count === 1 ? '' : 's'}. Attackers actively test leaked passwords
                in credential-stuffing attacks; do not use this password on any account.
              </p>
            </div>
          )}

          {breachState.status === 'safe' && (
            <div className="rounded-lg border border-[#3d8b63] bg-[#244B38]/75 p-4 text-[#F5EBD8]">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#8ce0b3]" aria-hidden="true" />
                <span className="text-base font-bold text-[#c6f5db]">
                  Not Found in Known Breaches
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#F5EBD8]/90">
                No matching SHA-1 suffix appeared in the HIBP breached-password corpus (0 matches).
                Note that absence from known breaches does not guarantee protection against guessing
                if the password is short or predictable.
              </p>
            </div>
          )}

          {breachState.status === 'unavailable' && (
            <div className="rounded-lg border border-[#D4AD70]/55 bg-[#A9232B]/20 p-4 text-[#F5EBD8]">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-5 w-5 shrink-0 text-[#D4AD70]" aria-hidden="true" />
                <span className="text-base font-bold text-[#D4AD70]">
                  Breach Service Unavailable
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#F5EBD8]/90">
                {breachState.message} No breach status was fabricated.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#D4AD70]/20 pt-4">
        <button
          type="button"
          onClick={onRunBreachCheck}
          disabled={!password || isLoading}
          className="inline-flex items-center gap-2 rounded-md bg-[#D4AD70] px-4 py-2.5 text-sm font-semibold text-[#17251D] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#e1be85] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EBD8] cursor-pointer"
        >
          <GlobeLock className="h-4 w-4" aria-hidden="true" />
          <span>
            {isLoading
              ? 'Checking Breach Corpus...'
              : breachState.status === 'unavailable'
                ? 'Retry Breach Check'
                : 'Check Breach Exposure'}
          </span>
        </button>

        <span className="text-xs text-[#F5EBD8]/60">
          Protocol: SHA-1 + 5-char Range Query
        </span>
      </div>
    </section>
  );
};
