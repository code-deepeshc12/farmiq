const axios = require("axios");

const weatherService = {
  async getCurrentWeather(location, units = "metric") {
    if (!process.env.WEATHER_API_KEY) {
      const error = new Error("Weather API key is not configured");
      error.statusCode = 503;
      throw error;
    }

    const response = await axios.get(
      `${process.env.WEATHER_API_URL || "https://api.openweathermap.org/data/2.5"}/weather`,
      {
        params: { q: location, appid: process.env.WEATHER_API_KEY, units },
        timeout: 10000,
      }
    );
    return response.data;
  },

  async getForecast(location, units = "metric") {
    if (!process.env.WEATHER_API_KEY) {
      const error = new Error("Weather API key is not configured");
      error.statusCode = 503;
      throw error;
    }

    const response = await axios.get(
      `${process.env.WEATHER_API_URL || "https://api.openweathermap.org/data/2.5"}/forecast`,
      {
        params: { q: location, appid: process.env.WEATHER_API_KEY, units, cnt: 40 },
        timeout: 10000,
      }
    );
    return response.data;
  },
};

module.exports = weatherService;