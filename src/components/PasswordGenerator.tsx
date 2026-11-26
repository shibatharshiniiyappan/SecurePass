import React, { useState } from 'react';
import { RefreshCw, Copy, Check, ArrowUpRight, KeyRound } from 'lucide-react';
import { generateSecurePassword, type GeneratorOptions } from '../utils/cryptoUtils';

interface PasswordGeneratorProps {
  onUseGeneratedPassword: (password: string) => void;
}

export const PasswordGenerator: React.FC<PasswordGeneratorProps> = ({
  onUseGeneratedPassword,
}) => {
  const [options, setOptions] = useState<GeneratorOptions>({
    length: 18,
    uppercase: true,
    lowercase: true,
    numbers: true,
    special: true,
  });

  const [generatedPassword, setGeneratedPassword] = useState<string>(() =>
    generateSecurePassword({
      length: 18,
      uppercase: true,
      lowercase: true,
      numbers: true,
      special: true,
    })
  );

  const [copied, setCopied] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleToggleOption = (key: keyof Omit<GeneratorOptions, 'length'>) => {
    const next = { ...options, [key]: !options[key] };
    const enabledCount = [
      next.uppercase,
      next.lowercase,
      next.numbers,
      next.special,
    ].filter(Boolean).length;

    if (enabledCount === 0) {
      setValidationError('At least one character category must remain enabled.');
      return;
    }

    setValidationError(null);
    setOptions(next);
    setGeneratedPassword(generateSecurePassword(next));
    setCopied(false);
  };

  const handleLengthChange = (newLength: number) => {
    const next = { ...options, length: newLength };
    setValidationError(null);
    setOptions(next);
    setGeneratedPassword(generateSecurePassword(next));
    setCopied(false);
  };

  const handleGenerate = () => {
    try {
      setValidationError(null);
      setGeneratedPassword(generateSecurePassword(options));
      setCopied(false);
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : 'Unable to generate password.'
      );
    }
  };

  const handleCopy = async () => {
    if (!generatedPassword) return;
    try {
      await navigator.clipboard.writeText(generatedPassword);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setValidationError('Clipboard permission unavailable. Please copy manually.');
    }
  };

  const toggleItems: Array<{
    key: keyof Omit<GeneratorOptions, 'length'>;
    label: string;
    sample: string;
  }> = [
    { key: 'uppercase', label: 'Uppercase', sample: 'A–Z' },
    { key: 'lowercase', label: 'Lowercase', sample: 'a–z' },
    { key: 'numbers', label: 'Numbers', sample: '0–9' },
    { key: 'special', label: 'Special Characters', sample: '!@#$' },
  ];

  return (
    <section
      id="generator"
      aria-labelledby="generator-heading"
      className="scroll-mt-20 rounded-xl border border-[#D4AD70]/35 bg-[#17251D] p-6 text-[#F5EBD8] sm:p-7"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#D4AD70]/20 pb-4">
        <div>
          <h2 id="generator-heading" className="font-display text-2xl font-bold text-[#D4AD70]">
            Secure Password Generator
          </h2>
          <p className="mt-1 text-xs text-[#F5EBD8]/75">
            Generated locally via Web Crypto CSPRNG (crypto.getRandomValues). Never saved
            automatically.
          </p>
        </div>
        <KeyRound className="h-5 w-5 shrink-0 text-[#D4AD70]" aria-hidden="true" />
      </div>

      <div className="mt-5 space-y-5">
        {/* Generated password display */}
        <div className="rounded-lg border border-[#D4AD70]/35 bg-[#173D2D] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <output
              aria-label="Generated password"
              data-testid="generated-password"
              className="font-mono-tabular block break-all text-base font-medium tracking-wide text-[#F5EBD8] select-all"
            >
              {generatedPassword}
            </output>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy generated password"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D4AD70]/45 px-3 py-2 text-xs font-semibold text-[#F5EBD8] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#D4AD70] hover:text-[#17251D] focus-visible:outline-2 focus-visible:outline-[#D4AD70] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#D4AD70]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Length slider */}
        <div>
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="generator-length" className="font-medium text-[#F5EBD8]">
              Password Length
            </label>
            <span
              className="font-mono-tabular text-sm font-bold text-[#D4AD70]"
              data-testid="generator-length-value"
            >
              {options.length} characters
            </span>
          </div>
          <input
            id="generator-length"
            type="range"
            min={8}
            max={64}
            value={options.length}
            onChange={(e) => handleLengthChange(Number(e.target.value))}
            className="sp-slider mt-2.5 w-full"
          />
          <div className="mt-1 flex justify-between text-[11px] font-mono-tabular text-[#F5EBD8]/55">
            <span>8</span>
            <span>16</span>
            <span>32</span>
            <span>48</span>
            <span>64</span>
          </div>
        </div>

        {/* Character toggles */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {toggleItems.map((item) => {
            const checked = options[item.key];
            return (
              <label
                key={item.key}
                className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm transition-colors duration-150 cursor-pointer ${
                  checked
                    ? 'border-[#D4AD70]/50 bg-[#244B38]/60 text-[#F5EBD8]'
                    : 'border-[#F5EBD8]/15 bg-transparent text-[#F5EBD8]/65'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleToggleOption(item.key)}
                    className="h-4 w-4 accent-[#D4AD70] cursor-pointer"
                  />
                  <span className="font-medium">{item.label}</span>
                </span>
                <span className="font-mono-tabular text-xs text-[#D4AD70]">{item.sample}</span>
              </label>
            );
          })}
        </div>

        {validationError && (
          <p role="alert" className="text-xs font-medium text-[#F5EBD8] bg-[#A9232B] rounded-md px-3 py-2">
            {validationError}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 rounded-md bg-[#D4AD70] px-4 py-2.5 text-sm font-semibold text-[#17251D] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#e1be85] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EBD8] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Generate Password</span>
          </button>

          <button
            type="button"
            onClick={() => onUseGeneratedPassword(generatedPassword)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D4AD70]/45 px-4 py-2.5 text-sm font-medium text-[#F5EBD8] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#D4AD70] hover:bg-[#244B38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AD70] cursor-pointer"
          >
            <span>Analyze Generated</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
