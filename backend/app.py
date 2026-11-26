"""
SecurePass Flask REST API
-------------------------
Provides a privacy-preserving proxy endpoint for the Have I Been Pwned
k-anonymity range protocol. Raw passwords and full hashes are never sent
to, stored by, or logged by this server.
"""

from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from services.breach_checker import fetch_hibp_hash_range


def create_app(config_object=Config) -> Flask:
    app = Flask(__name__)
    app.config.from_object(config_object)

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": app.config["CORS_ORIGINS"],
                "methods": ["GET", "OPTIONS"],
            }
        },
    )

    @app.after_request
    def apply_security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Cache-Control"] = "no-store"
        return response

    @app.get("/")
    def index():
        return jsonify({
            "service": "SecurePass Flask API",
            "status": "running",
            "endpoints": {
                "health": "/api/health",
                "breachRange": "/api/breach-range/<5-char-sha1-prefix>",
            },
        }), 200

    @app.get("/api/health")
    def health_check():
        return jsonify({
            "status": "ok",
            "service": "SecurePass Flask Breach Proxy",
            "kAnonymity": True,
        }), 200

    @app.get("/api/breach-range/<prefix>")
    def get_breach_range(prefix: str):
        status_code, payload = fetch_hibp_hash_range(
            prefix,
            timeout_seconds=app.config["HIBP_TIMEOUT_SECONDS"],
            user_agent=app.config["HIBP_USER_AGENT"],
        )
        return jsonify(payload), status_code

    @app.errorhandler(400)
    def handle_bad_request(_err):
        return jsonify({"error": "Bad request.", "unavailable": False}), 400

    @app.errorhandler(404)
    def handle_not_found(_err):
        return jsonify({"error": "Endpoint not found.", "unavailable": False}), 404

    @app.errorhandler(405)
    def handle_method_not_allowed(_err):
        return jsonify({"error": "Method not allowed.", "unavailable": False}), 405

    @app.errorhandler(500)
    def handle_internal_error(_err):
        return jsonify({"error": "Internal server error.", "unavailable": True}), 500

    return app


app = create_app()

if __name__ == "__main__":
    app.run(
        host=app.config["HOST"],
        port=app.config["PORT"],
        debug=app.config["DEBUG"],
    )
