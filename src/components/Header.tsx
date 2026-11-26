import React from 'react';
import { Download } from 'lucide-react';

interface HeaderProps {
  onNavigateToReport: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavigateToReport }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#D4AD70]/25 bg-[#17251D]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <a
          href="#top"
          className="font-display text-2xl font-bold tracking-wide text-[#D4AD70] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AD70]"
        >
          SecurePass
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#F5EBD8]/85"
        >
          <a
            href="#analyzer"
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#D4AD70] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AD70]"
          >
            Analyzer
          </a>
          <a
            href="#generator"
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#D4AD70] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AD70]"
          >
            Generator
          </a>
          <a
            href="#breach-checker"
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#D4AD70] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AD70]"
          >
            Breach Check
          </a>
          <a
            href="#best-practices"
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#D4AD70] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AD70]"
          >
            Best Practices
          </a>
        </nav>

        <button
          type="button"
          onClick={onNavigateToReport}
          className="inline-flex items-center gap-2 rounded-md bg-[#D4AD70] px-4 py-2 text-xs font-semibold text-[#17251D] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#e1be85] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EBD8] cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Security Report</span>
        </button>
      </div>
    </header>
  );
};
