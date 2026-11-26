"""
SecurePass Flask Backend Configuration
--------------------------------------
Reads configuration from environment variables with safe local defaults.
Loads an optional local .env file during development if python-dotenv is installed.
"""

import os
from typing import List

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass


def _parse_cors_origins(raw_origins: str) -> List[str]:
    origins = [origin.strip().rstrip("/") for origin in raw_origins.split(",") if origin.strip()]
    return origins or ["http://localhost:5173", "http://localhost:3000"]


class Config:
    HOST: str = os.environ.get("HOST", "0.0.0.0")
    PORT: int = int(os.environ.get("PORT", "5000"))
    DEBUG: bool = os.environ.get("FLASK_DEBUG", "false").lower() == "true"

    CORS_ORIGINS: List[str] = _parse_cors_origins(
        os.environ.get(
            "CORS_ORIGINS",
            os.environ.get(
                "FRONTEND_ORIGIN",
                "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000",
            ),
        )
    )

    HIBP_TIMEOUT_SECONDS: float = float(os.environ.get("HIBP_TIMEOUT_SECONDS", "8"))
    HIBP_USER_AGENT: str = os.environ.get(
        "HIBP_USER_AGENT", "SecurePass-Security-Analyzer/1.0"
    )
