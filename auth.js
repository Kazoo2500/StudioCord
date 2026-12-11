// auth.js — Account management, roles, studio profiles, admin actions & profile updates

const USERS_KEY = "music_site_users";
const SESSION_KEY = "music_site_current_user";
const COMPOSER_PROFILE_KEY = "music_site_composer_profile";
const CREATOR_STUDIOS_KEY = "music_site_creator_studios";
const SUBMISSIONS_STORAGE_KEY = "music_site_submissions";

const CREATOR_ROLES = ["composer", "lyricist", "illustrator", "mv"];
const VALID_ROLES = ["client", "artist", "composer", "lyricist", "illustrator", "mv", "admin"];

const DEFAULT_COMPOSER_PROFILE = {
  studioName: "Studio Portal",
  specialty: "Custom Beats, Game Scores & Mixing",
  turnaround: "5–7 business days",
  acceptingCommissions: true
};

const DEFAULT_CREATOR_STUDIOS = {
  lyricist: {
    brandName: "Lyrics & Vocal Lab",
    specialty: "Hooks, Verses, Toplines & Storytelling",
    turnaround: "3–5 business days",
    baseRate: 90,
    acceptingWork: true
  },
  illustrator: {
    brandName: "Cover & Visual Art Studio",
    specialty: "Single Covers, Album Art, Character & Concept Art",
    turnaround: "5–10 business days",
    baseRate: 150,
    acceptingWork: true
  },
  mv: {
    brandName: "MV & Visual Motion House",
    specialty: "Lyric Videos, Visualizer Loops & Narrative Music Videos",
    turnaround: "7–14 business days",
    baseRate: 250,
    acceptingWork: true
  }
};

// Update email and password before deploying or sharing
const DEFAULT_ADMIN_ACCOUNT = {
  id: "admin",
  name: "Studio Admin",
  email: "admin2525@mail.com",
  password: "admin555",
  role: "admin",
  avatar: "",
  bio: "Primary studio administrator",
  genres: "",
  portfolioUrl: "",
  createdAt: new Date().toISOString()
};

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function ensureAdminSeeded() {
  const users = getUsers();
  const hasAdmin = users.some((u) => u.role === "admin");
  if (!hasAdmin) {
    users.unshift(DEFAULT_ADMIN_ACCOUNT);
    saveUsers(users);
  }
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
}

function setCurrentUser(user) {
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

function isCreatorRole(role) {
  return CREATOR_ROLES.includes(role);
}

function getDashboardForRole(role) {
  if (role === "admin") return "admin.html";
  if (role === "composer") return "composer.html";
  if (isCreatorRole(role)) return `creator-studio.html?role=${encodeURIComponent(role)}`;
  return "index.html";
}

function getComposerProfile() {
  const raw = localStorage.getItem(COMPOSER_PROFILE_KEY);
  if (!raw) {
    localStorage.setItem(COMPOSER_PROFILE_KEY, JSON.stringify(DEFAULT_COMPOSER_PROFILE));
    return { ...DEFAULT_COMPOSER_PROFILE };
  }
  return { ...DEFAULT_COMPOSER_PROFILE, ...JSON.parse(raw) };
}

function saveComposerProfile(profile) {
  const updated = { ...getComposerProfile(), ...profile };
  localStorage.setItem(COMPOSER_PROFILE_KEY, JSON.stringify(updated));
  return updated;
}

function getCreatorStudioProfile(role) {
  const fallback = DEFAULT_CREATOR_STUDIOS[role] || {
    brandName: "Creator Studio",
    specialty: "Music Production & Creative Services",
    turnaround: "5–7 business days",
    baseRate: 120,
    acceptingWork: true
  };
  const all = JSON.parse(localStorage.getItem(CREATOR_STUDIOS_KEY) || "{}");
  if (!all[role]) {
    all[role] = { ...fallback };
    localStorage.setItem(CREATOR_STUDIOS_KEY, JSON.stringify(all));
  }
  return { ...fallback, ...all[role] };
}

function saveCreatorStudioProfile(role, patch) {
  const all = JSON.parse(localStorage.getItem(CREATOR_STUDIOS_KEY) || "{}");
  const updated = { ...getCreatorStudioProfile(role), ...patch };
  all[role] = updated;
  localStorage.setItem(CREATOR_STUDIOS_KEY, JSON.stringify(all));
  return updated;
}

function formatRoleLabel(role) {
  if (role === "admin") return "Administrator";
  if (role === "composer") return "Music Maker / Composer";
  if (role === "lyricist") return "Lyricist";
  if (role === "illustrator") return "Illustrator";
  if (role === "mv") return "MV (Music Video)";
  if (role === "artist") return "Submitting Artist";
  return "Commission Client";
}

function buildSessionUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    avatar: u.avatar || "",
    bio: u.bio || "",
    genres: u.genres || "",
    portfolioUrl: u.portfolioUrl || "",
    createdAt: u.createdAt || new Date().toISOString()
  };
}

function renderNavAccountPill(pillEl, user) {
  if (!pillEl || !user) return;
  pillEl.innerHTML = "";

  if (user.avatar) {
    const img = document.createElement("img");
    img.src = user.avatar;
    img.alt = "";
    img.className = "nav-avatar";
    img.onerror = () => img.remove();
    pillEl.appendChild(img);
  }

  const label = document.createElement("span");
  label.textContent = `${user.name} (${formatRoleLabel(user.role)})`;
  pillEl.appendChild(label);
}

// Register a new account (never allows self-registration directly into 'admin')
function registerAccount({ name, email, password, role }) {
  ensureAdminSeeded();
  const users = getUsers();
  const normalizedEmail = email.trim().toLowerCase();

  if (users.some((u) => u.email === normalizedEmail)) {
    return { ok: false, message: "An account with that email already exists." };
  }

  const selfAssignableRoles = VALID_ROLES.filter((r) => r !== "admin");
  const chosenRole = selfAssignableRoles.includes(role) ? role : "client";

  const newUser = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: chosenRole,
    avatar: "",
    bio: "",
    genres: "",
    portfolioUrl: "",
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  saveUsers(users);
  setCurrentUser(buildSessionUser(newUser));

  return { ok: true, user: newUser };
}

// Log into an existing account (including admin accounts)
function loginAccount(email, password) {
  ensureAdminSeeded();
  const users = getUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const match = users.find((u) => u.email === normalizedEmail && u.password === password);

  if (!match) {
    return { ok: false, message: "Invalid email or password." };
  }

  setCurrentUser(buildSessionUser(match));
  return { ok: true, user: match };
}

// Update profile fields for the currently logged-in user
function updateCurrentUserProfile(patch) {
  const current = getCurrentUser();
  if (!current) return null;

  const users = getUsers();
  const updatedSession = { ...current, ...patch };
  setCurrentUser(updatedSession);

  const nextUsers = users.map((u) => (u.id === current.id ? { ...u, ...patch } : u));
  saveUsers(nextUsers);

  const pill = document.querySelector("#account-bar .account-pill");
  if (pill) {
    renderNavAccountPill(pill, updatedSession);
  }

  return updatedSession;
}

// Change another user's role (admin only)
function setAccountRoleById(targetUserId, newRole) {
  const current = getCurrentUser();
  if (!current || current.role !== "admin") {
    return { ok: false, message: "Only an administrator can change account roles." };
  }

  if (!VALID_ROLES.includes(newRole)) {
    return { ok: false, message: "Invalid role selected." };
  }

  if (current.id === targetUserId && newRole !== "admin") {
    return { ok: false, message: "You cannot remove your own active admin role." };
  }

  const users = getUsers();
  const index = users.findIndex((u) => u.id === targetUserId);
  if (index === -1) {
    return { ok: false, message: "Account not found." };
  }

  users[index] = { ...users[index], role: newRole };
  saveUsers(users);

  return { ok: true, message: `Updated ${users[index].name} to ${formatRoleLabel(newRole)}.` };
}

// Delete an account and remove any submissions belonging to that user's email (admin only)
function deleteAccountById(targetUserId) {
  const current = getCurrentUser();
  if (!current || current.role !== "admin") {
    return { ok: false, message: "Only an administrator can delete accounts." };
  }

  if (!targetUserId) {
    return { ok: false, message: "Missing account ID." };
  }

  if (current.id === targetUserId) {
    return { ok: false, message: "You cannot delete the admin account you are currently signed into." };
  }

  const users = getUsers();
  const targetUser = users.find((u) => u.id === targetUserId);
  if (!targetUser) {
    return { ok: false, message: "Account not found." };
  }

  const nextUsers = users.filter((u) => u.id !== targetUserId);
  saveUsers(nextUsers);

  const submissions = JSON.parse(localStorage.getItem(SUBMISSIONS_STORAGE_KEY) || "[]");
  const targetEmail = (targetUser.email || "").trim().toLowerCase();
  const filteredSubmissions = targetEmail
    ? submissions.filter((s) => !(s.email && s.email.trim().toLowerCase() === targetEmail))
    : submissions;
  const removedSubmissionsCount = submissions.length - filteredSubmissions.length;

  if (removedSubmissionsCount > 0) {
    localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(filteredSubmissions));
  }

  return {
    ok: true,
    removedSubmissions: removedSubmissionsCount,
    message: removedSubmissionsCount > 0
      ? `Account deleted along with ${removedSubmissionsCount} associated submission(s).`
      : "Account deleted."
  };
}

function logoutAccount() {
  setCurrentUser(null);
  window.location.href = "index.html";
}

document.addEventListener("DOMContentLoaded", () => {
  ensureAdminSeeded();

  const user = getCurrentUser();
  const profile = getComposerProfile();
  const navSlot = document.getElementById("account-bar");

  document.querySelectorAll(".brand").forEach((el) => {
    if (profile.studioName) {
      el.textContent = profile.studioName;
    }
  });

  if (navSlot) {
    if (user) {
      const studioLink = user.role === "admin"
        ? `<a href="admin.html" class="link-btn">Admin Panel</a>`
        : isCreatorRole(user.role)
          ? `<a href="${getDashboardForRole(user.role)}" class="link-btn">${formatRoleLabel(user.role)} Studio</a>`
          : "";

      navSlot.innerHTML = `
        <a href="profile.html" class="account-pill" title="View your profile"></a>
        <a href="profile.html" class="link-btn">My Profile</a>
        ${studioLink}
        <button type="button" id="logout-btn" class="link-btn">Log out</button>
      `;
      renderNavAccountPill(navSlot.querySelector(".account-pill"), user);
      document.getElementById("logout-btn").addEventListener("click", logoutAccount);
    } else {
      navSlot.innerHTML = `<a href="login.html" class="tier-cta">Log In / Create Account</a>`;
    }
  }

  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const tierSelect = document.getElementById("tier");

  if (user && nameInput && emailInput) {
    nameInput.value = user.name;
    emailInput.value = user.email;
    if (tierSelect && user.role === "artist" && !tierSelect.value) {
      tierSelect.value = "submission";
    }
  }
});