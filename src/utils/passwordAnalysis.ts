import zxcvbn from 'zxcvbn';

export type StrengthClassification =
  | 'Awaiting Input'
  | 'Very Weak'
  | 'Weak'
  | 'Medium'
  | 'Strong'
  | 'Very Strong';

export interface ChecklistItem {
  id: string;
  label: string;
  passed: boolean;
  whyItMatters: string;
  detail: string;
}

export interface PasswordAnalysisResult {
  isEmpty: boolean;
  score: number; // 0 to 100
  zxcvbnScore: number; // 0 to 4
  classification: StrengthClassification;
  crackTimeDisplay: string;
  guessesLog10: number;
  length: number;
  checklist: ChecklistItem[];
  passedCount: number;
  totalChecks: number;
  weaknesses: string[];
  recommendations: string[];
  disclaimer: string;
}

const MINIMUM_RECOMMENDED_LENGTH = 12;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function classifyScore(score: number): StrengthClassification {
  if (score < 20) return 'Very Weak';
  if (score < 40) return 'Weak';
  if (score < 65) return 'Medium';
  if (score < 85) return 'Strong';
  return 'Very Strong';
}

export function analyzePassword(password: string): PasswordAnalysisResult {
  const disclaimer =
    'This score is a local cryptographic strength estimate powered by zxcvbn, not a guarantee of immunity against targeted or social-engineering attacks.';

  if (!password) {
    return {
      isEmpty: true,
      score: 0,
      zxcvbnScore: 0,
      classification: 'Awaiting Input',
      crackTimeDisplay: '—',
      guessesLog10: 0,
      length: 0,
      checklist: [
        {
          id: 'min-length',
          label: `At least ${MINIMUM_RECOMMENDED_LENGTH} characters`,
          passed: false,
          whyItMatters:
            'Short passwords have a small search space and can be brute-forced quickly offline.',
          detail: 'Enter a password to evaluate length.',
        },
        {
          id: 'uppercase',
          label: 'Contains uppercase letters (A-Z)',
          passed: false,
          whyItMatters:
            'Mixing letter cases expands the effective character set per position.',
          detail: 'Pending input.',
        },
        {
          id: 'lowercase',
          label: 'Contains lowercase letters (a-z)',
          passed: false,
          whyItMatters:
            'Combining lowercase with other character classes prevents single-set guessing.',
          detail: 'Pending input.',
        },
        {
          id: 'numbers',
          label: 'Contains numeric characters (0-9)',
          passed: false,
          whyItMatters:
            'Digits distributed unpredictably increase resistance against word-only cracking rules.',
          detail: 'Pending input.',
        },
        {
          id: 'special',
          label: 'Contains special characters (!@#$...)',
          passed: false,
          whyItMatters:
            'Symbols significantly broaden per-character entropy when placed unpredictably.',
          detail: 'Pending input.',
        },
        {
          id: 'no-repeats',
          label: 'Avoids repeated character sequences',
          passed: false,
          whyItMatters:
            'Repeated characters like "aaa" or "1111" add length without real unpredictability.',
          detail: 'Pending input.',
        },
        {
          id: 'not-common',
          label: 'Not a common or leaked-style password',
          passed: false,
          whyItMatters:
            'Attackers test top leaked password lists first, cracking common choices in milliseconds.',
          detail: 'Pending input.',
        },
        {
          id: 'no-sequences',
          label: 'Avoids predictable keyboard or sequential patterns',
          passed: false,
          whyItMatters:
            'Patterns like "12345", "abcdef", or "qwerty" are prioritized by automated cracking tools.',
          detail: 'Pending input.',
        },
        {
          id: 'no-dict-dominance',
          label: 'Resistant to single dictionary word guessing',
          passed: false,
          whyItMatters:
            'Dictionary attacks rapidly test common words and simple substitutions like "@" for "a".',
          detail: 'Pending input.',
        },
      ],
      passedCount: 0,
      totalChecks: 9,
      weaknesses: [],
      recommendations: [],
      disclaimer,
    };
  }

  // Evaluate locally via zxcvbn (cap extremely long inputs cleanly to avoid sluggishness)
  const boundedInput = password.slice(0, 128);
  const zx = zxcvbn(boundedInput);

  const length = password.length;
  const hasMinLength = length >= MINIMUM_RECOMMENDED_LENGTH;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  const hasTripleRepeatRegex = /(.)\1{2,}/.test(password);
  const zxMatches = zx.sequence ?? [];
  const hasRepeatMatch = zxMatches.some((m) => m.pattern === 'repeat');
  const noRepeats = !hasTripleRepeatRegex && !hasRepeatMatch;

  const lowerPwd = password.toLowerCase();
  const keyboardWalks = ['qwerty', 'qwert', 'asdfgh', 'asdf', 'zxcvbn', 'zxcv', '1234567890'];
  const hasKeyboardWalk = keyboardWalks.some((walk) => lowerPwd.includes(walk));

  let hasAlphaNumericRun = false;
  for (let i = 0; i <= lowerPwd.length - 4; i++) {
    const c0 = lowerPwd.charCodeAt(i);
    const c1 = lowerPwd.charCodeAt(i + 1);
    const c2 = lowerPwd.charCodeAt(i + 2);
    const c3 = lowerPwd.charCodeAt(i + 3);
    const isAlphaOrDigit = (c: number) =>
      (c >= 48 && c <= 57) || (c >= 97 && c <= 122);
    if (isAlphaOrDigit(c0) && isAlphaOrDigit(c1) && isAlphaOrDigit(c2) && isAlphaOrDigit(c3)) {
      const diff1 = c1 - c0;
      if ((diff1 === 1 || diff1 === -1) && c2 - c1 === diff1 && c3 - c2 === diff1) {
        hasAlphaNumericRun = true;
        break;
      }
    }
  }

  const hasSequenceMatch =
    hasKeyboardWalk ||
    hasAlphaNumericRun ||
    zxMatches.some(
      (m) => m.pattern === 'sequence' || m.pattern === 'spatial' || m.pattern === 'date'
    );
  const noSequences = !hasSequenceMatch;

  const dictMatches = zxMatches.filter((m) => m.pattern === 'dictionary');
  const commonDictMatch = dictMatches.some(
    (m) => typeof m.rank === 'number' && m.rank <= 5000
  );
  const coversMostOfPassword = dictMatches.some(
    (m) => m.token.length >= Math.max(4, Math.floor(length * 0.6))
  );

  // Common password check: low zxcvbn score paired with dictionary hit or very common rank covering password
  const notCommon =
    !(zx.score <= 1 && dictMatches.length > 0) &&
    !(commonDictMatch && coversMostOfPassword);

  // Dictionary dominance check: fails if a single dictionary word (or minor l33t/year suffix) dominates and zxcvbn score < 3
  const noDictDominance = !(
    dictMatches.length > 0 &&
    coversMostOfPassword &&
    zx.score < 3
  );

  // Compute 0-100 score grounded primarily in zxcvbn's logarithmic guess space (guesses_log10)
  // Typical zxcvbn guesses_log10 ranges:
  // <= 3: trivial (< 1,000 guesses) -> 0-15
  // 4-6: weak -> 16-38
  // 7-9: medium -> 40-64
  // 10-12: strong -> 66-84
  // 13+: very strong -> 85-100
  const logGuesses = Number.isFinite(zx.guesses_log10) ? zx.guesses_log10 : 0;
  let computedScore = Math.round(clamp((logGuesses / 14.5) * 100, 2, 100));

  // Ensure alignment with zxcvbn's 0-4 tier boundaries so short/common/repetitive passwords never score high
  if (zx.score === 0) {
    computedScore = Math.min(computedScore, 19);
  } else if (zx.score === 1) {
    computedScore = clamp(computedScore, 18, 39);
  } else if (zx.score === 2) {
    computedScore = clamp(computedScore, 40, 64);
  } else if (zx.score === 3) {
    computedScore = clamp(computedScore, 65, 84);
  } else if (zx.score === 4) {
    // Minor structural deduction only if missing multiple diversity traits and shorter than 16
    const diversityCount = [hasUpper, hasLower, hasDigit, hasSpecial].filter(Boolean).length;
    if (length < 14 && diversityCount < 3) {
      computedScore = clamp(computedScore, 78, 88);
    } else {
      computedScore = clamp(computedScore, 85, 100);
    }
  }

  const classification = classifyScore(computedScore);
  const crackTimeDisplay = String(
    zx.crack_times_display?.offline_slow_hashing_1e4_per_second ?? 'Unknown'
  );

  const checklist: ChecklistItem[] = [
    {
      id: 'min-length',
      label: `Minimum ${MINIMUM_RECOMMENDED_LENGTH} characters`,
      passed: hasMinLength,
      whyItMatters:
        'Short passwords are vulnerable to rapid brute-force and GPU-accelerated guessing.',
      detail: hasMinLength
        ? `Length is ${length} characters (meets 12+ character baseline).`
        : `Currently ${length} character${length === 1 ? '' : 's'}; add ${MINIMUM_RECOMMENDED_LENGTH - length} more.`,
    },
    {
      id: 'uppercase',
      label: 'Uppercase letters (A-Z)',
      passed: hasUpper,
      whyItMatters:
        'Including uppercase characters expands the character pool when mixed unpredictably.',
      detail: hasUpper
        ? 'Contains uppercase characters.'
        : 'No uppercase letters detected.',
    },
    {
      id: 'lowercase',
      label: 'Lowercase letters (a-z)',
      passed: hasLower,
      whyItMatters:
        'Lowercase characters complement symbols and digits to diversify character distribution.',
      detail: hasLower
        ? 'Contains lowercase characters.'
        : 'No lowercase letters detected.',
    },
    {
      id: 'numbers',
      label: 'Numeric characters (0-9)',
      passed: hasDigit,
      whyItMatters:
        'Digits placed away from predictable trailing years increase cracking difficulty.',
      detail: hasDigit
        ? 'Contains numeric digits.'
        : 'No numeric digits detected.',
    },
    {
      id: 'special',
      label: 'Special characters (!@#$...)',
      passed: hasSpecial,
      whyItMatters:
        'Punctuation and symbols sharply raise per-character entropy against dictionary rules.',
      detail: hasSpecial
        ? 'Contains special symbols.'
        : 'No special symbols detected.',
    },
    {
      id: 'no-repeats',
      label: 'No repeated character sequences',
      passed: noRepeats,
      whyItMatters:
        'Repeating characters (e.g., "aaa" or "1111") inflate length without adding real randomness.',
      detail: noRepeats
        ? 'No repeating character runs detected.'
        : 'Repeated characters reduce effective entropy.',
    },
    {
      id: 'not-common',
      label: 'Not a common password',
      passed: notCommon,
      whyItMatters:
        'Common passwords appear in credential-stuffing dictionaries tested within seconds.',
      detail: notCommon
        ? 'Not matched as a top common password.'
        : 'Resembles a frequently used or breached password.',
    },
    {
      id: 'no-sequences',
      label: 'No predictable sequences or keyboard walks',
      passed: noSequences,
      whyItMatters:
        'Patterns such as "1234", "abcd", "qwerty", or dates are trivial for crackers to enumerate.',
      detail: noSequences
        ? 'No sequential, keyboard-walk, or date patterns detected.'
        : 'Contains a predictable sequence, keyboard walk, or date pattern.',
    },
    {
      id: 'no-dict-dominance',
      label: 'Resistant to single-word dictionary attacks',
      passed: noDictDominance,
      whyItMatters:
        'Single dictionary words—even with basic substitutions—are easily guessed by rule-based tools.',
      detail: noDictDominance
        ? 'Not dominated by a single predictable dictionary word.'
        : 'Built largely around a single common dictionary word.',
    },
  ];

  const passedCount = checklist.filter((item) => item.passed).length;

  // Build specific detected weaknesses
  const weaknesses: string[] = [];
  if (zx.feedback?.warning) {
    weaknesses.push(zx.feedback.warning);
  }
  if (!hasMinLength) {
    weaknesses.push(
      `Password length (${length}) is below the 12-character minimum security baseline.`
    );
  }
  if (!noRepeats) {
    weaknesses.push('Contains repeated character sequences that lower unpredictability.');
  }
  if (!noSequences) {
    weaknesses.push(
      'Contains predictable sequential numbers, alphabetical runs, dates, or keyboard walks.'
    );
  }
  if (!notCommon) {
    weaknesses.push('Closely matches a common password frequently targeted in automated attacks.');
  }
  if (!noDictDominance && !zx.feedback?.warning) {
    weaknesses.push('Relies heavily on a recognizable dictionary word.');
  }

  const missingClasses: string[] = [];
  if (!hasUpper) missingClasses.push('uppercase letters');
  if (!hasLower) missingClasses.push('lowercase letters');
  if (!hasDigit) missingClasses.push('numbers');
  if (!hasSpecial) missingClasses.push('special characters');
  if (missingClasses.length > 0) {
    weaknesses.push(`Missing ${missingClasses.join(', ')}.`);
  }

  // Deduplicate weaknesses while preserving order
  const uniqueWeaknesses = Array.from(new Set(weaknesses));

  // Build intelligent, context-aware recommendations tailored strictly to what failed
  const recommendations: string[] = [];

  if (!hasMinLength) {
    recommendations.push(
      length < 8
        ? 'Increase length immediately to at least 12–16 characters, or switch to a 4-word random passphrase.'
        : `Extend your password to at least 12–16 characters (currently ${length}) to exponentially raise offline crack cost.`
    );
  }

  if (!notCommon || !noDictDominance) {
    recommendations.push(
      'Replace common words or phrases with 4–5 unrelated random words separated by symbols, or generate a high-entropy random string.'
    );
  }

  if (!noSequences) {
    recommendations.push(
      'Remove predictable patterns such as "1234", "abcd", keyboard walks ("qwerty"), or calendar years/dates.'
    );
  }

  if (!noRepeats) {
    recommendations.push(
      'Eliminate consecutive repeated characters (e.g., "aaa" or "000") and vary character positions.'
    );
  }

  if (!hasUpper || !hasLower) {
    recommendations.push(
      !hasUpper && hasLower
        ? 'Mix in uppercase letters unpredictably—avoid capitalizing only the very first character.'
        : !hasLower && hasUpper
          ? 'Include lowercase letters alongside uppercase characters to broaden the character space.'
          : 'Combine both uppercase and lowercase letters.'
    );
  }

  if (!hasDigit) {
    recommendations.push(
      'Insert numeric digits in non-obvious middle positions rather than appending "1" or a birth year at the end.'
    );
  }

  if (!hasSpecial) {
    recommendations.push(
      'Add special characters (such as !, %, &, #, or -) between words or segments instead of predictable end punctuation.'
    );
  }

  if (zx.feedback?.suggestions?.length) {
    for (const suggestion of zx.feedback.suggestions) {
      if (!recommendations.includes(suggestion)) {
        recommendations.push(suggestion);
      }
    }
  }

  // Only when the password is already Strong / Very Strong with minimal/no flaws, give high-assurance operational habits
  if (recommendations.length === 0 || (computedScore >= 85 && recommendations.length <= 1)) {
    recommendations.push(
      'Keep this credential strictly unique to a single account—never reuse it across different services.'
    );
    recommendations.push(
      'Verify breach exposure below via k-anonymity and pair this account with Multi-Factor Authentication (MFA).'
    );
  } else {
    recommendations.push(
      'Ensure this password is never reused across multiple accounts and store unique credentials in a trusted password manager.'
    );
  }

  return {
    isEmpty: false,
    score: computedScore,
    zxcvbnScore: zx.score,
    classification,
    crackTimeDisplay,
    guessesLog10: Number(logGuesses.toFixed(2)),
    length,
    checklist,
    passedCount,
    totalChecks: checklist.length,
    weaknesses: uniqueWeaknesses,
    recommendations: Array.from(new Set(recommendations)),
    disclaimer,
  };
}
