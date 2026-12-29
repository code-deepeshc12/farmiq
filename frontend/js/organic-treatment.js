const form = document.querySelector("form");
const result = document.querySelector("[data-result]");

const treatments = {
  aphids: {
    title: "Aphid management",
    badge: "Sap-feeding pest",
    summary: "Use a strong water spray to dislodge colonies, prune heavily infested shoots, and encourage ladybirds and lacewings. Insecticidal soap may be used according to the label.",
    action: "Rinse leaf undersides with water in the morning and remove curled tip growth.",
    prevention: "Avoid excess nitrogen fertilizer, which creates soft new shoots that attract aphids.",
  },
  mildew: {
    title: "Powdery mildew care",
    badge: "Fungal leaf issue",
    summary: "Improve airflow around plants, avoid wetting foliage, remove affected leaves, and use a locally approved sulfur or botanical treatment.",
    action: "Prune crowded stems and discard severely coated leaves away from compost piles.",
    prevention: "Water at the soil line early in the day and space crops for steady air circulation.",
  },
  caterpillars: {
    title: "Caterpillar control",
    badge: "Chewing pest",
    summary: "Hand-pick larvae early in the morning, remove egg clusters, use fine insect netting, and consider Bacillus thuringiensis (Bt) where legally permitted.",
    action: "Check leaf undersides and stems daily and remove visible larvae by hand.",
    prevention: "Install breathable mesh covers over vulnerable brassicas and leafy greens.",
  },
  soil: {
    title: "Soil recovery plan",
    badge: "Soil vitality",
    summary: "Apply mature compost, grow cover crops, avoid over-tillage, and maintain a protective organic mulch layer to feed soil life.",
    action: "Top-dress beds with 2–5 cm of finished compost and mulch bare soil.",
    prevention: "Rotate crop families each season and keep living roots in the soil where possible.",
  },
};

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const issue = new FormData(form).get("issue");
  const entry = treatments[issue] || {
    title: "General organic care",
    badge: "Field guidance",
    summary: "Observe the crop closely, improve growing conditions, and consult a local agricultural specialist.",
    action: "Isolate affected plants if needed and document symptoms.",
    prevention: "Maintain balanced watering, airflow, and compost-rich soil.",
  };

  const heading = document.getElementById("treatment-result-heading");
  const badge = document.getElementById("treatment-badge");
  const summary = document.getElementById("treatment-summary");
  const action = document.getElementById("treatment-action");
  const prevention = document.getElementById("treatment-prevention");

  if (heading && badge && summary && action && prevention) {
    heading.textContent = entry.title;
    badge.textContent = entry.badge;
    summary.textContent = entry.summary;
    action.textContent = entry.action;
    prevention.textContent = entry.prevention;
    result.classList.remove("hidden");
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } else {
    window.Farmiq.showResult(result, entry.summary, false);
  }
});
