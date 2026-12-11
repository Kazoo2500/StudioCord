// admin.js — Administrator tools to manage roles and delete existing accounts

function escAdminHtml(str) {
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

const ROLE_OPTIONS = [
  { value: "client", label: "Commission Client" },
  { value: "artist", label: "Submitting Artist" },
  { value: "composer", label: "Music Maker / Composer" },
  { value: "lyricist", label: "Lyricist" },
  { value: "illustrator", label: "Illustrator" },
  { value: "mv", label: "MV (Music Video)" },
  { value: "admin", label: "Administrator" }
];

document.addEventListener("DOMContentLoaded", () => {
  const currentUser = typeof getCurrentUser === "function" ? getCurrentUser() : null;
  const gate = document.getElementById("admin-gate");
  const gateMsg = document.getElementById("admin-gate-msg");
  const main = document.getElementById("admin-main");

  if (!currentUser || currentUser.role !== "admin") {
    gate.hidden = false;
    main.hidden = true;
    gateMsg.textContent = currentUser
      ? `Signed in as ${currentUser.name} (${formatRoleLabel(currentUser.role)}). Sign in with an Administrator account to manage accounts.`
      : "Sign in with an Administrator account to view and manage user accounts.";
    return;
  }

  gate.hidden = true;
  main.hidden = false;

  const filterSelect = document.getElementById("admin-role-filter");
  const listEl = document.getElementById("admin-users-list");
  const feedbackEl = document.getElementById("admin-feedback");

  function renderAdminAccounts() {
    const users = getUsers();
    const selectedRole = filterSelect.value;

    document.getElementById("admin-stat-total").textContent = users.length;
    document.getElementById("admin-stat-creators").textContent = users.filter((u) => isCreatorRole(u.role)).length;
    document.getElementById("admin-stat-members").textContent = users.filter(
      (u) => u.role === "artist" || u.role === "client"
    ).length;

    const filtered = selectedRole === "all"
      ? users
      : users.filter((u) => u.role === selectedRole);

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">No accounts match this filter.</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((u) => {
        const isSelf = u.id === currentUser.id;
        const joined = u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "Unknown";
        const roleSelectHtml = `
          <select class="action-btn" data-role-select="${escAdminHtml(u.id)}" aria-label="Role for ${escAdminHtml(u.name)}" ${isSelf ? "disabled" : ""}>
            ${ROLE_OPTIONS.map(
              (opt) => `<option value="${opt.value}" ${u.role === opt.value ? "selected" : ""}>${opt.label}</option>`
            ).join("")}
          </select>
        `;
        const deleteBtn = isSelf
          ? `<span class="muted-note">Current Admin Session</span>`
          : `<button type="button" class="action-btn danger" data-delete-user="${escAdminHtml(u.id)}">Delete Account</button>`;

        return `
          <article class="request-card" data-user-id="${escAdminHtml(u.id)}">
            <div class="request-top">
              <div>
                <h3>${escAdminHtml(u.name)} <span class="request-email"><${escAdminHtml(u.email)}></span></h3>
                <p class="request-meta">Role: ${escAdminHtml(formatRoleLabel(u.role))} • Joined ${escAdminHtml(joined)}</p>
              </div>
              <span class="sample-tag">${escAdminHtml(u.role)}</span>
            </div>
            <div class="request-bottom">
              <span class="muted-note">ID: ${escAdminHtml(u.id)}</span>
              <div class="action-buttons">
                ${roleSelectHtml}
                ${deleteBtn}
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  filterSelect.addEventListener("change", renderAdminAccounts);

  listEl.addEventListener("change", (e) => {
    const select = e.target.closest("select[data-role-select]");
    if (!select) return;

    const targetId = select.dataset.roleSelect;
    const newRole = select.value;
    const result = setAccountRoleById(targetId, newRole);
    feedbackEl.textContent = result.message;
    renderAdminAccounts();
  });

  listEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-delete-user]");
    if (!btn) return;

    const targetId = btn.dataset.deleteUser;
    const targetUser = getUsers().find((u) => u.id === targetId);
    const label = targetUser ? `${targetUser.name} (${targetUser.email})` : "this account";

    if (!window.confirm(`Delete ${label} and any of their submissions? This cannot be undone.`)) {
      return;
    }

    const result = deleteAccountById(targetId);
    feedbackEl.textContent = result.message;
    if (result.ok) {
      renderAdminAccounts();
    }
  });

  renderAdminAccounts();
});