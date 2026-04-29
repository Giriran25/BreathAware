const historyBody = document.getElementById('historyBody');
const historyAlert = document.getElementById('historyAlert');
const historyMessage = document.getElementById('historyMessage');
const apiUrl = 'http://localhost:5000/api/history';

function showHistoryAlert(message) {
  historyAlert.textContent = message;
  historyAlert.classList.remove('hidden');
}

function hideHistoryAlert() {
  historyAlert.textContent = '';
  historyAlert.classList.add('hidden');
}

function formatTimestamp(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return date.toLocaleString();
}

function getCategoryFromAqi(aqi) {
  if (aqi == null) return '-';
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Fair';
  if (aqi <= 150) return 'Moderate';
  if (aqi <= 200) return 'Poor';
  return 'Very Poor';
}

function renderHistoryRows(items) {
  historyBody.innerHTML = items.map((item) => {
    const location = item.city || item.location || `${item.lat ?? item.latitude ?? '-'}, ${item.lon ?? item.longitude ?? '-'}`;
    const lat = item.lat ?? item.latitude ?? item.latlng?.lat ?? '-';
    const lon = item.lon ?? item.longitude ?? item.latlng?.lon ?? '-';
    const aqi = item.aqi ?? item.airQuality ?? '-';
    const category = item.category ?? item.label ?? getCategoryFromAqi(item.aqi);
    const checkedAt = formatTimestamp(item.checkedAt || item.createdAt || item.date || item.timestamp);

    return `
      <tr>
        <td>${location}</td>
        <td>${lat}</td>
        <td>${lon}</td>
        <td>${aqi}</td>
        <td>${category}</td>
        <td>${checkedAt}</td>
      </tr>
    `;
  }).join('');
}

async function loadHistory() {
  hideHistoryAlert();
  historyMessage.textContent = 'Loading history...';

  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(`Failed with status ${response.status}`);
    }
    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) {
      historyBody.innerHTML = '';
      historyMessage.textContent = 'No history records were found yet.';
      return;
    }

    renderHistoryRows(data);
    historyMessage.textContent = '';
  } catch (error) {
    historyBody.innerHTML = '';
    historyMessage.textContent = 'Unable to load history at this time.';
    showHistoryAlert('Please make sure the backend is running and the /api/history endpoint is available.');
    console.error('History error:', error);
  }
}

window.addEventListener('DOMContentLoaded', loadHistory);
