// composer.js — Dedicated workspace for Music Maker / Composer accounts

const COMP_SUBMISSIONS_KEY = "music_site_submissions";
const COMP_PORTFOLIO_KEY = "music_site_composer_portfolio";

const DEFAULT_PORTFOLIO_TRACKS = [
  {
    id: "trk-1",
    title: "Neon Horizon",
    category: "Custom Beat",
    meta: "102 BPM • Synthwave",
    url: "samples/neon-horizon.mp3"
  },
  {
    id: "trk-2",
    title: "Sunken Spire (Game Theme)",
    category: "Full Score",
    meta: "75 BPM • Dark Ambient",
    url: "samples/sunken-spire.mp3"
  }
];

function getComposerSubmissions() {
  return JSON.parse(localStorage.getItem(COMP_SUBMISSIONS_KEY) || "[]");
}

function saveComposerSubmissions(list) {
  localStorage.setItem(COMP_SUBMISSIONS_KEY, JSON.stringify(list));
}

function getPortfolioTracks() {
  const raw = localStorage.getItem(COMP_PORTFOLIO_KEY);
  if (!raw) {
    localStorage.setItem(COMP_PORTFOLIO_KEY, JSON.stringify(DEFAULT_PORTFOLIO_TRACKS));
    return [...DEFAULT_PORTFOLIO_TRACKS];
  }
  return JSON.parse(raw);
}

function savePortfolioTracks(tracks) {
  localStorage.setItem(COMP_PORTFOLIO_KEY, JSON.stringify(tracks));
}

function escapeCompHtml(str) {
  const amp = String.fromCharCode(38);
  const lt = String.fromCharCode(60);
  const gt = String.fromCharCode(62);
  const quot = String.fromCharCode(34);

  return String(str || "")
    .split(amp).join(amp + "amp;")
    .split(lt).join(amp + "lt;")
    .split(gt).join(amp + "gt;")
    .split(quot).join(amp + "quot;");
}

function renderComposerStats(items) {
  document.getElementById("comp-stat-active").textContent = items.filter((i) => i.status === "in-progress").length;
  document.getElementById("comp-stat-pending").textContent = items.filter((i) => i.status === "pending").length;
  document.getElementById("comp-stat-completed").textContent = items.filter((i) => i.status === "completed").length;
  document.getElementById("comp-stat-paid").textContent = items.filter((i) => Boolean(i.paid)).length;
}

function renderActiveBoard(items) {
  const container = document.getElementById("composer-projects-list");
  const activeItems = items.filter((i) => i.status === "pending" || i.status === "in-progress");

  if (activeItems.length === 0) {
    container.innerHTML = `<div class="empty-state">No pending or in-progress commissions right now.</div>`;
    return;
  }

  container.innerHTML = activeItems
    .map((item) => {
      const paidBadge = item.paid
        ? `<span class="paid-pill">Deposit Paid</span>`
        : `<span class="unpaid-pill">Unpaid</span>`;
      const linkHtml = item.reference_link
        ? `<a href="${escapeCompHtml(item.reference_link)}" target="_blank" rel="noopener noreferrer" class="ref-link">Reference / Demo →</a>`
        : `<span class="muted-note">No reference link</span>`;

      return `
        <article class="request-card" data-id="${escapeCompHtml(item.id)}">
          <div class="request-top">
            <div>
              <h3>${escapeCompHtml(item.name)} ${paidBadge}</h3>
              <p class="request-meta">${escapeCompHtml(item.tier)}${item.genre ? " • " + escapeCompHtml(item.genre) : ""}</p>
            </div>
            <span class="status-badge status-${escapeCompHtml(item.status)}">${escapeCompHtml(item.status.replace("-", " "))}</span>
          </div>

          <p class="request-notes">${escapeCompHtml(item.notes)}</p>

          <div class="private-note-box">
            <label for="comp-note-${escapeCompHtml(item.id)}">Production / Revision Notes</label>
            <div class="private-note-row">
              <input id="comp-note-${escapeCompHtml(item.id)}" type="text" class="private-note-input" value="${escapeCompHtml(item.privateNote || "")}" placeholder="BPM, key, stems status, or feedback..." />
              <button type="button" class="action-btn" data-action="save-note">Save Note</button>
            </div>
          </div>

          <div class="request-bottom">
            <div>${linkHtml}</div>
            <div class="action-buttons">
              <button type="button" class="action-btn" data-action="toggle-paid">${item.paid ? "Mark Unpaid" : "Mark Paid"}</button>
              <button type="button" class="action-btn" data-action="in-progress">Start / In Progress</button>
              <button type="button" class="action-btn" data-action="completed">Mark Delivered</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderPortfolioList() {
  const container = document.getElementById("portfolio-tracks-list");
  const tracks = getPortfolioTracks();

  if (tracks.length === 0) {
    container.innerHTML = `<div class="empty-state" style="margin-top:1rem;">No portfolio tracks added yet.</div>`;
    return;
  }

  container.innerHTML = tracks
    .map(
      (t) => `
      <div class="portfolio-row" data-track-id="${escapeCompHtml(t.id)}">
        <div>
          <strong>${escapeCompHtml(t.title)}</strong>
          <span class="sample-tag" style="margin-left:0.5rem;">${escapeCompHtml(t.category)}</span>
          <p class="request-meta">${escapeCompHtml(t.meta)} • ${escapeCompHtml(t.url)}</p>
        </div>
        <button type="button" class="action-btn danger" data-remove-track="${escapeCompHtml(t.id)}">Remove</button>
      </div>
    `
    )
    .join("");
}

function updateAvailabilityBadge(isOpen) {
  const badge = document.getElementById("availability-indicator");
  if (!badge) return;
  if (isOpen) {
    badge.textContent = "Open for Commissions";
    badge.className = "status-badge status-completed";
  } else {
    badge.textContent = "Waitlist / Paused";
    badge.className = "status-badge status-pending";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const user = typeof getCurrentUser === "function" ? getCurrentUser() : null;
  const gate = document.getElementById("composer-gate");
  const gateMsg = document.getElementById("composer-gate-msg");
  const dashboard = document.getElementById("composer-dashboard");

  if (!user || user.role !== "composer") {
    gate.hidden = false;
    dashboard.hidden = true;
    gateMsg.textContent = user
      ? `You are currently signed in as ${user.name} (${formatRoleLabel(user.role)}). Switch to a Music Maker / Composer account to open the composer dashboard.`
      : "Sign in with a Music Maker / Composer account to access your studio workspace, active projects, and rates.";
    return;
  }

  gate.hidden = true;
  dashboard.hidden = false;

  const profile = getComposerProfile();
  document.getElementById("composer-welcome").textContent = `${profile.studioName} — ${user.name}`;
  document.getElementById("studio-name-input").value = profile.studioName || "";
  document.getElementById("studio-availability-select").value = String(Boolean(profile.acceptingCommissions));
  document.getElementById("studio-specialty-input").value = profile.specialty || "";
  document.getElementById("studio-turnaround-input").value = profile.turnaround || "";
  document.getElementById("rate-beat-input").value = profile.beatRate ?? 120;
  document.getElementById("rate-score-input").value = profile.scoreRate ?? 300;
  updateAvailabilityBadge(Boolean(profile.acceptingCommissions));

  // Save studio settings
  document.getElementById("composer-studio-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const isOpen = document.getElementById("studio-availability-select").value === "true";
    const updated = saveComposerProfile({
      studioName: document.getElementById("studio-name-input").value.trim(),
      acceptingCommissions: isOpen,
      specialty: document.getElementById("studio-specialty-input").value.trim(),
      turnaround: document.getElementById("studio-turnaround-input").value.trim(),
      beatRate: Number(document.getElementById("rate-beat-input").value) || 120,
      scoreRate: Number(document.getElementById("rate-score-input").value) || 300
    });

    document.getElementById("composer-welcome").textContent = `${updated.studioName} — ${user.name}`;
    document.querySelectorAll(".brand").forEach((el) => {
      el.textContent = updated.studioName;
    });
    updateAvailabilityBadge(isOpen);
    document.getElementById("studio-settings-feedback").textContent = "Studio settings saved.";
  });

  // Render stats & active board
  function refreshBoard() {
    const items = getComposerSubmissions();
    renderComposerStats(items);
    renderActiveBoard(items);
  }

  refreshBoard();
  renderPortfolioList();

  // Active production board actions
  document.getElementById("composer-projects-list").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const card = btn.closest(".request-card");
    const id = card?.dataset.id;
    const action = btn.dataset.action;
    if (!id || !action) return;

    const items = getComposerSubmissions();
    const updated = items.map((item) => {
      if (item.id !== id) return item;
      if (action === "toggle-paid") return { ...item, paid: !item.paid };
      if (action === "save-note") {
        const input = card.querySelector(".private-note-input");
        return { ...item, privateNote: input ? input.value.trim() : "" };
      }
      return { ...item, status: action };
    });

    saveComposerSubmissions(updated);
    refreshBoard();
  });

  // Add / remove portfolio tracks
  document.getElementById("portfolio-track-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const tracks = getPortfolioTracks();
    tracks.unshift({
      id: "trk-" + Date.now(),
      title: document.getElementById("track-title").value.trim(),
      category: document.getElementById("track-category").value,
      meta: document.getElementById("track-meta").value.trim(),
      url: document.getElementById("track-url").value.trim()
    });
    savePortfolioTracks(tracks);
    e.target.reset();
    renderPortfolioList();
  });

  document.getElementById("portfolio-tracks-list").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-remove-track]");
    if (!btn) return;
    const id = btn.dataset.removeTrack;
    savePortfolioTracks(getPortfolioTracks().filter((t) => t.id !== id));
    renderPortfolioList();
  });
});