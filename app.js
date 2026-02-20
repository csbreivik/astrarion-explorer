const $ = (sel) => document.querySelector(sel);

const grid = $("#grid");
const searchInput = $("#searchInput");

const overlay = $("#modalOverlay");
const modalClose = $("#modalClose");

const modalTitle = $("#modalTitle");
const modalTagline = $("#modalTagline");
const modalChips = $("#modalChips");
const modalDescription = $("#modalDescription");
const modalPlaces = $("#modalPlaces");
const modalDangerText = $("#modalDangerText");
const modalDangerFill = $("#modalDangerFill");

const themeToggle = $("#themeToggle");

let filtered = [...window.REGIONS];
let activeId = null;

/* ---------- Rendering ---------- */
function renderCards(list) {
  grid.innerHTML = list.map(regionToCardHTML).join("");
}

function regionToCardHTML(r) {
  const chips = r.tags
    .map((t) => `<span class="chip">${escapeHTML(t)}</span>`)
    .join("");
  return `
    <article class="card" tabindex="0" role="button" aria-label="Åpne ${escapeHTML(r.name)}"
      data-id="${escapeHTML(r.id)}">
      <h2 class="card__title">${escapeHTML(r.name)}</h2>
      <p class="muted">${escapeHTML(r.tagline)}</p>
      <div class="chips">${chips}</div>
      <div class="card__row">
        <span>Sone: ${escapeHTML(r.zone)}</span>
        <span>Fare: ${r.danger}/5</span>
      </div>
    </article>
  `;
}

function escapeHTML(str) {
  return String(str).replace(
    /[&<>"']/g,
    (m) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[m],
  );
}

/* ---------- Modal ---------- */
function openModal(regionId) {
  const r = window.REGIONS.find((x) => x.id === regionId);
  if (!r) return;

  activeId = regionId;

  modalTitle.textContent = r.name;
  modalTagline.textContent = r.tagline;

  modalChips.innerHTML = r.tags
    .map((t) => `<span class="chip">${escapeHTML(t)}</span>`)
    .join("");
  modalDescription.textContent = r.description;

  modalPlaces.innerHTML = r.places
    .map((p) => `<li>${escapeHTML(p)}</li>`)
    .join("");

  modalDangerText.textContent = `${r.danger}/5`;
  modalDangerFill.style.width = `${(r.danger / 5) * 100}%`;

  overlay.classList.remove("hidden");
  // fokus for tilgjengelighet
  modalClose.focus();

  const focusableElements = modal.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
  );
}

function closeModal() {
  overlay.classList.add("hidden");
  activeId = null;
}

/* ---------- Search ---------- */
function applySearch(value) {
  const q = value.trim().toLowerCase();
  filtered = window.REGIONS.filter(
    (r) =>
      r.name.toLowerCase().includes(q) ||
      r.zone.toLowerCase().includes(q) ||
      r.tags.some((t) => t.toLowerCase().includes(q)),
  );
  renderCards(filtered);
}

/* ---------- Theme ---------- */
function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  themeToggle.innerHTML =
    theme === "light" ? `☀️ <span>Light</span>` : `🌙 <span>Dark</span>`;
}

function initTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") return setTheme(saved);
  // default: dark
  setTheme("dark");
}

/* ---------- Events ---------- */
grid.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card) return;
  openModal(card.dataset.id);
});

// Enter/Space på kort (keyboard)
grid.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const card = e.target.closest(".card");
  if (!card) return;
  e.preventDefault();
  openModal(card.dataset.id);
});

searchInput.addEventListener("input", (e) => applySearch(e.target.value));

modalClose.addEventListener("click", closeModal);

// klikk utenfor modal lukker
overlay.addEventListener("click", (e) => {
  if (e.target === overlay) closeModal();
});

// ESC lukker
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !overlay.classList.contains("hidden")) closeModal();
});

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  setTheme(current === "dark" ? "light" : "dark");
});

/* ---------- Init ---------- */
initTheme();
renderCards(filtered);
