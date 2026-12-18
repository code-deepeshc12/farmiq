const form = document.querySelector("form");
const result = document.querySelector("[data-result]");

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const location = new FormData(form).get("location");
  try {
    const response = await window.Farmiq.api(`/api/weather/current?location=${encodeURIComponent(location)}`);
    const weather = response.data;
    const temperature = weather.main?.temp;
    const description = weather.weather?.[0]?.description || "No description";
    window.Farmiq.showResult(result, `${weather.name}: ${temperature}°C, ${description}.`, false);
  } catch (error) {
    window.Farmiq.showResult(result, `${error.message} Configure WEATHER_API_KEY to receive live data.`, true);
  }
});