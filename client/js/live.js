const apiUrl = 'http://localhost:5000/api/aqi';
const mapContainer = document.getElementById('mapContainer');
const cityMultiSelect = document.getElementById('cityMultiSelect');
const loadMapButton = document.getElementById('loadMapButton');
const refreshButton = document.getElementById('refreshButton');
const mapAlert = document.getElementById('mapAlert');
const mapMessage = document.getElementById('mapMessage');

let map;
let markers = {};

function showMapAlert(message) {
  mapAlert.textContent = message;
  mapAlert.classList.remove('hidden');
}

function hideMapAlert() {
  mapAlert.textContent = '';
  mapAlert.classList.add('hidden');
}

function getMarkerColor(aqi) {
  if (aqi <= 50) return '#22c55e'; // Good - Green
  if (aqi <= 100) return '#84cc16'; // Fair - Yellow-Green
  if (aqi <= 150) return '#facc15'; // Moderate - Yellow
  if (aqi <= 200) return '#f97316'; // Poor - Orange
  return '#ef4444'; // Very Poor - Red
}

function getAqiCategory(aqi) {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Fair';
  if (aqi <= 150) return 'Moderate';
  if (aqi <= 200) return 'Poor';
  return 'Very Poor';
}

function createCustomMarker(aqi, color) {
  return L.divIcon({
    html: `<div style="background-color: ${color}; border: 3px solid white; border-radius: 50%; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; font-size: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">${aqi}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15],
    className: 'custom-marker'
  });
}

function initializeMap() {
  if (!map) {
    map = L.map('mapContainer').setView([20.5937, 78.9629], 5); // Center on India
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);
  }
}

async function fetchAndDisplayCity(lat, lon, cityName) {
  try {
    const response = await fetch(`${apiUrl}?lat=${lat}&lon=${lon}&city=${encodeURIComponent(cityName)}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch AQI for ${cityName}`);
    }

    const data = await response.json();
    const aqi = data.aqi;
    const category = getAqiCategory(aqi);
    const color = getMarkerColor(aqi);

    // Remove existing marker if present
    if (markers[cityName]) {
      map.removeLayer(markers[cityName]);
    }

    // Create and add new marker
    const popupContent = `
      <div>
        <h3>${cityName}</h3>
        <p><strong>AQI:</strong> ${aqi}</p>
        <p><strong>Category:</strong> ${category}</p>
        <p><strong>PM2.5:</strong> ${data.components?.pm2_5?.toFixed(1) || '-'} μg/m³</p>
        <p><strong>PM10:</strong> ${data.components?.pm10?.toFixed(1) || '-'} μg/m³</p>
        <p><strong>NO₂:</strong> ${data.components?.no2?.toFixed(1) || '-'} μg/m³</p>
        <p><strong>O₃:</strong> ${data.components?.o3?.toFixed(1) || '-'} μg/m³</p>
      </div>
    `;

    const marker = L.marker([lat, lon], {
      icon: createCustomMarker(aqi, color),
    })
      .bindPopup(popupContent)
      .addTo(map);

    markers[cityName] = marker;
  } catch (error) {
    console.error(`Error fetching AQI for ${cityName}:`, error);
    showMapAlert(`Failed to load data for ${cityName}. Check the backend.`);
  }
}

async function loadSelectedCities() {
  hideMapAlert();
  mapMessage.textContent = 'Loading city data...';

  const selectedOptions = Array.from(cityMultiSelect.selectedOptions);
  if (selectedOptions.length === 0) {
    showMapAlert('Please select at least one city.');
    mapMessage.textContent = 'Select cities from the list and click "Load Cities".';
    return;
  }

  // Initialize map if not already done
  initializeMap();

  // Clear existing markers
  Object.keys(markers).forEach((cityName) => {
    map.removeLayer(markers[cityName]);
  });
  markers = {};

  // Fetch data for each selected city
  for (const option of selectedOptions) {
    const [lat, lon, cityName] = option.value.split(',');
    await fetchAndDisplayCity(parseFloat(lat), parseFloat(lon), cityName);
  }

  mapMessage.textContent = '';
}

async function refreshCitiesData() {
  hideMapAlert();
  const selectedOptions = Array.from(cityMultiSelect.selectedOptions);

  if (selectedOptions.length === 0) {
    showMapAlert('No cities are currently displayed. Select cities first.');
    return;
  }

  mapMessage.textContent = 'Refreshing data...';

  for (const option of selectedOptions) {
    const [lat, lon, cityName] = option.value.split(',');
    await fetchAndDisplayCity(parseFloat(lat), parseFloat(lon), cityName);
  }

  mapMessage.textContent = '';
  showMapAlert('Data refreshed successfully!');
}

loadMapButton.addEventListener('click', loadSelectedCities);
refreshButton.addEventListener('click', refreshCitiesData);

// Load initial cities on page load
window.addEventListener('DOMContentLoaded', () => {
  loadSelectedCities();
});
