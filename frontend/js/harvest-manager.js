const form = document.querySelector("form");
const list = document.querySelector("[data-harvest-list]");

async function loadHarvests() {
  try {
    const result = await window.Farmiq.api("/api/harvest");
    render(result.data || []);
  } catch (_) {
    render(JSON.parse(localStorage.getItem("farmiqHarvests") || "[]"));
  }
}

function render(records) {
  if (!list) return;
  list.innerHTML = records.length ? records.map((record) => `
    <article class="card"><h3>${record.cropName}</h3><p>${record.quantity} ${record.unit}</p><p>${record.quality || "good"} quality · ${record.harvestDate || ""}</p></article>`
  ).join("") : "<p>No harvest records yet.</p>";
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const record = Object.fromEntries(new FormData(form).entries());
  record.quantity = Number(record.quantity);
  try {
    await window.Farmiq.api("/api/harvest", { method: "POST", body: JSON.stringify(record) });
  } catch (_) {
    const records = JSON.parse(localStorage.getItem("farmiqHarvests") || "[]");
    records.unshift({ ...record, id: crypto.randomUUID() });
    localStorage.setItem("farmiqHarvests", JSON.stringify(records));
  }
  form.reset();
  loadHarvests();
});

loadHarvests();