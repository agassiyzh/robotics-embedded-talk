/* ==========================================================================
   SYNCHRONIZED 1280x720 SLIDE ANNOTATION & LASER POINTER ENGINE
   Used by both index.html (Computer Projector) and remote.html (iPad Canvas)
   ========================================================================== */

(function (global) {
  const LOGICAL_W = 1280;
  const LOGICAL_H = 720;

  class SlideAnnotationLayer {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.canvas.width = LOGICAL_W;
      this.canvas.height = LOGICAL_H;
      this.ctx = canvas.getContext("2d");

      this.onStrokeLive = options.onStrokeLive || null;
      this.onStrokeEnd = options.onStrokeEnd || null;
      this.onLaserMove = options.onLaserMove || null;
      this.isLocalMode = options.isLocalMode || (() => false);

      this.currentSlideIdx = 0;
      this.strokesBySlide = new Map(); // slideIdx -> Stroke[]
      this.liveStrokes = new Map();    // strokeId -> Stroke (in-progress strokes)
      this.laserPoints = [];           // { x, y, ts }

      // Active local drawing state
      this.enabled = false;
      this.tool = "pen";               // "pen" | "highlighter" | "laser"
      this.color = "#fb7185";          // Default vivid rose-red (high contrast on both dark & light!)
      this.size = 4;                   // Pen width in 1280x720 px
      this.palmRejection = false;      // If true, only accept pointerType === "pen"

      this.isDrawing = false;
      this.activePointerId = null;
      this.activeStroke = null;
      this.lastStreamTs = 0;
      this.lastLaserTs = 0;
      this.laserRaf = null;

      this._bindPointerEvents();
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      this.canvas.style.pointerEvents = this.enabled ? "auto" : "none";
      this.canvas.style.cursor = this.enabled
        ? this.tool === "laser"
          ? "crosshair"
          : "crosshair"
        : "default";
      if (!this.enabled) {
        this._finishActiveStroke(true);
      }
    }

    setTool(tool) {
      if (tool === "pen" || tool === "highlighter" || tool === "laser") {
        this.tool = tool;
      }
    }

    setColor(color) {
      this.color = color;
    }

    setSize(size) {
      this.size = Number(size) || 4;
    }

    setPalmRejection(flag) {
      this.palmRejection = Boolean(flag);
    }

    setSlide(slideIdx) {
      if (this.isDrawing) this._finishActiveStroke(true);
      this.currentSlideIdx = slideIdx;
      this.liveStrokes.clear();
      this.laserPoints = [];
      this.render();
    }

    _getSlideList(slideIdx) {
      if (!this.strokesBySlide.has(slideIdx)) {
        this.strokesBySlide.set(slideIdx, []);
      }
      return this.strokesBySlide.get(slideIdx);
    }

    /* ---------------- Remote / External API ---------------- */
    addRemoteStroke(slideIdx, stroke) {
      if (!stroke || !Array.isArray(stroke.pts) || stroke.pts.length === 0) return;
      if (stroke.id) this.liveStrokes.delete(stroke.id);
      const list = this._getSlideList(slideIdx);
      // Avoid duplicates by stroke.id
      if (stroke.id && list.some((s) => s.id === stroke.id)) {
        const idx = list.findIndex((s) => s.id === stroke.id);
        list[idx] = stroke;
      } else {
        list.push(stroke);
      }
      if (slideIdx === this.currentSlideIdx) this.render();
    }

    updateRemoteLiveStroke(slideIdx, stroke) {
      if (slideIdx !== this.currentSlideIdx) return;
      if (!stroke || !stroke.id || !Array.isArray(stroke.pts)) return;
      this.liveStrokes.set(stroke.id, stroke);
      this.render();
    }

    pushRemoteLaser(slideIdx, pts) {
      if (slideIdx !== this.currentSlideIdx || !Array.isArray(pts)) return;
      const now = performance.now();
      pts.forEach((p, i) => {
        // Stagger timestamps slightly so trail smoothly fades
        this.laserPoints.push({ x: p[0], y: p[1], ts: now - (pts.length - 1 - i) * 16 });
      });
      if (this.laserPoints.length > 40) {
        this.laserPoints = this.laserPoints.slice(-40);
      }
      this._ensureLaserLoop();
    }

    undo(slideIdx = this.currentSlideIdx) {
      const list = this._getSlideList(slideIdx);
      if (list.length > 0) {
        list.pop();
        if (slideIdx === this.currentSlideIdx) this.render();
        return true;
      }
      return false;
    }

    clear(slideIdx = this.currentSlideIdx) {
      this.strokesBySlide.set(slideIdx, []);
      if (slideIdx === this.currentSlideIdx) {
        this.liveStrokes.clear();
        this.laserPoints = [];
        this.render();
      }
    }

    getSlideStrokes(slideIdx = this.currentSlideIdx) {
      return this._getSlideList(slideIdx);
    }

    setSlideStrokes(slideIdx, strokes) {
      this.strokesBySlide.set(slideIdx, Array.isArray(strokes) ? strokes.slice() : []);
      if (slideIdx === this.currentSlideIdx) this.render();
    }

    /* ---------------- Coordinate Mapping ---------------- */
    _clientToLogical(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return [0, 0];
      const x = Math.round(((clientX - rect.left) / rect.width) * LOGICAL_W);
      const y = Math.round(((clientY - rect.top) / rect.height) * LOGICAL_H);
      return [
        Math.max(0, Math.min(LOGICAL_W, x)),
        Math.max(0, Math.min(LOGICAL_H, y))
      ];
    }

    /* ---------------- Pointer Events ---------------- */
    _bindPointerEvents() {
      const c = this.canvas;

      c.addEventListener("pointerdown", (e) => {
        if (!this.enabled) return;
        if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
        if (this.palmRejection && e.pointerType === "touch") return;

        e.preventDefault();
        e.stopPropagation();

        try {
          c.setPointerCapture(e.pointerId);
        } catch (_) {}

        this.isDrawing = true;
        this.activePointerId = e.pointerId;
        const [x, y] = this._clientToLogical(e.clientX, e.clientY);

        if (this.tool === "laser") {
          this.activeStroke = { tool: "laser", pts: [[x, y]] };
          this.laserPoints.push({ x, y, ts: performance.now() });
          this._ensureLaserLoop();
          this.lastLaserTs = 0;
          this._flushLaser(true);
          return;
        }

        const baseWidth = this.tool === "highlighter" ? 24 : this.size;
        const strokeId = "s-" + Math.random().toString(36).slice(2, 9);
        this.activeStroke = {
          id: strokeId,
          tool: this.tool,
          color: this.color,
          width: baseWidth,
          pts: [[x, y]]
        };
        this.liveStrokes.set(strokeId, this.activeStroke);
        this.lastStreamTs = performance.now();
        this.render();
      });

      c.addEventListener("pointermove", (e) => {
        if (!this.enabled || !this.isDrawing || e.pointerId !== this.activePointerId) return;
        e.preventDefault();
        e.stopPropagation();

        const [x, y] = this._clientToLogical(e.clientX, e.clientY);

        if (this.tool === "laser") {
          const now = performance.now();
          const last = this.laserPoints[this.laserPoints.length - 1];
          if (!last || Math.hypot(x - last.x, y - last.y) >= 4) {
            this.laserPoints.push({ x, y, ts: now });
            if (this.activeStroke) this.activeStroke.pts.push([x, y]);
            this._ensureLaserLoop();
            this._flushLaser(false);
          }
          return;
        }

        if (!this.activeStroke) return;
        const pts = this.activeStroke.pts;
        const prev = pts[pts.length - 1];
        // Distance thinning (>= 4px in 1280x720 space) keeps JSON compact & curves smooth
        if (!prev || Math.hypot(x - prev[0], y - prev[1]) >= 4) {
          pts.push([x, y]);
          this.render();

          const now = performance.now();
          const interval = this.isLocalMode() ? 55 : 900;
          if (this.onStrokeLive && now - this.lastStreamTs >= interval) {
            this.lastStreamTs = now;
            this.onStrokeLive(this.currentSlideIdx, {
              ...this.activeStroke,
              pts: pts.slice()
            });
          }
        }
      });

      const endHandler = (e) => {
        if (!this.isDrawing || e.pointerId !== this.activePointerId) return;
        e.preventDefault();
        e.stopPropagation();
        try {
          c.releasePointerCapture(e.pointerId);
        } catch (_) {}
        this._finishActiveStroke(false);
      };

      c.addEventListener("pointerup", endHandler);
      c.addEventListener("pointercancel", endHandler);
    }

    _flushLaser(force) {
      if (!this.onLaserMove || !this.activeStroke || !this.activeStroke.pts.length) return;
      const now = performance.now();
      const interval = this.isLocalMode() ? 45 : 260;
      if (force || now - this.lastLaserTs >= interval) {
        this.lastLaserTs = now;
        const batch = this.activeStroke.pts.slice(-12);
        this.activeStroke.pts = [];
        this.onLaserMove(this.currentSlideIdx, batch);
      }
    }

    _finishActiveStroke(cancelled) {
      if (!this.isDrawing) return;
      this.isDrawing = false;
      this.activePointerId = null;

      if (!this.activeStroke) return;
      const stroke = this.activeStroke;
      this.activeStroke = null;

      if (stroke.tool === "laser") {
        if (!cancelled) this._flushLaser(true);
        return;
      }

      this.liveStrokes.delete(stroke.id);
      if (!cancelled && stroke.pts.length > 0) {
        // If user just tapped a single dot, duplicate point so it draws a crisp dot
        if (stroke.pts.length === 1) {
          stroke.pts.push([stroke.pts[0][0] + 1, stroke.pts[0][1]]);
        }
        this._getSlideList(this.currentSlideIdx).push(stroke);
        this.render();
        if (this.onStrokeEnd) {
          this.onStrokeEnd(this.currentSlideIdx, stroke);
        }
      } else {
        this.render();
      }
    }

    /* ---------------- Rendering (Smooth Quadratic Curves + Laser Trail) ---------------- */
    _drawStroke(ctx, stroke) {
      const pts = stroke.pts;
      if (!pts || pts.length === 0) return;

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = stroke.color || "#fb7185";
      ctx.lineWidth = stroke.width || 4;
      ctx.globalAlpha = stroke.tool === "highlighter" ? 0.34 : 0.96;

      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      if (pts.length === 1) {
        ctx.lineTo(pts[0][0] + 0.5, pts[0][1] + 0.5);
      } else if (pts.length === 2) {
        ctx.lineTo(pts[1][0], pts[1][1]);
      } else {
        for (let i = 1; i < pts.length - 1; i++) {
          const midX = (pts[i][0] + pts[i + 1][0]) * 0.5;
          const midY = (pts[i][1] + pts[i + 1][1]) * 0.5;
          ctx.quadraticCurveTo(pts[i][0], pts[i][1], midX, midY);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last[0], last[1]);
      }
      ctx.stroke();
      ctx.restore();
    }

    _drawLaser(ctx, now) {
      const MAX_AGE = 750;
      this.laserPoints = this.laserPoints.filter((p) => now - p.ts < MAX_AGE);
      if (this.laserPoints.length === 0) return false;

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 1; i < this.laserPoints.length; i++) {
        const p0 = this.laserPoints[i - 1];
        const p1 = this.laserPoints[i];
        const alpha = Math.max(0, 1 - (now - p1.ts) / MAX_AGE);
        ctx.strokeStyle = `rgba(255, 59, 92, ${alpha * 0.8})`;
        ctx.lineWidth = 2 + alpha * 7;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }

      // Bright glowing laser head
      const head = this.laserPoints[this.laserPoints.length - 1];
      const headAlpha = Math.max(0, 1 - (now - head.ts) / MAX_AGE);
      if (headAlpha > 0.05) {
        ctx.beginPath();
        ctx.arc(head.x, head.y, 12, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 45, 85, ${headAlpha * 0.35})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(head.x, head.y, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${headAlpha})`;
        ctx.fill();
      }
      ctx.restore();
      return true;
    }

    _ensureLaserLoop() {
      if (this.laserRaf) return;
      const tick = () => {
        this.render();
        if (this.laserPoints.length > 0) {
          this.laserRaf = requestAnimationFrame(tick);
        } else {
          this.laserRaf = null;
        }
      };
      this.laserRaf = requestAnimationFrame(tick);
    }

    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

      const list = this.strokesBySlide.get(this.currentSlideIdx);
      if (list) {
        for (let i = 0; i < list.length; i++) {
          this._drawStroke(ctx, list[i]);
        }
      }

      this.liveStrokes.forEach((stroke) => {
        this._drawStroke(ctx, stroke);
      });

      if (this.laserPoints.length > 0) {
        this._drawLaser(ctx, performance.now());
      }
    }
  }

  global.SlideAnnotationLayer = SlideAnnotationLayer;
})(window);
