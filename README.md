# SecurePass — Smart Password Strength & Security Analyzer

SecurePass is a privacy-first cybersecurity web application built with **React + Vite + Three.js** on the frontend and **Python + Flask** on the backend. It evaluates password strength locally in the browser, flags structural weaknesses, generates cryptographically random credentials, checks known breach exposure using the Have I Been Pwned (HIBP) k-anonymity protocol, and exports sanitized security assessment reports.

---

## Project Structure

```
SecurePass/
├── frontend/
│   ├── public/
│   │   └── assets/aistudio/          # Static visual fallback asset
│   ├── src/
│   │   ├── components/
│   │   │   ├── hero3d/               # Three.js / React Three Fiber 3D Hero scene
│   │   │   ├── Header.tsx
│   │   │   ├── HeroSection.tsx
│   │   │   ├── PasswordAnalyzer.tsx
│   │   │   ├── StrengthMeter.tsx
│   │   │   ├── SecurityChecklist.tsx
│   │   │   ├── Recommendations.tsx
│   │   │   ├── PasswordGenerator.tsx
│   │   │   ├── BreachChecker.tsx
│   │   │   ├── SecurityReport.tsx
│   │   │   └── SecurityTips.tsx
│   │   ├── utils/                    # Local zxcvbn analysis, Web Crypto, report builder + tests
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── .env.example
│
├── backend/
│   ├── services/
│   │   ├── __init__.py
│   │   └── breach_checker.py         # HIBP k-anonymity 5-char prefix range service
│   ├── app.py                        # Flask REST API (/api/health, /api/breach-range/<prefix>)
│   ├── config.py                     # Environment-based Flask & CORS config
│   ├── requirements.txt              # Flask, flask-cors, requests, gunicorn, python-dotenv
│   └── .env.example
│
├── .env.example
├── .gitignore
├── package.json                      # Workspace convenience scripts
└── README.md
```

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Motion, Three.js, React Three Fiber (`@react-three/fiber`), `@react-three/drei`, `zxcvbn`, Web Crypto API
- **Backend**: Python 3.11+, Flask, Flask-CORS, Requests, Gunicorn

---

## Security & Privacy Architecture

- **Zero Storage & Zero Logging**: Passwords live strictly in React component memory and are never persisted or logged.
- **Local Strength Evaluation**: `zxcvbn` runs 100% client-side in the browser; raw passwords are never sent to Flask.
- **k-Anonymity Breach Verification**: The browser computes the SHA-1 hash locally via `crypto.subtle.digest`, sends **only the first 5 hex characters** to `GET /api/breach-range/<prefix>`, and matches the remaining 35-character suffix locally.
- **CSPRNG Generation**: Generated passwords use `crypto.getRandomValues` with rejection sampling (never `Math.random()`).
- **Sanitized Reports**: Exported `.txt` and `.json` assessment reports never include the evaluated password or its SHA-1 hash.

---

## Running Locally

### 1. Start the Python Flask Backend (`http://127.0.0.1:5000`)

```bash
cd backend
cp .env.example .env             # Windows PowerShell: Copy-Item .env.example .env
python3 -m venv .venv
source .venv/bin/activate        # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Verify the Flask health check:
```bash
curl http://127.0.0.1:5000/api/health
```

### 2. Start the React + Vite Frontend (`http://localhost:5173`)

In a second terminal:
```bash
cd frontend
cp .env.example .env             # Windows PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. The frontend calls `VITE_API_BASE_URL=http://127.0.0.1:5000` using Flask-CORS (`CORS_ORIGINS=http://localhost:5173`).

### 3. Run Frontend Logic Unit Tests

```bash
npx --yes tsx --test frontend/src/utils/*.test.ts
```

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Local Default |
| :--- | :--- | :--- |
| `HOST` | Interface Flask binds to | `127.0.0.1` |
| `PORT` | Port Flask listens on | `5000` |
| `FLASK_DEBUG` | Enable Flask debug mode (`false` in production) | `true` |
| `CORS_ORIGINS` | Comma-separated allowed frontend origins | `http://localhost:5173` |
| `HIBP_TIMEOUT_SECONDS` | Timeout for upstream HIBP API requests | `8` |

### Frontend (`frontend/.env`)
| Variable | Description | Local Default |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Base URL for Flask API requests | `http://127.0.0.1:5000` |

---

## Future Production Deployment (Optional)

When deploying later, override the local environment variables with your hosted URLs and set `FLASK_DEBUG=false`:
- **Backend**: `pip install -r requirements.txt`, start with `gunicorn app:app`, and set `CORS_ORIGINS=<your-frontend-origin>` and `FLASK_DEBUG=false`.
- **Frontend**: `npm install && npm run build` (output: `frontend/dist`), and set `VITE_API_BASE_URL=<your-backend-url>`.
