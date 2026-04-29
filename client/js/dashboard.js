const apiUrl = 'http://localhost:5000/api/aqi';
const citySelect = document.getElementById('citySelect');
const latitudeInput = document.getElementById('latitude');
const longitudeInput = document.getElementById('longitude');
const fetchButton = document.getElementById('fetchAqiButton');
const locationButton = document.getElementById('locationButton');
const resetButton = document.getElementById('resetButton');
const dashboardAlert = document.getElementById('dashboardAlert');
const aqiAlert = document.getElementById('aqiAlert');
const alertMessage = document.getElementById('alertMessage');
const aqiResult = document.getElementById('aqiResult');
const resultCity = document.getElementById('resultCity');
const resultAqi = document.getElementById('resultAqi');
const resultCategory = document.getElementById('resultCategory');
const predictedAqi = document.getElementById('predictedAqi');
const pollutantGrid = document.getElementById('pollutantGrid');
const aqiMessage = document.getElementById('aqiMessage');
const trendCanvas = document.getElementById('aqiTrendChart');

let aqiChart;
let lastAqi = null;
let prevAqi = null;
const trendData = {
  labels: [],
  datasets: [{
    label: 'AQI Trend',
    data: [],
    borderColor: 'rgba(56, 189, 248, 0.92)',
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
    tension: 0.3,
    fill: true,
    pointRadius: 4,
  }],
};

function getCurrentLocation() {
  const [lat, lon] = citySelect.value.split(',').map(Number);
  return { lat, lon };
}

function showAlert(message) {
  dashboardAlert.textContent = message;
  dashboardAlert.classList.remove('hidden');
}

function hideAlert() {
  dashboardAlert.textContent = '';
  dashboardAlert.classList.add('hidden');
}

function hideResult() {
  aqiResult.classList.add('hidden');
}

function showResult() {
  aqiResult.classList.remove('hidden');
}

function createPollutantItem(name, value, unit) {
  return `
    <div class="pollutant-item">
      <strong>${name}</strong>
      <span>${value !== null && value !== undefined ? value.toFixed(1) : '--'} ${unit}</span>
    </div>
  `;
}

function getAqiCategory(aqi) {
  if (aqi <= 50) {
    return { label: 'Good', style: 'good', message: 'Air quality is satisfactory and poses little or no risk.' };
  }
  if (aqi <= 100) {
    return { label: 'Fair', style: 'fair', message: 'Air quality is acceptable for most people.' };
  }
  if (aqi <= 150) {
    return { label: 'Moderate', style: 'moderate', message: 'Sensitive groups may experience health effects.' };
  }
  if (aqi <= 200) {
    return { label: 'Poor', style: 'poor', message: 'Everyone may experience health effects; take care outdoors.' };
  }
  return { label: 'Very Poor', style: 'very-unhealthy', message: 'Health alert: avoid outdoor exposure and stay safe.' };
}

function renderAqiData(data, locationLabel) {
  const aqi = Number(data.aqi);
  if (isNaN(aqi)) {
    throw new Error('AQI data is not a valid number.');
  }
  const category = getAqiCategory(aqi);
  const components = data.components || {};

  const pollutantsHtml = [
    createPollutantItem('PM2.5', components.pm2_5, 'μg/m³'),
    createPollutantItem('PM10', components.pm10, 'μg/m³'),
    createPollutantItem('CO', components.co, 'μg/m³'),
    createPollutantItem('NO₂', components.no2, 'μg/m³'),
    createPollutantItem('O₃', components.o3, 'μg/m³'),
    createPollutantItem('SO₂', components.so2, 'μg/m³'),
  ].join('');

  aqiResult.className = `card aqi-card ${category.style}`;
  resultCity.textContent = locationLabel;
  resultAqi.textContent = aqi;
  resultCategory.textContent = category.label;
  pollutantGrid.innerHTML = pollutantsHtml;
  aqiMessage.textContent = category.message;
  showResult();
  updateTrendChart(aqi);
  updateAqiAlert(aqi);
  updatePrediction(aqi);
}

function updateAqiAlert(aqi) {
  let message, className;
  if (aqi > 150) {
    message = "High Pollution! Avoid outdoor activities";
    className = "alert-red";
  } else if (aqi > 80) {
    message = "Moderate pollution. Take precautions";
    className = "alert-orange";
  } else {
    message = "Air quality is safe";
    className = "alert-green";
  }
  alertMessage.textContent = message;
  aqiAlert.className = `card alert-card ${className}`;
  aqiAlert.classList.remove('hidden');
}

function updatePrediction(currentAqi) {
  prevAqi = lastAqi;
  lastAqi = currentAqi;
  let predicted;
  if (prevAqi !== null) {
    predicted = currentAqi + (currentAqi - prevAqi);
  } else {
    predicted = currentAqi;
  }
  predictedAqi.textContent = Math.round(predicted);
}

function updateTrendChart(aqi) {
  if (!aqiChart) {
    aqiChart = new Chart(trendCanvas.getContext('2d'), {
      type: 'line',
      data: trendData,
      options: {
        responsive: true,
        interaction: { mode: 'index', intersect: false },
        scales: {
          y: {
            beginAtZero: true,
            suggestedMax: 250,
            title: {
              display: true,
              text: 'AQI',
            },
          },
        },
      },
    });
  }

  if (trendData.labels.length >= 10) {
    trendData.labels.shift();
    trendData.datasets[0].data.shift();
  }

  trendData.labels.push(new Date().toLocaleTimeString());
  trendData.datasets[0].data.push(aqi);
  aqiChart.update();
}

async function fetchAqi(lat, lon, locationLabel) {
  try {
    hideAlert();
    showResult();
    resultCity.textContent = locationLabel;
    resultAqi.textContent = 'Loading...';
    resultCategory.textContent = '';
    pollutantGrid.innerHTML = '';
    aqiMessage.textContent = '';

    const response = await fetch(`${apiUrl}?lat=${lat}&lon=${lon}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }

    renderAqiData(data, locationLabel);
  } catch (error) {
    hideResult();
    showAlert('Unable to load AQI data. Check the backend or try a different location.');
    console.error('AQI fetch failed:', error);
  }
}

function loadInitialAqi() {
  const { lat, lon } = getCurrentLocation();
  const locationLabel = citySelect.options[citySelect.selectedIndex].text;
  aqiAlert.classList.add('hidden');
  fetchAqi(lat, lon, locationLabel);
}

function handleFetchButton() {
  const latitude = latitudeInput.value.trim();
  const longitude = longitudeInput.value.trim();
  let lat;
  let lon;
  let locationLabel;

  if (latitude && longitude) {
    lat = Number(latitude);
    lon = Number(longitude);
    if (Number.isNaN(lat) || Number.isNaN(lon)) {
      showAlert('Please enter valid latitude and longitude values.');
      return;
    }
    locationLabel = `Lat ${lat.toFixed(4)}, Lon ${lon.toFixed(4)}`;
  } else {
    const coordinates = getCurrentLocation();
    lat = coordinates.lat;
    lon = coordinates.lon;
    locationLabel = citySelect.options[citySelect.selectedIndex].text;
  }

  fetchAqi(lat, lon, locationLabel);
}

function resetCoordinates() {
  latitudeInput.value = '';
  longitudeInput.value = '';
  hideAlert();
}

fetchButton.addEventListener('click', handleFetchButton);
locationButton.addEventListener('click', () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        fetchAqi(lat, lon, 'Your Location');
      },
      (error) => {
        showAlert('Unable to retrieve your location. Please check permissions.');
      }
    );
  } else {
    showAlert('Geolocation is not supported by this browser.');
  }
});
resetButton.addEventListener('click', resetCoordinates);
citySelect.addEventListener('change', loadInitialAqi);
window.addEventListener('DOMContentLoaded', loadInitialAqi);
