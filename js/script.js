
"use strict";

// ========================================
// OPENWEATHERMAP CONFIGURATION
// ========================================

const OPENWEATHER_API_KEY =
  "bc8edd6661b7f2780585aa7881c29b2d";

const LOCATION_API =
  "https://ipapi.co/json/";


// ========================================
// VISITOR TIMEZONE
// ========================================

let visitorTimezone =
  Intl.DateTimeFormat().resolvedOptions().timeZone;


// ========================================
// LIVE CLOCK
// ========================================

function updateClock() {

  const now = new Date();

  document.getElementById("localTime").textContent =
    new Intl.DateTimeFormat("en-GB", {

      timeZone: visitorTimezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true

    }).format(now);

  document.getElementById("localDate").textContent =
    new Intl.DateTimeFormat("en-GB", {

      timeZone: visitorTimezone,
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"

    }).format(now);

}


// Update clock every second

updateClock();

setInterval(updateClock, 1000);


// ========================================
// VISITOR LOCATION
// ========================================

async function detectVisitor() {

  try {

    const response = await fetch(LOCATION_API);

    if (!response.ok) {
      throw new Error("Location API unavailable");
    }

    const data = await response.json();

    const city = data.city || "Unknown city";
    const country = data.country_name || "";

    if (data.timezone) {
      visitorTimezone = data.timezone;
    }

    document.getElementById("location").textContent =
      city + ", " + country;

    document.getElementById("timezone").textContent =
      "Timezone: " + visitorTimezone;

    updateClock();

    // Use IP coordinates for weather

    if (
      typeof data.latitude === "number" &&
      typeof data.longitude === "number"
    ) {

      await updateWeather(
        data.latitude,
        data.longitude
      );

    } else {

      throw new Error("Visitor coordinates unavailable");

    }

  } catch (error) {

    console.error("Location error:", error);

    document.getElementById("location").textContent =
      "Location unavailable";

    document.getElementById("timezone").textContent =
      "Using device timezone";

    document.getElementById("weatherDescription").textContent =
      "Unable to detect weather location";

  }

}


// ========================================
// OPENWEATHERMAP WEATHER
// ========================================

async function updateWeather(latitude, longitude) {

  try {

    const url =
      "https://api.openweathermap.org/data/2.5/weather" +
      "?lat=" + encodeURIComponent(latitude) +
      "&lon=" + encodeURIComponent(longitude) +
      "&appid=" + encodeURIComponent(OPENWEATHER_API_KEY) +
      "&units=metric";

    const response = await fetch(url);

    if (!response.ok) {

      throw new Error(
        "OpenWeatherMap error: " + response.status
      );

    }

    const data = await response.json();

    const temperature =
      Math.round(data.main.temp);

    const feelsLike =
      Math.round(data.main.feels_like);

    const humidity =
      data.main.humidity;

    const windSpeed =
      data.wind.speed;

    const description =
      data.weather[0].description;

    // Temperature

    document.getElementById("temperature").textContent =
      temperature + " °C";

    // Weather description

    document.getElementById("weatherDescription").textContent =
      description.charAt(0).toUpperCase() +
      description.slice(1);

    // Additional weather information

    document.getElementById("weatherDetails").textContent =
      "Feels like " + feelsLike +
      " °C | Humidity " + humidity +
      "% | Wind " + windSpeed + " m/s";

    // Last updated

    document.getElementById("weatherUpdated").textContent =
      "Updated: " +
      new Intl.DateTimeFormat("en-GB", {

        timeZone: visitorTimezone,
        hour: "2-digit",
        minute: "2-digit"

      }).format(new Date());

  } catch (error) {

    console.error("Weather error:", error);

    document.getElementById("temperature").textContent =
      "-- °C";

    document.getElementById("weatherDescription").textContent =
      "Weather temporarily unavailable";

    document.getElementById("weatherDetails").textContent =
      "";

  }

}


// ========================================
// INITIALIZE WEBSITE
// ========================================

detectVisitor();


// Refresh location and weather every 15 minutes

setInterval(() => {

  detectVisitor();

}, 15 * 60 * 1000);
