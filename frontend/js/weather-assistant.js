const form = document.querySelector("form");
const result = document.querySelector("[data-result]");

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function summarizeDailyForecast(list = []) {
  const byDay = new Map();
  for (const item of list) {
    const dtTxt = item.dt_txt || "";
    const dayKey = dtTxt.slice(0, 10) || new Date((item.dt || 0) * 1000).toISOString().slice(0, 10);
    if (!byDay.has(dayKey) || dtTxt.includes("12:00:00")) {
      byDay.set(dayKey, item);
    }
  }
  return Array.from(byDay.entries()).slice(0, 5);
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const location = new FormData(form).get("location").trim();
  const statusLabel = document.getElementById("weather-status-label");
  const heading = document.getElementById("weather-result-heading");
  const advice = document.getElementById("weather-advice");
  const tempEl = document.getElementById("weather-temp");
  const descEl = document.getElementById("weather-desc");
  const humidityEl = document.getElementById("weather-humidity");
  const windEl = document.getElementById("weather-wind");
  const tempBox = document.getElementById("weather-temp-box");
  const metrics = document.getElementById("weather-metrics");
  const forecastBox = document.getElementById("weather-forecast");
  const forecastGrid = document.getElementById("weather-forecast-grid");

  try {
    const [currentRes, forecastRes] = await Promise.allSettled([
      window.Farmiq.api(`/api/weather/current?location=${encodeURIComponent(location)}`),
      window.Farmiq.api(`/api/weather/forecast?location=${encodeURIComponent(location)}`),
    ]);

    if (currentRes.status !== "fulfilled") {
      throw currentRes.reason;
    }

    const weather = currentRes.value.data;
    const temperature = weather.main?.temp;
    const humidity = weather.main?.humidity;
    const windSpeed = weather.wind?.speed;
    const description = weather.weather?.[0]?.description || "No description";

    if (heading && advice && tempEl && descEl && humidityEl && windEl) {
      result.classList.remove("border-red-200", "from-red-50");
      result.classList.add("border-emerald-200", "from-emerald-50");
      if (statusLabel) {
        statusLabel.textContent = "Current conditions";
        statusLabel.classList.remove("text-red-700");
        statusLabel.classList.add("text-farm-leaf");
      }
      tempBox?.classList.remove("hidden");
      metrics?.classList.remove("hidden");

      heading.textContent = weather.name || location;
      tempEl.textContent = temperature !== undefined ? Math.round(temperature) : "—";
      descEl.textContent = description;
      humidityEl.textContent = humidity !== undefined ? `${humidity}%` : "—";
      windEl.textContent = windSpeed !== undefined ? `${windSpeed} m/s` : "—";
      advice.textContent =
        humidity >= 80
          ? "High humidity today—watch for leaf moisture and ensure good airflow around crops."
          : windSpeed >= 8
            ? "Breezy conditions—avoid foliar spraying until wind settles."
            : "Conditions look steady for routine field checks, weeding, and morning watering.";

      if (forecastBox && forecastGrid && forecastRes.status === "fulfilled") {
        const daily = summarizeDailyForecast(forecastRes.value.data?.list || []);
        if (daily.length) {
          forecastGrid.innerHTML = daily
            .map(([dayKey, item]) => {
              const dayName = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(
                new Date(`${dayKey}T12:00:00`)
              );
              const dayTemp = item.main?.temp !== undefined ? `${Math.round(item.main.temp)}°C` : "—";
              const dayDesc = item.weather?.[0]?.description || "";
              return `
                <div class="rounded-xl border border-stone-200/80 bg-[#fbfaf6] p-3 text-center">
                  <p class="text-xs font-extrabold text-stone-500">${escapeHtml(dayName)}</p>
                  <p class="mt-1 text-lg font-black text-farm-deep">${escapeHtml(dayTemp)}</p>
                  <p class="mt-0.5 text-xs capitalize text-stone-600">${escapeHtml(dayDesc)}</p>
                </div>`;
            })
            .join("");
          forecastBox.classList.remove("hidden");
        } else {
          forecastBox.classList.add("hidden");
        }
      } else {
        forecastBox?.classList.add("hidden");
      }

      result.classList.remove("hidden");
      result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      window.Farmiq.showResult(result, `${weather.name}: ${temperature}°C, ${description}.`, false);
    }
  } catch (error) {
    forecastBox?.classList.add("hidden");
    if (heading && advice) {
      result.classList.remove("border-emerald-200", "from-emerald-50");
      result.classList.add("border-red-200", "from-red-50");
      if (statusLabel) {
        statusLabel.textContent = "Weather unavailable";
        statusLabel.classList.remove("text-farm-leaf");
        statusLabel.classList.add("text-red-700");
      }
      tempBox?.classList.add("hidden");
      metrics?.classList.add("hidden");
      heading.textContent = `Could not load weather for "${location}"`;
      advice.textContent = `${error.message} Configure WEATHER_API_KEY in backend/.env to receive live weather data.`;
      result.classList.remove("hidden");
    } else {
      window.Farmiq.showResult(result, `${error.message} Configure WEATHER_API_KEY to receive live data.`, true);
    }
  }
});
