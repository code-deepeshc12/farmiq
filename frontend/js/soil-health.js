const form = document.querySelector("form");
const result = document.querySelector("[data-result]");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const ph = Number(data.ph);
  const moisture = Number(data.moisture);
  const organic = Number(data.organicMatter);
  let advice = [];
  if (ph < 5.5) advice.push("Soil is acidic. Test a larger sample and consider lime only after local soil-test advice.");
  else if (ph > 7.5) advice.push("Soil is alkaline. Increase mature compost and select tolerant crops.");
  else advice.push("The pH is in a generally useful range for many crops.");
  if (moisture < 30) advice.push("Moisture is low; improve irrigation and mulching.");
  else if (moisture > 75) advice.push("Moisture is high; improve drainage and avoid working wet soil.");
  if (organic < 3) advice.push("Add mature compost and retain crop residue where appropriate.");
  window.Farmiq.showResult(result, advice.join(" "), false);
});