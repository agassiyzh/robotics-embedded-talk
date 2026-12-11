#!/usr/bin/env python3
"""
Zero-dependency offline LAN server for iPad <-> Computer slide control.
Usage:
    python3 server.py [port]
Default port: 8765
"""

import json
import os
import queue
import socket
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# room -> set of (client_id, Queue)
rooms_lock = threading.Lock()
rooms = {}


def detect_lan_ip():
    """Find the best local LAN / Hotspot IPv4 address for iPad to reach this computer."""
    candidates = []
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        if ip and not ip.startswith("127."):
            return ip
    except Exception:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ip = info[4][0]
            if not ip.startswith("127."):
                candidates.append(ip)
    except Exception:
        pass
    return candidates[0] if candidates else "127.0.0.1"


LAN_IP = detect_lan_ip()


class SlideRemoteHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def log_message(self, fmt, *args):
        # Keep terminal output concise
        pass

    def _send_json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)

        if parsed.path == "/api/health":
            lan_ip = detect_lan_ip()
            self._send_json(
                200,
                {
                    "ok": True,
                    "mode": "local",
                    "lanUrl": f"http://{lan_ip}:{PORT}",
                    "ts": int(time.time() * 1000),
                },
            )
            return

        if parsed.path == "/api/events":
            qs = parse_qs(parsed.query)
            room = (qs.get("room", ["DEFAULT"])[0] or "DEFAULT").upper()
            client_id = qs.get("client", ["anon"])[0]

            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("Cache-Control", "no-cache")
            self.send_header("Connection", "keep-alive")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()

            q = queue.Queue(maxsize=128)
            entry = (client_id, q)
            with rooms_lock:
                rooms.setdefault(room, set()).add(entry)

            try:
                self.wfile.write(b": connected\n\n")
                self.wfile.flush()
                while True:
                    try:
                        msg = q.get(timeout=15)
                        frame = f"data: {msg}\n\n".encode("utf-8")
                        self.wfile.write(frame)
                        self.wfile.flush()
                    except queue.Empty:
                        # Heartbeat comment to keep Safari iPadOS SSE alive
                        self.wfile.write(b": ping\n\n")
                        self.wfile.flush()
            except (BrokenPipeError, ConnectionResetError, OSError):
                pass
            finally:
                with rooms_lock:
                    if room in rooms:
                        rooms[room].discard(entry)
                        if not rooms[room]:
                            del rooms[room]
            return

        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path != "/api/send":
            self._send_json(404, {"ok": False, "error": "not_found"})
            return

        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(min(length, 65536))
        try:
            payload = json.loads(raw.decode("utf-8"))
        except Exception:
            self._send_json(400, {"ok": False, "error": "invalid_json"})
            return

        room = str(payload.get("room") or "DEFAULT").upper()
        sender = payload.get("sender")
        encoded = json.dumps(payload, ensure_ascii=False)

        with rooms_lock:
            targets = list(rooms.get(room, ()))

        delivered = 0
        for cid, q in targets:
            if cid == sender:
                continue
            try:
                q.put_nowait(encoded)
                delivered += 1
            except queue.Full:
                pass

        self._send_json(200, {"ok": True, "delivered": delivered})


def main():
    server = ThreadingHTTPServer(("0.0.0.0", PORT), SlideRemoteHandler)
    print("=" * 62)
    print("  机器人硬件嵌入式分享 · 本地极速 iPad 遥控服务已启动")
    print("=" * 62)
    print(f"  电脑投影端： http://localhost:{PORT}/")
    print(f"  iPad 遥控端：http://{LAN_IP}:{PORT}/remote.html")
    print("  提示：在电脑端按 R 键即可显示二维码，用 iPad 相机直接扫码！")
    print("  按 Ctrl+C 停止服务")
    print("=" * 62)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止服务。")
        server.server_close()


if __name__ == "__main__":
    main()
