const form = document.querySelector("form");
const result = document.querySelector("[data-result]");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const temperature = Number(data.temperature);
  const rainfall = Number(data.rainfall);
  const soil = data.soilType;
  let litres = 10;
  if (temperature > 30) litres += 5;
  if (rainfall > 20) litres *= 0.25;
  if (soil === "sandy") litres *= 1.25;
  if (soil === "clay") litres *= 0.85;
  window.Farmiq.showResult(
    result,
    `A practical starting point is ${litres.toFixed(1)} litres per plant per watering. Check soil moisture 5–10 cm deep and adjust for crop stage and drainage.`,
    false
  );
});