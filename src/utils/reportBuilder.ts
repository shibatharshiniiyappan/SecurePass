import type { PasswordAnalysisResult } from './passwordAnalysis';

export type BreachCheckState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'safe'; checkedAt: string }
  | { status: 'exposed'; count: number; checkedAt: string }
  | { status: 'unavailable'; message: string };

export interface SanitizedReportPayload {
  application: string;
  assessmentDate: string;
  strengthClassification: string;
  strengthScore: number;
  maxScore: number;
  estimatedCrackTime: string;
  breachCheckStatus: string;
  securityChecklist: Array<{
    check: string;
    status: 'Pass' | 'Warning';
    detail: string;
    whyItMatters: string;
  }>;
  identifiedWeaknesses: string[];
  improvementRecommendations: string[];
  privacyNotice: string;
}

export function formatBreachStatusForReport(breachState: BreachCheckState): string {
  switch (breachState.status) {
    case 'exposed':
      return `Exposed in known breach corpus (${breachState.count.toLocaleString()} occurrence${breachState.count === 1 ? '' : 's'})`;
    case 'safe':
      return 'Not found in known HIBP breach corpus at time of assessment';
    case 'unavailable':
      return `Breach check unavailable (${breachState.message})`;
    case 'loading':
      return 'Breach check in progress at export time';
    case 'idle':
    default:
      return 'Breach check not yet executed';
  }
}

/**
 * Builds a sanitized assessment report payload.
 * By design, this function never accepts a password or hash argument so
 * sensitive credentials can never be written into exported reports.
 */
export function buildSanitizedReport(
  analysis: PasswordAnalysisResult,
  breachState: BreachCheckState,
  assessmentDateIso = new Date().toISOString()
): SanitizedReportPayload {
  return {
    application: 'SecurePass — Smart Password Security Analyzer',
    assessmentDate: assessmentDateIso,
    strengthClassification: analysis.classification,
    strengthScore: analysis.score,
    maxScore: 100,
    estimatedCrackTime: analysis.crackTimeDisplay,
    breachCheckStatus: formatBreachStatusForReport(breachState),
    securityChecklist: analysis.checklist.map((item) => ({
      check: item.label,
      status: item.passed ? 'Pass' : 'Warning',
      detail: item.detail,
      whyItMatters: item.whyItMatters,
    })),
    identifiedWeaknesses:
      analysis.weaknesses.length > 0
        ? analysis.weaknesses
        : ['No major structural weaknesses detected by local heuristics.'],
    improvementRecommendations:
      analysis.recommendations.length > 0
        ? analysis.recommendations
        : ['Maintain password uniqueness across accounts and enable Multi-Factor Authentication.'],
    privacyNotice:
      'Privacy Guarantee: Neither the evaluated password nor any cryptographic hash is recorded in this report.',
  };
}

export function formatReportAsText(payload: SanitizedReportPayload): string {
  const lines: string[] = [
    '====================================================================',
    payload.application.toUpperCase(),
    'SECURITY ASSESSMENT REPORT',
    '====================================================================',
    `Assessment Date      : ${payload.assessmentDate}`,
    `Strength Score       : ${payload.strengthScore} / ${payload.maxScore}`,
    `Classification       : ${payload.strengthClassification}`,
    `Est. Crack Time      : ${payload.estimatedCrackTime}`,
    `Breach Check Status  : ${payload.breachCheckStatus}`,
    '',
    '--------------------------------------------------------------------',
    'SECURITY CHECKLIST RESULTS',
    '--------------------------------------------------------------------',
  ];

  for (const item of payload.securityChecklist) {
    lines.push(`[${item.status.toUpperCase()}] ${item.check}`);
    lines.push(`        Detail: ${item.detail}`);
    if (item.status === 'Warning') {
      lines.push(`        Impact: ${item.whyItMatters}`);
    }
  }

  lines.push('');
  lines.push('--------------------------------------------------------------------');
  lines.push('IDENTIFIED WEAKNESSES');
  lines.push('--------------------------------------------------------------------');
  for (const weakness of payload.identifiedWeaknesses) {
    lines.push(`- ${weakness}`);
  }

  lines.push('');
  lines.push('--------------------------------------------------------------------');
  lines.push('IMPROVEMENT RECOMMENDATIONS');
  lines.push('--------------------------------------------------------------------');
  for (const rec of payload.improvementRecommendations) {
    lines.push(`- ${rec}`);
  }

  lines.push('');
  lines.push('--------------------------------------------------------------------');
  lines.push(payload.privacyNotice);
  lines.push('Note: Strength score is an estimate, not a guarantee of security.');
  lines.push('====================================================================');

  return lines.join('\n');
}
