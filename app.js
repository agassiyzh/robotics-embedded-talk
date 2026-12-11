/* ==========================================================================
   ROBOTICS EMBEDDED TALK - PRESENTATION ENGINE (Zero Dependency)
   ========================================================================== */

(function () {
  const slides = window.SLIDES || [];
  const TOTAL_MINUTES = 90;

  let currentIdx = 0;
  let currentCleanup = null;
  let presenterWin = null;
  let notesOpen = false;
  let overviewOpen = false;
  let helpOpen = false;

  // 90-minute timer state
  let timerRunning = false;
  let elapsedSec = 0;
  let timerInterval = null;
  let hudIdleTimer = null;

  // DOM refs
  const stageViewport = document.getElementById("stage-viewport");
  const slideCanvas = document.getElementById("slide-canvas");
  const slideContent = document.getElementById("slide-content");
  const progressFill = document.getElementById("progress-fill");
  const chromeSection = document.getElementById("chrome-section");
  const chromeSectionName = document.getElementById("chrome-section-name");
  const chromePage = document.getElementById("chrome-page");

  const hud = document.getElementById("hud");
  const hudCounter = document.getElementById("hud-counter");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const btnTimer = document.getElementById("btn-timer");
  const timerDot = document.getElementById("timer-dot");
  const timerDisplay = document.getElementById("timer-display");
  const btnOverview = document.getElementById("btn-overview");
  const btnNotes = document.getElementById("btn-notes");
  const btnPresenter = document.getElementById("btn-presenter");
  const btnTheme = document.getElementById("btn-theme");
  const btnFullscreen = document.getElementById("btn-fullscreen");
  const btnHelp = document.getElementById("btn-help");

  const notesDrawer = document.getElementById("notes-drawer");
  const notesPacing = document.getElementById("notes-pacing");
  const notesBody = document.getElementById("notes-body");
  const btnCloseNotes = document.getElementById("btn-close-notes");
  const btnOpenPresenterFromNotes = document.getElementById("btn-open-presenter-from-notes");

  const overviewModal = document.getElementById("overview-modal");
  const overviewGrid = document.getElementById("overview-grid");
  const btnCloseOverview = document.getElementById("btn-close-overview");

  const helpModal = document.getElementById("help-modal");
  const btnCloseHelp = document.getElementById("btn-close-help");
  const printRoot = document.getElementById("print-root");

  // Compute cumulative suggested time up to each slide
  const cumulativeMin = [];
  let acc = 0;
  slides.forEach((s) => {
    const start = acc;
    acc += s.durationMin || 3;
    cumulativeMin.push({ start, end: acc, dur: s.durationMin || 3 });
  });

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${pad2(m)}:${pad2(s)}`;
  }

  /* ------------------------------------------------------------------------
     1280x720 Responsive Viewport Scaling
     ------------------------------------------------------------------------ */
  function fitStage() {
    const rect = stageViewport.getBoundingClientRect();
    const availW = Math.max(320, rect.width - 24);
    const availH = Math.max(180, rect.height - 24);
    const scale = Math.min(availW / 1280, availH / 720);
    slideCanvas.style.transform = `scale(${scale})`;
  }

  window.addEventListener("resize", fitStage);
  document.addEventListener("fullscreenchange", () => setTimeout(fitStage, 60));

  /* ------------------------------------------------------------------------
     Render Slide
     ------------------------------------------------------------------------ */
  function goToSlide(index, updateHash = true) {
    if (index < 0 || index >= slides.length) return;

    if (typeof currentCleanup === "function") {
      try {
        currentCleanup();
      } catch (_) {}
      currentCleanup = null;
    }

    currentIdx = index;
    const slide = slides[currentIdx];

    slideCanvas.classList.toggle("is-hero", Boolean(slide.isHero));
    chromeSection.textContent = slide.section;
    chromeSectionName.textContent = slide.sectionName;
    chromePage.textContent = `${pad2(currentIdx + 1)} / ${pad2(slides.length)}`;
    hudCounter.textContent = `${currentIdx + 1} / ${slides.length}`;

    const pct = ((currentIdx + 1) / slides.length) * 100;
    progressFill.style.width = `${pct}%`;

    // Re-trigger subtle enter animation
    slideContent.style.animation = "none";
    slideContent.offsetHeight;
    slideContent.style.animation = "";
    slideContent.innerHTML = slide.render();

    if (typeof slide.onMount === "function") {
      slide.onMount(slideContent, (fn) => {
        currentCleanup = fn;
      });
    }

    // Update speaker notes drawer
    const pace = cumulativeMin[currentIdx];
    notesPacing.textContent = `本页建议 ${pace.dur} min · 累计 ${pace.start}–${pace.end} min`;
    notesBody.innerHTML = slide.notes || "<p>（无备注）</p>";

    if (updateHash) {
      history.replaceState(null, "", `#slide-${currentIdx + 1}`);
    }

    syncPresenterWindow();
    if (overviewOpen) renderOverviewGrid();
  }

  function nextSlide() {
    if (currentIdx < slides.length - 1) goToSlide(currentIdx + 1);
  }

  function prevSlide() {
    if (currentIdx > 0) goToSlide(currentIdx - 1);
  }

  /* ------------------------------------------------------------------------
     90-Minute Lecture Timer
     ------------------------------------------------------------------------ */
  function updateTimerUI() {
    const text = `${formatTime(elapsedSec)} / ${TOTAL_MINUTES}:00`;
    timerDisplay.textContent = text;
    timerDot.classList.toggle("running", timerRunning);
    if (presenterWin && !presenterWin.closed) {
      const el = presenterWin.document.getElementById("pw-timer");
      if (el) el.textContent = text;
      const btn = presenterWin.document.getElementById("pw-timer-btn");
      if (btn) btn.textContent = timerRunning ? "暂停计时 (P)" : "开始计时 (P)";
    }
  }

  function toggleTimer() {
    timerRunning = !timerRunning;
    if (timerRunning) {
      timerInterval = setInterval(() => {
        elapsedSec++;
        updateTimerUI();
      }, 1000);
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    updateTimerUI();
  }

  function resetTimer() {
    elapsedSec = 0;
    updateTimerUI();
  }

  /* ------------------------------------------------------------------------
     Theme Toggle (Dark Engineering <-> Bright Projector Light)
     ------------------------------------------------------------------------ */
  function toggleTheme() {
    const html = document.documentElement;
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    try {
      localStorage.setItem("robotics_talk_theme", next);
    } catch (_) {}
  }

  function loadSavedTheme() {
    try {
      const saved = localStorage.getItem("robotics_talk_theme");
      if (saved === "light" || saved === "dark") {
        document.documentElement.setAttribute("data-theme", saved);
      }
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     Inline Notes, Overview Modal & Help Modal
     ------------------------------------------------------------------------ */
  function toggleNotes(force) {
    notesOpen = typeof force === "boolean" ? force : !notesOpen;
    notesDrawer.classList.toggle("open", notesOpen);
    notesDrawer.setAttribute("aria-hidden", String(!notesOpen));
    btnNotes.classList.toggle("active", notesOpen);
  }

  function renderOverviewGrid() {
    overviewGrid.innerHTML = slides
      .map((s, idx) => {
        const pace = cumulativeMin[idx];
        return `
          <button class="overview-item ${idx === currentIdx ? "active" : ""}" data-idx="${idx}">
            <div class="overview-item-top">
              <span>${pad2(idx + 1)} · ${s.section}</span>
              <span>${pace.dur}m</span>
            </div>
            <div class="overview-item-title">${s.title}</div>
          </button>
        `;
      })
      .join("");

    overviewGrid.querySelectorAll(".overview-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        goToSlide(Number(btn.dataset.idx));
        toggleOverview(false);
      });
    });
  }

  function toggleOverview(force) {
    overviewOpen = typeof force === "boolean" ? force : !overviewOpen;
    if (overviewOpen) {
      toggleHelp(false);
      renderOverviewGrid();
    }
    overviewModal.classList.toggle("open", overviewOpen);
    overviewModal.setAttribute("aria-hidden", String(!overviewOpen));
    btnOverview.classList.toggle("active", overviewOpen);
  }

  function toggleHelp(force) {
    helpOpen = typeof force === "boolean" ? force : !helpOpen;
    if (helpOpen) toggleOverview(false);
    helpModal.classList.toggle("open", helpOpen);
    helpModal.setAttribute("aria-hidden", String(!helpOpen));
    btnHelp.classList.toggle("active", helpOpen);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  /* ------------------------------------------------------------------------
     Dual-Screen Synced Presenter Window (Works 100% offline / file://)
     ------------------------------------------------------------------------ */
  function openPresenterWindow() {
    if (presenterWin && !presenterWin.closed) {
      presenterWin.focus();
      syncPresenterWindow();
      return;
    }

    presenterWin = window.open(
      "",
      "RoboticsTalkPresenter",
      "width=1020,height=700,menubar=no,toolbar=no,location=no,status=no"
    );

    if (!presenterWin) {
      alert("浏览器拦截了弹窗，请允许弹窗后重试，或按 N 使用页内备注抽屉。");
      return;
    }

    presenterWin.document.open();
    presenterWin.document.write(`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>双屏演讲者视图 · 机器人硬件嵌入式分享</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
      background: #0b1120; color: #f8fafc;
      height: 100vh; display: flex; flex-direction: column; padding: 20px 24px; gap: 16px;
    }
    .top {
      display: flex; align-items: center; justify-content: space-between;
      background: #131c31; border: 1px solid rgba(148,163,184,0.2); border-radius: 12px; padding: 14px 20px;
    }
    .timer { font-family: ui-monospace, monospace; font-size: 32px; font-weight: 800; color: #34d399; }
    .pacing { font-family: ui-monospace, monospace; font-size: 14px; color: #fbbf24; margin-top: 4px; }
    .controls { display: flex; gap: 8px; }
    button {
      background: #1e293b; color: #f8fafc; border: 1px solid rgba(56,189,248,0.4);
      padding: 9px 16px; border-radius: 8px; font-size: 14px; font-weight: 700; cursor: pointer;
    }
    button:hover { background: rgba(56,189,248,0.2); }
    .main { display: grid; grid-template-columns: 1.35fr 0.65fr; gap: 16px; flex: 1; min-height: 0; }
    .card {
      background: #131c31; border: 1px solid rgba(148,163,184,0.2); border-radius: 12px;
      padding: 20px 22px; display: flex; flex-direction: column; gap: 12px; overflow: hidden;
    }
    .label { font-size: 12px; font-weight: 700; letter-spacing: 0.06em; color: #38bdf8; text-transform: uppercase; }
    .cur-title { font-size: 22px; font-weight: 800; color: #f8fafc; }
    .notes { flex: 1; overflow-y: auto; font-size: 17px; line-height: 1.75; color: #cbd5e1; padding-right: 6px; }
    .notes p { margin-bottom: 12px; }
    .notes strong { color: #f8fafc; }
    .next-box { background: #0f172a; border: 1px solid rgba(148,163,184,0.18); border-radius: 10px; padding: 16px; }
    .next-title { font-size: 17px; font-weight: 700; margin-top: 8px; color: #e2e8f0; line-height: 1.45; }
    .hint { font-size: 13px; color: #94a3b8; margin-top: auto; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="top">
    <div>
      <div id="pw-timer" class="timer">00:00 / 90:00</div>
      <div id="pw-pacing" class="pacing">本页建议 2 min</div>
    </div>
    <div class="controls">
      <button id="pw-prev">← 上一页</button>
      <button id="pw-next">下一页 →</button>
      <button id="pw-timer-btn">开始计时 (P)</button>
      <button id="pw-reset-btn">重置计时</button>
    </div>
  </div>
  <div class="main">
    <div class="card">
      <div id="pw-meta" class="label">SLIDE 01 / 22 · INTRO</div>
      <div id="pw-title" class="cur-title">标题</div>
      <div id="pw-notes" class="notes"></div>
    </div>
    <div class="card">
      <div class="label">下一页预览 · UP NEXT</div>
      <div class="next-box">
        <div id="pw-next-meta" style="font-size:12px; color:#fbbf24; font-family:monospace;">NEXT</div>
        <div id="pw-next-title" class="next-title">下一页标题</div>
      </div>
      <div class="hint">
        <strong>双屏使用建议：</strong><br />
        1. 将主窗口拖到教室投影屏幕并按 <b>F</b> 全屏；<br />
        2. 将本窗口留在你的笔记本屏幕上；<br />
        3. 无论在哪个窗口按 <b>← / → / Space</b>，两边都会同步翻页！
      </div>
    </div>
  </div>
</body>
</html>`);
    presenterWin.document.close();

    // Wire presenter window controls directly back to main window
    const doc = presenterWin.document;
    doc.getElementById("pw-prev").addEventListener("click", () => prevSlide());
    doc.getElementById("pw-next").addEventListener("click", () => nextSlide());
    doc.getElementById("pw-timer-btn").addEventListener("click", () => toggleTimer());
    doc.getElementById("pw-reset-btn").addEventListener("click", () => resetTimer());

    presenterWin.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        nextSlide();
      } else if (e.key === "ArrowLeft" || e.key === "Backspace" || e.key === "PageUp") {
        e.preventDefault();
        prevSlide();
      } else if (e.key.toLowerCase() === "p") {
        e.preventDefault();
        toggleTimer();
      }
    });

    syncPresenterWindow();
  }

  function syncPresenterWindow() {
    if (!presenterWin || presenterWin.closed) return;
    const doc = presenterWin.document;
    const slide = slides[currentIdx];
    const pace = cumulativeMin[currentIdx];
    const next = slides[currentIdx + 1];

    const metaEl = doc.getElementById("pw-meta");
    if (!metaEl) return;

    metaEl.textContent = `SLIDE ${pad2(currentIdx + 1)} / ${pad2(slides.length)} · ${slide.section} · ${slide.sectionName}`;
    doc.getElementById("pw-title").textContent = slide.title;
    doc.getElementById("pw-notes").innerHTML = slide.notes || "<p>（无备注）</p>";
    doc.getElementById("pw-pacing").textContent = `本页建议 ${pace.dur} min · 推荐累计进度：第 ${pace.start} – ${pace.end} 分钟`;

    if (next) {
      doc.getElementById("pw-next-meta").textContent = `SLIDE ${pad2(currentIdx + 2)} · ${next.section} · ${next.sectionName}`;
      doc.getElementById("pw-next-title").textContent = next.title;
    } else {
      doc.getElementById("pw-next-meta").textContent = "END OF DECK";
      doc.getElementById("pw-next-title").textContent = "已到最后一页（Q&A 结束）";
    }
    updateTimerUI();
  }

  /* ------------------------------------------------------------------------
     Print / PDF Export Builder
     ------------------------------------------------------------------------ */
  function buildPrintPages() {
    printRoot.innerHTML = "";
    slides.forEach((slide, idx) => {
      const wrapper = document.createElement("div");
      wrapper.className = "print-slide-wrapper";

      const canvas = document.createElement("div");
      canvas.className = `slide-canvas ${slide.isHero ? "is-hero" : ""}`;

      if (!slide.isHero) {
        canvas.innerHTML = `
          <header class="slide-chrome-top">
            <div class="chrome-left">
              <span class="chrome-badge">${slide.section}</span>
              <span class="chrome-section-name">${slide.sectionName}</span>
            </div>
            <div class="chrome-right">
              <span class="chrome-meta">2025级计算机专业 · 机器人硬件嵌入式分享</span>
              <span class="chrome-page">${pad2(idx + 1)} / ${pad2(slides.length)}</span>
            </div>
          </header>
        `;
      }

      const content = document.createElement("section");
      content.className = "slide-content";
      content.innerHTML = slide.render();
      canvas.appendChild(content);

      // Run onMount statically so interactive slides render their default view cleanly in PDF
      if (typeof slide.onMount === "function") {
        let stopFn = null;
        slide.onMount(content, (fn) => {
          stopFn = fn;
        });
        // Stop continuous rAF loops immediately after initial frame in print tree
        if (stopFn) {
          setTimeout(() => {
            try { stopFn(); } catch (_) {}
          }, 80);
        }
      }

      wrapper.appendChild(canvas);
      printRoot.appendChild(wrapper);
    });
  }

  window.addEventListener("beforeprint", buildPrintPages);
  window.addEventListener("afterprint", () => {
    printRoot.innerHTML = "";
  });

  /* ------------------------------------------------------------------------
     Keyboard, Mouse, Touch & HUD Auto-Fade
     ------------------------------------------------------------------------ */
  document.addEventListener("keydown", (e) => {
    // Allow Escape to close modals first
    if (e.key === "Escape") {
      if (overviewOpen) return toggleOverview(false);
      if (helpOpen) return toggleHelp(false);
      if (notesOpen) return toggleNotes(false);
      return;
    }

    if (overviewOpen || helpOpen) {
      if (e.key.toLowerCase() === "o") toggleOverview(false);
      if (e.key === "?") toggleHelp(false);
      return;
    }

    switch (e.key) {
      case "ArrowRight":
      case " ":
      case "PageDown":
        e.preventDefault();
        nextSlide();
        break;
      case "ArrowLeft":
      case "Backspace":
      case "PageUp":
        e.preventDefault();
        prevSlide();
        break;
      case "Home":
        e.preventDefault();
        goToSlide(0);
        break;
      case "End":
        e.preventDefault();
        goToSlide(slides.length - 1);
        break;
      case "o":
      case "O":
        e.preventDefault();
        toggleOverview();
        break;
      case "n":
      case "N":
        e.preventDefault();
        toggleNotes();
        break;
      case "s":
      case "S":
        e.preventDefault();
        openPresenterWindow();
        break;
      case "t":
      case "T":
        e.preventDefault();
        toggleTheme();
        break;
      case "p":
      case "P":
        e.preventDefault();
        toggleTimer();
        break;
      case "f":
      case "F":
        e.preventDefault();
        toggleFullscreen();
        break;
      case "?":
        e.preventDefault();
        toggleHelp();
        break;
    }
  });

  // Touch swipe for tablets/trackpads
  let touchStartX = 0;
  stageViewport.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  stageViewport.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 60) {
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  }, { passive: true });

  // Auto-fade HUD when idle
  function wakeHud() {
    hud.classList.remove("idle");
    clearTimeout(hudIdleTimer);
    hudIdleTimer = setTimeout(() => {
      hud.classList.add("idle");
    }, 3500);
  }
  document.addEventListener("mousemove", wakeHud, { passive: true });

  // Wire HUD buttons
  btnPrev.addEventListener("click", prevSlide);
  btnNext.addEventListener("click", nextSlide);
  btnTimer.addEventListener("click", toggleTimer);
  btnTimer.addEventListener("dblclick", resetTimer);
  btnOverview.addEventListener("click", () => toggleOverview());
  btnNotes.addEventListener("click", () => toggleNotes());
  btnPresenter.addEventListener("click", openPresenterWindow);
  btnTheme.addEventListener("click", toggleTheme);
  btnFullscreen.addEventListener("click", toggleFullscreen);
  btnHelp.addEventListener("click", () => toggleHelp());

  btnCloseNotes.addEventListener("click", () => toggleNotes(false));
  btnOpenPresenterFromNotes.addEventListener("click", openPresenterWindow);
  btnCloseOverview.addEventListener("click", () => toggleOverview(false));
  btnCloseHelp.addEventListener("click", () => toggleHelp(false));
  overviewModal.addEventListener("click", (e) => {
    if (e.target === overviewModal) toggleOverview(false);
  });
  helpModal.addEventListener("click", (e) => {
    if (e.target === helpModal) toggleHelp(false);
  });

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  loadSavedTheme();
  fitStage();
  wakeHud();

  // Read initial slide from URL hash (#slide-N)
  const hashMatch = window.location.hash.match(/^#slide-(\d+)$/);
  const initialIdx = hashMatch
    ? Math.max(0, Math.min(slides.length - 1, Number(hashMatch[1]) - 1))
    : 0;
  goToSlide(initialIdx, false);
  updateTimerUI();
})();
