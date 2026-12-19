const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

function showAuthMessage(message, isError = true) {
  const messageElement = document.querySelector("[data-auth-message]");
  if (!messageElement) {
    window.alert(message);
    return;
  }

  messageElement.textContent = message;
  messageElement.classList.remove("hidden");
  messageElement.classList.toggle("text-red-700", isError);
  messageElement.classList.toggle("text-green-700", !isError);
}

function saveSession(payload) {
  if (!payload.token || !payload.data) {
    throw new Error("The server returned an incomplete sign-in response");
  }

  localStorage.setItem("farmiqToken", payload.token);
  localStorage.setItem("farmiqUser", JSON.stringify(payload.data));
  localStorage.setItem("firstName", payload.data.fullName || "");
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
    document.getElementById("email-field")?.classList.toggle("hidden", usingPhone);
    document.getElementById("phone-field")?.classList.toggle("hidden", !usingPhone);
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
    try {
      const payload = await postJson("/api/auth/login", body);
      saveSession(payload);
      window.location.assign("dashboard.html");
    } catch (error) {
      showAuthMessage(error.message);
    } finally {
      button.disabled = false;
    }
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(registerForm);
    const body = Object.fromEntries(formData.entries());
    if (body.password !== body.confirmPassword) {
      showAuthMessage("Passwords do not match.");
      return;
    }

    const button = registerForm.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const payload = await postJson("/api/auth/register", body);
      saveSession(payload);
      window.location.assign("dashboard.html");
    } catch (error) {
      showAuthMessage(error.message);
    } finally {
      button.disabled = false;
    }
  });
}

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

  try {
    const configResponse = await fetch("/api/auth/google/config");
    const config = await configResponse.json();
    if (!configResponse.ok) {
      throw new Error(config.message || "Unable to load Google sign-in configuration");
    }
    if (!config.enabled || !config.clientId) {
      containers.forEach((container) => {
        container.textContent = "Google sign-in is not configured on this server.";
      });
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
          saveSession(payload);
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
    containers.forEach((container) => {
      container.textContent = error.message;
    });
  }
}

initializeGoogleSignIn();
