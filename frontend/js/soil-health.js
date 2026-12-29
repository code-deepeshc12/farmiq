const form = document.querySelector("form");
const result = document.querySelector("[data-result]");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const data = Object.fromEntries(new FormData(form).entries());
  const ph = Number(data.ph);
  const moisture = Number(data.moisture);
  const organic = Number(data.organicMatter);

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
    summaryEl.textContent = [phNote, moistureNote, omNote].join(" ");
    phValEl.textContent = ph.toFixed(1);
    phNoteEl.textContent = phNote;
    moistureValEl.textContent = `${moisture}%`;
    moistureNoteEl.textContent = moistureNote;
    omValEl.textContent = `${organic.toFixed(1)}%`;
    omNoteEl.textContent = omNote;
    result.classList.remove("hidden");
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } else {
    window.Farmiq.showResult(result, [phNote, moistureNote, omNote].join(" "), false);
  }
});
