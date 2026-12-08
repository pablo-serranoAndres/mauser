#!/usr/bin/env python3
"""Servidor local de la landing de mauser (RF6).

Escucha solo en 127.0.0.1, así que no es accesible desde la red.
"""
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock

HOST = "127.0.0.1"
PORT = 8080
BASE_DIR = Path(__file__).resolve().parent

# Únicos archivos que se sirven (lista cerrada).
FILES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/style.css": ("style.css", "text/css; charset=utf-8"),
    "/app.js": ("app.js", "text/javascript; charset=utf-8"),
}

intro_lock = Lock()
intro_played = False


def claim_intro():
    """True solo la primera vez desde que arrancó el servidor."""
    global intro_played
    with intro_lock:
        play = not intro_played
        intro_played = True
        return play


class Handler(BaseHTTPRequestHandler):
    def send_bytes(self, status, body, content_type):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?", 1)[0]

        if path == "/api/intro":
            body = json.dumps({"play": claim_intro()}).encode()
            self.send_bytes(200, body, "application/json")
        elif path == "/favicon.ico":
            self.send_bytes(204, b"", "image/x-icon")
        elif path in FILES:
            name, content_type = FILES[path]
            try:
                body = (BASE_DIR / name).read_bytes()
            except FileNotFoundError:
                self.send_bytes(404, b"No encontrado", "text/plain; charset=utf-8")
                return
            self.send_bytes(200, body, content_type)
        else:
            self.send_bytes(404, b"No encontrado", "text/plain; charset=utf-8")


def main():
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"Landing en http://{HOST}:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor detenido.")


if __name__ == "__main__":
    main()
