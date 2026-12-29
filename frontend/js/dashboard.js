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

async function loadDashboardStats() {
  const setStat = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(value);
  };

  try {
    const [cropsRes, tasksRes, harvestsRes, soilRes] = await Promise.allSettled([
      window.Farmiq.api("/api/crops"),
      window.Farmiq.api("/api/tasks"),
      window.Farmiq.api("/api/harvest"),
      window.Farmiq.api("/api/soil"),
    ]);

    const crops = cropsRes.status === "fulfilled" ? cropsRes.value.data || [] : [];
    const tasks = tasksRes.status === "fulfilled" ? tasksRes.value.data || [] : [];
    const harvests =
      harvestsRes.status === "fulfilled"
        ? harvestsRes.value.data || []
        : JSON.parse(localStorage.getItem("farmiqHarvests") || "[]");
    const soil =
      soilRes.status === "fulfilled"
        ? soilRes.value.data || []
        : JSON.parse(localStorage.getItem("farmiqSoilRecords") || "[]");

    const openTasks = tasks.filter((t) => !t.completed && t.status !== "completed");
    setStat("stat-crops", crops.length);
    setStat("stat-tasks", openTasks.length);
    setStat("stat-harvests", harvests.length);
    setStat("stat-soil", soil.length);
  } catch (_) {}
}

loadDashboardStats();
