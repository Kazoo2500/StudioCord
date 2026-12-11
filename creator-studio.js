// creator-studio.js — Dedicated dashboards for Lyricist, Illustrator, and MV (Music Video) accounts

const ROLE_META = {
  lyricist: {
    badge: "Lyricist Studio",
    description: "Write hooks, verses, toplines, and song lyrics tailored to beats, moods, and vocalists.",
    rateLabel: "Starting Rate per Song / Topline ($)",
    projectPlaceholder: "e.g., Chorus + 2 verses for synth-pop track, 98 BPM, emotional theme...",
    showcaseTitleLabel: "Song / Hook / Lyric Sheet Title",
    showcaseTitlePlaceholder: "e.g., Velvet Static (Verse & Hook)",
    showcaseDetailLabel: "Mood / Tempo / Vocal Style",
    showcaseDetailPlaceholder: "e.g., Melancholic R&B • 88 BPM",
    showcaseLinkLabel: "Lyrics Doc / Demo Reference Link"
  },
  illustrator: {
    badge: "Illustrator Studio",
    description: "Create single covers, EP artwork, character art, and visual concepts for releases.",
    rateLabel: "Starting Rate per Cover / Illustration ($)",
    projectPlaceholder: "e.g., 3000x3000px square cover art, retro anime ink + color palette...",
    showcaseTitleLabel: "Artwork / Cover Title",
    showcaseTitlePlaceholder: "e.g., Glass Horizon Single Cover",
    showcaseDetailLabel: "Medium / Aspect Ratio / Style",
    showcaseDetailPlaceholder: "e.g., Digital Painting • 1:1 Cover",
    showcaseLinkLabel: "ArtStation / Behance / Drive Link"
  },
  mv: {
    badge: "MV (Music Video) Studio",
    description: "Plan and produce lyric videos, audio visualizers, animated loops, and music videos.",
    rateLabel: "Starting Rate per MV / Visualizer ($)",
    projectPlaceholder: "e.g., 3:15 animated visualizer with synchronized kinetic lyrics & 4K export...",
    showcaseTitleLabel: "MV / Visualizer Title",
    showcaseTitlePlaceholder: "e.g., Neon Rain — Official Visualizer",
    showcaseDetailLabel: "Format / Length / Frame Rate",
    showcaseDetailPlaceholder: "e.g., 4K Visualizer • 03:12 • 60fps",
    showcaseLinkLabel: "YouTube / Vimeo / Drive Video Link"
  }
};

function projectsStorageKey(role) {
  return `music_site_projects_${role}`;
}

function showcaseStorageKey(role) {
  return `music_site_showcase_${role}`;
}

function loadRoleProjects(role) {
  return JSON.parse(localStorage.getItem(projectsStorageKey(role)) || "[]");
}

function saveRoleProjects(role, list) {
  localStorage.setItem(projectsStorageKey(role), JSON.stringify(list));
}

function loadRoleShowcase(role) {
  return JSON.parse(localStorage.getItem(showcaseStorageKey(role)) || "[]");
}

function saveRoleShowcase(role, list) {
  localStorage.setItem(showcaseStorageKey(role), JSON.stringify(list));
}

function escStudio(str) {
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

document.addEventListener("DOMContentLoaded", () => {
  const user = typeof getCurrentUser === "function" ? getCurrentUser() : null;
  const params = new URLSearchParams(window.location.search);
  const queryRole = params.get("role");
  const activeRole = ROLE_META[queryRole] ? queryRole : (ROLE_META[user?.role] ? user.role : null);

  const gate = document.getElementById("studio-gate");
  const gateMsg = document.getElementById("studio-gate-msg");
  const main = document.getElementById("studio-main");

  if (!user || !activeRole || (user.role !== activeRole && !ROLE_META[user.role])) {
    gate.hidden = false;
    main.hidden = true;
    gateMsg.textContent = user
      ? `Signed in as ${user.name} (${formatRoleLabel(user.role)}). Create or log into a Lyricist, Illustrator, or MV account to open this studio.`
      : "Sign in or create a Lyricist, Illustrator, or MV account to access your dedicated studio dashboard.";
    return;
  }

  const meta = ROLE_META[activeRole];
  gate.hidden = true;
  main.hidden = false;

  document.title = `${formatRoleLabel(activeRole)} Dashboard — Studio Portal`;
  document.getElementById("studio-role-badge").textContent = meta.badge;
  document.getElementById("studio-description").textContent = meta.description;
  document.getElementById("studio-rate-label").textContent = meta.rateLabel;
  document.getElementById("proj-notes").placeholder = meta.projectPlaceholder;
  document.getElementById("showcase-title-label").textContent = meta.showcaseTitleLabel;
  document.getElementById("showcase-title").placeholder = meta.showcaseTitlePlaceholder;
  document.getElementById("showcase-detail-label").textContent = meta.showcaseDetailLabel;
  document.getElementById("showcase-detail").placeholder = meta.showcaseDetailPlaceholder;
  document.getElementById("showcase-link-label").textContent = meta.showcaseLinkLabel;

  const studioProfile = getCreatorStudioProfile(activeRole);
  document.getElementById("studio-heading").textContent = `${studioProfile.brandName} — ${user.name}`;
  document.getElementById("studio-brand").value = studioProfile.brandName || "";
  document.getElementById("studio-availability").value = String(Boolean(studioProfile.acceptingWork));
  document.getElementById("studio-specialty").value = studioProfile.specialty || "";
  document.getElementById("studio-turnaround").value = studioProfile.turnaround || "";
  document.getElementById("studio-rate").value = studioProfile.baseRate ?? 100;

  function applyAvailabilityBadge(isOpen) {
    const badge = document.getElementById("studio-availability-badge");
    if (isOpen) {
      badge.textContent = "Open for Projects";
      badge.className = "status-badge status-completed";
    } else {
      badge.textContent = "Waitlist / Paused";
      badge.className = "status-badge status-pending";
    }
  }

  applyAvailabilityBadge(Boolean(studioProfile.acceptingWork));

  function refreshAll() {
    const projects = loadRoleProjects(activeRole);
    const showcase = loadRoleShowcase(activeRole);
    const currentStudio = getCreatorStudioProfile(activeRole);

    document.getElementById("kpi-active").textContent = projects.filter((p) => p.status !== "completed").length;
    document.getElementById("kpi-done").textContent = projects.filter((p) => p.status === "completed").length;
    document.getElementById("kpi-rate").textContent = `$${currentStudio.baseRate ?? 0}`;
    document.getElementById("kpi-showcase").textContent = showcase.length;

    const projList = document.getElementById("projects-board-list");
    if (projects.length === 0) {
      projList.innerHTML = `<div class="empty-state">No projects added to your ${escStudio(formatRoleLabel(activeRole))} board yet.</div>`;
    } else {
      projList.innerHTML = projects
        .map(
          (p) => `
          <article class="request-card" data-proj-id="${escStudio(p.id)}">
            <div class="request-top">
              <div>
                <h3>${escStudio(p.title)}</h3>
                <p class="request-meta">Client / Artist: ${escStudio(p.client)}</p>
              </div>
              <span class="status-badge status-${escStudio(p.status)}">${escStudio(p.status.replace("-", " "))}</span>
            </div>
            <p class="request-notes">${escStudio(p.notes)}</p>
            <div class="request-bottom">
              <span class="muted-note">${escStudio(formatRoleLabel(activeRole))} Task</span>
              <div class="action-buttons">
                <button type="button" class="action-btn" data-proj-action="in-progress">In Progress</button>
                <button type="button" class="action-btn" data-proj-action="completed">Completed</button>
                <button type="button" class="action-btn danger" data-proj-action="delete">Remove</button>
              </div>
            </div>
          </article>
        `
        )
        .join("");
    }

    const showList = document.getElementById("showcase-items-list");
    if (showcase.length === 0) {
      showList.innerHTML = `<div class="empty-state">No showcase items added yet.</div>`;
    } else {
      showList.innerHTML = showcase
        .map(
          (s) => `
          <div class="portfolio-row">
            <div>
              <strong>${escStudio(s.title)}</strong>
              <span class="sample-tag" style="margin-left:0.5rem;">${escStudio(s.detail)}</span>
              ${
                s.link
                  ? `<p class="request-meta"><a href="${escStudio(s.link)}" target="_blank" rel="noopener noreferrer" class="ref-link">Open Link →</a></p>`
                  : ""
              }
            </div>
            <button type="button" class="action-btn danger" data-remove-showcase="${escStudio(s.id)}">Remove</button>
          </div>
        `
        )
        .join("");
    }
  }

  refreshAll();

  document.getElementById("studio-settings-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const isOpen = document.getElementById("studio-availability").value === "true";
    const updated = saveCreatorStudioProfile(activeRole, {
      brandName: document.getElementById("studio-brand").value.trim(),
      acceptingWork: isOpen,
      specialty: document.getElementById("studio-specialty").value.trim(),
      turnaround: document.getElementById("studio-turnaround").value.trim(),
      baseRate: Number(document.getElementById("studio-rate").value) || 0
    });

    document.getElementById("studio-heading").textContent = `${updated.brandName} — ${user.name}`;
    applyAvailabilityBadge(isOpen);
    refreshAll();
    document.getElementById("studio-settings-msg").textContent = "Studio settings saved.";
  });

  document.getElementById("project-add-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const projects = loadRoleProjects(activeRole);
    projects.unshift({
      id: "prj-" + Date.now(),
      title: document.getElementById("proj-title").value.trim(),
      client: document.getElementById("proj-client").value.trim(),
      notes: document.getElementById("proj-notes").value.trim(),
      status: "in-progress"
    });
    saveRoleProjects(activeRole, projects);
    e.target.reset();
    refreshAll();
  });

  document.getElementById("projects-board-list").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-proj-action]");
    if (!btn) return;
    const card = btn.closest(".request-card");
    const id = card?.dataset.projId;
    const action = btn.dataset.projAction;
    if (!id || !action) return;

    let projects = loadRoleProjects(activeRole);
    if (action === "delete") {
      projects = projects.filter((p) => p.id !== id);
    } else {
      projects = projects.map((p) => (p.id === id ? { ...p, status: action } : p));
    }
    saveRoleProjects(activeRole, projects);
    refreshAll();
  });

  document.getElementById("showcase-add-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const showcase = loadRoleShowcase(activeRole);
    showcase.unshift({
      id: "shw-" + Date.now(),
      title: document.getElementById("showcase-title").value.trim(),
      detail: document.getElementById("showcase-detail").value.trim(),
      link: document.getElementById("showcase-link").value.trim()
    });
    saveRoleShowcase(activeRole, showcase);
    e.target.reset();
    refreshAll();
  });

  document.getElementById("showcase-items-list").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-remove-showcase]");
    if (!btn) return;
    const id = btn.dataset.removeShowcase;
    saveRoleShowcase(activeRole, loadRoleShowcase(activeRole).filter((s) => s.id !== id));
    refreshAll();
  });
});