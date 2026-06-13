// met.js — Ghana Meteorological Agency weather alerts
// Uses Open-Meteo (free, no key) for real rainfall data over Ghana

const MET_STATIONS = [
  { name: 'Accra',     lat: 5.6037,  lng: -0.1870 },
  { name: 'Kumasi',    lat: 6.6884,  lng: -1.6244 },
  { name: 'Tamale',    lat: 9.4008,  lng: -0.8423 },
  { name: 'Takoradi',  lat: 4.8897,  lng: -1.7554 },
];

async function fetchMetData() {
  try {
    // Fetch rainfall data for Accra (primary) from Open-Meteo — real free weather API
    const params = new URLSearchParams({
      latitude:  5.6037,
      longitude: -0.1870,
      hourly:    'precipitation,precipitation_probability,rain',
      daily:     'precipitation_sum,rain_sum,precipitation_probability_max',
      forecast_days: 2,
      timezone:  'Africa/Accra',
    });

    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
    const data = await res.json();

    processMETResponse(data);
  } catch (e) {
    // Fallback: use static seasonal context
    showStaticMetAlert();
  }
}

function processMETResponse(data) {
  const todayRain = data.daily?.rain_sum?.[0] ?? 0;
  const tomorrowRain = data.daily?.rain_sum?.[1] ?? 0;
  const maxProb = data.daily?.precipitation_probability_max?.[0] ?? 0;

  let statusText = '';
  let alertText = '';
  let showAlert = false;

  if (todayRain >= 30) {
    statusText = '⛈ Heavy rain alert';
    alertText = `Ghana Met: Heavy rainfall recorded today in the Greater Accra region (${todayRain.toFixed(0)}mm). Flood-prone areas at high risk. Avoid low-lying roads. More rain expected tomorrow (${tomorrowRain.toFixed(0)}mm forecast).`;
    showAlert = true;
  } else if (todayRain >= 10) {
    statusText = '🌧 Moderate rain';
    alertText = `Ghana Met: Moderate rainfall today (${todayRain.toFixed(0)}mm in Accra). Some drainage stress likely. Monitor low-lying areas and check reports before travelling.`;
    showAlert = true;
  } else if (maxProb >= 70) {
    statusText = '🌦 Rain likely today';
    alertText = `Ghana Met: High chance of rain today (${maxProb}% probability). Conditions could deteriorate quickly. Stay alert and check live reports.`;
    showAlert = true;
  } else if (todayRain > 0) {
    statusText = `🌦 ${todayRain.toFixed(0)}mm today`;
    showAlert = false;
  } else {
    statusText = '☀ Dry conditions';
    showAlert = false;
  }

  document.getElementById('met-status').textContent = statusText;

  const alertEl = document.getElementById('met-alert');
  const alertTextEl = document.getElementById('met-alert-text');

  if (showAlert) {
    alertTextEl.textContent = alertText;
    alertEl.style.display = 'flex';
  } else {
    alertEl.style.display = 'none';
  }
}

function showStaticMetAlert() {
  // Rainy season fallback (April–October in Ghana)
  const month = new Date().getMonth() + 1;
  const isRainySeason = (month >= 4 && month <= 7) || (month >= 9 && month <= 10);
  const metStatus = document.getElementById('met-status');
  const alertEl = document.getElementById('met-alert');
  const alertTextEl = document.getElementById('met-alert-text');

  if (isRainySeason) {
    metStatus.textContent = '🌧 Rainy season active';
    alertTextEl.textContent = 'Ghana Met: Ghana is currently in the rainy season. Flash floods can develop quickly. Weija Dam levels and Odaw basin should be monitored. Exercise caution near drainage channels and low-lying areas.';
    alertEl.style.display = 'flex';
  } else {
    metStatus.textContent = '☀ Dry season';
    alertEl.style.display = 'none';
  }
}

// Init: fetch on load, refresh every 30 minutes
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(fetchMetData, 500);
  setInterval(fetchMetData, 30 * 60 * 1000);
});
