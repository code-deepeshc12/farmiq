const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

function saveSession(payload) {
  if (payload.token) localStorage.setItem("farmiqToken", payload.token);
  if (payload.data) {
    localStorage.setItem("farmiqUser", JSON.stringify(payload.data));
    localStorage.setItem("firstName", payload.data.fullName || "");
  }
}

async function submitAuth(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message || "Authentication failed");
  saveSession(payload);
  return payload;
}

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = loginForm.querySelector('[type="submit"]');
    const method = document.getElementById("login-method")?.value || "email";
    const body = {
      loginMethod: method,
      password: document.getElementById("password")?.value,
      email: document.getElementById("email")?.value,
      phone: document.getElementById("phone")?.value,
    };
    button.disabled = true;
    try {
      await submitAuth("/api/auth/login", body);
      window.location.href = "dashboard.html";
    } catch (error) {
      alert(error.message);
    } finally {
      button.disabled = false;
    }
  });

  const loginMethod = document.getElementById("login-method");
  loginMethod?.addEventListener("change", () => {
    const phone = loginMethod.value === "phone";
    document.getElementById("email-field")?.classList.toggle("hidden", phone);
    document.getElementById("phone-field")?.classList.toggle("hidden", !phone);
    document.getElementById("email")?.toggleAttribute("disabled", phone);
    document.getElementById("phone")?.toggleAttribute("disabled", !phone);
  });

  document.getElementById("toggle-password")?.addEventListener("click", () => {
    const password = document.getElementById("password");
    password.type = password.type === "password" ? "text" : "password";
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(registerForm);
    const body = Object.fromEntries(form.entries());
    const button = registerForm.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      await submitAuth("/api/auth/register", body);
      window.location.href = "dashboard.html";
    } catch (error) {
      alert(error.message);
    } finally {
      button.disabled = false;
    }
  });
}