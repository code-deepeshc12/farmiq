const welcomeName = document.getElementById("welcomeFirstName");
try {
  const user = JSON.parse(localStorage.getItem("farmiqUser") || "{}");
  if (welcomeName && user.fullName) {
    welcomeName.textContent = user.fullName.split(/\s+/)[0];
  }
} catch (_) {}

window.Farmiq?.requireAuth();