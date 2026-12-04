import hmac
import json
import os
from flask import Flask, jsonify, request

app = Flask(__name__)

TELEMETRY_CACHE_FILE = os.environ.get(
    "HIVE_TELEMETRY_CACHE_FILE", "/var/www/hive/data/latest_telemetry.json"
)
ALLOWED_DOMAIN = os.environ.get("HIVE_ALLOWED_DOMAIN", "eds-360.com")


def _get_authorized_token() -> str:
    return os.environ.get("HIVE_DOMAIN_AUTHORITY_TOKEN", "").strip()


@app.route("/api/v1/telemetry/ingest", methods=["POST"])
def receive_enclave_telemetry():
    # 1. Fail closed if domain authority token is not configured in environment
    expected_token = _get_authorized_token()
    if not expected_token:
        return jsonify({"error": "Server authentication token not configured"}), 503

    # 2. Constant-time validation of Sovereign Domain Header
    auth_header = request.headers.get("X-Domain-Authority", "")
    if not hmac.compare_digest(auth_header, expected_token):
        return jsonify({"error": "Unauthorized Domain Source"}), 403

    # 3. Parse and validate incoming telemetry JSON payload
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or data.get("domain") != ALLOWED_DOMAIN:
        return jsonify({"error": "Invalid Payload Identifier"}), 400

    # 4. Store latest feed for mobile & on-the-go rendering
    cache_dir = os.path.dirname(TELEMETRY_CACHE_FILE)
    if cache_dir:
        os.makedirs(cache_dir, exist_ok=True)
    with open(TELEMETRY_CACHE_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

    return jsonify(
        {
            "status": "INGESTED",
            "message": "Enclave telemetry successfully synchronized to hive.eds-360.com",
            "timestamp_utc": data.get("timestamp_utc"),
        }
    ), 200


if __name__ == "__main__":
    bind_host = os.environ.get("HIVE_TELEMETRY_BIND_HOST", "127.0.0.1")
    bind_port = int(os.environ.get("HIVE_TELEMETRY_BIND_PORT", "5000"))
    app.run(host=bind_host, port=bind_port)
