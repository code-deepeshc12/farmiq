const form = document.querySelector("form");
const result = document.querySelector("[data-result]");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const data = Object.fromEntries(new FormData(form).entries());
  const area = Number(data.area);
  const unit = data.areaUnit || "acre";
  const layerDepth = Number(data.depthCm || 10);
  const squareMetres = unit === "hectare" ? area * 10000 : unit === "ropani" ? area * 508.72 : area * 4046.86;
  const cubicMetres = squareMetres * (layerDepth / 100);
  const tonnes = cubicMetres * 0.55;

  const tonnesEl = document.getElementById("compost-tonnes");
  const volumeEl = document.getElementById("compost-volume");
  const areaEl = document.getElementById("compost-area-sqm");
  const adviceEl = document.getElementById("compost-advice");

  if (tonnesEl && volumeEl && areaEl && adviceEl) {
    tonnesEl.textContent = tonnes.toFixed(2);
    volumeEl.textContent = cubicMetres.toFixed(2);
    areaEl.textContent = squareMetres.toLocaleString(undefined, { maximumFractionDigits: 1 });
    adviceEl.textContent = `Estimated ${tonnes.toFixed(2)} tonnes (${cubicMetres.toFixed(2)} m³) for ${area} ${unit} at ${layerDepth} cm depth. Adjust for crop needs and existing soil organic matter.`;
    result.classList.remove("hidden");
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } else {
    window.Farmiq.showResult(
      result,
      `Estimated compost: ${tonnes.toFixed(2)} tonnes (${cubicMetres.toFixed(2)} m³). Adjust for crop needs and existing soil organic matter.`,
      false
    );
  }
});
