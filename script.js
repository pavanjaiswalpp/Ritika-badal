/**
 * Interactive Logic for Siya & Dev Wedding Invitation
 * Reads all editable data from window.WEDDING_DATA (config.js).
 */
(function () {
  const data = window.WEDDING_DATA || {};

  // -----------------------------------------------------------
  // 1. POPULATE TEXT FIELDS & LINKS FROM config.js
  // -----------------------------------------------------------
  function hydrateFields() {
    document.querySelectorAll("[data-field]").forEach((el) => {
      const key = el.getAttribute("data-field");
      if (key && data[key]) {
        el.textContent = data[key];
      }
    });

    const mapLink = document.getElementById("venueMapLink");
    if (mapLink && data.venueMapUrl) {
      mapLink.href = data.venueMapUrl;
    }

    if (data.brideFirst && data.groomFirst) {
      document.title = `${data.brideFirst} & ${data.groomFirst} — Wedding Invitation`;
    }
  }

  // -----------------------------------------------------------
  // 1B. STAGE 0: VIDEO LOADING SCREEN CONTROLLER
  // -----------------------------------------------------------
  const loadingOverlay = document.getElementById("loadingOverlay");
  const loadingVideo = document.getElementById("loadingVideo");
  const loadingCaption = document.getElementById("loadingCaption");
  const loadingMuteBtn = document.getElementById("loadingMuteBtn");
  const loadingSkipBtn = document.getElementById("loadingSkipBtn");
  const loadingProgressTrack = document.getElementById("loadingProgressTrack");
  const loadingProgressFill = document.getElementById("loadingProgressFill");
  const menuReplayLoadingBtn = document.getElementById("menuReplayLoadingBtn");

  function initLoadingScreen() {
    const cfg = data.loadingScreen || {};
    if (!loadingOverlay || !loadingVideo || cfg.enabled === false) {
      if (loadingOverlay) loadingOverlay.classList.add("is-hidden");
      return;
    }

    const fadeMs = Number(cfg.fadeOutMs) > 0 ? Number(cfg.fadeOutMs) : 700;
    const startSec = Math.max(0, Number(cfg.startSeconds) || 0);
    const endSec = Math.max(0, Number(cfg.endSeconds) || 0);
    const rate = Number(cfg.playbackRate) > 0 ? Number(cfg.playbackRate) : 1;
    const zoom = Number(cfg.zoomScale) > 0 ? Number(cfg.zoomScale) : 1;

    loadingOverlay.style.setProperty("--loading-fade-ms", `${fadeMs}ms`);
    loadingOverlay.style.setProperty("--loading-zoom", String(zoom));
    loadingOverlay.classList.toggle("is-card-layout", cfg.layout === "card");

    if (cfg.videoSrc) loadingVideo.src = cfg.videoSrc;
    if (cfg.posterSrc) loadingVideo.poster = cfg.posterSrc;
    loadingVideo.muted = cfg.muted !== false;
    loadingVideo.defaultMuted = cfg.muted !== false;
    loadingVideo.playbackRate = rate;

    if (cfg.caption && loadingCaption) {
      loadingCaption.textContent = cfg.caption;
      loadingCaption.hidden = false;
    }

    if (loadingProgressTrack) {
      loadingProgressTrack.hidden = cfg.showProgressBar === false;
    }

    if (loadingSkipBtn) {
      if (cfg.skipLabel === "") {
        loadingSkipBtn.hidden = true;
      } else {
        loadingSkipBtn.textContent = cfg.skipLabel || "Skip";
      }
    }

    if (loadingMuteBtn) {
      loadingMuteBtn.hidden = cfg.showSoundToggle === false;
      loadingMuteBtn.setAttribute("aria-pressed", String(!loadingVideo.muted));
    }

    let finished = false;
    let fallbackTimer = null;

    function dismissLoadingScreen() {
      if (finished) return;
      finished = true;
      clearTimeout(fallbackTimer);
      loadingOverlay.classList.add("is-hidden");
      setTimeout(() => {
        loadingVideo.pause();
      }, fadeMs + 60);
    }

    function playFromStart() {
      finished = false;
      clearTimeout(fallbackTimer);
      loadingOverlay.classList.remove("is-hidden");
      loadingVideo.playbackRate = rate;
      try {
        loadingVideo.currentTime = startSec;
      } catch (_) {}
      if (loadingProgressFill) loadingProgressFill.style.width = "0%";

      const playPromise = loadingVideo.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // If browser blocks autoplay, auto-advance gracefully after a short pause
          if (cfg.autoAdvance !== false) {
            fallbackTimer = setTimeout(dismissLoadingScreen, 3200);
          }
        });
      }

      // Safety fallback in case video stalls on a slow network
      const expectedMs = ((endSec > startSec ? endSec - startSec : 11) / rate) * 1000 + 3500;
      if (cfg.autoAdvance !== false) {
        fallbackTimer = setTimeout(dismissLoadingScreen, expectedMs);
      }
    }

    loadingVideo.addEventListener("loadedmetadata", () => {
      loadingVideo.playbackRate = rate;
      if (startSec > 0 && loadingVideo.currentTime < startSec) {
        loadingVideo.currentTime = startSec;
      }
    });

    loadingVideo.addEventListener("timeupdate", () => {
      if (finished) return;
      const effectiveEnd =
        endSec > startSec && loadingVideo.duration
          ? Math.min(endSec, loadingVideo.duration)
          : loadingVideo.duration || 10;
      const span = Math.max(0.1, effectiveEnd - startSec);
      const pct = Math.min(100, Math.max(0, ((loadingVideo.currentTime - startSec) / span) * 100));
      if (loadingProgressFill) loadingProgressFill.style.width = `${pct.toFixed(1)}%`;

      if (endSec > startSec && loadingVideo.currentTime >= endSec && cfg.autoAdvance !== false) {
        dismissLoadingScreen();
      }
    });

    loadingVideo.addEventListener("ended", () => {
      if (loadingProgressFill) loadingProgressFill.style.width = "100%";
      if (cfg.autoAdvance !== false) {
        dismissLoadingScreen();
      }
    });

    loadingVideo.addEventListener("error", dismissLoadingScreen);

    if (loadingSkipBtn) {
      loadingSkipBtn.addEventListener("click", dismissLoadingScreen);
    }

    if (loadingMuteBtn) {
      loadingMuteBtn.addEventListener("click", () => {
        loadingVideo.muted = !loadingVideo.muted;
        loadingMuteBtn.setAttribute("aria-pressed", String(!loadingVideo.muted));
      });
    }

    if (menuReplayLoadingBtn) {
      menuReplayLoadingBtn.addEventListener("click", () => {
        if (quickMenu) quickMenu.setAttribute("hidden", "");
        resetAndReplayIntro();
        playFromStart();
      });
    }

    playFromStart();
  }

  // -----------------------------------------------------------
  // 2. INTRO SILK CURTAIN (PULL JHUMKA OR TAP) & GANESHA VEIL
  // -----------------------------------------------------------
  const introOverlay = document.getElementById("introOverlay");
  const ribbonTrigger = document.getElementById("ribbonTrigger");
  const blessingStage = document.getElementById("blessingStage");
  const skipIntroBtn = document.getElementById("skipIntroBtn");
  const replayIntroBtn = document.getElementById("replayIntroBtn");
  const menuReplayBtn = document.getElementById("menuReplayBtn");

  let introTimers = [];
  let introOpened = false;

  function clearIntroTimers() {
    introTimers.forEach((id) => clearTimeout(id));
    introTimers = [];
  }

  function finishIntro() {
    clearIntroTimers();
    introOverlay.classList.add("is-lifting");
    document.body.style.overflow = "";
    document.body.classList.remove("intro-active");
    introTimers.push(
      setTimeout(() => {
        introOverlay.classList.add("is-finished");
      }, 950)
    );
  }

  function startCurtainOpen() {
    if (introOpened) return;
    introOpened = true;
    ribbonTrigger.disabled = true;
    ribbonTrigger.style.transform = "";

    // Step 1: Unlace satin ribbons & untie bow/jhumka
    introOverlay.classList.add("is-unlacing");

    // Step 2: Part silk curtains & shower gentle rose petals over Ganesha veil
    introTimers.push(
      setTimeout(() => {
        introOverlay.classList.add("is-parting", "is-blessing");
        burstPetals(16);
      }, 430)
    );

    // Step 3: Smoothly lift Ganesha veil to reveal Jodhpur Hero
    introTimers.push(
      setTimeout(() => {
        finishIntro();
      }, 2800)
    );
  }

  function resetAndReplayIntro() {
    clearIntroTimers();
    introOpened = false;
    ribbonTrigger.disabled = false;
    ribbonTrigger.style.transform = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
    introOverlay.classList.remove(
      "is-finished",
      "is-lifting",
      "is-blessing",
      "is-parting",
      "is-unlacing"
    );
    document.body.style.overflow = "hidden";
    document.body.classList.add("intro-active");
  }

  if (introOverlay && ribbonTrigger) {
    document.body.style.overflow = "hidden";
    document.body.classList.add("intro-active");

    // Support both dragging the jhumka downward AND simple tap/click
    let dragStartY = null;
    let draggedEnough = false;

    ribbonTrigger.addEventListener("pointerdown", (e) => {
      if (introOpened) return;
      dragStartY = e.clientY;
      draggedEnough = false;
      ribbonTrigger.setPointerCapture(e.pointerId);
    });

    ribbonTrigger.addEventListener("pointermove", (e) => {
      if (dragStartY === null || introOpened) return;
      const deltaY = Math.max(0, Math.min(72, e.clientY - dragStartY));
      if (deltaY > 4) {
        ribbonTrigger.style.transform = `translateY(${deltaY * 0.45}px)`;
      }
      if (deltaY >= 36 && !draggedEnough) {
        draggedEnough = true;
        dragStartY = null;
        startCurtainOpen();
      }
    });

    ribbonTrigger.addEventListener("pointerup", () => {
      if (dragStartY === null) return;
      dragStartY = null;
      if (!introOpened) {
        startCurtainOpen();
      }
    });

    ribbonTrigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        startCurtainOpen();
      }
    });

    // Clicking the Ganesha blessing veil advances early if desired
    if (blessingStage) {
      blessingStage.addEventListener("click", finishIntro);
    }

    skipIntroBtn.addEventListener("click", () => {
      introOpened = true;
      finishIntro();
    });

    replayIntroBtn.addEventListener("click", resetAndReplayIntro);
    if (menuReplayBtn) {
      menuReplayBtn.addEventListener("click", () => {
        if (quickMenu) quickMenu.setAttribute("hidden", "");
        resetAndReplayIntro();
      });
    }
  }

  // -----------------------------------------------------------
  // 3. FLOATING ROSE PETALS EFFECT
  // -----------------------------------------------------------
  const petalsLayer = document.getElementById("petalsLayer");

  function spawnPetal() {
    if (!petalsLayer || document.hidden) return;
    const petal = document.createElement("span");
    petal.className = "rose-petal";
    const startLeft = Math.random() * 94 + 3;
    const drift = (Math.random() - 0.5) * 90;
    const spin = (Math.random() > 0.5 ? 1 : -1) * (160 + Math.random() * 180);
    const duration = 5.5 + Math.random() * 3.5;

    petal.style.left = `${startLeft}%`;
    petal.style.setProperty("--drift-x", `${drift.toFixed(0)}px`);
    petal.style.setProperty("--spin-deg", `${spin.toFixed(0)}deg`);
    petal.style.setProperty("--fall-dur", `${duration.toFixed(2)}s`);
    petal.style.width = `${10 + Math.random() * 6}px`;
    petal.style.height = `${12 + Math.random() * 7}px`;

    petalsLayer.appendChild(petal);
    setTimeout(() => petal.remove(), duration * 1000 + 200);
  }

  function burstPetals(count) {
    for (let i = 0; i < count; i++) {
      setTimeout(spawnPetal, i * 105);
    }
  }

  setInterval(() => {
    if (!document.hidden && petalsLayer && petalsLayer.childElementCount < 14) {
      spawnPetal();
    }
  }, 2200);

  // -----------------------------------------------------------
  // 4. OUR INVITATION DOUBLE DOORS (AUTO-OPEN ON SCROLL OR TAP)
  // -----------------------------------------------------------
  const invitationFrame = document.getElementById("invitationFrame");
  const invitationDoorsBtn = document.getElementById("invitationDoorsBtn");

  function openInvitationDoors() {
    if (!invitationFrame || invitationFrame.classList.contains("is-open")) return;
    invitationFrame.classList.add("is-open");
    burstPetals(9);
  }

  if (invitationDoorsBtn && invitationFrame) {
    invitationDoorsBtn.addEventListener("click", openInvitationDoors);
  }

  // -----------------------------------------------------------
  // 5. EMBROIDERY HOOP CALENDAR (PREV MONTH -> WEDDING MONTH FLIP)
  // -----------------------------------------------------------
  const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  function renderCalendarMonth(container, year, month, weddingDay) {
    if (!container) return;
    container.innerHTML = "";

    const monthTitle = document.createElement("p");
    monthTitle.className = "calendar-month";
    monthTitle.textContent = `${MONTH_NAMES[month]} ${year}`;
    container.appendChild(monthTitle);

    const grid = document.createElement("div");
    grid.className = "calendar-grid";
    grid.setAttribute("role", "grid");

    ["M", "T", "W", "T", "F", "S", "S"].forEach((d) => {
      const cell = document.createElement("span");
      cell.className = "cal-dow";
      cell.textContent = d;
      grid.appendChild(cell);
    });

    const firstDayJS = new Date(year, month, 1).getDay();
    const leadingBlanks = (firstDayJS + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < leadingBlanks; i++) {
      const empty = document.createElement("span");
      empty.className = "cal-day";
      grid.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const cell = document.createElement("span");
      cell.className = "cal-day";
      cell.textContent = String(day);

      if (weddingDay && day === weddingDay) {
        cell.classList.add("is-wedding-day");
        cell.setAttribute("aria-label", `${day} ${MONTH_NAMES[month]} ${year} — Wedding Day`);
        cell.insertAdjacentHTML(
          "beforeend",
          `<svg class="cal-heart-svg" viewBox="0 0 54 48" fill="none" aria-hidden="true">
            <path class="cal-heart-path" pathLength="1" d="M27 42 C15 33, 5 24, 5 14.5 C5 8, 10.2 3.8, 16.5 3.8 C21 3.8, 24.6 6.4, 27 10.2 C29.4 6.4, 33 3.8, 37.5 3.8 C43.8 3.8, 49 8, 49 14.5 C49 24, 39 33, 27 42 Z" />
          </svg>`
        );
      }
      grid.appendChild(cell);
    }

    container.appendChild(grid);
  }

  function buildWeddingCalendar() {
    const prevBox = document.getElementById("calPrevMonth");
    const currBox = document.getElementById("calCurrMonth");
    if (!prevBox || !currBox) return;

    const target = new Date(data.weddingDateISO || "2027-02-21T16:30:00+05:30");
    const year = target.getFullYear();
    const month = target.getMonth();
    const weddingDay = target.getDate();

    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;

    renderCalendarMonth(prevBox, prevYear, prevMonth, null);
    renderCalendarMonth(currBox, year, month, weddingDay);
  }

  function startCountdown() {
    const targetMs = new Date(data.weddingDateISO || "2027-02-21T16:30:00+05:30").getTime();
    const daysEl = document.getElementById("cdDays");
    const hoursEl = document.getElementById("cdHours");
    const minsEl = document.getElementById("cdMinutes");
    const secsEl = document.getElementById("cdSeconds");
    if (!daysEl) return;

    const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

    function update() {
      const diff = Math.max(0, targetMs - Date.now());
      daysEl.textContent = pad(Math.floor(diff / 86400000));
      hoursEl.textContent = pad(Math.floor((diff % 86400000) / 3600000));
      minsEl.textContent = pad(Math.floor((diff % 3600000) / 60000));
      secsEl.textContent = pad(Math.floor((diff % 60000) / 1000));
    }

    update();
    setInterval(update, 1000);
  }

  // Clickable .ics "Save to Calendar" download matching the underlined date
  const icsDownloadBtn = document.getElementById("icsDownloadBtn");
  if (icsDownloadBtn) {
    icsDownloadBtn.addEventListener("click", () => {
      const start = new Date(data.weddingDateISO || "2027-02-21T16:30:00+05:30");
      const end = new Date(start.getTime() + 5 * 3600 * 1000);
      const fmt = (d) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      const summary = `${data.brideFirst || "Siya"} & ${data.groomFirst || "Dev"} Wedding`;
      const location = `${data.venueName || "Umaid Bhawan Palace"}, ${data.venueAddress || "Jodhpur, Rajasthan"}`;
      const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "BEGIN:VEVENT",
        `DTSTART:${fmt(start)}`,
        `DTEND:${fmt(end)}`,
        `SUMMARY:${summary}`,
        `LOCATION:${location}`,
        `DESCRIPTION:${data.ceremonyTimings || "Wedding Celebration"}`,
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "wedding-save-the-date.ics";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  }

  // -----------------------------------------------------------
  // 6. RENDER CELEBRATIONS LIST FROM config.js
  // -----------------------------------------------------------
  function renderEvents() {
    const container = document.getElementById("eventsList");
    if (!container || !Array.isArray(data.events)) return;

    container.innerHTML = "";
    data.events.forEach((ev) => {
      const card = document.createElement("article");
      card.className = "event-card reveal-on-scroll";
      card.innerHTML = `
        <div class="event-photo-wrap">
          <img src="${ev.image || "assets/hero-jodhpur.jpg"}" alt="${ev.title || "Wedding event"}" class="event-photo" loading="lazy" />
        </div>
        <div class="event-body">
          <h3 class="event-title"></h3>
          <p class="event-datetime"></p>
          <p class="event-meta"></p>
          ${ev.dressCode ? `<span class="event-dress"></span>` : ""}
        </div>
      `;
      card.querySelector(".event-title").textContent = ev.title || "";
      card.querySelector(".event-datetime").textContent = ev.dateTime || "";
      card.querySelector(".event-meta").textContent = ev.location || "";
      if (ev.imagePosition) {
        card.querySelector(".event-photo").style.setProperty("--img-pos", ev.imagePosition);
      }
      if (ev.dressCode) {
        card.querySelector(".event-dress").textContent = `Attire: ${ev.dressCode}`;
      }
      container.appendChild(card);
    });
  }

  // -----------------------------------------------------------
  // 7. SCROLL REVEAL, DOOR OPEN & HOOP MONTH FLIP
  // -----------------------------------------------------------
  function setupScrollReveal() {
    const targets = document.querySelectorAll(".reveal-on-scroll");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");

          // Trigger Jan -> Feb flip + heart draw + petal sprinkle when hoop enters view
          if (entry.target.id === "hoopSection") {
            setTimeout(() => {
              entry.target.classList.add("is-flipped");
              setTimeout(() => burstPetals(9), 950);
            }, 450);
          }

          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.2 }
    );

    targets.forEach((el) => observer.observe(el));

    // Switch bottom-right Replay icon on Hero <-> Menu icon below Hero
    const heroEl = document.getElementById("hero");
    const quickMenuBtn = document.getElementById("quickMenuBtn");
    if (heroEl && replayIntroBtn && quickMenuBtn) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          const onHero = entries[0].isIntersecting;
          replayIntroBtn.classList.toggle("is-hidden-fab", !onHero);
          quickMenuBtn.classList.toggle("is-hidden-fab", onHero);
          if (onHero && quickMenu) quickMenu.setAttribute("hidden", "");
        },
        { threshold: 0.55 }
      );
      heroObserver.observe(heroEl);
    }
  }

  // -----------------------------------------------------------
  // 8. QUICK MENU & RSVP MODAL
  // -----------------------------------------------------------
  const quickMenuBtn = document.getElementById("quickMenuBtn");
  const quickMenu = document.getElementById("quickMenu");

  if (quickMenuBtn && quickMenu) {
    quickMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = quickMenu.hasAttribute("hidden");
      quickMenu.toggleAttribute("hidden", !willOpen);
      quickMenuBtn.setAttribute("aria-expanded", String(willOpen));
    });

    quickMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        quickMenu.setAttribute("hidden", "");
        quickMenuBtn.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (e) => {
      if (!quickMenu.contains(e.target) && e.target !== quickMenuBtn) {
        quickMenu.setAttribute("hidden", "");
        quickMenuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  const rsvpActionBtn = document.getElementById("rsvpActionBtn");
  const rsvpModal = document.getElementById("rsvpModal");
  const rsvpCloseBtn = document.getElementById("rsvpCloseBtn");
  const rsvpForm = document.getElementById("rsvpForm");
  const rsvpSuccess = document.getElementById("rsvpSuccess");
  const rsvpSuccessDetail = document.getElementById("rsvpSuccessDetail");

  if (rsvpActionBtn) {
    rsvpActionBtn.addEventListener("click", () => {
      if (data.rsvpUrl) {
        window.open(data.rsvpUrl, "_blank", "noopener,noreferrer");
      } else if (rsvpModal) {
        rsvpForm.hidden = false;
        rsvpSuccess.hidden = true;
        rsvpModal.hidden = false;
      }
    });
  }

  if (rsvpCloseBtn && rsvpModal) {
    rsvpCloseBtn.addEventListener("click", () => {
      rsvpModal.hidden = true;
    });
    rsvpModal.addEventListener("click", (e) => {
      if (e.target === rsvpModal) rsvpModal.hidden = true;
    });
  }

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(rsvpForm);
      const guestName = String(formData.get("guestName") || "Friend").trim();
      const status = formData.get("attendance");
      rsvpForm.hidden = true;
      rsvpSuccess.hidden = false;
      rsvpSuccessDetail.textContent =
        status === "attending"
          ? `We cannot wait to celebrate with you in ${data.city || "Jodhpur"}, ${guestName}!`
          : `Thank you for your heartfelt blessings, ${guestName}.`;
      burstPetals(10);
    });
  }

  // -----------------------------------------------------------
  // 9. MUSIC TOGGLE (CUSTOM MP3 OR SOFT BUILT-IN MELODY)
  // -----------------------------------------------------------
  const musicToggleBtn = document.getElementById("musicToggleBtn");
  const bgAudio = document.getElementById("bgAudio");
  let isPlaying = false;
  let audioCtx = null;
  let chimeTimer = null;

  function playGentleChimeNote(freq, durationSec) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.05);
  }

  function startBuiltInMelody() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0];
    let step = 0;
    playGentleChimeNote(notes[0], 1.8);
    chimeTimer = setInterval(() => {
      step = (step + 1) % notes.length;
      playGentleChimeNote(notes[step], 1.8);
    }, 950);
  }

  function stopBuiltInMelody() {
    if (chimeTimer) {
      clearInterval(chimeTimer);
      chimeTimer = null;
    }
  }

  if (musicToggleBtn) {
    if (data.musicSrc && bgAudio) {
      bgAudio.src = data.musicSrc;
    }
    musicToggleBtn.addEventListener("click", () => {
      isPlaying = !isPlaying;
      musicToggleBtn.setAttribute("aria-pressed", String(isPlaying));

      if (data.musicSrc && bgAudio) {
        if (isPlaying) {
          bgAudio.play().catch(() => {});
        } else {
          bgAudio.pause();
        }
      } else {
        if (isPlaying) {
          startBuiltInMelody();
        } else {
          stopBuiltInMelody();
        }
      }
    });
  }

  // Initialize
  hydrateFields();
  initLoadingScreen();
  buildWeddingCalendar();
  startCountdown();
  renderEvents();
  setupScrollReveal();
})();
