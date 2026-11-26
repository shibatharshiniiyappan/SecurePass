/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PasswordAnalyzer } from './components/PasswordAnalyzer';
import { SecurityChecklist } from './components/SecurityChecklist';
import { Recommendations } from './components/Recommendations';
import { PasswordGenerator } from './components/PasswordGenerator';
import { BreachChecker } from './components/BreachChecker';
import { SecurityReport } from './components/SecurityReport';
import { SecurityTips } from './components/SecurityTips';
import { Footer } from './components/Footer';
import { analyzePassword } from './utils/passwordAnalysis';
import { parseHibpRangeResponse, sha1HexUpper } from './utils/cryptoUtils';
import type { BreachCheckState } from './utils/reportBuilder';

interface LocalHashSplit {
  prefix: string;
  suffix: string;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/$/, '') ?? '';

export default function App() {
  const [password, setPassword] = useState('');
  const [localHash, setLocalHash] = useState<LocalHashSplit | null>(null);
  const [breachState, setBreachState] = useState<BreachCheckState>({ status: 'idle' });

  const analysis = useMemo(() => analyzePassword(password), [password]);

  useEffect(() => {
    let cancelled = false;
    setBreachState({ status: 'idle' });

    if (!password) {
      setLocalHash(null);
      return;
    }

    sha1HexUpper(password)
      .then((digest) => {
        if (!cancelled) {
          setLocalHash({
            prefix: digest.slice(0, 5),
            suffix: digest.slice(5),
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLocalHash(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [password]);

  const handleClear = () => {
    setPassword('');
    setLocalHash(null);
    setBreachState({ status: 'idle' });
  };

  const handleUseGeneratedPassword = (generated: string) => {
    setPassword(generated);
    const el = document.getElementById('analyzer');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleNavigateToReport = () => {
    const el = document.getElementById('security-report');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleRunBreachCheck = async () => {
    if (!password) return;

    setBreachState({ status: 'loading' });

    try {
      let split: LocalHashSplit;
      if (localHash) {
        split = localHash;
      } else {
        const digest = await sha1HexUpper(password);
        split = {
          prefix: digest.slice(0, 5),
          suffix: digest.slice(5),
        };
      }

      const response = await fetch(`${API_BASE}/api/breach-range/${split.prefix}`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      });

      const payload = (await response.json().catch(() => null)) as {
        rangeText?: string;
        error?: string;
      } | null;

      if (!response.ok || typeof payload?.rangeText !== 'string') {
        setBreachState({
          status: 'unavailable',
          message:
            payload?.error ||
            'The Have I Been Pwned k-anonymity service is currently unreachable.',
        });
        return;
      }

      const match = parseHibpRangeResponse(payload.rangeText, split.suffix);
      const checkedAt = new Date().toISOString();

      if (match.exposed) {
        setBreachState({
          status: 'exposed',
          count: match.count,
          checkedAt,
        });
      } else {
        setBreachState({
          status: 'safe',
          checkedAt,
        });
      }
    } catch {
      setBreachState({
        status: 'unavailable',
        message: 'Network error while contacting the breach verification proxy.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#173D2D] text-[#F5EBD8]">
      <Header onNavigateToReport={handleNavigateToReport} />
      <HeroSection />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <PasswordAnalyzer
          password={password}
          onPasswordChange={setPassword}
          onClear={handleClear}
          analysis={analysis}
          breachState={breachState}
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-stretch">
          <SecurityChecklist
            checklist={analysis.checklist}
            isEmpty={analysis.isEmpty}
            passedCount={analysis.passedCount}
            totalChecks={analysis.totalChecks}
          />
          <Recommendations
            isEmpty={analysis.isEmpty}
            weaknesses={analysis.weaknesses}
            recommendations={analysis.recommendations}
            classification={analysis.classification}
          />
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-stretch">
          <PasswordGenerator onUseGeneratedPassword={handleUseGeneratedPassword} />
          <BreachChecker
            password={password}
            hashPrefix={localHash?.prefix ?? null}
            breachState={breachState}
            onRunBreachCheck={handleRunBreachCheck}
          />
        </div>

        <SecurityReport analysis={analysis} breachState={breachState} />

        <SecurityTips />
      </main>

      <Footer />
    </div>
  );
}
