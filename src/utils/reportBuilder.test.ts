import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzePassword } from './passwordAnalysis';
import { buildSanitizedReport, formatReportAsText } from './reportBuilder';

test('buildSanitizedReport and formatReportAsText include required metadata and never leak password or hash', () => {
  const secretDummy = 'Z9!uncommonTestPass#42';
  const analysis = analyzePassword(secretDummy);
  const payload = buildSanitizedReport(
    analysis,
    { status: 'safe', checkedAt: '2026-11-26T10:00:00.000Z' },
    '2026-11-26T10:00:00.000Z'
  );

  assert.equal(payload.application, 'SecurePass — Smart Password Security Analyzer');
  assert.equal(payload.assessmentDate, '2026-11-26T10:00:00.000Z');
  assert.equal(payload.securityChecklist.length, 9);

  const textReport = formatReportAsText(payload);
  assert.ok(textReport.includes('SECURITY ASSESSMENT REPORT'));
  assert.ok(textReport.includes('Not found in known HIBP breach corpus'));
  assert.equal(textReport.includes(secretDummy), false);

  const jsonReport = JSON.stringify(payload);
  assert.equal(jsonReport.includes(secretDummy), false);
});
