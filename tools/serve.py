"""Launch a loopback-only preview of the public CityDNA files."""
import sys
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
PORT = 8765
HOST = "127.0.0.1"
ORIGIN = f"http://{HOST}:{PORT}"


class Preview(SimpleHTTPRequestHandler):
    def send_head(self):
        path = urlsplit(self.path).path
        if path == "/":
            path = "/index.html"
        file = Path(self.translate_path(path)).resolve()
        if self.headers.get("Host") not in (f"{HOST}:{PORT}", f"localhost:{PORT}"):
            self.send_error(403)
            return
        if not file.is_relative_to(ROOT) or not file.is_file():
            self.send_error(404)
            return
        parts = file.relative_to(ROOT).parts
        public = (len(parts) == 1 or parts[0] in ("data", "fonts", "vendor", "assets"))
        if not public or file.suffix not in {".js", ".css", ".woff2", ".svg", ".html", ".webp"}:
            self.send_error(404)
            return
        return super().send_head()

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    def handler(*args, **kwargs):
        return Preview(*args, directory=str(ROOT), **kwargs)

    with ThreadingHTTPServer((HOST, PORT), handler) as server:
        print(f"CityDNA  {ORIGIN}/   (Ctrl+C to stop)", flush=True)
        if "--no-browser" not in sys.argv:
            webbrowser.open(ORIGIN + "/")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
