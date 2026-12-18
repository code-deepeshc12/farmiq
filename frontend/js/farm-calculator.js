const form = document.querySelector("form");
const result = document.querySelector("[data-result]");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const length = Number(data.length);
  const width = Number(data.width);
  const areaSqM = length * width;
  const areaSqFt = areaSqM * 10.7639;
  const ropanies = areaSqM / 508.72;
  window.Farmiq.showResult(
    result,
    `Area: ${areaSqM.toFixed(2)} m² (${areaSqFt.toFixed(2)} ft², ${ropanies.toFixed(4)} ropani).`,
    false
  );
});