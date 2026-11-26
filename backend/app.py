"""
SecurePass Flask REST API
-------------------------
Provides a privacy-preserving proxy endpoint for the Have I Been Pwned
k-anonymity range protocol. Raw passwords and full hashes are never sent
to or logged by this server.
"""

import os
from flask import Flask, jsonify
from flask_cors import CORS
from services.breach_checker import fetch_hibp_hash_range


def create_app() -> Flask:
    app = Flask(__name__)

    allowed_origin = os.environ.get("FRONTEND_ORIGIN", "http://localhost:5173")
    CORS(app, resources={r"/api/*": {"origins": [allowed_origin, "http://localhost:3000"]}})

    @app.after_request
    def apply_security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Cache-Control"] = "no-store"
        return response

    @app.get("/api/health")
    def health_check():
        return jsonify({
            "status": "ok",
            "service": "SecurePass Flask Breach Proxy",
            "kAnonymity": True,
        }), 200

    @app.get("/api/breach-range/<prefix>")
    def get_breach_range(prefix: str):
        status_code, payload = fetch_hibp_hash_range(prefix)
        return jsonify(payload), status_code

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="127.0.0.1", port=port, debug=False)
