// receiver.js — Manage incoming submissions & commission briefs

const SUBMISSIONS_KEY = "music_site_submissions";

const SAMPLE_REQUESTS = [
  {
    id: "req-101",
    name: "Nova Drift",
    email: "nova@example.com",
    tier: "custom-beat",
    genre: "Synthwave / Chillwave, 102 BPM",
    reference_link: "https://soundcloud.com",
    notes: "Need a 2:30 atmospheric synth beat for an EP interlude. WAV + MP3 needed by next Friday.",
    status: "pending",
    createdAt: "2026-12-05T14:00:00.000Z"
  },
  {
    id: "req-102",
    name: "Kaito Sato",
    email: "kaito@example.com",
    tier: "submission",
    genre: "Lo-fi / Jazz Hop, 84 BPM",
    reference_link: "https://drive.google.com",
    notes: "Demo track for winter study playlist consideration. Open to mix feedback.",
    status: "in-progress",
    createdAt: "2026-12-04T09:30:00.000Z"
  },
  {
    id: "req-103",
    name: "Pixel Forge Studio",
    email: "audio@pixelforge.example.com",
    tier: "full-score",
    genre: "Dark Ambient / Orchestral, 75 BPM",
    reference_link: "https://dropbox.com",
    notes: "Main theme + 3 adaptive stems for a puzzle platformer prototype. Exclusive game rights.",
    status: "completed",
    createdAt: "2026-12-01T18:15:00.000Z"
  }
];

const TIER_LABELS = {
  "submission": "Demo / Track Submission (Free)",
  "custom-beat": "Custom Beat / Loop ($120)",
  "full-score": "Full Score & Exclusive ($300+)",
  "mix-master": "Mixing / Mastering Inquiry"
};

function getSubmissions() {
  const raw = localStorage.getItem(SUBMISSIONS_KEY);
  if (raw === null) {
    localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(SAMPLE_REQUESTS));
    return [...SAMPLE_REQUESTS];
  }
  return JSON.parse(raw);
}

function saveSubmissions(items) {
  localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(items));
}

function updateStatus(id, newStatus) {
  const items = getSubmissions().map((item) =>
    item.id === id ? { ...item, status: newStatus } : item
  );
  saveSubmissions(items);
  renderAll();
}

function deleteRequest(id) {
  const items = getSubmissions().filter((item) => item.id !== id);
  saveSubmissions(items);
  renderAll();
}

function escapeHtml(str) {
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

function renderStats(items) {
  document.getElementById("stat-total").textContent = items.length;
  document.getElementById("stat-pending").textContent = items.filter((i) => i.status === "pending").length;
  document.getElementById("stat-active").textContent = items.filter((i) => i.status === "in-progress").length;
  document.getElementById("stat-done").textContent = items.filter((i) => i.status === "completed").length;
}

function renderList(items) {
  const typeFilter = document.getElementById("filter-type").value;
  const statusFilter = document.getElementById("filter-status").value;
  const container = document.getElementById("requests-list");

  const filtered = items.filter((item) => {
    const matchesType = typeFilter === "all" || item.tier === typeFilter;
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    return matchesType && matchesStatus;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">No submissions or commissions match the selected filters.</div>`;
    return;
  }

  container.innerHTML = filtered
    .map((item) => {
      const tierText = TIER_LABELS[item.tier] || item.tier;
      const dateText = item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "";
      const linkHtml = item.reference_link
        ? `<a href="${escapeHtml(item.reference_link)}" target="_blank" rel="noopener noreferrer" class="ref-link">Open Track / Reference Link →</a>`
        : `<span class="muted-note">No link provided</span>`;

      return `
        <article class="request-card" data-id="${escapeHtml(item.id)}">
          <div class="request-top">
            <div>
              <h3>${escapeHtml(item.name)} <span class="request-email"><${escapeHtml(item.email)}></span></h3>
              <p class="request-meta">${escapeHtml(tierText)}${item.genre ? ` • ${escapeHtml(item.genre)}` : ""}${dateText ? ` • ${escapeHtml(dateText)}` : ""}</p>
            </div>
            <span class="status-badge status-${escapeHtml(item.status)}">${escapeHtml(item.status.replace("-", " "))}</span>
          </div>

          <p class="request-notes">${escapeHtml(item.notes)}</p>

          <div class="request-bottom">
            <div>${linkHtml}</div>
            <div class="action-buttons">
              <button type="button" class="action-btn" data-action="in-progress">In Progress</button>
              <button type="button" class="action-btn" data-action="completed">Complete</button>
              <button type="button" class="action-btn" data-action="declined">Decline</button>
              <button type="button" class="action-btn danger" data-action="delete">Delete</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderAll() {
  const items = getSubmissions();
  renderStats(items);
  renderList(items);
}

document.addEventListener("DOMContentLoaded", () => {
  renderAll();

  // Composer account info & studio profile settings
  const user = typeof getCurrentUser === "function" ? getCurrentUser() : null;
  const profile = typeof getComposerProfile === "function" ? getComposerProfile() : null;
  const summaryEl = document.getElementById("composer-account-summary");
  const profileForm = document.getElementById("composer-profile-form");
  const saveMsgEl = document.getElementById("composer-save-msg");

  if (summaryEl) {
    if (user && user.role === "composer") {
      summaryEl.textContent = `Signed in as ${user.name} (${user.email}) — Music Maker / Composer`;
    } else if (user) {
      summaryEl.textContent = `Signed in as ${user.name} (${formatRoleLabel(user.role)}). Switch to a Music Maker / Composer account in login.html to manage studio settings.`;
    } else {
      summaryEl.textContent = `Viewing as guest. Log in or create a Music Maker / Composer account in login.html to link your composer identity.`;
    }
  }

  if (profileForm && profile) {
    document.getElementById("comp-studio").value = profile.studioName || "";
    document.getElementById("comp-specialty").value = profile.specialty || "";
    document.getElementById("comp-turnaround").value = profile.turnaround || "";
    document.getElementById("comp-status").value = String(Boolean(profile.acceptingCommissions));

    profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (typeof saveComposerProfile === "function") {
        const updated = saveComposerProfile({
          studioName: document.getElementById("comp-studio").value.trim(),
          specialty: document.getElementById("comp-specialty").value.trim(),
          turnaround: document.getElementById("comp-turnaround").value.trim(),
          acceptingCommissions: document.getElementById("comp-status").value === "true"
        });
        document.querySelectorAll(".brand").forEach((el) => {
          el.textContent = updated.studioName;
        });
        if (saveMsgEl) {
          saveMsgEl.textContent = "Composer profile saved.";
        }
      }
    });
  }

  document.getElementById("filter-type").addEventListener("change", () => renderList(getSubmissions()));
  document.getElementById("filter-status").addEventListener("change", () => renderList(getSubmissions()));

  document.getElementById("reset-samples-btn").addEventListener("click", () => {
    saveSubmissions(SAMPLE_REQUESTS);
    renderAll();
  });

  document.getElementById("requests-list").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const card = btn.closest(".request-card");
    const id = card?.dataset.id;
    const action = btn.dataset.action;
    if (!id || !action) return;

    if (action === "delete") {
      deleteRequest(id);
    } else {
      updateStatus(id, action);
    }
  });
});