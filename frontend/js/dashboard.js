const welcomeName = document.getElementById("welcomeFirstName");
try {
  const user = JSON.parse(localStorage.getItem("farmiqUser") || sessionStorage.getItem("farmiqUser") || "{}");
  if (welcomeName && user.fullName) {
    welcomeName.textContent = user.fullName.split(/\s+/)[0];
  }
} catch (_) {}

const todayDate = document.getElementById("todayDate");
if (todayDate) {
  const date = new Date();
  const localDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
  todayDate.dateTime = localDate;
  todayDate.textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

window.Farmiq?.requireAuth();