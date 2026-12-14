<script>

// ========================================
// OPENWEATHER API CONFIGURATION
// ========================================

const OPENWEATHER_API_KEY =
"bc8edd6661b7f2780585aa7881c29b2d";


// ========================================
// VISITOR LOCATION AND TIMEZONE
// ========================================

let visitorTimezone = Intl.DateTimeFormat()
  .resolvedOptions().timeZone;

async function detectVisitor() {

  try {

    const response = await fetch(
      "https://ipapi.co/json/"
    );

    if (!response.ok) {
      throw new Error("Location service unavailable");
    }

    const data = await response.json();

    const city = data.city || "Unknown city";
    const country = data.country_name || "";
    const timezone = data.timezone;

    if (timezone) {
      visitorTimezone = timezone;
    }

    document.getElementById("location").textContent =
      city + ", " + country;

    document.getElementById("timezone").textContent =
      "Timezone: " + visitorTimezone;

    updateClock();

    // Weather using IP-detected coordinates
    if (data.latitude && data.longitude) {
      updateWeather(data.latitude, data.longitude);
    }

  } catch (error) {

    console.error("Location error:", error);

    document.getElementById("location").textContent =
      "Location unavailable";

    document.getElementById("timezone").textContent =
      "Using device timezone";

    updateClock();

  }

}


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

setInterval(updateClock, 1000);


// ========================================
// WEATHER USING OPENWEATHERMAP
// ========================================

async function updateWeather(latitude, longitude) {

  try {

    const url =
      "https://api.openweathermap.org/data/2.5/weather" +
      "?lat=" + latitude +
      "&lon=" + longitude +
      "&appid=" + OPENWEATHER_API_KEY +
      "&units=metric";

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Weather API error: " + response.status);
    }

    const data = await response.json();

    const temp = Math.round(data.main.temp);
    const feelsLike = Math.round(data.main.feels_like);

    document.getElementById("temperature").textContent =
      temp + " °C";

    document.getElementById("weatherDescription").textContent =
      data.weather[0].description;

    document.getElementById("weatherDetails").textContent =
      "Feels like " + feelsLike +
      " °C | Humidity " + data.main.humidity +
      "% | Wind " + data.wind.speed + " m/s";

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
// INITIALIZE
// ========================================

detectVisitor();

// Refresh weather every 15 minutes
setInterval(() => {

  // Location is refreshed to account for changes
  detectVisitor();

}, 15 * 60 * 1000);

</script>

