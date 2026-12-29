(() => {
  const menuButton = document.querySelector("[data-menu-button]");
  const navLinks = document.querySelector("[data-nav-links]");

  if (menuButton && navLinks) {
    menuButton.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(open));
    });
  }

  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("[data-nav-links] a[href]").forEach((link) => {
    const linkedPage = new URL(link.href, window.location.href).pathname.split("/").pop();
    if (linkedPage === currentPage) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  document.querySelectorAll("[data-sign-out]").forEach((button) => {
    button.addEventListener("click", () => {
      ["farmiqToken", "farmiqUser", "firstName"].forEach((key) => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      });
      window.location.assign("login.html");
    });
  });

  document.querySelectorAll("[data-current-year]").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });

  try {
    const rawUser = localStorage.getItem("farmiqUser") || sessionStorage.getItem("farmiqUser");
    const user = rawUser ? JSON.parse(rawUser) : {};
    const fullName = (
      user.fullName ||
      localStorage.getItem("firstName") ||
      sessionStorage.getItem("firstName") ||
      ""
    ).trim();
    const initial = fullName ? fullName.charAt(0).toUpperCase() : "U";
    document.querySelectorAll(".dashboard-account-avatar").forEach((avatar) => {
      avatar.textContent = initial;
      if (fullName) {
        avatar.setAttribute("title", fullName);
      }
    });
  } catch (_) {}

  window.Farmiq = window.Farmiq || {};

  window.Farmiq.api = async function api(path, options = {}) {
    const token = localStorage.getItem("farmiqToken") || sessionStorage.getItem("farmiqToken");
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(path, { ...options, headers });
    const data = await response.json().catch(() => ({ success: false, message: "Invalid server response" }));
    if (response.status === 401 && token) {
      ["farmiqToken", "farmiqUser", "firstName"].forEach((key) => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      });
      window.location.assign("login.html");
      throw new Error("Session expired. Please sign in again.");
    }
    if (!response.ok) throw new Error(data.message || "Request failed");
    return data;
  };

  window.Farmiq.requireAuth = function requireAuth() {
    if (!localStorage.getItem("farmiqToken") && !sessionStorage.getItem("farmiqToken")) {
      window.location.href = "login.html";
    }
  };

  window.Farmiq.showResult = function showResult(element, message, error = false) {
    if (!element) return;
    element.textContent = message;
    element.className = `result${error ? " error" : ""}`;
    element.classList.remove("hidden");
  };
})();