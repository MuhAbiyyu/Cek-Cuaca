const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherIcon = document.getElementById("weatherIcon");
const tempEl = document.getElementById("temp");
const conditionEl = document.getElementById("condition");
const cityEl = document.getElementById("city");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const clockEl = document.getElementById("clock");
const dateEl = document.getElementById("dateText");
const skyLayer = document.getElementById("skyLayer");
const stars = document.getElementById("stars");

let utcOffsetSeconds = null;
let clockTimer = null;

const DAYS_ID = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];
const MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function getWeatherInfo(code) {
  const table = {
    0: { desc: "Cerah", icon: "☀️", cat: "clear" },
    1: { desc: "Sebagian Cerah", icon: "🌤️", cat: "clear" },
    2: { desc: "Berawan Sebagian", icon: "⛅", cat: "clouds" },
    3: { desc: "Berawan", icon: "☁️", cat: "clouds" },
    45: { desc: "Berkabut", icon: "🌫️", cat: "fog" },
    48: { desc: "Kabut Tebal", icon: "🌫️", cat: "fog" },
    51: { desc: "Gerimis Ringan", icon: "🌦️", cat: "rain" },
    53: { desc: "Gerimis", icon: "🌦️", cat: "rain" },
    55: { desc: "Gerimis Lebat", icon: "🌧️", cat: "rain" },
    61: { desc: "Hujan Ringan", icon: "🌧️", cat: "rain" },
    63: { desc: "Hujan", icon: "🌧️", cat: "rain" },
    65: { desc: "Hujan Lebat", icon: "🌧️", cat: "rain" },
    71: { desc: "Salju Ringan", icon: "🌨️", cat: "snow" },
    73: { desc: "Salju", icon: "🌨️", cat: "snow" },
    75: { desc: "Salju Lebat", icon: "❄️", cat: "snow" },
    80: { desc: "Hujan Sebentar", icon: "🌦️", cat: "rain" },
    81: { desc: "Hujan Deras Sebentar", icon: "🌧️", cat: "rain" },
    82: { desc: "Hujan Sangat Deras", icon: "⛈️", cat: "storm" },
    95: { desc: "Badai Petir", icon: "⛈️", cat: "storm" },
    96: { desc: "Badai Petir + Es", icon: "⛈️", cat: "storm" },
    99: { desc: "Badai Petir Hebat", icon: "⛈️", cat: "storm" },
  };
  return table[code] || { desc: "Tidak Diketahui", icon: "🌡️", cat: "clear" };
}

const PALETTES = {
  clear: {
    day: {
      a: "#3a8dde",
      b: "#8fd3f4",
      accent: "#ffcf6b",
      soft: "rgba(255,207,107,0.35)",
      stars: false,
    },
    night: {
      a: "#0b1224",
      b: "#1b2a4a",
      accent: "#c9d6ff",
      soft: "rgba(201,214,255,0.25)",
      stars: true,
    },
  },
  clouds: {
    day: {
      a: "#5b7290",
      b: "#aab8c9",
      accent: "#f2f5f9",
      soft: "rgba(242,245,249,0.3)",
      stars: false,
    },
    night: {
      a: "#111726",
      b: "#2b3550",
      accent: "#9fb0cc",
      soft: "rgba(159,176,204,0.2)",
      stars: true,
    },
  },
  fog: {
    day: {
      a: "#7c8b99",
      b: "#c3ccd4",
      accent: "#e8edf1",
      soft: "rgba(232,237,241,0.3)",
      stars: false,
    },
    night: {
      a: "#141a26",
      b: "#2a3242",
      accent: "#b7c2cf",
      soft: "rgba(183,194,207,0.15)",
      stars: false,
    },
  },
  rain: {
    day: {
      a: "#3c5875",
      b: "#65869e",
      accent: "#8fd0ff",
      soft: "rgba(143,208,255,0.3)",
      stars: false,
    },
    night: {
      a: "#0d1420",
      b: "#1c2b3d",
      accent: "#6fa8dc",
      soft: "rgba(111,168,220,0.2)",
      stars: false,
    },
  },
  storm: {
    day: {
      a: "#333c52",
      b: "#576082",
      accent: "#ffd873",
      soft: "rgba(255,216,115,0.3)",
      stars: false,
    },
    night: {
      a: "#05060c",
      b: "#151b2e",
      accent: "#f4d35e",
      soft: "rgba(244,211,94,0.2)",
      stars: false,
    },
  },
  snow: {
    day: {
      a: "#7ea0c4",
      b: "#e6eef5",
      accent: "#ffffff",
      soft: "rgba(255,255,255,0.35)",
      stars: false,
    },
    night: {
      a: "#101826",
      b: "#26344a",
      accent: "#e8f0ff",
      soft: "rgba(232,240,255,0.2)",
      stars: true,
    },
  },
};

function applySkyPalette(cat, isDay) {
  const p = PALETTES[cat]
    ? PALETTES[cat][isDay ? "day" : "night"]
    : PALETTES.clear.day;
  const root = document.documentElement.style;
  root.setProperty("--sky-a", p.a);
  root.setProperty("--sky-b", p.b);
  root.setProperty("--accent", p.accent);
  root.setProperty("--accent-soft", p.soft);
  stars.classList.toggle("show", p.stars);
}

function updateClock() {
  if (utcOffsetSeconds === null) return;
  const cityMs = Date.now() + utcOffsetSeconds * 1000;
  const d = new Date(cityMs);

  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  const ss = String(d.getUTCSeconds()).padStart(2, "0");
  clockEl.textContent = `${hh}:${mm}:${ss}`;

  const dayName = DAYS_ID[d.getUTCDay()];
  const monthName = MONTHS_ID[d.getUTCMonth()];
  dateEl.textContent = `${dayName}, ${d.getUTCDate()} ${monthName} ${d.getUTCFullYear()}`;
}

function startClock() {
  if (clockTimer) clearInterval(clockTimer);
  updateClock();
  clockTimer = setInterval(updateClock, 1000);
}

async function checkWeather(cityQuery) {
  const card = document.getElementById("weatherCard");
  try {
    card.style.opacity = "0.55";

    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      cityQuery,
    )}&count=1&language=id&format=json`;
    const geoRes = await fetch(geoUrl);
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      alert("Kota tidak ditemukan. Coba periksa lagi penulisannya!");
      card.style.opacity = "1";
      return;
    }

    const { latitude, longitude, name, country, utc_offset_seconds } =
      geoData.results[0];

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,is_day&timezone=auto`;
    const weatherRes = await fetch(weatherUrl);
    const weatherData = await weatherRes.json();
    const current = weatherData.current;

    utcOffsetSeconds =
      weatherData.utc_offset_seconds ?? utc_offset_seconds ?? 0;

    const info = getWeatherInfo(current.weather_code);
    const isDay = current.is_day === 1;

    tempEl.textContent = Math.round(current.temperature_2m) + "°";
    conditionEl.textContent = info.desc;
    cityEl.textContent = `${name}, ${country}`;
    humidityEl.textContent = current.relative_humidity_2m + "%";
    windEl.textContent = Math.round(current.wind_speed_10m) + " Km/h";
    weatherIcon.textContent = info.icon;

    applySkyPalette(info.cat, isDay);
    startClock();

    card.style.opacity = "1";
  } catch (error) {
    console.error(error);
    alert("Terjadi kesalahan saat mengambil data cuaca. Coba lagi nanti.");
    card.style.opacity = "1";
  }
}

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city !== "") checkWeather(city);
});

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const city = cityInput.value.trim();
    if (city !== "") checkWeather(city);
  }
});

checkWeather("Jakarta");
