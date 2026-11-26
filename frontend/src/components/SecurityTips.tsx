import React from 'react';

const SECURITY_PRACTICES = [
  {
    index: '01',
    title: 'Use Unique Passwords Everywhere',
    description:
      'Credential stuffing attacks replay leaked passwords across banking, email, and social accounts. One unique password per service isolates any single breach.',
  },
  {
    index: '02',
    title: 'Prefer Long Passphrases',
    description:
      'Four or five unrelated random words joined by separators are easier to remember than short cryptic strings while resisting brute-force cracking far longer.',
  },
  {
    index: '03',
    title: 'Rely on a Reputable Password Manager',
    description:
      'Let an audited password manager generate and autofill 20+ character random credentials so you only need to memorize one strong master passphrase.',
  },
  {
    index: '04',
    title: 'Enable Multi-Factor Authentication',
    description:
      'Pair strong passwords with app-based TOTP authenticators or hardware security keys (FIDO2/WebAuthn) to block unauthorized logins even if a password leaks.',
  },
  {
    index: '05',
    title: 'Never Share Passwords Plaintext',
    description:
      'Avoid sending credentials over chat, email, or screenshots. Use secure secret-sharing tools or delegated role permissions whenever team access is needed.',
  },
  {
    index: '06',
    title: 'Rotate Credentials When Compromise Is Suspected',
    description:
      'Change affected passwords immediately after a breach notification, suspicious login alert, or phishing incident, and revoke active sessions.',
  },
];

export const SecurityTips: React.FC = () => {
  return (
    <section
      id="best-practices"
      aria-labelledby="tips-heading"
      className="scroll-mt-20 border-t border-[#D4AD70]/25 pt-10"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AD70]">
          Cybersecurity Habits
        </p>
        <h2 id="tips-heading" className="font-display mt-2 text-3xl font-bold text-[#F5EBD8]">
          Essential Password Security Practices
        </h2>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {SECURITY_PRACTICES.map((tip) => (
          <article
            key={tip.index}
            className="rounded-xl border border-[#D4AD70]/25 bg-[#17251D]/85 p-6"
          >
            <p className="font-mono-tabular text-xs font-semibold text-[#D4AD70]">
              {tip.index}.
            </p>
            <h3 className="mt-2 text-base font-semibold text-[#F5EBD8]">{tip.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#F5EBD8]/75">
              {tip.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
};
