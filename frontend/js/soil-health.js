const form = document.querySelector("form");
const result = document.querySelector("[data-result]");
const list = document.querySelector("[data-soil-list]");
const countBadge = document.getElementById("soil-count");

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function loadSoilHistory() {
  try {
    const res = await window.Farmiq.api("/api/soil");
    renderSoilHistory(res.data || []);
  } catch (_) {
    renderSoilHistory(JSON.parse(localStorage.getItem("farmiqSoilRecords") || "[]"));
  }
}

function renderSoilHistory(records) {
  if (!list) return;
  if (countBadge) countBadge.textContent = String(records.length);
  if (!records.length) {
    list.innerHTML = `<p class="rounded-xl border border-dashed border-stone-200 bg-stone-50/70 p-4 text-center text-xs text-stone-500">No saved soil assessments yet.</p>`;
    return;
  }

  list.innerHTML = records
    .slice(0, 6)
    .map((item) => {
      const id = item._id || item.id || "";
      const dateStr = item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "";
      return `
        <article class="rounded-xl border border-stone-200/80 bg-[#fbfaf6] p-3.5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="text-sm font-black text-farm-deep">${escapeHtml(item.name || "Main field")}</h3>
              <p class="mt-0.5 text-xs font-semibold text-stone-600">pH ${escapeHtml(item.ph)} · Moisture ${escapeHtml(item.moisture)}% · OM ${escapeHtml(item.organicMatter)}%</p>
              ${dateStr ? `<p class="mt-1 text-[11px] text-stone-400">${escapeHtml(dateStr)}</p>` : ""}
            </div>
            <button type="button" data-delete-soil="${escapeHtml(id)}" class="rounded-lg px-2 py-1 text-xs font-bold text-red-700 hover:bg-red-50" aria-label="Delete assessment">Delete</button>
          </div>
        </article>`;
    })
    .join("");
}

list?.addEventListener("click", async (event) => {
  const btn = event.target.closest("[data-delete-soil]");
  if (!btn) return;
  const id = btn.getAttribute("data-delete-soil");
  if (!id) return;
  try {
    await window.Farmiq.api(`/api/soil/${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch (_) {
    const local = JSON.parse(localStorage.getItem("farmiqSoilRecords") || "[]").filter(
      (item) => (item._id || item.id) !== id
    );
    localStorage.setItem("farmiqSoilRecords", JSON.stringify(local));
  }
  loadSoilHistory();
});

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const data = Object.fromEntries(new FormData(form).entries());
  const ph = Number(data.ph);
  const moisture = Number(data.moisture);
  const organic = Number(data.organicMatter);
  const name = (data.name || "").trim() || "Main field";
  const soilType = data.soilType || "unknown";

  const phNote = ph < 5.5
    ? "Acidic — test a larger sample and consider lime only after local soil-test advice."
    : ph > 7.5
      ? "Alkaline — increase mature compost and select tolerant crops."
      : "In a generally useful range for many crops.";

  const moistureNote = moisture < 30
    ? "Low — improve irrigation and add surface mulch."
    : moisture > 75
      ? "High — improve drainage and avoid working wet soil."
      : "Balanced moisture for active root growth.";

  const omNote = organic < 3
    ? "Low — add mature compost and retain crop residue where appropriate."
    : "Healthy organic matter supporting soil structure.";

  const recommendations = [phNote, moistureNote, omNote];
  const issuesCount =
    (ph < 5.5 || ph > 7.5 ? 1 : 0) +
    (moisture < 30 || moisture > 75 ? 1 : 0) +
    (organic < 3 ? 1 : 0);

  const statusText = issuesCount === 0 ? "Balanced" : issuesCount === 1 ? "Needs attention" : "Action recommended";

  const statusEl = document.getElementById("soil-status");
  const summaryEl = document.getElementById("soil-summary");
  const phValEl = document.getElementById("soil-ph-val");
  const phNoteEl = document.getElementById("soil-ph-note");
  const moistureValEl = document.getElementById("soil-moisture-val");
  const moistureNoteEl = document.getElementById("soil-moisture-note");
  const omValEl = document.getElementById("soil-om-val");
  const omNoteEl = document.getElementById("soil-om-note");

  if (statusEl && summaryEl && phValEl && phNoteEl && moistureValEl && moistureNoteEl && omValEl && omNoteEl) {
    statusEl.textContent = statusText;
    summaryEl.textContent = recommendations.join(" ");
    phValEl.textContent = ph.toFixed(1);
    phNoteEl.textContent = phNote;
    moistureValEl.textContent = `${moisture}%`;
    moistureNoteEl.textContent = moistureNote;
    omValEl.textContent = `${organic.toFixed(1)}%`;
    omNoteEl.textContent = omNote;
    result.classList.remove("hidden");
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } else {
    window.Farmiq.showResult(result, recommendations.join(" "), false);
  }

  const payload = { name, soilType, ph, moisture, organicMatter: organic, recommendations };
  try {
    await window.Farmiq.api("/api/soil", { method: "POST", body: JSON.stringify(payload) });
  } catch (_) {
    const local = JSON.parse(localStorage.getItem("farmiqSoilRecords") || "[]");
    local.unshift({ ...payload, id: crypto.randomUUID(), createdAt: new Date().toISOString() });
    localStorage.setItem("farmiqSoilRecords", JSON.stringify(local));
  }
  loadSoilHistory();
});

loadSoilHistory();
