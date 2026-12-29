const form = document.querySelector("form");
const result = document.querySelector("[data-result]");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const data = Object.fromEntries(new FormData(form).entries());
  const length = Number(data.length);
  const width = Number(data.width);
  const areaSqM = length * width;
  const areaSqFt = areaSqM * 10.7639;
  const ropanies = areaSqM / 508.72;
  const acres = areaSqM / 4046.86;

  const sqmEl = document.getElementById("area-sqm");
  const sqftEl = document.getElementById("area-sqft");
  const ropaniEl = document.getElementById("area-ropani");
  const acresEl = document.getElementById("area-acres");
  const summaryEl = document.getElementById("area-summary");

  if (sqmEl && sqftEl && ropaniEl && acresEl && summaryEl) {
    sqmEl.textContent = areaSqM.toLocaleString(undefined, { maximumFractionDigits: 2 });
    sqftEl.textContent = areaSqFt.toLocaleString(undefined, { maximumFractionDigits: 2 });
    ropaniEl.textContent = ropanies.toFixed(4);
    acresEl.textContent = acres.toFixed(4);
    summaryEl.textContent = `A ${length} m × ${width} m plot equals ${areaSqM.toFixed(2)} m² (${areaSqFt.toFixed(2)} ft², ${ropanies.toFixed(4)} ropani).`;
    result.classList.remove("hidden");
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } else {
    window.Farmiq.showResult(
      result,
      `Area: ${areaSqM.toFixed(2)} m² (${areaSqFt.toFixed(2)} ft², ${ropanies.toFixed(4)} ropani).`,
      false
    );
  }
});
