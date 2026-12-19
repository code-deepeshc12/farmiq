const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

function showAuthMessage(message, isError = true) {
  const messageElement = document.querySelector("[data-auth-message]");
  if (!messageElement) {
    window.alert(message);
    return;
  }

  messageElement.textContent = message;
  messageElement.classList.toggle("success", !isError);
}

function saveSession(payload, remember = true) {
  if (!payload.token || !payload.data) {
    throw new Error("The server returned an incomplete sign-in response");
  }

  const sessionKeys = ["farmiqToken", "farmiqUser", "firstName"];
  for (const storage of [localStorage, sessionStorage]) {
    sessionKeys.forEach((key) => storage.removeItem(key));
  }

  const storage = remember ? localStorage : sessionStorage;
  storage.setItem("farmiqToken", payload.token);
  storage.setItem("farmiqUser", JSON.stringify(payload.data));
  storage.setItem("firstName", payload.data.fullName || "");
}

async function postJson(path, body) {
  let response;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (_error) {
    throw new Error("Could not connect to Farmiq. Start the server with `npm start` and try again.");
  }

  let payload;
  try {
    payload = await response.json();
  } catch (_error) {
    throw new Error("The server returned an unreadable response");
  }

  if (!response.ok) {
    throw new Error(payload.message || "Authentication failed");
  }
  return payload;
}

if (loginForm) {
  const loginMethod = document.getElementById("login-method");
  const emailInput = document.getElementById("email");
  const phoneInput = document.getElementById("phone");

  function updateLoginMethod() {
    const usingPhone = loginMethod?.value === "phone";
    document.getElementById("email-field")?.classList.toggle("auth-hidden", usingPhone);
    document.getElementById("phone-field")?.classList.toggle("auth-hidden", !usingPhone);
    emailInput?.toggleAttribute("disabled", usingPhone);
    phoneInput?.toggleAttribute("disabled", !usingPhone);
    emailInput?.toggleAttribute("required", !usingPhone);
    phoneInput?.toggleAttribute("required", usingPhone);
  }

  loginMethod?.addEventListener("change", updateLoginMethod);
  updateLoginMethod();

  document.getElementById("toggle-password")?.addEventListener("click", (event) => {
    const passwordInput = document.getElementById("password");
    const showing = passwordInput.type === "password";
    passwordInput.type = showing ? "text" : "password";
    event.currentTarget.setAttribute("aria-pressed", String(showing));
    event.currentTarget.setAttribute("aria-label", showing ? "Hide password" : "Show password");
    event.currentTarget.textContent = showing ? "Hide" : "Show";
  });

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = loginForm.querySelector('[type="submit"]');
    const usingPhone = loginMethod?.value === "phone";
    const body = {
      loginMethod: usingPhone ? "phone" : "email",
      password: document.getElementById("password").value,
    };

    if (usingPhone) body.phone = phoneInput.value.trim();
    else body.email = emailInput.value.trim();

    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    try {
      const payload = await postJson("/api/auth/login", body);
      saveSession(payload, document.getElementById("remember-me")?.checked !== false);
      window.location.assign("dashboard.html");
    } catch (error) {
      showAuthMessage(error.message);
    } finally {
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(registerForm);
    const body = Object.fromEntries(formData.entries());
    const confirmation = document.getElementById("confirm-password");
    if (body.password !== body.confirmPassword) {
      confirmation.setCustomValidity("Passwords do not match.");
      confirmation.reportValidity();
      return;
    }

    const button = registerForm.querySelector('[type="submit"]');
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    try {
      const payload = await postJson("/api/auth/register", body);
      saveSession(payload);
      window.location.assign("dashboard.html");
    } catch (error) {
      showAuthMessage(error.message);
    } finally {
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
  });

  document.getElementById("confirm-password")?.addEventListener("input", (event) => {
    event.currentTarget.setCustomValidity("");
  });
}

document.querySelectorAll("[data-password-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.passwordToggle);
    if (!input) return;
    const showing = input.type === "password";
    input.type = showing ? "text" : "password";
    button.textContent = showing ? "Hide" : "Show";
    button.setAttribute("aria-pressed", String(showing));
    button.setAttribute("aria-label", showing ? "Hide password" : "Show password");
  });
});

function loadGoogleIdentityServices() {
  if (window.google?.accounts?.id) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existingScript = document.querySelector('script[data-google-identity]');
    if (existingScript) {
      existingScript.addEventListener("load", resolve, { once: true });
      existingScript.addEventListener(
        "error",
        () => reject(new Error("Google sign-in could not be loaded")),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.dataset.googleIdentity = "true";
    script.onload = resolve;
    script.onerror = () => reject(new Error("Google sign-in could not be loaded"));
    document.head.appendChild(script);
  });
}

async function initializeGoogleSignIn() {
  const containers = document.querySelectorAll("[data-google-sign-in]");
  if (!containers.length) return;
  const note = document.querySelector("[data-google-note]");

  try {
    const configResponse = await fetch("/api/auth/google/config");
    const config = await configResponse.json();
    if (!configResponse.ok) {
      throw new Error(config.message || "Unable to load Google sign-in configuration");
    }
    if (!config.enabled || !config.clientId) {
      if (note) note.textContent = "Google sign-in is unavailable until the server is configured with a Google OAuth client ID.";
      return;
    }

    await loadGoogleIdentityServices();
    window.google.accounts.id.initialize({
      client_id: config.clientId,
      callback: async ({ credential }) => {
        const buttons = Array.from(containers);
        buttons.forEach((button) => {
          button.setAttribute("aria-busy", "true");
        });
        try {
          const payload = await postJson("/api/auth/google", { credential });
          saveSession(payload, true);
          window.location.assign("dashboard.html");
        } catch (error) {
          showAuthMessage(error.message);
          buttons.forEach((button) => button.removeAttribute("aria-busy"));
        }
      },
    });

    containers.forEach((container) => {
      window.google.accounts.id.renderButton(container, {
        theme: "outline",
        size: "large",
        shape: "rectangular",
        text: "continue_with",
        width: Math.min(container.clientWidth || 320, 400),
      });
    });
  } catch (error) {
    if (note) note.textContent = error.message;
  }
}

initializeGoogleSignIn();
