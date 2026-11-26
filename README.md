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
npm install
npm run dev
```

Vite automatically proxies `/api/*` requests to `http://127.0.0.1:5000` during local development (configurable via `VITE_DEV_API_PROXY`).

### 3. Run Frontend Logic Unit Tests

```bash
npx --yes tsx --test frontend/src/utils/*.test.ts
```

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Port Flask/Gunicorn listens on | `5000` |
| `FLASK_DEBUG` | Enable Flask debug mode (`false` in production) | `false` |
| `CORS_ORIGINS` | Comma-separated allowed frontend origins | `https://securepass-frontend.onrender.com` |
| `HIBP_TIMEOUT_SECONDS` | Timeout for upstream HIBP API requests | `8` |

### Frontend (`frontend/.env`)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Deployed Flask backend base URL (leave blank locally to use Vite proxy) | `https://securepass-api.onrender.com` |

---

## Deploying to Render

### Service 1: Flask Backend (Render **Web Service**)
- **Root Directory**: `backend`
- **Environment**: `Python 3`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `gunicorn app:app`
- **Environment Variables**:
  - `CORS_ORIGINS`: `https://<your-frontend-service>.onrender.com`
  - `FLASK_DEBUG`: `false`
  - `HIBP_TIMEOUT_SECONDS`: `8`

### Service 2: React Frontend (Render **Static Site**)
- **Root Directory**: `frontend`
- **Build Command**: `npm install && npm run build`
- **Publish Directory**: `dist`
- **Environment Variables**:
  - `VITE_API_BASE_URL`: `https://<your-backend-service>.onrender.com`
