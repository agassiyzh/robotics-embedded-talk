/* ==========================================================================
   DUAL-MODE REAL-TIME REMOTE SYNC ENGINE (Local LAN SSE + Cloud WSS ntfy.sh)
   Shared by index.html (Computer Projector) & remote.html (iPad Controller)
   ========================================================================== */

(function (global) {
  const TOPIC_PREFIX = "yzh-roboppt-2026-";

  function randomRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Avoid confusing 0/O/1/I
    let out = "";
    for (let i = 0; i < 4; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  function sanitizeRoom(code) {
    return String(code || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 8);
  }

  function makeId() {
    return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  async function detectLocalServer() {
    if (window.location.protocol === "file:") return false;
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 900);
      const res = await fetch("/api/health", { cache: "no-store", signal: ctrl.signal });
      clearTimeout(t);
      if (!res.ok) return false;
      const data = await res.json();
      return Boolean(data && data.ok === true);
    } catch (_) {
      return false;
    }
  }

  class RemoteSync {
    constructor(options) {
      this.role = options.role || "host"; // "host" (computer) | "remote" (iPad)
      this.room = sanitizeRoom(options.room) || randomRoomCode();
      this.clientId = `${this.role}-${makeId()}`;
      this.onMessage = options.onMessage || (() => {});
      this.onStatus = options.onStatus || (() => {});

      this.mode = "detecting"; // "local" | "cloud"
      this.connected = false;
      this.destroyed = false;
      this.ws = null;
      this.es = null;
      this.reconnectTimer = null;
      this.reconnectDelay = 1200;
      this.seenIds = new Set();
    }

    async start() {
      this.destroyed = false;
      this._emitStatus("connecting", "正在连接同步通道...");

      const hasLocal = await detectLocalServer();
      if (this.destroyed) return;

      this.mode = hasLocal ? "local" : "cloud";
      if (this.mode === "local") {
        this._connectLocal();
      } else {
        this._connectCloud();
      }
    }

    stop() {
      this.destroyed = true;
      clearTimeout(this.reconnectTimer);
      if (this.ws) {
        try { this.ws.close(); } catch (_) {}
        this.ws = null;
      }
      if (this.es) {
        try { this.es.close(); } catch (_) {}
        this.es = null;
      }
      this.connected = false;
      this._emitStatus("disconnected", "已断开");
    }

    _emitStatus(state, detail) {
      this.connected = state === "connected";
      this.onStatus({
        state,
        mode: this.mode,
        room: this.room,
        detail
      });
    }

    _handleIncoming(raw) {
      if (!raw || typeof raw !== "object") return;
      if (raw.sender === this.clientId) return;
      if (raw.msgId && this.seenIds.has(raw.msgId)) return;
      if (raw.msgId) {
        this.seenIds.add(raw.msgId);
        if (this.seenIds.size > 300) {
          const first = this.seenIds.values().next().value;
          this.seenIds.delete(first);
        }
      }
      this.onMessage(raw);
    }

    /* ---------------- Local LAN SSE Mode (server.py) ---------------- */
    _connectLocal() {
      if (this.destroyed) return;
      if (this.es) {
        try { this.es.close(); } catch (_) {}
      }

      const url = `/api/events?room=${encodeURIComponent(this.room)}&client=${encodeURIComponent(this.clientId)}`;
      const es = new EventSource(url);
      this.es = es;

      es.onopen = () => {
        this.reconnectDelay = 1200;
        this._emitStatus("connected", "本地局域网极速直连 (<10ms)");
      };

      es.onmessage = (evt) => {
        try {
          const payload = JSON.parse(evt.data);
          this._handleIncoming(payload);
        } catch (_) {}
      };

      es.onerror = () => {
        if (this.destroyed) return;
        this._emitStatus("connecting", "本地连接重连中...");
      };
    }

    /* ---------------- Cloud WSS Mode (ntfy.sh port 443) ---------------- */
    _connectCloud() {
      if (this.destroyed) return;
      if (this.ws) {
        try { this.ws.close(); } catch (_) {}
      }

      const topic = TOPIC_PREFIX + this.room.toLowerCase();
      const wsUrl = `wss://ntfy.sh/${topic}/ws`;

      let ws;
      try {
        ws = new WebSocket(wsUrl);
      } catch (err) {
        this._scheduleCloudReconnect();
        return;
      }
      this.ws = ws;

      ws.onopen = () => {
        this.reconnectDelay = 1200;
        this._emitStatus("connected", "云端同步就绪（GitHub Pages）");
      };

      ws.onmessage = (evt) => {
        try {
          const envelope = JSON.parse(evt.data);
          if (envelope.event !== "message" || !envelope.message) return;
          const payload = JSON.parse(envelope.message);
          this._handleIncoming(payload);
        } catch (_) {}
      };

      ws.onerror = () => {
        // onclose will handle reconnect
      };

      ws.onclose = () => {
        if (this.destroyed) return;
        this._emitStatus("connecting", "云端通道重连中...");
        this._scheduleCloudReconnect();
      };
    }

    _scheduleCloudReconnect() {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = setTimeout(() => {
        this.reconnectDelay = Math.min(6000, Math.round(this.reconnectDelay * 1.5));
        this._connectCloud();
      }, this.reconnectDelay);
    }

    async send(type, data = {}) {
      if (this.destroyed) return false;
      const packet = {
        msgId: makeId(),
        sender: this.clientId,
        role: this.role,
        room: this.room,
        type,
        data,
        ts: Date.now()
      };
      this.seenIds.add(packet.msgId);

      if (this.mode === "local") {
        try {
          const res = await fetch("/api/send", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(packet)
          });
          return res.ok;
        } catch (_) {
          return false;
        }
      } else {
        const topic = TOPIC_PREFIX + this.room.toLowerCase();
        try {
          const res = await fetch(`https://ntfy.sh/${topic}`, {
            method: "POST",
            headers: { "Content-Type": "text/plain" },
            body: JSON.stringify(packet)
          });
          return res.ok;
        } catch (_) {
          return false;
        }
      }
    }
  }

  global.RemoteSync = RemoteSync;
  global.RemoteSyncUtils = { randomRoomCode, sanitizeRoom, detectLocalServer };
})(window);
