"""Serve the Weather Station dashboard from the collector's SQLite database."""

import argparse
import json
import sqlite3
from contextlib import closing
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

STATIC = Path(__file__).with_name("static")
ASSETS = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/sensors": ("sensors.html", "text/html; charset=utf-8"),
    "/dashboard.css": ("dashboard.css", "text/css; charset=utf-8"),
    "/dashboard.js": ("dashboard.js", "text/javascript; charset=utf-8"),
    "/guide.js": ("guide.js", "text/javascript; charset=utf-8"),
    "/sensors.js": ("sensors.js", "text/javascript; charset=utf-8"),
    "/press-start-2p.ttf": ("press-start-2p.ttf", "font/ttf"),
}
HISTORY_HOURS = {"1h": 1, "6h": 6, "24h": 24}


def dashboard_data(database, hours):
    now = datetime.now(timezone.utc)
    since = (now - timedelta(hours=hours)).isoformat(timespec="seconds")
    until = now.isoformat(timespec="seconds")
    with closing(sqlite3.connect(database.resolve().as_uri() + "?mode=ro", uri=True)) as db:
        db.row_factory = sqlite3.Row
        db.execute("BEGIN")
        latest = db.execute("SELECT * FROM readings ORDER BY id DESC LIMIT 1").fetchone()
        # The minute-based collector appends rows in order. Limit the scan even
        # when the station has been offline and there is no recent history.
        history = db.execute(
            """SELECT collected_at, s0, s1, s2, s3, s4, s5, s6, s7
               FROM (SELECT * FROM readings ORDER BY id DESC LIMIT 3000)
               WHERE collected_at >= ? AND collected_at <= ?
               ORDER BY collected_at, id""",
            (since, until),
        ).fetchall()
    return {
        "now": until,
        "since": since,
        "latest": dict(latest) if latest else None,
        "history": [dict(row) for row in history],
    }


class DashboardHandler(BaseHTTPRequestHandler):
    def respond(self, status, content_type, body):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'self'; object-src 'none'; frame-ancestors 'none'")
        self.end_headers()
        self.wfile.write(body)

    def json_response(self, status, data):
        self.respond(status, "application/json", json.dumps(data, separators=(",", ":")).encode())

    def do_GET(self):
        request = urlsplit(self.path)
        if request.path == "/api/readings":
            period = parse_qs(request.query).get("window", ["6h"])[0]
            if period not in HISTORY_HOURS:
                self.json_response(400, {"error": "Choose a 1h, 6h or 24h window."})
                return
            try:
                data = dashboard_data(self.server.database, HISTORY_HOURS[period])
            except sqlite3.Error as exc:
                self.log_error("Unable to read the collector database: %s", exc)
                self.json_response(503, {"error": "Collector database unavailable"})
                return
            self.json_response(200, data)
            return

        asset = ASSETS.get(request.path)
        if asset is None:
            self.respond(404, "text/plain; charset=utf-8", b"Not found")
            return
        filename, content_type = asset
        self.respond(200, content_type, (STATIC / filename).read_bytes())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--db", type=Path, default=Path.home() / "weather-station/air-quality/air-quality.sqlite3")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", default=8086, type=int)
    args = parser.parse_args()

    with ThreadingHTTPServer((args.host, args.port), DashboardHandler) as server:
        server.database = args.db
        print(f"Air quality dashboard: http://{args.host}:{args.port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
