const form = document.querySelector("form");
const list = document.querySelector("[data-harvest-list]");
const countBadge = document.getElementById("harvest-count");
const searchInput = document.getElementById("harvest-search");
const qualityFilter = document.getElementById("harvest-quality-filter");
const submitBtn = document.getElementById("harvest-submit-btn");
const cancelEditBtn = document.getElementById("harvest-cancel-edit");

let allRecords = [];
let editingId = null;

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

function resetEditState() {
  editingId = null;
  form?.reset();
  if (submitBtn) submitBtn.textContent = "Save harvest";
  cancelEditBtn?.classList.add("hidden");
}

function getFilteredRecords() {
  const query = (searchInput?.value || "").trim().toLowerCase();
  const quality = qualityFilter?.value || "";
  return allRecords.filter((record) => {
    const matchesQuery = !query || String(record.cropName || "").toLowerCase().includes(query);
    const matchesQuality = !quality || (record.quality || "good") === quality;
    return matchesQuery && matchesQuality;
  });
}

async function loadHarvests() {
  try {
    const result = await window.Farmiq.api("/api/harvest");
    allRecords = result.data || [];
  } catch (_) {
    allRecords = JSON.parse(localStorage.getItem("farmiqHarvests") || "[]");
  }
  render(getFilteredRecords());
}

function render(records) {
  if (!list) return;
  if (countBadge) {
    countBadge.textContent = `${records.length} ${records.length === 1 ? "entry" : "entries"}`;
  }

  if (!records.length) {
    list.innerHTML = `
      <div class="rounded-2xl border border-dashed border-stone-200 bg-stone-50/70 p-6 text-center">
        <p class="text-sm font-bold text-stone-700">No harvest records found.</p>
        <p class="mt-1 text-xs text-stone-500">Log a harvest or adjust your filter to see entries.</p>
      </div>`;
    return;
  }

  list.innerHTML = records
    .map((record) => {
      const id = record._id || record.id || "";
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
          <div class="mt-3 flex items-center gap-2 border-t border-stone-200/70 pt-2.5">
            <button type="button" data-edit-harvest="${escapeHtml(id)}" class="rounded-lg px-2.5 py-1 text-xs font-bold text-farm-forest hover:bg-emerald-50">Edit</button>
            <button type="button" data-delete-harvest="${escapeHtml(id)}" class="rounded-lg px-2.5 py-1 text-xs font-bold text-red-700 hover:bg-red-50">Delete</button>
          </div>
        </article>`;
    })
    .join("");
}

list?.addEventListener("click", async (event) => {
  const editBtn = event.target.closest("[data-edit-harvest]");
  if (editBtn) {
    const id = editBtn.getAttribute("data-edit-harvest");
    const record = allRecords.find((r) => (r._id || r.id) === id);
    if (!record || !form) return;
    editingId = id;
    form.elements.namedItem("cropName").value = record.cropName || "";
    form.elements.namedItem("harvestDate").value = record.harvestDate ? String(record.harvestDate).slice(0, 10) : "";
    form.elements.namedItem("quantity").value = record.quantity ?? "";
    form.elements.namedItem("unit").value = record.unit || "kg";
    form.elements.namedItem("quality").value = record.quality || "good";
    form.elements.namedItem("notes").value = record.notes || "";
    if (submitBtn) submitBtn.textContent = "Update harvest";
    cancelEditBtn?.classList.remove("hidden");
    form.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return;
  }

  const deleteBtn = event.target.closest("[data-delete-harvest]");
  if (deleteBtn) {
    const id = deleteBtn.getAttribute("data-delete-harvest");
    if (!id) return;
    try {
      await window.Farmiq.api(`/api/harvest/${encodeURIComponent(id)}`, { method: "DELETE" });
    } catch (_) {
      const local = JSON.parse(localStorage.getItem("farmiqHarvests") || "[]").filter(
        (r) => (r._id || r.id) !== id
      );
      localStorage.setItem("farmiqHarvests", JSON.stringify(local));
    }
    if (editingId === id) resetEditState();
    loadHarvests();
  }
});

cancelEditBtn?.addEventListener("click", resetEditState);
searchInput?.addEventListener("input", () => render(getFilteredRecords()));
qualityFilter?.addEventListener("change", () => render(getFilteredRecords()));

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const record = Object.fromEntries(new FormData(form).entries());
  record.quantity = Number(record.quantity);

  try {
    if (editingId) {
      await window.Farmiq.api(`/api/harvest/${encodeURIComponent(editingId)}`, {
        method: "PUT",
        body: JSON.stringify(record),
      });
    } else {
      await window.Farmiq.api("/api/harvest", {
        method: "POST",
        body: JSON.stringify(record),
      });
    }
  } catch (_) {
    const records = JSON.parse(localStorage.getItem("farmiqHarvests") || "[]");
    if (editingId) {
      const idx = records.findIndex((r) => (r._id || r.id) === editingId);
      if (idx !== -1) records[idx] = { ...records[idx], ...record };
    } else {
      records.unshift({ ...record, id: crypto.randomUUID() });
    }
    localStorage.setItem("farmiqHarvests", JSON.stringify(records));
  }

  resetEditState();
  loadHarvests();
});

loadHarvests();
