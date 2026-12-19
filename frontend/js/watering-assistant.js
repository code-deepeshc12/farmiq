const form = document.querySelector("form");
const result = document.querySelector("[data-result]");
const temperatureInput = form?.elements.namedItem("temperature");
const rainfallInput = form?.elements.namedItem("rainfall");
const soilInput = form?.elements.namedItem("soilType");
const plantsInput = form?.elements.namedItem("plants");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const temperature = Number(temperatureInput.value);
  const rainfall = Number(rainfallInput.value);
  const soil = soilInput.value;
  const plants = Number(plantsInput.value);
  let litres = 10;
  if (temperature > 30) litres += 5;
  if (rainfall > 20) litres *= 0.25;
  if (soil === "sandy") litres *= 1.25;
  if (soil === "clay") litres *= 0.85;

  const totalLitres = litres * plants;
  const advice = document.getElementById("water-advice");
  const amountPerPlant = document.getElementById("water-per-plant");
  const totalAmount = document.getElementById("water-total");
  const plantCount = document.getElementById("plant-count");

  amountPerPlant.textContent = litres.toFixed(1);
  totalAmount.textContent = totalLitres >= 1000
    ? (totalLitres / 1000).toFixed(2) + "k"
    : totalLitres.toFixed(1);
  plantCount.textContent = plants.toLocaleString();
  advice.textContent = rainfall > 20
    ? "Recent rainfall is high in this estimate. Check soil moisture before adding water."
    : temperature > 30
      ? "Warm conditions may increase water loss. Recheck soil moisture during the hottest part of the day."
      : "Use this as a starting point, then adjust after checking moisture around the roots.";
  result.classList.remove("hidden");
  result.scrollIntoView({ behavior: "smooth", block: "nearest" });
});