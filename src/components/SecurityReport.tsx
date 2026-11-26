import React, { useState } from 'react';
import { FileDown, FileJson, ShieldCheck } from 'lucide-react';
import type { PasswordAnalysisResult } from '../utils/passwordAnalysis';
import {
  buildSanitizedReport,
  formatBreachStatusForReport,
  formatReportAsText,
  type BreachCheckState,
} from '../utils/reportBuilder';

interface SecurityReportProps {
  analysis: PasswordAnalysisResult;
  breachState: BreachCheckState;
}

export const SecurityReport: React.FC<SecurityReportProps> = ({
  analysis,
  breachState,
}) => {
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const triggerDownload = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadText = () => {
    const payload = buildSanitizedReport(analysis, breachState);
    const content = formatReportAsText(payload);
    const dateStamp = payload.assessmentDate.slice(0, 10);
    triggerDownload(`securepass-assessment-${dateStamp}.txt`, content, 'text/plain;charset=utf-8');
    setExportNotice('Downloaded sanitized TXT assessment report.');
  };

  const handleDownloadJson = () => {
    const payload = buildSanitizedReport(analysis, breachState);
    const content = JSON.stringify(payload, null, 2);
    const dateStamp = payload.assessmentDate.slice(0, 10);
    triggerDownload(
      `securepass-assessment-${dateStamp}.json`,
      content,
      'application/json;charset=utf-8'
    );
    setExportNotice('Downloaded sanitized JSON assessment report.');
  };

  return (
    <section
      id="security-report"
      aria-labelledby="report-heading"
      className="scroll-mt-20 rounded-xl border border-[#D4AD70]/45 bg-[#F5EBD8] p-6 text-[#17251D] sm:p-8"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 id="report-heading" className="font-display text-3xl font-bold text-[#173D2D]">
            Security Assessment Report
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#17251D]/80">
            Export a structured evaluation containing strength classification, score, checklist
            outcomes, detected weaknesses, tailored recommendations, and breach-check status.
          </p>

          <div className="mt-4 flex items-center gap-2 text-xs font-medium text-[#1E563B]">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Privacy Verified: Exported reports never include the entered password or its SHA-1
              hash.
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleDownloadText}
            disabled={analysis.isEmpty}
            className="inline-flex items-center gap-2 rounded-md bg-[#173D2D] px-5 py-3 text-sm font-semibold text-[#F5EBD8] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#244B38] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173D2D] cursor-pointer"
          >
            <FileDown className="h-4 w-4 text-[#D4AD70]" aria-hidden="true" />
            <span>Download TXT Report</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            disabled={analysis.isEmpty}
            className="inline-flex items-center gap-2 rounded-md border border-[#173D2D]/35 px-4 py-3 text-sm font-semibold text-[#173D2D] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#173D2D]/10 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173D2D] cursor-pointer"
          >
            <FileJson className="h-4 w-4" aria-hidden="true" />
            <span>Download JSON</span>
          </button>
        </div>
      </div>

      {/* Report preview metadata strip */}
      <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#173D2D]/15 pt-5 sm:grid-cols-4">
        <div>
          <p className="text-xs font-medium text-[#17251D]/70">Classification</p>
          <p className="mt-1 text-sm font-bold text-[#173D2D]">{analysis.classification}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#17251D]/70">Strength Score</p>
          <p className="font-mono-tabular mt-1 text-sm font-bold text-[#173D2D]">
            {analysis.score} / 100
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#17251D]/70">Checks Passed</p>
          <p className="font-mono-tabular mt-1 text-sm font-bold text-[#173D2D]">
            {analysis.passedCount} / {analysis.totalChecks}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#17251D]/70">Breach Status</p>
          <p className="mt-1 text-sm font-bold text-[#173D2D]">
            {formatBreachStatusForReport(breachState)}
          </p>
        </div>
      </div>

      {exportNotice && (
        <p role="status" className="mt-4 text-xs font-semibold text-[#1E563B]">
          {exportNotice}
        </p>
      )}
    </section>
  );
};
