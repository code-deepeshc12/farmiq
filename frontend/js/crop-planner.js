const form = document.querySelector("form");
const list = document.querySelector("[data-crop-list]");

async function loadCrops() {
  try {
    const result = await window.Farmiq.api("/api/crops");
    render(result.data || []);
  } catch (_) {
    render(JSON.parse(localStorage.getItem("farmiqCrops") || "[]"));
  }
}

function render(crops) {
  if (!list) return;
  list.innerHTML = crops.length ? crops.map((crop) => `
    <article class="card">
      <h3>${crop.name}</h3><p>${crop.variety || "Standard variety"} · ${crop.area || 0} ${crop.areaUnit || "acre"}</p>
      <p>Status: ${crop.status || "planned"}</p>
    </article>`).join("") : "<p>No crop plans yet.</p>";
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const crop = Object.fromEntries(new FormData(form).entries());
  crop.area = Number(crop.area || 0);
  try {
    await window.Farmiq.api("/api/crops", { method: "POST", body: JSON.stringify(crop) });
  } catch (_) {
    const crops = JSON.parse(localStorage.getItem("farmiqCrops") || "[]");
    crops.unshift({ ...crop, id: crypto.randomUUID() });
    localStorage.setItem("farmiqCrops", JSON.stringify(crops));
  }
  form.reset();
  loadCrops();
});

loadCrops();