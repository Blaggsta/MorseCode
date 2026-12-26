"""Run the app on this Mac: python3 tools/serve.py, then open http://localhost:8001

Tells the browser never to keep old copies, so refreshing shows the latest changes.
"""
import functools
import http.server
import pathlib

PORT = 8001
ROOT = pathlib.Path(__file__).resolve().parent.parent


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    handler = functools.partial(Handler, directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as server:
        print(f"Open http://localhost:{PORT}  (Ctrl + C to stop)", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
