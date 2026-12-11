/* ==========================================================================
   IPAD PRESENTER REMOTE CONTROLLER LOGIC
   ========================================================================== */

(function () {
  const slides = window.SLIDES || [];
  const TOTAL_MINUTES = 90;

  let syncClient = null;
  let roomCode = "";
  let currentIdx = 0;
  let widgetStates = {};
  let blackoutOpen = false;
  let timerRunning = false;
  let elapsedSec = 0;
  let localTimerTick = null;
  let notesFontSize = 19;
  let hostSeen = false;
  let wakeLock = null;

  // Compute cumulative suggested time per slide
  const cumulativeMin = [];
  let acc = 0;
  slides.forEach((s) => {
    const start = acc;
    acc += s.durationMin || 3;
    cumulativeMin.push({ start, end: acc, dur: s.durationMin || 3 });
  });

  // DOM refs
  const joinScreen = document.getElementById("join-screen");
  const joinRoomInput = document.getElementById("join-room-input");
  const btnJoinRoom = document.getElementById("btn-join-room");
  const joinLastHint = document.getElementById("join-last-hint");

  const remoteApp = document.getElementById("remote-app");
  const btnStatusPill = document.getElementById("btn-status-pill");
  const connDot = document.getElementById("conn-dot");
  const connText = document.getElementById("conn-text");
  const roomPill = document.getElementById("room-pill");
  const remoteTimer = document.getElementById("remote-timer");
  const btnTimerToggle = document.getElementById("btn-timer-toggle");
  const btnTimerReset = document.getElementById("btn-timer-reset");
  const pacingPill = document.getElementById("pacing-pill");

  const currentSlideCard = document.getElementById("current-slide-card");
  const curPageBadge = document.getElementById("cur-page-badge");
  const curSection = document.getElementById("cur-section");
  const curTitle = document.getElementById("cur-title");

  const widgetPanel = document.getElementById("widget-panel");
  const widgetPanelTitle = document.getElementById("widget-panel-title");
  const widgetOptions = document.getElementById("widget-options");

  const notesContent = document.getElementById("notes-content");
  const btnFontDown = document.getElementById("btn-font-down");
  const btnFontUp = document.getElementById("btn-font-up");

  const nextPageMeta = document.getElementById("next-page-meta");
  const nextTitle = document.getElementById("next-title");

  const btnDrawerSlides = document.getElementById("btn-drawer-slides");
  const btnOpenDraw = document.getElementById("btn-open-draw");
  const btnOpenDrawTop = document.getElementById("btn-open-draw-top");
  const btnBlackout = document.getElementById("btn-blackout");
  const btnTheme = document.getElementById("btn-theme");
  const btnSwitchRoom = document.getElementById("btn-switch-room");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");

  const slidesModal = document.getElementById("slides-modal");
  const slidesList = document.getElementById("slides-list");
  const btnCloseSlides = document.getElementById("btn-close-slides");

  // Full-Screen iPad Live Drawing Studio refs
  const ipadDrawModal = document.getElementById("ipad-draw-modal");
  const ipadDrawStage = document.getElementById("ipad-draw-stage");
  const ipadSlideCanvas = document.getElementById("ipad-slide-canvas");
  const ipadChromeSection = document.getElementById("ipad-chrome-section");
  const ipadChromeSectionName = document.getElementById("ipad-chrome-section-name");
  const ipadChromePage = document.getElementById("ipad-chrome-page");
  const ipadSlideContent = document.getElementById("ipad-slide-content");
  const ipadDrawCanvas = document.getElementById("ipad-draw-canvas");
  const drawPageIndicator = document.getElementById("draw-page-indicator");
  const btnDrawPrev = document.getElementById("btn-draw-prev");
  const btnDrawNext = document.getElementById("btn-draw-next");
  const ipadToolGroup = document.getElementById("ipad-tool-group");
  const ipadColorGroup = document.getElementById("ipad-color-group");
  const btnPalmReject = document.getElementById("btn-palm-reject");
  const btnIpadUndo = document.getElementById("btn-ipad-undo");
  const btnIpadClear = document.getElementById("btn-ipad-clear");
  const btnCloseDraw = document.getElementById("btn-close-draw");

  let ipadAnnotator = null;
  let replicaCleanup = null;
  let drawStudioOpen = false;
  let palmRejectOn = false;
  let hostTheme = "dark";

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function formatTime(sec) {
    return `${pad2(Math.floor(sec / 60))}:${pad2(sec % 60)}`;
  }

  async function requestWakeLock() {
    if ("wakeLock" in navigator && document.visibilityState === "visible") {
      try {
        wakeLock = await navigator.wakeLock.request("screen");
      } catch (_) {}
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      requestWakeLock();
      if (syncClient && syncClient.connected) syncClient.send("ping");
    }
  });

  function updateTimerUI() {
    remoteTimer.textContent = `${formatTime(elapsedSec)} / ${TOTAL_MINUTES}:00`;
    btnTimerToggle.textContent = timerRunning ? "暂停计时" : "开始计时";
  }

  function syncLocalTicker() {
    clearInterval(localTimerTick);
    localTimerTick = null;
    if (timerRunning) {
      localTimerTick = setInterval(() => {
        elapsedSec++;
        updateTimerUI();
      }, 1000);
    }
    updateTimerUI();
  }

  function renderSlideUI() {
    const slide = slides[currentIdx];
    if (!slide) return;
    const pace = cumulativeMin[currentIdx];

    curPageBadge.textContent = `${pad2(currentIdx + 1)} / ${pad2(slides.length)}`;
    curSection.textContent = `${slide.section} · ${slide.sectionName}`;
    curTitle.textContent = slide.title;
    pacingPill.textContent = `本页建议 ${pace.dur}m · 累计 ${pace.start}–${pace.end}m`;

    notesContent.innerHTML = slide.notes || "<p>（本页无额外备注）</p>";
    notesContent.scrollTop = 0;

    // Next slide preview
    const next = slides[currentIdx + 1];
    if (next) {
      nextPageMeta.textContent = `P${pad2(currentIdx + 2)} · ${next.section}`;
      nextTitle.textContent = next.title;
    } else {
      nextPageMeta.textContent = "END";
      nextTitle.textContent = "已到最后一页（Q&A 互动交流）";
    }

    // Blackout active style
    btnBlackout.classList.toggle("active", blackoutOpen);
    btnBlackout.textContent = blackoutOpen ? "⬜ 恢复画面" : "⬛ 投影黑屏";

    // Context-aware interactive widget remote panel
    if (slide.remoteControls && Array.isArray(slide.remoteControls.options)) {
      const activeVal =
        widgetStates[slide.id] !== undefined
          ? widgetStates[slide.id]
          : slide.remoteControls.defaultValue;

      widgetPanel.hidden = false;
      widgetPanelTitle.textContent = slide.remoteControls.title;
      widgetOptions.innerHTML = slide.remoteControls.options
        .map((opt) => {
          const isActive = String(opt.value) === String(activeVal);
          return `<button class="widget-opt-btn ${isActive ? "active" : ""}" data-val="${opt.value}">${opt.label}</button>`;
        })
        .join("");

      widgetOptions.querySelectorAll(".widget-opt-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const raw = btn.dataset.val;
          const typedVal = /^\d+$/.test(raw) ? Number(raw) : raw;
          widgetStates[slide.id] = typedVal;
          renderSlideUI();
          sendCmd("widget", { slideId: slide.id, value: typedVal });
        });
      });
    } else {
      widgetPanel.hidden = true;
      widgetOptions.innerHTML = "";
    }

    if (!slidesModal.hidden) renderSlidesDrawer();
    if (ipadAnnotator) ipadAnnotator.setSlide(currentIdx);
    if (drawStudioOpen) renderReplicaSlide();
  }

  /* ------------------------------------------------------------------------
     iPad Full-Screen Live Slide Replica + Drawing Studio
     ------------------------------------------------------------------------ */
  function fitIpadReplica() {
    if (!drawStudioOpen) return;
    const rect = ipadDrawStage.getBoundingClientRect();
    const availW = Math.max(240, rect.width - 8);
    const availH = Math.max(135, rect.height - 8);
    const scale = Math.min(availW / 1280, availH / 720);
    ipadSlideCanvas.style.transform = `scale(${scale})`;
  }

  window.addEventListener("resize", fitIpadReplica);

  function cleanupReplicaSlide() {
    if (typeof replicaCleanup === "function") {
      try {
        replicaCleanup();
      } catch (_) {}
      replicaCleanup = null;
    }
  }

  function renderReplicaSlide() {
    const slide = slides[currentIdx];
    if (!slide) return;
    cleanupReplicaSlide();

    ipadDrawStage.setAttribute("data-theme", hostTheme || "dark");
    ipadSlideCanvas.classList.toggle("is-hero", Boolean(slide.isHero));
    ipadChromeSection.textContent = slide.section;
    ipadChromeSectionName.textContent = slide.sectionName;
    const pageStr = `${pad2(currentIdx + 1)} / ${pad2(slides.length)}`;
    ipadChromePage.textContent = pageStr;
    drawPageIndicator.textContent = pageStr;

    ipadSlideContent.innerHTML = slide.render();
    if (typeof slide.onMount === "function") {
      slide.onMount(
        ipadSlideContent,
        (fn) => {
          replicaCleanup = fn;
        },
        {
          getInitial: () => widgetStates[slide.id],
          registerSetter: () => {},
          notify: () => {}
        }
      );
    }

    if (ipadAnnotator) {
      ipadAnnotator.setSlide(currentIdx);
    }
    requestAnimationFrame(fitIpadReplica);
  }

  function initIpadAnnotator() {
    if (ipadAnnotator || !window.SlideAnnotationLayer || !ipadDrawCanvas) return;
    ipadAnnotator = new window.SlideAnnotationLayer(ipadDrawCanvas, {
      isLocalMode: () => lastSyncStatus.mode === "local" || lastSyncStatus.mode === "mqtt",
      onStrokeLive: (slideIdx, stroke) => {
        sendCmd("draw_live", { slideIdx, stroke });
      },
      onStrokeEnd: (slideIdx, stroke) => {
        sendCmd("draw_stroke", { slideIdx, stroke });
      },
      onLaserMove: (slideIdx, pts) => {
        sendCmd("draw_laser", { slideIdx, pts });
      }
    });

    ipadToolGroup.querySelectorAll("[data-tool]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tool = btn.dataset.tool;
        ipadAnnotator.setTool(tool);
        ipadToolGroup.querySelectorAll("[data-tool]").forEach((b) => {
          const isAct = b.dataset.tool === tool;
          b.classList.toggle("active", isAct);
          b.classList.toggle("ghost", !isAct);
        });
      });
    });

    ipadColorGroup.querySelectorAll("[data-color]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const color = btn.dataset.color;
        ipadAnnotator.setColor(color);
        ipadColorGroup.querySelectorAll("[data-color]").forEach((b) =>
          b.classList.toggle("active", b.dataset.color === color)
        );
      });
    });

    btnPalmReject.addEventListener("click", () => {
      palmRejectOn = !palmRejectOn;
      ipadAnnotator.setPalmRejection(palmRejectOn);
      btnPalmReject.textContent = palmRejectOn ? "✏️ 仅笔写:开" : "✋ 防误触:关";
      btnPalmReject.classList.toggle("active", palmRejectOn);
      btnPalmReject.classList.toggle("ghost", !palmRejectOn);
    });

    btnIpadUndo.addEventListener("click", () => {
      if (ipadAnnotator.undo(currentIdx)) {
        sendCmd("draw_undo", { slideIdx: currentIdx });
      }
    });

    btnIpadClear.addEventListener("click", () => {
      ipadAnnotator.clear(currentIdx);
      sendCmd("draw_clear", { slideIdx: currentIdx });
    });
  }

  function openDrawStudio() {
    initIpadAnnotator();
    drawStudioOpen = true;
    ipadDrawModal.hidden = false;
    ipadAnnotator.setEnabled(true);
    renderReplicaSlide();
  }

  function closeDrawStudio() {
    drawStudioOpen = false;
    if (ipadAnnotator) ipadAnnotator.setEnabled(false);
    cleanupReplicaSlide();
    ipadDrawModal.hidden = true;
  }

  function renderSlidesDrawer() {
    slidesList.innerHTML = slides
      .map((s, idx) => {
        const pace = cumulativeMin[idx];
        return `
          <button class="slide-jump-item ${idx === currentIdx ? "active" : ""}" data-idx="${idx}">
            <div class="slide-jump-top">
              <span>${pad2(idx + 1)} · ${s.section}</span>
              <span>${pace.dur}m</span>
            </div>
            <div class="slide-jump-title">${s.title}</div>
          </button>
        `;
      })
      .join("");

    slidesList.querySelectorAll(".slide-jump-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        currentIdx = idx;
        renderSlideUI();
        sendCmd("goto", { slideIdx: idx });
        slidesModal.hidden = true;
      });
    });
  }

  function sendCmd(type, data = {}) {
    if (syncClient) {
      syncClient.send(type, data);
    }
  }

  function applyHostState(state) {
    if (!state || typeof state !== "object") return;
    hostSeen = true;
    updateConnLabel();

    if (typeof state.slideIdx === "number" && state.slideIdx >= 0 && state.slideIdx < slides.length) {
      currentIdx = state.slideIdx;
    }
    if (state.widgetStates && typeof state.widgetStates === "object") {
      widgetStates = { ...widgetStates, ...state.widgetStates };
    } else if (state.slideId && state.widgetState !== undefined) {
      widgetStates[state.slideId] = state.widgetState;
    }
    if (typeof state.theme === "string") {
      hostTheme = state.theme;
      ipadDrawStage.setAttribute("data-theme", hostTheme);
    }
    if (typeof state.blackout === "boolean") {
      blackoutOpen = state.blackout;
    }
    if (typeof state.timerRunning === "boolean") {
      timerRunning = state.timerRunning;
    }
    if (typeof state.elapsedSec === "number") {
      elapsedSec = state.elapsedSec;
    }

    syncLocalTicker();
    renderSlideUI();
  }

  let lastSyncStatus = { state: "connecting", mode: "detecting" };
  function updateConnLabel() {
    if (lastSyncStatus.state === "connected") {
      connDot.className = "conn-dot online";
      const prefix =
        lastSyncStatus.mode === "local"
          ? "本地极速"
          : lastSyncStatus.mode === "mqtt"
          ? "云端高速"
          : "云端443";
      connText.textContent = hostSeen ? `${prefix} · 已连电脑` : `${prefix} · 待同步`;
    } else if (lastSyncStatus.state === "connecting") {
      connDot.className = "conn-dot";
      connText.textContent = "连接中...";
    } else {
      connDot.className = "conn-dot offline";
      connText.textContent = "已断开";
    }
  }

  function connectRoom(code) {
    const clean = window.RemoteSyncUtils.sanitizeRoom(code);
    if (!clean) return showJoinScreen();

    roomCode = clean;
    hostSeen = false;
    try {
      localStorage.setItem("robotics_talk_remote_room", roomCode);
    } catch (_) {}

    const url = new URL(window.location.href);
    url.searchParams.set("room", roomCode);
    history.replaceState(null, "", url.toString());

    joinScreen.hidden = true;
    remoteApp.hidden = false;
    roomPill.textContent = roomCode;

    if (syncClient) syncClient.stop();

    syncClient = new window.RemoteSync({
      role: "remote",
      room: roomCode,
      onStatus: (st) => {
        lastSyncStatus = st;
        updateConnLabel();
        if (st.state === "connected") {
          syncClient.send("hello", { ua: "iPadRemote" });
        }
      },
      onMessage: (msg) => {
        if (msg.role !== "host") return;
        if (msg.type === "state") {
          applyHostState(msg.data);
        } else if (msg.type === "draw_live" && msg.data && msg.data.stroke) {
          initIpadAnnotator();
          ipadAnnotator.updateRemoteLiveStroke(Number(msg.data.slideIdx), msg.data.stroke);
        } else if (msg.type === "draw_stroke" && msg.data && msg.data.stroke) {
          initIpadAnnotator();
          ipadAnnotator.addRemoteStroke(Number(msg.data.slideIdx), msg.data.stroke);
        } else if (msg.type === "draw_laser" && msg.data && Array.isArray(msg.data.pts)) {
          initIpadAnnotator();
          ipadAnnotator.pushRemoteLaser(Number(msg.data.slideIdx), msg.data.pts);
        } else if (msg.type === "draw_undo" && msg.data && ipadAnnotator) {
          ipadAnnotator.undo(Number(msg.data.slideIdx));
        } else if (msg.type === "draw_clear" && msg.data && ipadAnnotator) {
          ipadAnnotator.clear(Number(msg.data.slideIdx));
        }
      }
    });

    renderSlideUI();
    updateTimerUI();
    syncClient.start();
    requestWakeLock();
  }

  function showJoinScreen() {
    if (syncClient) {
      syncClient.stop();
      syncClient = null;
    }
    remoteApp.hidden = true;
    joinScreen.hidden = false;
    try {
      const last = localStorage.getItem("robotics_talk_remote_room");
      if (last) {
        joinRoomInput.value = last;
        joinLastHint.textContent = `上次连接的房间码：${last}（点击连接即可恢复）`;
      }
    } catch (_) {}
    setTimeout(() => joinRoomInput.focus(), 80);
  }

  /* ------------------------------------------------------------------------
     Events
     ------------------------------------------------------------------------ */
  btnJoinRoom.addEventListener("click", () => {
    const code = window.RemoteSyncUtils.sanitizeRoom(joinRoomInput.value);
    if (code.length < 2) {
      joinRoomInput.focus();
      return;
    }
    connectRoom(code);
  });

  joinRoomInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") btnJoinRoom.click();
  });

  btnPrev.addEventListener("click", () => {
    if (currentIdx > 0) {
      currentIdx--;
      renderSlideUI();
      sendCmd("prev");
    }
  });

  btnNext.addEventListener("click", () => {
    if (currentIdx < slides.length - 1) {
      currentIdx++;
      renderSlideUI();
      sendCmd("next");
    }
  });

  btnTimerToggle.addEventListener("click", () => {
    timerRunning = !timerRunning;
    syncLocalTicker();
    sendCmd("timer", { action: "toggle" });
  });

  btnTimerReset.addEventListener("click", () => {
    elapsedSec = 0;
    updateTimerUI();
    sendCmd("timer", { action: "reset" });
  });

  btnStatusPill.addEventListener("click", () => {
    sendCmd("ping");
  });

  btnBlackout.addEventListener("click", () => {
    blackoutOpen = !blackoutOpen;
    renderSlideUI();
    sendCmd("blackout", { open: blackoutOpen });
  });

  btnTheme.addEventListener("click", () => {
    sendCmd("theme");
  });

  btnSwitchRoom.addEventListener("click", () => {
    showJoinScreen();
  });

  btnDrawerSlides.addEventListener("click", () => {
    renderSlidesDrawer();
    slidesModal.hidden = false;
  });

  btnOpenDraw.addEventListener("click", openDrawStudio);
  btnOpenDrawTop.addEventListener("click", openDrawStudio);
  btnCloseDraw.addEventListener("click", closeDrawStudio);
  btnDrawPrev.addEventListener("click", () => btnPrev.click());
  btnDrawNext.addEventListener("click", () => btnNext.click());

  btnCloseSlides.addEventListener("click", () => {
    slidesModal.hidden = true;
  });

  slidesModal.addEventListener("click", (e) => {
    if (e.target === slidesModal) slidesModal.hidden = true;
  });

  // Font size adjustment for notes
  function applyNotesFont() {
    document.documentElement.style.setProperty("--notes-size", `${notesFontSize}px`);
    try {
      localStorage.setItem("robotics_notes_font", String(notesFontSize));
    } catch (_) {}
  }

  btnFontDown.addEventListener("click", () => {
    notesFontSize = Math.max(14, notesFontSize - 2);
    applyNotesFont();
  });

  btnFontUp.addEventListener("click", () => {
    notesFontSize = Math.min(28, notesFontSize + 2);
    applyNotesFont();
  });

  // Swipe left/right on current slide card
  let touchX = 0;
  currentSlideCard.addEventListener("touchstart", (e) => {
    touchX = e.changedTouches[0].clientX;
  }, { passive: true });

  currentSlideCard.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 55) {
      if (dx < 0) btnNext.click();
      else btnPrev.click();
    }
  }, { passive: true });

  // Support iPad Magic Keyboard arrows
  document.addEventListener("keydown", (e) => {
    if (!joinScreen.hidden) return;
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      btnNext.click();
    } else if (e.key === "ArrowLeft" || e.key === "Backspace") {
      e.preventDefault();
      btnPrev.click();
    }
  });

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  try {
    const savedFont = Number(localStorage.getItem("robotics_notes_font"));
    if (savedFont >= 14 && savedFont <= 28) {
      notesFontSize = savedFont;
      applyNotesFont();
    }
  } catch (_) {}

  const params = new URLSearchParams(window.location.search);
  const urlRoom = window.RemoteSyncUtils.sanitizeRoom(params.get("room"));
  if (urlRoom) {
    connectRoom(urlRoom);
  } else {
    showJoinScreen();
  }
})();
