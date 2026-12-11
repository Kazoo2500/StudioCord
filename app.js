// app.js — Commission submission & localStorage persistence

(() => {
  const COMMISSION_STORAGE_KEY = "music_site_submissions";

  function getSubmissions() {
    try {
      const raw = localStorage.getItem(COMMISSION_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveSubmissions(submissions) {
    localStorage.setItem(COMMISSION_STORAGE_KEY, JSON.stringify(submissions));
  }

  function showSubmissionStatus(form, message, isError = false) {
    let statusEl = document.getElementById("form-status");
    if (!statusEl) {
      statusEl = document.createElement("p");
      statusEl.id = "form-status";
      statusEl.style.marginTop = "10px";
      form.appendChild(statusEl);
    }
    statusEl.className = isError ? "error-note" : "muted-note";
    statusEl.textContent = message;
  }

  function initCommissionForm() {
    const form = document.getElementById("commission-form");
    if (!form || form.dataset.appWired) return;
    form.dataset.appWired = "true";

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const nameEl = document.getElementById("name");
      const emailEl = document.getElementById("email");
      const tierEl = document.getElementById("tier");
      const creatorSelect = document.getElementById("assigned-creator");
      const genreEl = document.getElementById("genre");
      const linkEl = document.getElementById("link");
      const notesEl = document.getElementById("notes");

      const name = (nameEl?.value || "").trim();
      const email = (emailEl?.value || "").trim();
      const tier = (tierEl?.value || "").trim();
      const notes = (notesEl?.value || "").trim();

      if (!name || !email || !tier || !notes) {
        showSubmissionStatus(form, "Please fill out all required fields before submitting.", true);
        return;
      }

      const assignedCreatorId = creatorSelect?.value || "";
      const assignedCreatorName =
        assignedCreatorId && creatorSelect?.selectedOptions?.[0]
          ? creatorSelect.selectedOptions[0].textContent.trim()
          : "";

      const newEntry = {
        id: "req-" + Date.now(),
        name,
        email,
        tier,
        assignedCreatorId,
        assignedCreatorName,
        genre: (genreEl?.value || "").trim(),
        reference_link: (linkEl?.value || "").trim(),
        notes,
        status: "pending",
        paid: false,
        privateNote: "",
        createdAt: new Date().toISOString()
      };

      try {
        const submissions = getSubmissions();
        submissions.unshift(newEntry);
        saveSubmissions(submissions);

        if (typeof window.renderSubmissions === "function") {
          window.renderSubmissions();
        }

        form.reset();
        showSubmissionStatus(
          form,
          assignedCreatorName
            ? `Submitted "${tier}" brief for ${name} (Assigned: ${assignedCreatorName}).`
            : `Submitted "${tier}" brief for ${name}.`
        );
      } catch (err) {
        console.error("Failed to save commission submission:", err);
        showSubmissionStatus(form, "Could not save submission locally. Please check browser storage.", true);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initCommissionForm();
    if (typeof window.renderSubmissions === "function") {
      window.renderSubmissions();
    }
  });
})();