# SecurePass — Smart Password Strength & Security Analyzer

SecurePass is a privacy-first cybersecurity web application built as part of the **Thiranex Cybersecurity Internship**. It evaluates password strength locally in the browser, flags structural weaknesses, recommends targeted improvements, generates cryptographically secure passwords, verifies known breach exposure using the Have I Been Pwned (HIBP) k-anonymity protocol, and exports sanitized security assessment reports.

---

## Project Objectives

- Evaluate user-entered passwords using realistic crack-resistance estimation (`zxcvbn`) rather than naive length or symbol rules alone.
- Identify specific security weaknesses (common passwords, repeated characters, keyboard walks, predictable sequences, dictionary dominance).
- Generate actionable, context-aware recommendations tailored to the evaluated password.
- Generate high-entropy credentials using cryptographically secure randomness (Web Crypto CSPRNG).
- Check known breach exposure without ever transmitting the password or its full cryptographic hash.
- Provide downloadable security assessment reports that exclude all secret material.

---

## Technology Stack

### Frontend
- **React 19** + **Vite** + **Tailwind CSS**
- **Lucide React** icons
- **zxcvbn** for local password strength estimation
- **Web Crypto API** (`crypto.getRandomValues` and `crypto.subtle.digest('SHA-1', ...)`)

### Backend
- **Python 3 / Flask** REST API (`backend/app.py` and `backend/services/breach_checker.py`) for local VS Code deployment
- **Node.js / Express** (`server.ts`) integrated with Vite middleware for single-port full-stack preview and hosting

---

## Key Features

1. **Password Strength Analyzer**: Real-time 0–100 strength score, 5-tier classification (*Very Weak* to *Very Strong*), offline crack-time estimate, show/hide toggle, clear button, and explicit estimate disclaimer.
2. **Smart Security Checklist**: Evaluates 9 security criteria and explains why each failed check matters.
3. **Intelligent Recommendations**: Dynamically adjusts remediation advice strictly based on detected issues.
4. **Secure Password Generator**: Adjustable length (8–64), character class toggles, bias-free Web Crypto CSPRNG, clipboard copy, and one-click inspection in the analyzer without automatic persistence.
5. **Known Data Breach Checker**: Computes SHA-1 locally, sends only the 5-character hex prefix to `/api/breach-range/<prefix>`, requests HIBP `Add-Padding: true`, and compares the remaining 35-character suffix locally in the browser.
6. **Downloadable Security Assessment Report**: Exports sanitized `.txt` and `.json` reports containing assessment metadata, checklist status, weaknesses, recommendations, and breach status—never the password or hash.
7. **Essential Password Safety Practices**: Curated guidance on passphrases, password managers, MFA, and credential hygiene.

---

## Architecture

```
Browser (React + zxcvbn + Web Crypto)
  ├── Local Strength Analysis & Checklist (100% client-side)
  ├── Local CSPRNG Password Generation (100% client-side)
  ├── Local SHA-1 Digest -> Prefix (5 chars) + Suffix (35 chars, kept local)
  └── GET /api/breach-range/<5-char-prefix>
         │
         ▼
Backend Proxy (Flask backend/app.py OR Express server.ts)
  ├── Strict 5-hex-char validation (/^[0-9A-F]{5}$/)
  ├── Zero logging or persistence
  └── GET https://api.pwnedpasswords.com/range/<prefix> (Add-Padding: true)
```

---

## Project Structure

```
securepass/
├── backend/
│   ├── app.py                     # Flask REST API (/api/health, /api/breach-range/<prefix>)
│   ├── requirements.txt           # Flask, flask-cors, requests
│   └── services/
│       └── breach_checker.py      # HIBP k-anonymity range service
├── src/
│   ├── components/                # Modular UI components (Header, Hero, Analyzer, etc.)
│   ├── utils/                     # Pure decoupled analysis, Web Crypto, and report logic + unit tests
│   ├── App.tsx                    # Main application state & k-anonymity orchestration
│   └── index.css                  # Minimal Luxury Forest/Emerald/Gold/Cream design tokens
├── server.ts                      # Express + Vite integrated full-stack server
├── package.json
└── README.md
```

---

## Running the Application in VS Code

### Option A: Single-Command Full-Stack Mode (Node + Express + Vite)

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Option B: Separate Python Flask Backend + React Frontend (Internship Architecture)

1. **Terminal 1 — Start the Python Flask Backend (`http://127.0.0.1:5000`)**:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # On Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

2. **Terminal 2 — Start the React Vite Frontend (`http://localhost:5173`)**:

```bash
VITE_API_BASE_URL=http://127.0.0.1:5000 npx vite --port=5173
```

*(On Windows PowerShell: `$env:VITE_API_BASE_URL="http://127.0.0.1:5000"; npx vite --port=5173`)*

---

## Testing Instructions

Run the automated pure-logic unit tests (covering short passwords, lowercase-only, predictable sequences, repeated characters, passphrases, CSPRNG generation, SHA-1 k-anonymity splitting/matching, and report sanitization):

```bash
npx --yes tsx --test src/utils/*.test.ts
```

For manual demonstration in the UI, use only dummy values (never real personal passwords), such as:
- `pass12` (Very Weak / short)
- `onlylowercase` (lowercase only)
- `abcd1234qwerty` (predictable sequence & keyboard walk)
- `aaaaaaaaaaaa` (repeated characters)
- `password123` (known breached test string via HIBP)
- `velvet-cypress-lantern-94!` (strong multi-word passphrase)

---

## Security & Privacy Considerations

- **Zero Storage & Zero Logging**: Passwords live strictly in React component state and are cleared on demand. Neither the frontend nor the backend logs or persists passwords.
- **k-Anonymity**: Only the first 5 characters of a SHA-1 digest leave the browser; suffix comparison runs locally.
- **Honest Availability**: If the HIBP range service cannot be reached, SecurePass reports an honest *Breach Service Unavailable* state rather than inventing safe or compromised results.
- **Sanitized Reports**: Exported `.txt` and `.json` files never include the evaluated password or its SHA-1 hash.

---

## Future Improvements

- Passphrase Diceware wordlist generator alongside random character generation.
- Exportable PDF assessment summary via client-side print stylesheet.
- Enterprise password policy customization presets (NIST SP 800-63B alignment).
