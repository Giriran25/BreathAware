const advisorForm = document.getElementById('advisorForm');
const advisorAlert = document.getElementById('advisorAlert');
const advisorResult = document.getElementById('advisorResult');
const apiUrl = 'http://localhost:5000/api/aqi';
const defaultLocation = { lat: 28.7041, lon: 77.1025, label: 'Delhi' };

function showAdvisorAlert(message) {
  advisorAlert.textContent = message;
  advisorAlert.classList.remove('hidden');
}

function hideAdvisorAlert() {
  advisorAlert.textContent = '';
  advisorAlert.classList.add('hidden');
}

function showAdvisorResult(html) {
  advisorResult.innerHTML = html;
  advisorResult.classList.remove('hidden');
}

function hideAdvisorResult() {
  advisorResult.textContent = '';
  advisorResult.classList.add('hidden');
}

function getAqiCategory(aqi) {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Fair';
  if (aqi <= 150) return 'Moderate';
  if (aqi <= 200) return 'Poor';
  return 'Very Poor';
}

function getAdviceMessage(category, condition, age) {
  const ageGroup = age >= 60 ? 'older adults' : age <= 18 ? 'young people' : 'adults';
  const baseAdvice = {
    Good: 'The air is clean. Continue regular outdoor activity and stay hydrated.',
    Fair: 'Air quality is acceptable. Sensitive individuals should pay attention to symptoms.',
    Moderate: 'Limit prolonged outdoor exertion, especially if you have respiratory conditions.',
    Poor: 'Reduce outdoor activity and consider wearing an approved mask if you need to go outside.',
    'Very Poor': 'Avoid outdoor exposure when possible and keep indoor air clean with ventilation or filtration.',
  };

  const conditionAdvice = {
    Normal: 'Stay mindful of any breathing discomfort and take breaks if needed.',
    Asthma: 'Carry your rescue inhaler and avoid dusty or smoky outdoor spaces.',
    COPD: 'Use your prescribed medications and avoid prolonged outdoor exertion.',
    Other: 'If you have health concerns, limit intense activity and check the air quality frequently.',
  };

  return `${baseAdvice[category]} As a ${condition.toLowerCase()} ${ageGroup}, ${conditionAdvice[condition]}`;
}

async function fetchCurrentAqi() {
  const response = await fetch(`${apiUrl}?lat=${defaultLocation.lat}&lon=${defaultLocation.lon}`);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  const data = await response.json();
  if (data.error) {
    throw new Error(data.error);
  }
  return data;
}

advisorForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  hideAdvisorAlert();
  hideAdvisorResult();

  const ageValue = document.getElementById('userAge').value;
  const conditionValue = document.getElementById('healthCondition').value;
  const age = Number(ageValue);

  if (!age || age < 1 || age > 120) {
    showAdvisorAlert('Please enter a valid age between 1 and 120.');
    return;
  }

  try {
    showAdvisorResult('<p>Loading advice...</p>');
    const data = await fetchCurrentAqi();
    const category = getAqiCategory(data.aqi);
    const advice = getAdviceMessage(category, conditionValue, age);

    showAdvisorResult(`
      <h2>Advice for ${conditionValue}</h2>
      <p><strong>Current AQI:</strong> ${data.aqi} (${category})</p>
      <p>${advice}</p>
      <p><small>Location used for AQI: ${defaultLocation.label}</small></p>
    `);
  } catch (error) {
    showAdvisorAlert('Unable to fetch AQI from the backend. Please try again later.');
    console.error('Advisor fetch error:', error);
  }
});
