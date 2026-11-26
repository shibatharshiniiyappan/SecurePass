"""
SecurePass Privacy-Preserving Breach Range Service
--------------------------------------------------
Implements the Have I Been Pwned (HIBP) k-anonymity range lookup.
Only accepts a 5-character hexadecimal SHA-1 hash prefix; never handles
raw passwords or complete SHA-1 hashes.
"""

import re
from typing import Tuple
import requests

HIBP_RANGE_URL = "https://api.pwnedpasswords.com/range/{prefix}"
PREFIX_PATTERN = re.compile(r"^[0-9A-F]{5}$")


def is_valid_hash_prefix(prefix: str) -> bool:
    """Validate that the supplied prefix is exactly 5 hexadecimal characters."""
    if not isinstance(prefix, str):
        return False
    return bool(PREFIX_PATTERN.match(prefix.strip().upper()))


def fetch_hibp_hash_range(
    prefix: str,
    timeout_seconds: float = 8.0,
    user_agent: str = "SecurePass-Security-Analyzer/1.0",
) -> Tuple[int, dict]:
    """
    Query the HIBP Pwned Passwords Range API for a 5-character SHA-1 prefix.

    Returns:
        Tuple[int, dict]: HTTP status code and JSON-serializable payload.
    """
    normalized = (prefix or "").strip().upper()

    if not is_valid_hash_prefix(normalized):
        return 400, {
            "error": "Invalid hash prefix. Exactly 5 hexadecimal characters (0-9, A-F) are required.",
            "unavailable": False,
        }

    url = HIBP_RANGE_URL.format(prefix=normalized)
    headers = {
        "User-Agent": user_agent,
        "Add-Padding": "true",
    }

    try:
        response = requests.get(url, headers=headers, timeout=timeout_seconds)
    except requests.RequestException:
        return 503, {
            "error": "Unable to reach the Have I Been Pwned range API right now. Please try again later.",
            "unavailable": True,
        }

    if response.status_code != 200:
        return 503, {
            "error": f"Breach lookup service returned status {response.status_code}.",
            "unavailable": True,
        }

    return 200, {
        "prefix": normalized,
        "rangeText": response.text,
        "padded": True,
    }
