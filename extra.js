// extra.js — Complete interactive upgrades for Studio Portal (IIFE-scoped, SPA/Dynamic-DOM safe)

(() => {
  const THEME_KEY = "music_site_theme";
  const REVISIONS_KEY = "music_site_revisions";
  const FEATURED_RELEASES_KEY = "music_site_featured_releases";
  const DELIVERABLES_KEY = "music_site_deliverables";
  const PENDING_ASSIGNMENT_KEY = "music_site_pending_assignment";
  const CREATOR_AVAILABILITY_KEY = "music_site_creator_availability";
  const CHAT_THREADS_KEY = "music_site_chat_threads";
  const ACTIVE_CHAT_KEY = "music_site_active_chat_id";

  const DEFAULT_DELIVERABLES = [
    "Rough Demo / Sketch",
    "Vocal / Lyric / Lineart Draft",
    "Mix / Color / Motion Pass",
    "Final Master & Stems"
  ];

  const MILESTONE_STEPS = [
    "1. Brief Received",
    "2. Demo / Sketch",
    "3. Revisions",
    "4. Final Delivered"
  ];

  const PORTAL_CREATOR_ROLES = ["composer", "lyricist", "illustrator", "mv"];

  function getCreatorDashboardUrl(role) {
    const normalized = String(role || "").toLowerCase();
    if (normalized === "composer") return "composer.html";
    if (PORTAL_CREATOR_ROLES.includes(normalized)) return "creator-studio.html";
    return "index.html";
  }

  function routeCreatorFromIndex() {
    const pageName = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (pageName !== "" && pageName !== "index.html") return;

    const params = new URLSearchParams(window.location.search);
    if (params.get("stay") === "1") return;

    const currentUser = JSON.parse(localStorage.getItem("music_site_current_user") || "null");
    if (!currentUser || !PORTAL_CREATOR_ROLES.includes(String(currentUser.role || "").toLowerCase())) return;

    const targetUrl = getCreatorDashboardUrl(currentUser.role);
    if (targetUrl && targetUrl !== "index.html") {
      window.location.replace(targetUrl);
    }
  }

  function injectExtrasStyles() {
    if (document.getElementById("extras-ui-styles")) return;
    const style = document.createElement("style");
    style.id = "extras-ui-styles";
    style.textContent = `
      .client-status-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.78rem;
        font-weight: 600;
        margin-bottom: 8px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(124, 108, 255, 0.16);
        color: var(--text, #f4f5ff);
      }
      .client-status-pill.is-completed {
        background: rgba(34, 197, 94, 0.18);
        border-color: rgba(34, 197, 94, 0.45);
      }
      .client-status-pill.is-revision {
        background: rgba(245, 158, 11, 0.18);
        border-color: rgba(245, 158, 11, 0.45);
      }
      .milestone-stepper {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
        gap: 6px;
        margin: 10px 0;
      }
      .milestone-step {
        padding: 6px 8px;
        border-radius: 8px;
        font-size: 0.78rem;
        border: 1px solid rgba(255, 255, 255, 0.1);
        background: rgba(255, 255, 255, 0.03);
        opacity: 0.65;
      }
      .milestone-step.done {
        opacity: 1;
        font-weight: 600;
        border-color: var(--accent, #7c6cff);
        background: rgba(124, 108, 255, 0.16);
      }
      .deliverables-box,
      .revision-box {
        margin-top: 10px;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        background: rgba(255, 255, 255, 0.02);
      }
      .deliverables-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 6px;
        font-size: 0.85rem;
      }
      .progress-track {
        height: 6px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        overflow: hidden;
        margin-bottom: 8px;
      }
      .progress-fill {
        height: 100%;
        background: var(--accent, #7c6cff);
        transition: width 0.2s ease;
      }
      .deliverables-list {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 6px;
      }
      .deliverable-item {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.82rem;
      }
      .revision-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin: 8px 0;
      }
      .revision-item {
        font-size: 0.82rem;
        padding: 6px 8px;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.04);
      }
      .revision-form {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 8px;
      }
      .revision-form input {
        flex: 1 1 220px;
      }
      .client-request-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 10px;
      }
      .request-filter-bar,
      .demo-seed-bar {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        margin-bottom: 14px;
      }
      .request-filter-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .action-btn.active {
        outline: 2px solid var(--accent, #7c6cff);
        background: rgba(124, 108, 255, 0.24);
      }
      .studio-chat-layout {
        display: grid;
        grid-template-columns: minmax(220px, 280px) 1fr;
        gap: 14px;
        margin-top: 12px;
      }
      @media (max-width: 720px) {
        .studio-chat-layout {
          grid-template-columns: 1fr;
        }
      }
      .chat-sidebar,
      .chat-main-pane {
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 10px;
        padding: 10px;
        background: rgba(255, 255, 255, 0.02);
      }
      .chat-thread-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-bottom: 12px;
      }
      .chat-thread-btn {
        width: 100%;
        text-align: left;
        justify-content: space-between;
        display: flex;
        align-items: center;
      }
      .chat-messages-box {
        min-height: 180px;
        max-height: 280px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 8px;
        border-radius: 8px;
        background: rgba(0, 0, 0, 0.16);
        margin-bottom: 10px;
      }
      .chat-msg-bubble {
        padding: 8px 10px;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.05);
        font-size: 0.85rem;
      }
      .chat-group-builder {
        border-top: 1px solid rgba(255, 255, 255, 0.1);
        padding-top: 10px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .chat-member-checks {
        display: flex;
        flex-direction: column;
        gap: 4px;
        max-height: 120px;
        overflow-y: auto;
        font-size: 0.82rem;
      }
    `;
    document.head.appendChild(style);
  }

  function normalizeAvailabilityMode(rawMode, fallbackOpen = true) {
    const val = String(rawMode || "").toLowerCase();
    if (val === "open") return "open";
    if (val === "waitlist") return "waitlist";
    if (val === "closed") return "closed";
    return fallbackOpen ? "open" : "closed";
  }

  function getAvailabilityMeta(mode) {
    if (mode === "waitlist") {
      return {
        mode: "waitlist",
        label: "Waitlist",
        isOpen: false,
        studioHint: "Queueing upcoming slots — responses or start dates may be delayed.",
        dropdownHint: "Creator status: On Waitlist — your request will be queued for the next open slot.",
        cardHint: "Currently accepting waitlist requests only.",
        ctaLabel: (name) => `Join ${name} Waitlist`
      };
    }
    if (mode === "closed") {
      return {
        mode: "closed",
        label: "Closed",
        isOpen: false,
        studioHint: "Closed for new requests.",
        dropdownHint: "Creator status: Closed — this creator is not currently taking new requests.",
        cardHint: "Currently closed for new requests.",
        ctaLabel: (name) => `Select ${name} (Closed)`
      };
    }
    return {
      mode: "open",
      label: "Open",
      isOpen: true,
      studioHint: "Accepting new commissions.",
      dropdownHint: "Creator status: Open for new commissions.",
      cardHint: "",
      ctaLabel: (name) => `Request ${name}`
    };
  }

  function getCreatorAvailabilityMap() {
    const users = JSON.parse(localStorage.getItem("music_site_users") || "[]");
    const studios = JSON.parse(localStorage.getItem("music_site_creator_studios") || "{}");
    const composerProf = JSON.parse(localStorage.getItem("music_site_composer_profile") || "{}");
    const overrides = JSON.parse(localStorage.getItem(CREATOR_AVAILABILITY_KEY) || "{}");

    const creators = users.filter((u) => PORTAL_CREATOR_ROLES.includes(String(u.role || "").toLowerCase()));
    const map = {};

    creators.forEach((c) => {
      const st = c.role === "composer" ? composerProf : (studios[c.role] || {});
      const defaultOpen = c.role === "composer" ? st.acceptingCommissions !== false : st.acceptingWork !== false;
      const custom = overrides[c.id];
      const mode = normalizeAvailabilityMode(
        custom?.mode,
        custom && typeof custom.isOpen === "boolean" ? custom.isOpen : defaultOpen
      );
      const meta = getAvailabilityMeta(mode);

      map[c.id] = {
        ...meta,
        dashboardUrl: getCreatorDashboardUrl(c.role),
        studio: st
      };
    });

    return { creators, availabilityMap: map };
  }

  function setCreatorAvailabilityMode(creatorId, mode) {
    if (!creatorId) return;
    const normalized = normalizeAvailabilityMode(mode, true);
    const overrides = JSON.parse(localStorage.getItem(CREATOR_AVAILABILITY_KEY) || "{}");
    overrides[creatorId] = {
      mode: normalized,
      isOpen: normalized === "open",
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(CREATOR_AVAILABILITY_KEY, JSON.stringify(overrides));
  }

  // 1. Theme Switcher
  function applyTheme(themeName) {
    const valid = ["indigo", "neon", "analog"].includes(themeName) ? themeName : "indigo";
    document.documentElement.setAttribute("data-theme", valid);
    localStorage.setItem(THEME_KEY, valid);
    document.querySelectorAll(".theme-btn[data-theme-choice]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themeChoice === valid);
    });
  }

  function initThemeSwitcher() {
    const saved = localStorage.getItem(THEME_KEY) || "indigo";
    applyTheme(saved);
  }

  // 2. Web Audio API Waveform Visualizer for <audio> elements
  function attachWaveformVisualizers() {
    const audios = Array.from(document.querySelectorAll("audio"));
    if (!audios.length) return;

    let audioCtx = null;

    audios.forEach((audio, idx) => {
      if (audio.dataset.vizAttached) return;
      audio.dataset.vizAttached = "true";

      const wrap = document.createElement("div");
      wrap.className = "visualizer-wrap";
      const canvas = document.createElement("canvas");
      canvas.className = "visualizer-canvas";
      canvas.width = 480;
      canvas.height = 54;
      canvas.id = `viz-canvas-${idx}`;
      wrap.appendChild(canvas);
      audio.insertAdjacentElement("afterend", wrap);

      const ctx = canvas.getContext("2d");
      let analyser = null;
      let dataArray = null;

      function drawIdle() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#7c6cff";
        ctx.fillStyle = accent;
        const bars = 36;
        const gap = 4;
        const barW = Math.max(4, (canvas.width - gap * (bars - 1)) / bars);
        for (let i = 0; i < bars; i++) {
          const h = 8 + ((i * 7) % 16);
          ctx.globalAlpha = 0.45;
          ctx.fillRect(i * (barW + gap), (canvas.height - h) / 2, barW, h);
        }
        ctx.globalAlpha = 1;
      }

      drawIdle();

      audio.addEventListener("play", () => {
        try {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          if (!AudioContextClass) return;
          if (!audioCtx) audioCtx = new AudioContextClass();
          if (audioCtx.state === "suspended") audioCtx.resume();

          if (!analyser) {
            const source = audioCtx.createMediaElementSource(audio);
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 128;
            source.connect(analyser);
            analyser.connect(audioCtx.destination);
            dataArray = new Uint8Array(analyser.frequencyBinCount);
          }

          const renderFrame = () => {
            if (audio.paused || audio.ended) {
              drawIdle();
              return;
            }
            requestAnimationFrame(renderFrame);
            analyser.getByteFrequencyData(dataArray);
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#7c6cff";
            const bars = 36;
            const step = Math.max(1, Math.floor(dataArray.length / bars));
            const gap = 4;
            const barW = Math.max(4, (canvas.width - gap * (bars - 1)) / bars);

            for (let i = 0; i < bars; i++) {
              const val = dataArray[i * step] / 255;
              const barH = Math.max(4, val * (canvas.height - 6));
              ctx.fillStyle = accent;
              ctx.fillRect(i * (barW + gap), canvas.height - barH, barW, barH);
            }
          };
          renderFrame();
        } catch (_) {}
      });
    });
  }

  // 3. Live Bundle Rates + Interactive Commission Estimator + Cross-Role Release Team Bundle
  function getLiveBundleItems() {
    const studios = JSON.parse(localStorage.getItem("music_site_creator_studios") || "{}");
    return [
      { id: "beat", label: "Custom Beat / Score", price: 180, days: 5, role: "composer" },
      {
        id: "lyrics",
        label: "Lyrics & Vocal Topline",
        price: Number(studios.lyricist?.baseRate) || 90,
        days: 3,
        role: "lyricist"
      },
      {
        id: "cover",
        label: "Single Cover Illustration",
        price: Number(studios.illustrator?.baseRate) || 150,
        days: 5,
        role: "illustrator"
      },
      {
        id: "mv",
        label: "Visualizer / Lyric MV",
        price: Number(studios.mv?.baseRate) || 250,
        days: 7,
        role: "mv"
      }
    ];
  }

  function renderBundleEstimator(container) {
    if (!container || container.dataset.mounted === "true") return;
    container.dataset.mounted = "true";

    const bundleItems = getLiveBundleItems();

    container.innerHTML = `
      <h2>Release Team &amp; Commission Estimator</h2>
      <p class="tier-desc">Select roles to include in your release package. Selecting 2+ roles unlocks a 15% bundle discount and creates linked briefs across studios.</p>
      <div class="estimator-grid" id="bundle-options">
        ${bundleItems.map((item) => `
          <label class="estimator-option">
            <span>
              <input type="checkbox" class="bundle-check" value="${item.id}" data-price="${item.price}" data-days="${item.days}" data-role="${item.role}" />
              <strong>${item.label}</strong>
            </span>
            <span>$${item.price}</span>
          </label>
        `).join("")}
      </div>
      <div class="estimator-summary">
        <div>
          <div>Total: <strong id="bundle-total">$0</strong> <span id="bundle-discount-note" class="muted-note"></span></div>
          <div class="muted-note">Est. Deposit (40%): <strong id="bundle-deposit">$0</strong> • Turnaround: <strong id="bundle-days">0 days</strong></div>
        </div>
        <button type="button" id="apply-bundle-btn" class="tier-cta">Apply Package to Submission Form</button>
      </div>
    `;

    function recalculate() {
      const checked = Array.from(container.querySelectorAll(".bundle-check:checked"));
      const rawTotal = checked.reduce((sum, el) => sum + Number(el.dataset.price || 0), 0);
      const hasDiscount = checked.length >= 2;
      const finalTotal = hasDiscount ? Math.round(rawTotal * 0.85) : rawTotal;
      const deposit = Math.round(finalTotal * 0.4);
      const maxDays = checked.reduce((max, el) => Math.max(max, Number(el.dataset.days || 0)), 0);

      const totalEl = container.querySelector("#bundle-total");
      const discEl = container.querySelector("#bundle-discount-note");
      const depEl = container.querySelector("#bundle-deposit");
      const daysEl = container.querySelector("#bundle-days");
      if (totalEl) totalEl.textContent = `$${finalTotal}`;
      if (discEl) discEl.textContent = hasDiscount ? `(15% bundle discount applied from $${rawTotal})` : "";
      if (depEl) depEl.textContent = `$${deposit}`;
      if (daysEl) daysEl.textContent = checked.length ? `~${maxDays} business days` : "0 days";
    }

    container.addEventListener("change", recalculate);

    container.querySelector("#apply-bundle-btn")?.addEventListener("click", () => {
      const checked = Array.from(container.querySelectorAll(".bundle-check:checked"));
      if (!checked.length) return;

      const roles = checked.map((el) => el.dataset.role);
      const labels = checked.map((el) => el.closest(".estimator-option").querySelector("strong").textContent);
      const totalText = container.querySelector("#bundle-total")?.textContent || "$0";

      const notesEl = document.getElementById("notes") || document.getElementById("brief");
      if (notesEl) {
        const bundleLine = `[Release Bundle: ${labels.join(" + ")} | Est. Total: ${totalText} | Assigned Studios: ${roles.join(", ")}]`;
        notesEl.value = notesEl.value ? `${notesEl.value}\n${bundleLine}` : bundleLine;
        notesEl.dispatchEvent(new Event("input", { bubbles: true }));
      }
      window.selectedReleaseBundleRoles = roles;
      notesEl?.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    recalculate();
  }

  // 3b. Per-Creator Open / Waitlist / Closed Status Toggle & Dashboard Link on Studio Pages
  function initCreatorStatusToggle() {
    if (document.getElementById("creator-status-toggle-bar")) return;

    const currentUser = JSON.parse(localStorage.getItem("music_site_current_user") || "null");
    const pageName = (window.location.pathname.split("/").pop() || "").toLowerCase();
    const isStudioPage = ["composer.html", "creator-studio.html"].includes(pageName);

    const { creators } = getCreatorAvailabilityMap();
    const activeCreator =
      (currentUser && PORTAL_CREATOR_ROLES.includes(String(currentUser.role || "").toLowerCase()) && creators.find((c) => c.id === currentUser.id)) ||
      (isStudioPage ? creators[0] : null);

    if (!activeCreator) return;

    const dashboardUrl = getCreatorDashboardUrl(activeCreator.role);
    const mainEl = document.querySelector("main") || document.body;
    const bar = document.createElement("section");
    bar.id = "creator-status-toggle-bar";
    bar.className = "card";
    bar.style.marginBottom = "16px";

    function renderToggleContent() {
      const freshMap = getCreatorAvailabilityMap().availabilityMap;
      const currentStatus = freshMap[activeCreator.id] || getAvailabilityMeta("open");

      bar.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
          <div>
            <strong>Studio Status for ${activeCreator.name} (${String(activeCreator.role || "").toUpperCase()})</strong>
            <div class="muted-note">
              Current availability: <span class="sample-tag" id="creator-status-pill">${currentStatus.label}</span>
              — ${currentStatus.studioHint}
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="action-btn ${currentStatus.mode === "open" ? "active" : ""}" data-avail-mode="open">
              Open
            </button>
            <button type="button" class="action-btn ${currentStatus.mode === "waitlist" ? "active" : ""}" data-avail-mode="waitlist">
              Waitlist
            </button>
            <button type="button" class="action-btn ${currentStatus.mode === "closed" ? "active" : ""}" data-avail-mode="closed">
              Closed
            </button>
            ${dashboardUrl && pageName !== dashboardUrl ? `<a class="action-btn" href="${dashboardUrl}">Open My Dashboard</a>` : ""}
          </div>
        </div>
      `;

      bar.querySelectorAll("button[data-avail-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          setCreatorAvailabilityMode(activeCreator.id, btn.dataset.availMode);
          initCreatorAssignment();
          const dir = document.getElementById("creator-directory-section");
          if (dir) {
            dir.dataset.mounted = "";
            renderCreatorDirectory(dir);
          }
          renderToggleContent();
        });
      });
    }

    mainEl.prepend(bar);
    renderToggleContent();
  }

  // 4. Direct Creator Assignment on Submission Form
  function initCreatorAssignment() {
    const select = document.getElementById("assigned-creator");
    if (!select) return;

    const { creators, availabilityMap } = getCreatorAvailabilityMap();
    const previousValue = select.value;

    const nextOptions =
      `<option value="">Any Available Studio Creator</option>` +
      creators.map((c) => {
        const avail = availabilityMap[c.id];
        const statusTag = avail ? avail.label : "Open";
        return `<option value="${c.id}">${c.name} (${c.role.toUpperCase()} • ${statusTag})</option>`;
      }).join("");

    if (select.innerHTML !== nextOptions) {
      select.innerHTML = nextOptions;
      if (previousValue) select.value = previousValue;
    }

    let noteEl = document.getElementById("creator-availability-note");
    if (!noteEl) {
      noteEl = document.createElement("small");
      noteEl.id = "creator-availability-note";
      noteEl.className = "muted-note";
      noteEl.style.display = "block";
      noteEl.style.marginTop = "4px";
      select.insertAdjacentElement("afterend", noteEl);
    }

    function updateAvailabilityNote() {
      const id = select.value;
      if (!id) {
        noteEl.textContent = "Showing all studio creators; Open creators have immediate capacity.";
        return;
      }
      const info = availabilityMap[id];
      if (!info) {
        noteEl.textContent = "";
        return;
      }
      noteEl.textContent = info.dropdownHint;
    }

    if (!select.dataset.availWired) {
      select.dataset.availWired = "true";
      select.addEventListener("change", updateAvailabilityNote);
    }
    updateAvailabilityNote();
  }

  // 5. Public Creator Roster with Search, Open-Only Filter, Direct Request, Chat & Individual Dashboard Link
  function renderCreatorDirectory(container) {
    if (!container || container.dataset.mounted === "true") return;
    container.dataset.mounted = "true";

    const { creators, availabilityMap } = getCreatorAvailabilityMap();

    container.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <h2>Creator Roster</h2>
          <p class="tier-desc">Browse registered composers, lyricists, illustrators, and MV creators.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <input type="search" id="roster-search-input" placeholder="Search name, role, or genre..." />
          <label style="font-size:0.85rem;display:flex;align-items:center;gap:5px;">
            <input type="checkbox" id="roster-open-only" /> Open Only
          </label>
        </div>
      </div>
      <div class="cards-grid" id="creator-roster-grid"></div>
    `;

    const grid = container.querySelector("#creator-roster-grid");
    const searchInput = container.querySelector("#roster-search-input");
    const openOnlyCheck = container.querySelector("#roster-open-only");

    function drawCards() {
      const q = (searchInput?.value || "").trim().toLowerCase();
      const onlyOpen = Boolean(openOnlyCheck?.checked);

      const filtered = creators.filter((c) => {
        const avail = availabilityMap[c.id] || getAvailabilityMeta("open");
        const st = avail.studio || {};
        if (onlyOpen && !avail.isOpen) return false;
        if (!q) return true;
        const hay = `${c.name} ${c.role} ${c.genres || ""} ${c.bio || ""} ${st.specialty || ""} ${avail.label || ""}`.toLowerCase();
        return hay.includes(q);
      });

      if (!filtered.length) {
        grid.innerHTML = `<p class="muted-note">No creators match your filter.</p>`;
        return;
      }

      grid.innerHTML = filtered.map((c) => {
        const avail = availabilityMap[c.id] || getAvailabilityMeta("open");
        const st = avail.studio || {};
        const rateText = st.baseRate ? `From $${st.baseRate}` : "Custom Tier Rates";
        const dashUrl = getCreatorDashboardUrl(c.role);
        const avatarHtml = c.avatar
          ? `<img src="${c.avatar}" alt="${c.name}" class="nav-avatar" />`
          : `<span class="sample-tag">${(c.name || "?").charAt(0).toUpperCase()}</span>`;

        return `
          <article class="creator-card">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
              ${avatarHtml}
              <div>
                <strong>${c.name}</strong>
                <div class="muted-note">${c.role.toUpperCase()} • <span class="sample-tag">${avail.label}</span></div>
              </div>
            </div>
            <p class="muted-note">${c.bio || st.specialty || "Creative studio specialist."}</p>
            ${avail.cardHint ? `<p class="muted-note" style="margin-top:4px;">${avail.cardHint}</p>` : ""}
            <div style="margin:8px 0;font-size:0.85rem;">
              <strong>${rateText}</strong> ${c.genres ? `• ${c.genres}` : ""}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="action-btn assign-direct-btn" data-creator-id="${c.id}">
                ${avail.ctaLabel(c.name)}
              </button>
              <button type="button" class="action-btn chat-creator-btn" data-creator-id="${c.id}" data-creator-name="${c.name}">
                Chat
              </button>
              <a class="action-btn" href="${dashUrl}">Dashboard</a>
            </div>
          </article>
        `;
      }).join("");
    }

    searchInput?.addEventListener("input", drawCards);
    openOnlyCheck?.addEventListener("change", drawCards);
    drawCards();
  }

  // 6. Creator Showcase Gallery with Category Filter Tabs
  function renderShowcaseGallery(container) {
    if (!container || container.dataset.mounted === "true") return;
    container.dataset.mounted = "true";

    const roles = [...PORTAL_CREATOR_ROLES];
    const items = [];
    roles.forEach((role) => {
      const list = JSON.parse(localStorage.getItem(`music_site_showcase_${role}`) || "[]");
      list.forEach((item) => items.push({ ...item, _role: role }));
    });

    container.innerHTML = `
      <h2>Creator Showcase</h2>
      <div class="filter-tabs" id="showcase-filter-tabs">
        <button type="button" class="theme-btn filter-tab active" data-filter="all">All</button>
        <button type="button" class="theme-btn filter-tab" data-filter="composer">Beats &amp; Scores</button>
        <button type="button" class="theme-btn filter-tab" data-filter="lyricist">Lyrics</button>
        <button type="button" class="theme-btn filter-tab" data-filter="illustrator">Cover Art</button>
        <button type="button" class="theme-btn filter-tab" data-filter="mv">Music Videos</button>
      </div>
      <div class="cards-grid" id="showcase-items-grid"></div>
    `;

    const grid = container.querySelector("#showcase-items-grid");

    function drawItems(filter) {
      const filtered = filter === "all" ? items : items.filter((i) => i._role === filter);
      if (!filtered.length) {
        grid.innerHTML = `<p class="muted-note">No showcase pieces in this category yet.</p>`;
        return;
      }
      grid.innerHTML = filtered.map((item) => {
        const title = item.title || item.name || "Untitled Piece";
        const desc = item.notes || item.description || item.genre || "";
        const imgHtml = item.image || item.cover || item.thumbnail
          ? `<img src="${item.image || item.cover || item.thumbnail}" alt="${title}" class="showcase-thumb" />`
          : "";
        return `
          <article class="showcase-card">
            ${imgHtml}
            <span class="sample-tag">${item._role}</span>
            <h3 style="margin:8px 0 4px;">${title}</h3>
            <p class="muted-note">${desc}</p>
          </article>
        `;
      }).join("");
    }

    container.addEventListener("click", (e) => {
      const tab = e.target.closest(".filter-tab");
      if (!tab) return;
      container.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      drawItems(tab.dataset.filter);
    });

    drawItems("all");
  }

  // 7. Live Status Pill, 4-Step Milestone Stepper, Client Actions, Revision Thread & Featured Toggle
  function getNormalizedStatus(card, reqId) {
    const submissions = JSON.parse(localStorage.getItem("music_site_submissions") || "[]");
    const matched = submissions.find((s, idx) => (s.id || `req-${idx}`) === reqId);

    const statusSelect = card.querySelector("select[data-status], select.status-select");
    const rawStatus = (
      statusSelect?.value ||
      matched?.status ||
      card.dataset.status ||
      card.textContent ||
      ""
    ).toLowerCase();

    if (rawStatus.includes("completed") || rawStatus.includes("delivered")) {
      return { key: "completed", label: "Completed", step: 4 };
    }
    if (rawStatus.includes("revision")) {
      return { key: "revision", label: "Revisions", step: 3 };
    }
    if (rawStatus.includes("in-progress") || rawStatus.includes("in progress")) {
      return { key: "in-progress", label: "In Progress", step: 2 };
    }
    return { key: "pending", label: "Pending", step: 1 };
  }

  function updateSubmissionStatusInStorage(card, reqId, nextStatus) {
    card.dataset.status = nextStatus;

    const statusSelect = card.querySelector("select[data-status], select.status-select");
    if (statusSelect) {
      const matchOption = Array.from(statusSelect.options).find(
        (opt) => opt.value.toLowerCase() === nextStatus.toLowerCase()
      );
      if (matchOption) {
        statusSelect.value = matchOption.value;
        statusSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }

    const submissions = JSON.parse(localStorage.getItem("music_site_submissions") || "[]");
    const idx = submissions.findIndex((s, i) => (s.id || `req-${i}`) === reqId);
    if (idx !== -1) {
      submissions[idx] = { ...submissions[idx], status: nextStatus };
      localStorage.setItem("music_site_submissions", JSON.stringify(submissions));
    }

    syncStatusAndStepper(card, reqId);
    renderFeaturedReleasesWall(document.getElementById("featured-releases-section"), true);
    applyRequestFilters();
  }

  function syncStatusAndStepper(card, reqId) {
    const info = getNormalizedStatus(card, reqId);
    card.dataset.status = info.key;

    let badge = card.querySelector(".client-status-pill");
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "client-status-pill";
      card.prepend(badge);
    }
    badge.classList.toggle("is-completed", info.key === "completed");
    badge.classList.toggle("is-revision", info.key === "revision");
    badge.textContent = info.key === "completed" ? "✓ Completed" : `Status: ${info.label}`;

    let stepper = card.querySelector(".milestone-stepper");
    if (!stepper) {
      stepper = document.createElement("div");
      stepper.className = "milestone-stepper";
      const delivBox = card.querySelector(".deliverables-box");
      const revBox = card.querySelector(".revision-box");
      card.insertBefore(stepper, delivBox || revBox || null);
    }

    stepper.innerHTML = MILESTONE_STEPS
      .map((label, i) => `<div class="milestone-step ${i + 1 <= info.step ? "done" : ""}">${label}</div>`)
      .join("");
  }

  function applyClientRequestScope() {
    const currentUser = JSON.parse(localStorage.getItem("music_site_current_user") || "null");
    if (!currentUser || currentUser.role !== "client") return;

    const cards = Array.from(document.querySelectorAll(".request-card"));
    if (!cards.length) return;

    const submissions = JSON.parse(localStorage.getItem("music_site_submissions") || "[]");
    const userEmail = (currentUser.email || "").trim().toLowerCase();
    const userName = (currentUser.name || "").trim().toLowerCase();

    cards.forEach((card, idx) => {
      const reqId = card.dataset.id || card.dataset.requestId || `req-${idx}`;
      const sub = submissions.find((s, i) => (s.id || `req-${i}`) === reqId) || submissions[idx];
      const cardText = (card.textContent || "").toLowerCase();

      const matchesOwner = Boolean(
        (sub && (
          (userEmail && (sub.email || "").toLowerCase() === userEmail) ||
          (userName && (sub.name || "").toLowerCase() === userName)
        )) ||
        (userEmail && cardText.includes(userEmail)) ||
        (userName && cardText.includes(userName))
      );

      card.style.opacity = matchesOwner ? "1" : "0.6";
    });
  }

  function initRequestFilterBar() {
    const cards = Array.from(document.querySelectorAll(".request-card"));
    if (!cards.length || document.getElementById("studio-request-filter-bar")) return;

    const firstCard = cards[0];
    const container = firstCard.parentElement;
    if (!container) return;

    const bar = document.createElement("div");
    bar.id = "studio-request-filter-bar";
    bar.className = "request-filter-bar";
    bar.innerHTML = `
      <div class="request-filter-pills" role="group" aria-label="Filter requests by status">
        <button type="button" class="action-btn active" data-status-filter="all">All</button>
        <button type="button" class="action-btn" data-status-filter="pending">Pending</button>
        <button type="button" class="action-btn" data-status-filter="in-progress">In Progress</button>
        <button type="button" class="action-btn" data-status-filter="revision">Revisions</button>
        <button type="button" class="action-btn" data-status-filter="completed">Completed</button>
      </div>
      <input type="search" id="request-search-input" placeholder="Search client, tier, genre, or notes..." />
    `;

    container.insertBefore(bar, firstCard);

    bar.addEventListener("click", (e) => {
      const pill = e.target.closest("button[data-status-filter]");
      if (!pill) return;
      bar.querySelectorAll("button[data-status-filter]").forEach((b) => b.classList.remove("active"));
      pill.classList.add("active");
      applyRequestFilters();
    });

    document.getElementById("request-search-input")?.addEventListener("input", applyRequestFilters);
    applyRequestFilters();
  }

  function applyRequestFilters() {
    const bar = document.getElementById("studio-request-filter-bar");
    const cards = Array.from(document.querySelectorAll(".request-card"));
    if (!bar || !cards.length) return;

    const activePill = bar.querySelector("button[data-status-filter].active");
    const statusFilter = activePill ? activePill.dataset.statusFilter : "all";
    const query = (document.getElementById("request-search-input")?.value || "").trim().toLowerCase();

    cards.forEach((card) => {
      const cardStatus = (card.dataset.status || "pending").toLowerCase();
      const matchesStatus = statusFilter === "all" || cardStatus === statusFilter;
      const matchesQuery = !query || (card.textContent || "").toLowerCase().includes(query);
      card.style.display = matchesStatus && matchesQuery ? "" : "none";
    });
  }

  function enhanceRequestCards() {
    const cards = document.querySelectorAll(".request-card");
    if (!cards.length) return;

    const revisionsMap = JSON.parse(localStorage.getItem(REVISIONS_KEY) || "{}");
    const featuredIds = JSON.parse(localStorage.getItem(FEATURED_RELEASES_KEY) || "[]");

    cards.forEach((card, index) => {
      const reqId = card.dataset.id || card.dataset.requestId || `req-${index}`;
      syncStatusAndStepper(card, reqId);

      if (card.dataset.enhanced) return;
      card.dataset.enhanced = "true";

      const threadItems = revisionsMap[reqId] || [];
      const revBox = document.createElement("div");
      revBox.className = "revision-box";
      revBox.innerHTML = `
        <strong>Revision &amp; Feedback Log</strong>
        <div class="revision-list" id="rev-list-${reqId}">
          ${threadItems.map((r) => `<div class="revision-item"><strong>${r.time}</strong> — ${r.note}</div>`).join("") || `<span class="muted-note">No revision notes yet.</span>`}
        </div>
        <form class="revision-form" data-req-id="${reqId}">
          <input type="text" placeholder="Add timestamp note (e.g., 0:45 boost bass or adjust cover font)..." required />
          <button type="submit" class="action-btn">Post Note</button>
        </form>
        <div class="client-request-actions">
          <button type="button" class="action-btn client-revise-btn" data-req-id="${reqId}">
            Request Revision
          </button>
          <button type="button" class="action-btn client-approve-btn" data-req-id="${reqId}">
            Approve &amp; Mark Completed
          </button>
          <button type="button" class="action-btn toggle-featured-btn" data-req-id="${reqId}">
            ${featuredIds.includes(reqId) ? "Unfeature Release" : "Feature on Releases Wall"}
          </button>
        </div>
      `;
      card.appendChild(revBox);
    });

    initRequestFilterBar();
    applyClientRequestScope();
    applyRequestFilters();
  }

  // 8. Deliverables Checklist & Assigned Creator Badge on Request Cards
  function enhanceDeliverablesAndAssignments() {
    const cards = document.querySelectorAll(".request-card");
    if (!cards.length) return;

    const delivMap = JSON.parse(localStorage.getItem(DELIVERABLES_KEY) || "{}");
    let subs = JSON.parse(localStorage.getItem("music_site_submissions") || "[]");
    const currentUser = JSON.parse(localStorage.getItem("music_site_current_user") || "null");

    const pendingRaw = sessionStorage.getItem(PENDING_ASSIGNMENT_KEY);
    if (pendingRaw && subs.length > 0 && !subs[0].assignedCreatorId) {
      try {
        const pending = JSON.parse(pendingRaw);
        subs[0] = { ...subs[0], ...pending };
        localStorage.setItem("music_site_submissions", JSON.stringify(subs));
      } catch (_) {}
      sessionStorage.removeItem(PENDING_ASSIGNMENT_KEY);
    }

    cards.forEach((card, index) => {
      if (card.dataset.delivEnhanced) return;
      card.dataset.delivEnhanced = "true";

      const reqId = card.dataset.id || card.dataset.requestId || `req-${index}`;
      const matchingSub = subs.find((s) => s.id === reqId) || subs[index];

      if (matchingSub && matchingSub.assignedCreatorName) {
        const isMe = currentUser && currentUser.id === matchingSub.assignedCreatorId;
        const badge = document.createElement("div");
        badge.className = "assigned-badge";
        badge.textContent = isMe
          ? `Assigned to You (${matchingSub.assignedCreatorName})`
          : `Assigned Creator: ${matchingSub.assignedCreatorName}`;
        card.insertBefore(badge, card.querySelector(".milestone-stepper") || null);
      }

      const savedChecks = delivMap[reqId] || {};
      const completedCount = DEFAULT_DELIVERABLES.filter((label) => !!savedChecks[label]).length;
      const pct = Math.round((completedCount / DEFAULT_DELIVERABLES.length) * 100);

      const box = document.createElement("div");
      box.className = "deliverables-box";
      box.innerHTML = `
        <div class="deliverables-header">
          <strong>Project Deliverables</strong>
          <span class="deliv-pct">${pct}% Complete</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="deliverables-list">
          ${DEFAULT_DELIVERABLES.map((label) => `
            <label class="deliverable-item">
              <input type="checkbox" class="deliv-check" data-req-id="${reqId}" data-label="${label}" ${savedChecks[label] ? "checked" : ""} />
              <span>${label}</span>
            </label>
          `).join("")}
        </div>
      `;

      const revBox = card.querySelector(".revision-box");
      card.insertBefore(box, revBox || null);
    });
  }

  // 9. Featured Releases & Client Notes Wall
  function renderFeaturedReleasesWall(container, force = false) {
    if (!container) return;
    if (!force && container.dataset.mounted === "true") return;
    container.dataset.mounted = "true";

    const featuredIds = JSON.parse(localStorage.getItem(FEATURED_RELEASES_KEY) || "[]");
    const submissions = JSON.parse(localStorage.getItem("music_site_submissions") || "[]");

    const releases = submissions.filter((s, i) => {
      const id = s.id || `req-${i}`;
      return featuredIds.includes(id) || s.status === "completed";
    }).slice(0, 6);

    container.innerHTML = `
      <h2>Featured Releases &amp; Client Notes</h2>
      <p class="tier-desc">Completed commissions and featured productions from the studio.</p>
      <div class="cards-grid">
        ${releases.length ? releases.map((r) => `
          <article class="release-card">
            <span class="sample-tag">${r.tier || "Commission"}</span>
            <h3 style="margin:8px 0 4px;">${r.projectTitle || r.title || "Untitled Project"}</h3>
            <p class="muted-note">By ${r.name || "Client"} • Status: ${r.status || "completed"}</p>
            ${r.notes ? `<p style="margin-top:8px;font-size:0.9rem;">“${r.notes}”</p>` : ""}
          </article>
        `).join("") : `<p class="muted-note">Mark submissions as completed or click "Feature on Releases Wall" on a request card to showcase them here.</p>`}
      </div>
    `;
  }

  // 10. Demo Data Seeder & Reset + JSON Backup Export / Import (Admin Panel)
  function seedDemoStudioData() {
    const existingUsers = JSON.parse(localStorage.getItem("music_site_users") || "[]");
    const demoCreators = [
      { id: "creator-aria", name: "Aria Lin", role: "composer", genres: "Synthwave, Game OST", bio: "Melodic synth & orchestral arrangements." },
      { id: "creator-mika", name: "Mika Sato", role: "lyricist", genres: "Pop, R&B Topline", bio: "Hooks, vocal melodies, and bilingual lyrics." },
      { id: "creator-sora", name: "Sora Vance", role: "illustrator", genres: "Anime, Editorial", bio: "Single covers, character art, and visual concepts." },
      { id: "creator-ren", name: "Ren Kurosawa", role: "mv", genres: "2D Motion, Lyric MV", bio: "Animated visualizers and lyric music videos." }
    ];

    const mergedUsers = [...existingUsers];
    demoCreators.forEach((dc) => {
      if (!mergedUsers.some((u) => u.id === dc.id)) mergedUsers.push(dc);
    });
    localStorage.setItem("music_site_users", JSON.stringify(mergedUsers));

    const availability = JSON.parse(localStorage.getItem(CREATOR_AVAILABILITY_KEY) || "{}");
    availability["creator-aria"] = { mode: "open", isOpen: true };
    availability["creator-mika"] = { mode: "open", isOpen: true };
    availability["creator-sora"] = { mode: "waitlist", isOpen: false };
    availability["creator-ren"] = { mode: "closed", isOpen: false };
    localStorage.setItem(CREATOR_AVAILABILITY_KEY, JSON.stringify(availability));

    const existingSubs = JSON.parse(localStorage.getItem("music_site_submissions") || "[]");
    const demoSubs = [
      {
        id: "req-demo-1",
        projectTitle: "Midnight Frequency",
        name: "Nova Collective",
        email: "nova@example.com",
        tier: "custom-beat",
        assignedCreatorId: "creator-aria",
        assignedCreatorName: "Aria Lin",
        genre: "Dark Synth, 118 BPM",
        notes: "Need driving arp bass and clean stems for EP opener.",
        status: "in-progress",
        createdAt: new Date().toISOString()
      },
      {
        id: "req-demo-2",
        projectTitle: "Glass Horizon",
        name: "Kaito",
        email: "kaito@example.com",
        tier: "full-score",
        assignedCreatorId: "creator-mika",
        assignedCreatorName: "Mika Sato",
        genre: "Indie Pop, 96 BPM",
        notes: "Final master approved and ready for release.",
        status: "completed",
        createdAt: new Date().toISOString()
      }
    ];

    demoSubs.forEach((ds) => {
      if (!existingSubs.some((s) => s.id === ds.id)) existingSubs.unshift(ds);
    });
    localStorage.setItem("music_site_submissions", JSON.stringify(existingSubs));
  }

  function resetStudioDataKeys() {
    const keysToClear = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("music_site_") && k !== "music_site_current_user") {
        keysToClear.push(k);
      }
    }
    keysToClear.forEach((k) => localStorage.removeItem(k));
    sessionStorage.removeItem(PENDING_ASSIGNMENT_KEY);
    sessionStorage.removeItem(ACTIVE_CHAT_KEY);
  }

  function initDemoAndBackupControls() {
    const adminMain = document.getElementById("admin-main");
    const targetParent = adminMain || document.querySelector("main") || document.body;

    if (!document.getElementById("studio-demo-bar")) {
      const demoBar = document.createElement("div");
      demoBar.id = "studio-demo-bar";
      demoBar.className = "demo-seed-bar card";
      demoBar.style.marginBottom = "14px";
      demoBar.innerHTML = `
        <div>
          <strong>Studio Sandbox Tools</strong>
          <span class="muted-note" id="demo-seed-status"></span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="seed-demo-btn" class="action-btn">Seed Sample Data</button>
          <button type="button" id="reset-demo-btn" class="action-btn">Reset Studio Data</button>
        </div>
      `;
      if (adminMain) {
        adminMain.prepend(demoBar);
      } else {
        targetParent.appendChild(demoBar);
      }
    }

    if (adminMain && !document.getElementById("studio-backup-bar")) {
      const bar = document.createElement("div");
      bar.id = "studio-backup-bar";
      bar.className = "backup-bar";
      bar.innerHTML = `
        <strong>Data Backup:</strong>
        <button type="button" id="export-json-btn" class="action-btn">Export Backup (.json)</button>
        <label class="action-btn" style="cursor:pointer;">
          Import Backup (.json)
          <input type="file" id="import-json-input" accept="application/json" hidden />
        </label>
        <span id="backup-status" class="muted-note"></span>
      `;

      const toolbar = adminMain.querySelector(".toolbar");
      adminMain.insertBefore(bar, toolbar || null);
    }
  }

  // 11. Direct Chat with Composers / Music Groups & Custom Group Chat Builder
  function getChatThreads() {
    const stored = JSON.parse(localStorage.getItem(CHAT_THREADS_KEY) || "null");
    if (Array.isArray(stored) && stored.length) return stored;

    const defaults = [
      {
        id: "thread-music-group",
        title: "Studio Music Group",
        type: "group",
        members: ["Composer", "Lyricist", "Illustrator", "MV"],
        messages: [
          {
            sender: "Studio Bot",
            time: "Now",
            text: "Welcome to the music group chat! Coordinate beats, lyrics, cover art, and MV cues here."
          }
        ]
      }
    ];
    localStorage.setItem(CHAT_THREADS_KEY, JSON.stringify(defaults));
    return defaults;
  }

  function saveChatThreads(threads) {
    localStorage.setItem(CHAT_THREADS_KEY, JSON.stringify(threads));
  }

  function openDirectChatWithCreator(creatorId, creatorName) {
    const cleanName = creatorName || "Composer";
    const threadId = `dm-${creatorId || cleanName.toLowerCase().replace(/\s+/g, "-")}`;
    const threads = getChatThreads();
    if (!threads.some((t) => t.id === threadId)) {
      threads.unshift({
        id: threadId,
        title: `Chat: ${cleanName}`,
        type: "direct",
        members: [cleanName],
        messages: []
      });
      saveChatThreads(threads);
    }
    sessionStorage.setItem(ACTIVE_CHAT_KEY, threadId);
    renderStudioChat(document.getElementById("studio-chat-section"), true);
    document.getElementById("studio-chat-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function renderStudioChat(container, force = false) {
    let target = container || document.getElementById("studio-chat-section");
    if (!target) {
      const mainEl = document.querySelector("main");
      if (!mainEl) return;
      target = document.createElement("section");
      target.id = "studio-chat-section";
      target.className = "card";
      target.style.marginTop = "16px";
      mainEl.appendChild(target);
    }

    if (!force && target.dataset.mounted === "true") return;
    target.dataset.mounted = "true";

    const { creators } = getCreatorAvailabilityMap();
    const threads = getChatThreads();
    let activeId = sessionStorage.getItem(ACTIVE_CHAT_KEY);
    if (!activeId || !threads.some((t) => t.id === activeId)) {
      activeId = threads[0]?.id || "";
      sessionStorage.setItem(ACTIVE_CHAT_KEY, activeId);
    }
    const activeThread = threads.find((t) => t.id === activeId) || threads[0];

    const composerOptions = creators.filter((c) => c.role === "composer");
    const selectableMembers = creators.length
      ? creators
      : [
          { id: "role-composer", name: "Composer", role: "composer" },
          { id: "role-lyricist", name: "Lyricist", role: "lyricist" },
          { id: "role-illustrator", name: "Illustrator", role: "illustrator" },
          { id: "role-mv", name: "MV Creator", role: "mv" }
        ];

    target.innerHTML = `
      <h2>Composer &amp; Group Chat</h2>
      <p class="tier-desc">Message a composer or music group directly, or create a custom group chat for a project.</p>
      <div class="studio-chat-layout">
        <div class="chat-sidebar">
          <div style="margin-bottom:8px;">
            <label for="quick-composer-dm" style="font-size:0.82rem;display:block;margin-bottom:4px;">Direct Chat with Composer</label>
            <div style="display:flex;gap:6px;">
              <select id="quick-composer-dm" style="flex:1;min-width:0;">
                <option value="">Select composer...</option>
                ${(composerOptions.length ? composerOptions : creators).map((c) => `
                  <option value="${c.id}" data-name="${c.name}">${c.name} (${c.role})</option>
                `).join("")}
              </select>
              <button type="button" class="action-btn" id="start-composer-dm-btn">Chat</button>
            </div>
          </div>

          <strong style="font-size:0.85rem;display:block;margin-bottom:6px;">Channels &amp; Groups</strong>
          <div class="chat-thread-list" id="chat-thread-list">
            ${threads.map((t) => `
              <button type="button" class="action-btn chat-thread-btn ${t.id === activeThread?.id ? "active" : ""}" data-thread-id="${t.id}">
                <span>${t.type === "group" ? "#" : "@"} ${t.title}</span>
                <span class="muted-note" style="font-size:0.75rem;">${t.messages.length}</span>
              </button>
            `).join("")}
          </div>

          <form class="chat-group-builder" id="create-group-chat-form">
            <strong style="font-size:0.85rem;">Create Group Chat</strong>
            <input type="text" id="new-group-name" placeholder="Group name (e.g., EP Release Squad)" required />
            <div class="chat-member-checks">
              ${selectableMembers.map((m) => `
                <label style="display:flex;align-items:center;gap:6px;">
                  <input type="checkbox" class="group-member-check" value="${m.name}" />
                  <span>${m.name} (${m.role})</span>
                </label>
              `).join("")}
            </div>
            <button type="submit" class="action-btn">Create Group</button>
          </form>
        </div>

        <div class="chat-main-pane">
          <div style="border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:8px;margin-bottom:8px;">
            <strong>${activeThread ? activeThread.title : "No channel selected"}</strong>
            <div class="muted-note" style="font-size:0.8rem;">
              ${activeThread?.members?.length ? `Members: ${activeThread.members.join(", ")}` : "Direct studio thread"}
            </div>
          </div>

          <div class="chat-messages-box" id="chat-messages-box">
            ${
              activeThread && activeThread.messages.length
                ? activeThread.messages.map((m) => `
                    <div class="chat-msg-bubble">
                      <strong>${m.sender}</strong> <span class="muted-note" style="font-size:0.75rem;">• ${m.time}</span>
                      <div style="margin-top:3px;">${m.text}</div>
                    </div>
                  `).join("")
                : `<p class="muted-note">No messages yet. Send the first message below.</p>`
            }
          </div>

          <form id="send-chat-msg-form" style="display:flex;gap:8px;flex-wrap:wrap;">
            <input type="text" id="chat-msg-input" placeholder="Write a message to the composer or group..." style="flex:1 1 200px;" required />
            <button type="submit" class="action-btn">Send</button>
          </form>
        </div>
      </div>
    `;
  }

  // Global delegated event listeners (survive any DOM re-render without needing refresh)
  function wireGlobalEvents() {
    if (document.body.dataset.extrasGlobalWired === "true") return;
    document.body.dataset.extrasGlobalWired = "true";

    document.addEventListener("click", (e) => {
      // Theme switcher
      const themeBtn = e.target.closest(".theme-btn[data-theme-choice]");
      if (themeBtn) {
        applyTheme(themeBtn.dataset.themeChoice);
        return;
      }

      // Direct chat button on creator roster
      const chatBtn = e.target.closest(".chat-creator-btn");
      if (chatBtn) {
        openDirectChatWithCreator(chatBtn.dataset.creatorId, chatBtn.dataset.creatorName);
        return;
      }

      // Direct assign button on creator roster
      const assignBtn = e.target.closest(".assign-direct-btn");
      if (assignBtn) {
        const select = document.getElementById("assigned-creator");
        if (select) {
          select.value = assignBtn.dataset.creatorId;
          select.dispatchEvent(new Event("change", { bubbles: true }));
          select.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }

      // Start composer DM from chat sidebar
      const dmBtn = e.target.closest("#start-composer-dm-btn");
      if (dmBtn) {
        const sel = document.getElementById("quick-composer-dm");
        const opt = sel?.selectedOptions?.[0];
        if (sel?.value) {
          openDirectChatWithCreator(sel.value, opt?.dataset?.name || opt?.textContent || "Composer");
        }
        return;
      }

      // Switch active chat thread
      const threadBtn = e.target.closest(".chat-thread-btn");
      if (threadBtn) {
        sessionStorage.setItem(ACTIVE_CHAT_KEY, threadBtn.dataset.threadId);
        renderStudioChat(document.getElementById("studio-chat-section"), true);
        return;
      }

      // Seed / Reset demo data
      if (e.target.closest("#seed-demo-btn")) {
        seedDemoStudioData();
        const statusEl = document.getElementById("demo-seed-status");
        if (statusEl) statusEl.textContent = " Sample creators & briefs loaded.";
        mountAllUpgrades(true);
        return;
      }

      if (e.target.closest("#reset-demo-btn")) {
        resetStudioDataKeys();
        const statusEl = document.getElementById("demo-seed-status");
        if (statusEl) statusEl.textContent = " Studio keys cleared.";
        mountAllUpgrades(true);
        return;
      }

      // Export JSON backup
      if (e.target.closest("#export-json-btn")) {
        const dump = {};
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith("music_site_")) {
            dump[key] = localStorage.getItem(key);
          }
        }
        const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `studio-portal-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        const st = document.getElementById("backup-status");
        if (st) st.textContent = "Backup exported.";
        return;
      }

      // Request card status buttons
      const statusBtn = e.target.closest(".request-card button[data-status], .request-card .status-btn");
      if (statusBtn) {
        const card = statusBtn.closest(".request-card");
        const cardsList = Array.from(document.querySelectorAll(".request-card"));
        const idx = cardsList.indexOf(card);
        const reqId = card.dataset.id || card.dataset.requestId || `req-${idx}`;
        if (statusBtn.dataset.status) {
          card.dataset.status = statusBtn.dataset.status;
        }
        requestAnimationFrame(() => {
          syncStatusAndStepper(card, reqId);
          renderFeaturedReleasesWall(document.getElementById("featured-releases-section"), true);
          applyRequestFilters();
        });
        return;
      }

      // Client Request Revision
      const reviseBtn = e.target.closest(".client-revise-btn");
      if (reviseBtn) {
        const card = reviseBtn.closest(".request-card");
        const reqId = reviseBtn.dataset.reqId;
        updateSubmissionStatusInStorage(card, reqId, "revision");
        const revInput = card.querySelector(".revision-form input");
        if (revInput) {
          revInput.placeholder = "Describe requested revision (e.g., 1:12 lower snare or tweak cover typography)...";
          revInput.focus();
        }
        return;
      }

      // Client Approve & Mark Completed
      const approveBtn = e.target.closest(".client-approve-btn");
      if (approveBtn) {
        const card = approveBtn.closest(".request-card");
        const reqId = approveBtn.dataset.reqId;
        updateSubmissionStatusInStorage(card, reqId, "completed");
        return;
      }

      // Feature / Unfeature release
      const featBtn = e.target.closest(".toggle-featured-btn");
      if (featBtn) {
        const reqId = featBtn.dataset.reqId;
        let list = JSON.parse(localStorage.getItem(FEATURED_RELEASES_KEY) || "[]");
        if (list.includes(reqId)) {
          list = list.filter((id) => id !== reqId);
          featBtn.textContent = "Feature on Releases Wall";
        } else {
          list.push(reqId);
          featBtn.textContent = "Unfeature Release";
        }
        localStorage.setItem(FEATURED_RELEASES_KEY, JSON.stringify(list));
        renderFeaturedReleasesWall(document.getElementById("featured-releases-section"), true);
      }
    });

    document.addEventListener("change", (e) => {
      // Import JSON backup
      if (e.target.id === "import-json-input") {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(reader.result);
            Object.entries(parsed).forEach(([k, v]) => {
              if (k.startsWith("music_site_") && typeof v === "string") {
                localStorage.setItem(k, v);
              }
            });
            const st = document.getElementById("backup-status");
            if (st) st.textContent = "Backup restored!";
            mountAllUpgrades(true);
          } catch (_) {
            const st = document.getElementById("backup-status");
            if (st) st.textContent = "Invalid backup JSON file.";
          }
        };
        reader.readAsText(file);
        return;
      }

      // Deliverables checklist update
      const cb = e.target.closest(".deliv-check");
      if (cb) {
        const reqId = cb.dataset.reqId;
        const label = cb.dataset.label;
        const map = JSON.parse(localStorage.getItem(DELIVERABLES_KEY) || "{}");
        map[reqId] = map[reqId] || {};
        map[reqId][label] = cb.checked;
        localStorage.setItem(DELIVERABLES_KEY, JSON.stringify(map));

        const box = cb.closest(".deliverables-box");
        if (box) {
          const checks = Array.from(box.querySelectorAll(".deliv-check"));
          const done = checks.filter((c) => c.checked).length;
          const pct = Math.round((done / checks.length) * 100);
          box.querySelector(".deliv-pct").textContent = `${pct}% Complete`;
          box.querySelector(".progress-fill").style.width = `${pct}%`;
        }
        return;
      }

      // Request card status select change
      const card = e.target.closest(".request-card");
      if (card) {
        const cardsList = Array.from(document.querySelectorAll(".request-card"));
        const idx = cardsList.indexOf(card);
        const reqId = card.dataset.id || card.dataset.requestId || `req-${idx}`;
        syncStatusAndStepper(card, reqId);
        renderFeaturedReleasesWall(document.getElementById("featured-releases-section"), true);
        applyRequestFilters();
      }
    });

    document.addEventListener("submit", (e) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;

      // Create Group Chat
      if (form.id === "create-group-chat-form") {
        e.preventDefault();
        const nameInput = document.getElementById("new-group-name");
        const groupName = (nameInput?.value || "").trim();
        if (!groupName) return;

        const picked = Array.from(form.querySelectorAll(".group-member-check:checked")).map((cb) => cb.value);
        const list = getChatThreads();
        const newId = `grp-${Date.now()}`;
        list.unshift({
          id: newId,
          title: groupName,
          type: "group",
          members: picked.length ? picked : ["Studio Team"],
          messages: [
            {
              sender: "System",
              time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              text: `Created group "${groupName}".`
            }
          ]
        });
        saveChatThreads(list);
        sessionStorage.setItem(ACTIVE_CHAT_KEY, newId);
        if (nameInput) nameInput.value = "";
        renderStudioChat(document.getElementById("studio-chat-section"), true);
        return;
      }

      // Send Chat Message
      if (form.id === "send-chat-msg-form") {
        e.preventDefault();
        const input = document.getElementById("chat-msg-input");
        const text = (input?.value || "").trim();
        if (!text) return;

        const currentUser = JSON.parse(localStorage.getItem("music_site_current_user") || "null");
        const sender = currentUser?.name || "You";
        const currentActive = sessionStorage.getItem(ACTIVE_CHAT_KEY);
        const list = getChatThreads();
        const thread = list.find((t) => t.id === currentActive) || list[0];
        if (!thread) return;

        thread.messages.push({
          sender,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          text
        });
        saveChatThreads(list);
        if (input) input.value = "";
        renderStudioChat(document.getElementById("studio-chat-section"), true);
        const box = document.getElementById("chat-messages-box");
        if (box) box.scrollTop = box.scrollHeight;
        return;
      }

      // Post Revision Note
      if (form.classList.contains("revision-form")) {
        e.preventDefault();
        const input = form.querySelector("input");
        const note = (input?.value || "").trim();
        if (!note) return;

        const reqId = form.dataset.reqId;
        const map = JSON.parse(localStorage.getItem(REVISIONS_KEY) || "{}");
        map[reqId] = map[reqId] || [];
        map[reqId].push({
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          note
        });
        localStorage.setItem(REVISIONS_KEY, JSON.stringify(map));

        const list = document.getElementById(`rev-list-${reqId}`);
        if (list) {
          const emptyNote = list.querySelector(".muted-note");
          if (emptyNote) emptyNote.remove();
          const row = document.createElement("div");
          row.className = "revision-item";
          const latest = map[reqId][map[reqId].length - 1];
          row.innerHTML = `<strong>${latest.time}</strong> — ${latest.note}`;
          list.appendChild(row);
        }
        if (input) input.value = "";
        return;
      }

      // Save pending creator assignment on submission form submit
      const assignSelect = form.querySelector("#assigned-creator");
      if (assignSelect) {
        const chosenId = assignSelect.value;
        if (!chosenId) {
          sessionStorage.removeItem(PENDING_ASSIGNMENT_KEY);
        } else {
          const { creators } = getCreatorAvailabilityMap();
          const chosenUser = creators.find((c) => c.id === chosenId);
          if (chosenUser) {
            sessionStorage.setItem(
              PENDING_ASSIGNMENT_KEY,
              JSON.stringify({
                assignedCreatorId: chosenUser.id,
                assignedCreatorName: chosenUser.name,
                assignedCreatorRole: chosenUser.role
              })
            );
          }
        }
      }
    });
  }

  function mountAllUpgrades(force = false) {
    injectExtrasStyles();
    initThemeSwitcher();
    initCreatorStatusToggle();
    initCreatorAssignment();
    attachWaveformVisualizers();

    const bundleEl = document.getElementById("bundle-estimator-section");
    if (bundleEl) {
      if (force) bundleEl.dataset.mounted = "";
      renderBundleEstimator(bundleEl);
    }

    const dirEl = document.getElementById("creator-directory-section");
    if (dirEl) {
      if (force) dirEl.dataset.mounted = "";
      renderCreatorDirectory(dirEl);
    }

    const showEl = document.getElementById("showcase-gallery-section");
    if (showEl) {
      if (force) showEl.dataset.mounted = "";
      renderShowcaseGallery(showEl);
    }

    enhanceRequestCards();
    enhanceDeliverablesAndAssignments();

    const featEl = document.getElementById("featured-releases-section");
    if (featEl) {
      renderFeaturedReleasesWall(featEl, force);
    }

    initDemoAndBackupControls();
    renderStudioChat(document.getElementById("studio-chat-section"), force);
  }

  routeCreatorFromIndex();

  document.addEventListener("DOMContentLoaded", () => {
    routeCreatorFromIndex();
    wireGlobalEvents();
    mountAllUpgrades(false);

    document.addEventListener(
      "submit",
      (e) => {
        const form = e.target;
        if (
          !(form instanceof HTMLFormElement) ||
          form.classList.contains("revision-form") ||
          form.id === "create-group-chat-form" ||
          form.id === "send-chat-msg-form"
        ) {
          return;
        }
        const actionAttr = form.getAttribute("action") || "";
        if (!actionAttr || actionAttr === "ACTION_URL" || actionAttr.startsWith("http")) {
          setTimeout(() => {
            if (window.location.pathname.endsWith("/ACTION_URL")) {
              window.history.back();
            }
          }, 0);
        }
      },
      true
    );

    let enhanceQueued = false;
    const observer = new MutationObserver((mutations) => {
      const isInsideForm = mutations.some((m) => {
        const target = m.target instanceof Element ? m.target : m.target?.parentElement;
        return Boolean(target && target.closest("form"));
      });
      if (isInsideForm || enhanceQueued) return;

      enhanceQueued = true;
      requestAnimationFrame(() => {
        enhanceQueued = false;
        mountAllUpgrades(false);
      });
    });

    observer.observe(document.body, { childList: true, subtree: true });
  });
})();