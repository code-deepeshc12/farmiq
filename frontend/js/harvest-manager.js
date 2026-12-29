const form = document.querySelector("form");
const list = document.querySelector("[data-harvest-list]");
const countBadge = document.getElementById("harvest-count");

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function qualityBadgeClass(quality) {
  switch (quality) {
    case "excellent":
      return "bg-emerald-100 text-farm-deep";
    case "good":
      return "bg-emerald-50 text-farm-leaf";
    case "average":
      return "bg-amber-100 text-amber-800";
    case "poor":
      return "bg-red-100 text-red-800";
    default:
      return "bg-stone-100 text-stone-700";
  }
}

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
  if (countBadge) {
    countBadge.textContent = `${records.length} ${records.length === 1 ? "entry" : "entries"}`;
  }

  if (!records.length) {
    list.innerHTML = `
      <div class="rounded-2xl border border-dashed border-stone-200 bg-stone-50/70 p-6 text-center">
        <p class="text-sm font-bold text-stone-700">No harvest records yet.</p>
        <p class="mt-1 text-xs text-stone-500">Log your first harvest using the form to start tracking yields.</p>
      </div>`;
    return;
  }

  list.innerHTML = records
    .map((record) => {
      const quality = record.quality || "good";
      const dateStr = record.harvestDate ? String(record.harvestDate).slice(0, 10) : "";
      const notesHtml = record.notes
        ? `<p class="mt-2 text-xs leading-5 text-stone-600">${escapeHtml(record.notes)}</p>`
        : "";
      return `
        <article class="rounded-2xl border border-stone-200/80 bg-[#fbfaf6] p-4 transition hover:border-emerald-200">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="text-base font-black text-farm-deep">${escapeHtml(record.cropName)}</h3>
              <p class="mt-0.5 text-sm font-extrabold text-farm-forest">${escapeHtml(record.quantity)} ${escapeHtml(record.unit)}</p>
            </div>
            <span class="rounded-full px-2.5 py-1 text-xs font-extrabold capitalize ${qualityBadgeClass(quality)}">${escapeHtml(quality)}</span>
          </div>
          ${dateStr ? `<p class="mt-2 text-xs font-semibold text-stone-500">Harvested: ${escapeHtml(dateStr)}</p>` : ""}
          ${notesHtml}
        </article>`;
    })
    .join("");
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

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
