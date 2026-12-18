const form = document.querySelector("form");
const result = document.querySelector("[data-result]");
const treatments = {
  aphids: "Use a strong water spray, prune heavily infested shoots, and encourage ladybirds. Insecticidal soap may be used according to the label.",
  mildew: "Improve airflow, avoid wetting foliage, remove affected leaves, and use a locally approved sulfur or botanical treatment.",
  caterpillars: "Hand-pick larvae, remove egg clusters, use netting, and consider Bacillus thuringiensis where legally permitted.",
  soil: "Apply mature compost, use cover crops, avoid over-tillage, and maintain a mulch layer.",
};

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const issue = new FormData(form).get("issue");
  const advice = treatments[issue] || "Observe the crop closely, improve growing conditions, and consult a local agricultural specialist.";
  window.Farmiq.showResult(result, advice, false);
});