import React, { Suspense, lazy } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ShieldCheck } from 'lucide-react';

const CyberSecurityScene3D = lazy(
  () => import('./hero3d/CyberSecurityScene3D')
);

const SceneFallbackBackdrop: React.FC = () => (
  <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-[#D4AD70]/30 bg-[#112A1F]">
    <img
      src="/assets/aistudio/Emerald_Cybersecurity_Shield_Network_742b05fb.png"
      alt="SecurePass 3D cybersecurity shield environment preview"
      className="h-full w-full object-cover opacity-80"
    />
  </div>
);

export const HeroSection: React.FC = () => {
  const handleAnalyzeScroll = () => {
    const el = document.getElementById('analyzer');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#D4AD70]/25 bg-[#173D2D] px-4 py-10 sm:px-6 lg:py-14"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Exact requested SecurePass hero typography & CTA */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5"
        >
          <p className="font-display text-4xl font-bold tracking-tight text-[#D4AD70] sm:text-5xl">
            SecurePass
          </p>

          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-[#F5EBD8] sm:text-4xl lg:text-[2.6rem] text-balance">
            Your Passwords. Your Security. Your Control.
          </h1>

          <p className="mt-4 max-w-lg text-base leading-relaxed text-[#F5EBD8]/88 sm:text-lg">
            Protect your digital identity, one password at a time.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleAnalyzeScroll}
              className="inline-flex items-center gap-2.5 rounded-md bg-[#D4AD70] px-6 py-3 text-sm font-semibold text-[#17251D] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#e1be85] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EBD8] cursor-pointer"
            >
              <span>Analyze Password</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 border-t border-[#D4AD70]/25 pt-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[#D4AD70]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Local zxcvbn analysis &middot; Zero storage &middot; k-Anonymity breach check</span>
            </div>
          </div>
        </motion.div>

        {/* Right: Interactive 3D Cybersecurity Environment */}
        <div className="h-[360px] w-full sm:h-[440px] lg:col-span-7 lg:h-[500px]">
          <Suspense fallback={<SceneFallbackBackdrop />}>
            <CyberSecurityScene3D />
          </Suspense>
        </div>
      </div>
    </section>
  );
};
