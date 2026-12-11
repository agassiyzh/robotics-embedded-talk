/* ==========================================================================
   MULTI-MODE REAL-TIME REMOTE SYNC ENGINE
   1. Local LAN SSE (server.py) — only probed on localhost / private LAN IPs (0 404s on GitHub Pages)
   2. Cloud Primary: Native MQTT 3.1.1 over WSS (broker.emqx.io:8084, full-duplex, China-direct)
   3. Cloud Fallback: ntfy.sh WSS on port 443 (if port 8084 is blocked by strict firewall)
   ========================================================================== */

(function (global) {
  const MQTT_WSS_URL = "wss://broker.emqx.io:8084/mqtt";
  const MQTT_TOPIC_PREFIX = "yzh/roboppt2026/";
  const NTFY_TOPIC_PREFIX = "yzh-roboppt-2026-";

  function randomRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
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

  function isPrivateHost(hostname) {
    if (!hostname) return false;
    const h = hostname.toLowerCase();
    if (h === "localhost" || h === "127.0.0.1" || h === "::1" || h === "[::1]") return true;
    if (h.endsWith(".local")) return true;
    if (/^10\.\d+\.\d+\.\d+$/.test(h)) return true;
    if (/^192\.168\.\d+\.\d+$/.test(h)) return true;
    const m172 = h.match(/^172\.(\d+)\.\d+\.\d+$/);
    if (m172) {
      const oct = Number(m172[1]);
      if (oct >= 16 && oct <= 31) return true;
    }
    return false;
  }

  async function detectLocalServer() {
    if (typeof window === "undefined") return false;
    if (window.location.protocol === "file:") return false;
    if (!isPrivateHost(window.location.hostname)) return false;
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

  /* ------------------------------------------------------------------------
     Minimal Zero-Dependency MQTT 3.1.1 Binary Codec (CONNECT/SUB/PUB/PING)
     ------------------------------------------------------------------------ */
  const textEncoder = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
  const textDecoder = typeof TextDecoder !== "undefined" ? new TextDecoder() : null;

  function utf8Encode(str) {
    if (textEncoder) return textEncoder.encode(str);
    const out = [];
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return new Uint8Array(out);
  }

  function utf8Decode(bytes) {
    if (textDecoder) return textDecoder.decode(bytes);
    let out = "";
    let i = 0;
    while (i < bytes.length) {
      const c = bytes[i++];
      if (c < 0x80) {
        out += String.fromCharCode(c);
      } else if ((c & 0xe0) === 0xc0 && i < bytes.length) {
        out += String.fromCharCode(((c & 0x1f) << 6) | (bytes[i++] & 0x3f));
      } else if ((c & 0xf0) === 0xe0 && i + 1 < bytes.length) {
        out += String.fromCharCode(((c & 0x0f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f));
      } else if ((c & 0xf8) === 0xf0 && i + 2 < bytes.length) {
        const cp = (((c & 0x07) << 18) | ((bytes[i++] & 0x3f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f)) - 0x10000;
        out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      }
    }
    return out;
  }

  function encodeVarInt(num) {
    const out = [];
    let x = num;
    do {
      let digit = x % 128;
      x = Math.floor(x / 128);
      if (x > 0) digit |= 0x80;
      out.push(digit);
    } while (x > 0);
    return out;
  }

  function encodeMqttString(str) {
    const b = utf8Encode(str);
    const out = new Uint8Array(2 + b.length);
    out[0] = (b.length >> 8) & 0xff;
    out[1] = b.length & 0xff;
    out.set(b, 2);
    return out;
  }

  function buildPacket(headerByte, bodyParts) {
    let bodyLen = 0;
    for (const p of bodyParts) bodyLen += p.length;
    const rem = encodeVarInt(bodyLen);
    const pkt = new Uint8Array(1 + rem.length + bodyLen);
    pkt[0] = headerByte;
    for (let i = 0; i < rem.length; i++) pkt[1 + i] = rem[i];
    let offset = 1 + rem.length;
    for (const p of bodyParts) {
      pkt.set(p, offset);
      offset += p.length;
    }
    return pkt;
  }

  function mqttConnectPacket(clientId) {
    const proto = encodeMqttString("MQTT");
    const flags = new Uint8Array([
      4,    // Protocol Level 4 (MQTT 3.1.1)
      0x02, // Clean Session
      0, 45 // Keep Alive = 45s
    ]);
    const cid = encodeMqttString(clientId);
    return buildPacket(0x10, [proto, flags, cid]);
  }

  function mqttSubscribePacket(packetId, topic) {
    const pid = new Uint8Array([(packetId >> 8) & 0xff, packetId & 0xff]);
    const t = encodeMqttString(topic);
    const qos = new Uint8Array([0]); // QoS 0
    return buildPacket(0x82, [pid, t, qos]);
  }

  function mqttPublishPacket(topic, payloadStr) {
    const t = encodeMqttString(topic);
    const payload = utf8Encode(payloadStr);
    return buildPacket(0x30, [t, payload]);
  }

  function mqttPingPacket() {
    return new Uint8Array([0xc0, 0x00]);
  }

  function parseMqttPackets(buf) {
    const packets = [];
    let offset = 0;
    while (offset < buf.length) {
      if (offset + 2 > buf.length) break;
      const header = buf[offset];
      const pktType = header >> 4;
      let mult = 1;
      let remLen = 0;
      let pos = offset + 1;
      let byte = 0;
      let complete = false;
      while (pos < buf.length) {
        byte = buf[pos++];
        remLen += (byte & 0x7f) * mult;
        if ((byte & 0x80) === 0) {
          complete = true;
          break;
        }
        mult *= 128;
      }
      if (!complete || pos + remLen > buf.length) break;
      const body = buf.subarray(pos, pos + remLen);

      if (pktType === 2) {
        // CONNACK
        packets.push({ type: "connack", returnCode: body[1] });
      } else if (pktType === 3) {
        // PUBLISH
        const qos = (header >> 1) & 0x03;
        const topicLen = (body[0] << 8) | body[1];
        const topic = utf8Decode(body.subarray(2, 2 + topicLen));
        let payloadStart = 2 + topicLen;
        if (qos > 0) payloadStart += 2; // Skip packet ID for QoS 1/2
        const payload = utf8Decode(body.subarray(payloadStart));
        packets.push({ type: "publish", topic, payload });
      } else if (pktType === 9) {
        packets.push({ type: "suback" });
      } else if (pktType === 13) {
        packets.push({ type: "pingresp" });
      }

      offset = pos + remLen;
    }
    return packets;
  }

  /* ------------------------------------------------------------------------
     RemoteSync Client
     ------------------------------------------------------------------------ */
  class RemoteSync {
    constructor(options) {
      this.role = options.role || "host";
      this.room = sanitizeRoom(options.room) || randomRoomCode();
      this.clientId = `${this.role}-${makeId()}`;
      this.onMessage = options.onMessage || (() => {});
      this.onStatus = options.onStatus || (() => {});

      this.mode = "detecting"; // "local" | "mqtt" | "ntfy"
      this.connected = false;
      this.destroyed = false;
      this.ws = null;
      this.es = null;
      this.pingTimer = null;
      this.connectWatchdog = null;
      this.reconnectTimer = null;
      this.reconnectDelay = 1200;
      this.mqttFailures = 0;
      this.seenIds = new Set();
    }

    async start() {
      this.destroyed = false;
      this._emitStatus("connecting", "正在连接同步通道...");

      const hasLocal = await detectLocalServer();
      if (this.destroyed) return;

      if (hasLocal) {
        this.mode = "local";
        this._connectLocal();
      } else {
        this.mode = "mqtt";
        this._connectMqtt();
      }
    }

    stop() {
      this.destroyed = true;
      clearTimeout(this.reconnectTimer);
      clearTimeout(this.connectWatchdog);
      clearInterval(this.pingTimer);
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
        if (this.seenIds.size > 400) {
          const first = this.seenIds.values().next().value;
          this.seenIds.delete(first);
        }
      }
      this.onMessage(raw);
    }

    /* ---------------- 1. Local LAN SSE Mode (server.py) ---------------- */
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
          this._handleIncoming(JSON.parse(evt.data));
        } catch (_) {}
      };

      es.onerror = () => {
        if (this.destroyed) return;
        this._emitStatus("connecting", "本地连接重连中...");
      };
    }

    /* ---------------- 2. Cloud Primary: EMQX MQTT over WSS ---------------- */
    _connectMqtt() {
      if (this.destroyed) return;
      this.mode = "mqtt";
      clearInterval(this.pingTimer);
      clearTimeout(this.connectWatchdog);
      if (this.ws) {
        try { this.ws.close(); } catch (_) {}
      }

      const topic = MQTT_TOPIC_PREFIX + this.room.toLowerCase();
      let ws;
      try {
        ws = new WebSocket(MQTT_WSS_URL, "mqtt");
        ws.binaryType = "arraybuffer";
      } catch (_) {
        this._fallbackToNtfy();
        return;
      }
      this.ws = ws;

      let handshook = false;
      this.connectWatchdog = setTimeout(() => {
        if (!handshook && !this.destroyed) {
          this.mqttFailures++;
          try { ws.close(); } catch (_) {}
          if (this.mqttFailures >= 2) {
            this._fallbackToNtfy();
          }
        }
      }, 4500);

      ws.onopen = () => {
        if (this.destroyed) return;
        ws.send(mqttConnectPacket(this.clientId));
      };

      ws.onmessage = (evt) => {
        if (!(evt.data instanceof ArrayBuffer)) return;
        const pkts = parseMqttPackets(new Uint8Array(evt.data));
        for (const p of pkts) {
          if (p.type === "connack") {
            if (p.returnCode === 0) {
              handshook = true;
              this.mqttFailures = 0;
              this.reconnectDelay = 1200;
              clearTimeout(this.connectWatchdog);
              ws.send(mqttSubscribePacket(1, topic));
              this._emitStatus("connected", "云端实时通道已就绪（直连高速）");

              clearInterval(this.pingTimer);
              this.pingTimer = setInterval(() => {
                if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                  this.ws.send(mqttPingPacket());
                }
              }, 25000);
            }
          } else if (p.type === "publish") {
            try {
              this._handleIncoming(JSON.parse(p.payload));
            } catch (_) {}
          }
        }
      };

      ws.onerror = () => {};

      ws.onclose = () => {
        clearInterval(this.pingTimer);
        clearTimeout(this.connectWatchdog);
        if (this.destroyed || this.mode !== "mqtt") return;
        if (!handshook) {
          this.mqttFailures++;
          if (this.mqttFailures >= 2) {
            this._fallbackToNtfy();
            return;
          }
        }
        this._emitStatus("connecting", "云端实时通道重连中...");
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = setTimeout(() => {
          this.reconnectDelay = Math.min(5000, Math.round(this.reconnectDelay * 1.4));
          this._connectMqtt();
        }, this.reconnectDelay);
      };
    }

    /* ---------------- 3. Cloud Fallback: ntfy.sh WSS on port 443 ---------------- */
    _fallbackToNtfy() {
      if (this.destroyed) return;
      this.mode = "ntfy";
      this._emitStatus("connecting", "正在切换至 443 备用通道...");
      this._connectNtfy();
    }

    _connectNtfy() {
      if (this.destroyed) return;
      if (this.ws) {
        try { this.ws.close(); } catch (_) {}
      }

      const topic = NTFY_TOPIC_PREFIX + this.room.toLowerCase();
      let ws;
      try {
        ws = new WebSocket(`wss://ntfy.sh/${topic}/ws`);
      } catch (_) {
        return;
      }
      this.ws = ws;

      ws.onopen = () => {
        this.reconnectDelay = 1500;
        this._emitStatus("connected", "云端 443 备用通道已连接");
      };

      ws.onmessage = (evt) => {
        try {
          const envelope = JSON.parse(evt.data);
          if (envelope.event !== "message" || !envelope.message) return;
          this._handleIncoming(JSON.parse(envelope.message));
        } catch (_) {}
      };

      ws.onclose = () => {
        if (this.destroyed || this.mode !== "ntfy") return;
        this._emitStatus("connecting", "云端 443 通道重连中...");
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = setTimeout(() => {
          this.reconnectDelay = Math.min(6000, Math.round(this.reconnectDelay * 1.5));
          this._connectNtfy();
        }, this.reconnectDelay);
      };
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
      }

      if (this.mode === "mqtt") {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
        try {
          const topic = MQTT_TOPIC_PREFIX + this.room.toLowerCase();
          this.ws.send(mqttPublishPacket(topic, JSON.stringify(packet)));
          return true;
        } catch (_) {
          return false;
        }
      }

      // ntfy fallback
      const topic = NTFY_TOPIC_PREFIX + this.room.toLowerCase();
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

  global.RemoteSync = RemoteSync;
  global.RemoteSyncUtils = {
    randomRoomCode,
    sanitizeRoom,
    isPrivateHost,
    detectLocalServer,
    _testMqttCodec: { mqttConnectPacket, mqttSubscribePacket, mqttPublishPacket, parseMqttPackets }
  };
})(window);
