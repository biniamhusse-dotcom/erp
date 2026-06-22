"""
MISESO ERP - Python Stats Web Service
Exposes /api/stats as a JSON HTTP endpoint.
"""
import os
import sys
import json
from flask import Flask, jsonify
from flask_cors import CORS

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from api.stats import calculate_operational_stats

app = Flask(__name__)
CORS(app)

@app.route("/api/stats", methods=["GET"])
def stats():
    raw = calculate_operational_stats()
    return app.response_class(response=raw, status=200, mimetype="application/json")

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "miseso-stats"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
