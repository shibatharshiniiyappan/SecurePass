import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-14 border-t border-[#D4AD70]/25 bg-[#17251D] px-4 py-8 text-[#F5EBD8]/80 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-xl font-bold text-[#D4AD70]">SecurePass</p>
          <p className="mt-1 text-xs text-[#F5EBD8]/70">
            Smart Password Strength &amp; Security Analyzer &middot; Thiranex Cybersecurity
            Internship Project
          </p>
        </div>

        <p className="text-xs text-[#F5EBD8]/65">
          Zero persistence &middot; Local zxcvbn &amp; Web Crypto analysis &middot; Privacy-first
          k-anonymity breach verification
        </p>
      </div>
    </footer>
  );
};
