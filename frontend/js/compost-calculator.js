const form = document.querySelector("form");
const result = document.querySelector("[data-result]");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const area = Number(data.area);
  const unit = data.areaUnit || "acre";
  const layerDepth = Number(data.depthCm || 10);
  const squareMetres = unit === "hectare" ? area * 10000 : unit === "ropani" ? area * 508.72 : area * 4046.86;
  const cubicMetres = squareMetres * (layerDepth / 100);
  const tonnes = cubicMetres * 0.55;
  window.Farmiq.showResult(
    result,
    `Estimated compost: ${tonnes.toFixed(2)} tonnes (${cubicMetres.toFixed(2)} m³). Adjust for crop needs and existing soil organic matter.`,
    false
  );
});