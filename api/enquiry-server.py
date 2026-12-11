"""
enquiry-server.py — local development and verification server.

Run:
    python api/enquiry-server.py [port]      # default port 8474, loopback only

Behaviours (all verified locally, none require a host):
  * Serves public/ (the allowlisted build from scripts/build-public.py).
  * Serves extensionless page URLs and redirects their old .html variants.
  * Applies the 301 rules in scripts/legacy-redirects.json
    (old /machine.html?model=X deep links -> /machines/<slug>).
  * Unknown paths return a real HTTP 404 with the site's custom 404.html.
  * POST /api/enquiry — validated, rate-limited, idempotent lead capture
    into data/enquiries.jsonl (synthetic dev log; no live CRM).
  * GET  /api/leads   — dev operator listing (loopback only, no auth).
  * GET  /healthz     — liveness.

Stdlib only. This is a dev tool, not a production server: loopback bind,
in-memory rate limit / idempotency cache, no auth on /api/leads. Production
storage, authentication and a real customer destination are activation
dependencies (see docs/INFINITY_PRODUCTION_ACTIVATION.md).
"""
import json
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qsl, urlparse

SITE = Path(__file__).resolve().parent.parent
PUBLIC = SITE / "public"
REDIRECTS = SITE / "scripts" / "legacy-redirects.json"
DATA_DIR = SITE / "data"
ENQUIRY_LOG = DATA_DIR / "enquiries.jsonl"

DEFAULT_PORT = 8474
MAX_RATE_PER_WINDOW = 10   # requests
RATE_WINDOW = 600          # seconds
MAX_IDEM_CACHE = 500
FIELD_LIMITS = {"name": 100, "phone": 40, "interest": 120, "msg": 1200, "page": 200}

MIME = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".webp": "image/webp",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
}


def load_redirects():
    """Return {model_slug_or_None: destination} from the host-agnostic table."""
    rows = json.loads(REDIRECTS.read_text(encoding="utf-8"))
    table = {}
    for row in rows:
        src = urlparse(row["source"])
        if src.path != "/machine.html":
            continue
        model = dict(parse_qsl(src.query)).get("model")  # None = bare page
        table[model] = row["destination"]
    return table


REDIRECT_TABLE = load_redirects()

# ---- in-memory guard state (dev only; lost on restart) ----
_rate_hits = {}        # ip -> [timestamps]
_idempotency = {}      # key -> enquiry id


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):  # quiet stderr
        pass

    # ---------- helpers ----------
    def _send(self, status, body, content_type="application/json; charset=utf-8"):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _redirect(self, location, status=301):
        self.send_response(status)
        self.send_header("Location", location)
        self.send_header("Cache-Control", "max-age=0")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def _rate_limited(self, ip):
        now = time.time()
        stamps = [t for t in _rate_hits.get(ip, []) if now - t < RATE_WINDOW]
        if len(stamps) >= MAX_RATE_PER_WINDOW:
            _rate_hits[ip] = stamps
            return True
        stamps.append(now)
        _rate_hits[ip] = stamps
        return False

    # ---------- API ----------
    def handle_enquiry(self):
        ip = self.client_address[0]
        if self._rate_limited(ip):
            self._send(429, json.dumps({"ok": False, "error": "Too many enquiries. Try again in a few minutes."}).encode())
            return
        try:
            length = int(self.headers.get("Content-Length", 0))
            payload = json.loads(self.rfile.read(length) or b"{}")
        except (ValueError, json.JSONDecodeError):
            self._send(400, json.dumps({"ok": False, "error": "Invalid JSON body."}).encode())
            return
        if not isinstance(payload, dict):
            self._send(400, json.dumps({"ok": False, "error": "JSON body must be an object."}).encode())
            return

        def field(key):
            value = payload.get(key)
            if not isinstance(value, str):
                value = ""
            value = value.strip()[: FIELD_LIMITS[key]]
            return value

        name = field("name")
        interest = field("interest")
        phone = field("phone")
        msg = field("msg")
        page = field("page")
        if len(name) < 2:
            self._send(400, json.dumps({"ok": False, "error": "Name is required."}).encode())
            return
        if not interest:
            self._send(400, json.dumps({"ok": False, "error": "Interested-in field is required."}).encode())
            return

        key = self.headers.get("X-Enquiry-Key", "")
        if key and key in _idempotency:
            stored_id = _idempotency[key]
            self._send(200, json.dumps({"ok": True, "id": stored_id, "deduped": True}).encode())
            return

        enquiry_id = uuid.uuid4().hex[:12]
        record = {
            "ts": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "id": enquiry_id,
            "name": name,
            "phone": phone,
            "interest": interest,
            "msg": msg,
            "page": page,
            "synthetic": True,  # dev log marker; never a confirmed customer lead
        }
        DATA_DIR.mkdir(exist_ok=True)
        with ENQUIRY_LOG.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(record, ensure_ascii=False) + "\n")
        if key:
            _idempotency[key] = enquiry_id
            if len(_idempotency) > MAX_IDEM_CACHE:
                _idempotency.pop(next(iter(_idempotency)))
        self._send(201, json.dumps({"ok": True, "id": enquiry_id}).encode())

    # ---------- routing ----------
    def do_GET(self):
        url = urlsplit(self.path)
        path = url.path

        if path == "/healthz":
            self._send(200, b"ok", "text/plain")
            return
        if path == "/api/leads":
            if not ENQUIRY_LOG.exists():
                self._send(200, "[]".encode("utf-8"))
                return
            records = [json.loads(line) for line in ENQUIRY_LOG.read_text(encoding="utf-8").splitlines() if line.strip()]
            self._send(200, json.dumps(records, ensure_ascii=False).encode("utf-8"))
            return
        if path.rstrip("/") in ("/machine", "/machine.html"):
            model = dict(parse_qsl(url.query)).get("model")
            self._redirect(REDIRECT_TABLE.get(model, REDIRECT_TABLE.get(None, "/products")))
            return
        self.serve_static()

    def do_HEAD(self):
        self.do_GET()

    def do_POST(self):
        if urlsplit(self.path).path == "/api/enquiry":
            self.handle_enquiry()
        else:
            self._send(404, json.dumps({"ok": False, "error": "Not found."}).encode())

    def serve_static(self):
        url = urlsplit(self.path)
        rel = url.path.strip("/") or "index.html"
        if rel == "index":
            rel = "index.html"
        elif not Path(rel).suffix:
            rel += ".html"
        target = (PUBLIC / rel).resolve()
        # path-traversal guard: must stay inside public/
        public_root = PUBLIC.resolve()
        if not target.is_relative_to(public_root) or not target.is_file():
            html = PUBLIC / "404.html"
            self._send(404, html.read_bytes() if html.exists() else b"Not found", MIME[".html"])
            return
        if target.suffix == ".html":
            page = target.relative_to(public_root).as_posix()
            canonical = "/" if page == "index.html" else "/" + page.removesuffix(".html")
            if url.path != canonical:
                self._redirect(canonical + ("?" + url.query if url.query else ""), status=308)
                return
        data = target.read_bytes()
        self._send(200, data, MIME.get(target.suffix, "application/octet-stream"))


def main():
    import sys
    port = int(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_PORT
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"dev server on http://127.0.0.1:{port} (serving {PUBLIC})")
    print("POST /api/enquiry -> data/enquiries.jsonl | GET /api/leads | /healthz")
    print("Ctrl+C to stop. Loopback only; not a production server.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nstopped.")


if __name__ == "__main__":
    main()
