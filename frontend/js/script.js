const menuButton = document.querySelector("[data-menu-button]");
const navLinks = document.querySelector("[data-nav-links]");

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
}

document.querySelectorAll("[data-current-year]").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

window.Farmiq = window.Farmiq || {};

window.Farmiq.api = async function api(path, options = {}) {
  const token = localStorage.getItem("farmiqToken");
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(path, { ...options, headers });
  const data = await response.json().catch(() => ({ success: false, message: "Invalid server response" }));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
};

window.Farmiq.requireAuth = function requireAuth() {
  if (!localStorage.getItem("farmiqToken")) {
    window.location.href = "login.html";
  }
};

window.Farmiq.showResult = function showResult(element, message, error = false) {
  if (!element) return;
  element.textContent = message;
  element.className = `result${error ? " error" : ""}`;
  element.classList.remove("hidden");
};