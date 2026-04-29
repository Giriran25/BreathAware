const axios = require('axios');

const aqiScaleMap = {
  1: 50,
  2: 100,
  3: 150,
  4: 200,
  5: 300,
};

const extractCategory = (numericAqi) => {
  if (numericAqi <= 50) return 'Good';
  if (numericAqi <= 100) return 'Fair';
  if (numericAqi <= 150) return 'Moderate';
  if (numericAqi <= 200) return 'Poor';
  return 'Very Poor';
};

const fetchAqi = async (lat, lon) => {
  const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;

  if (!OPENWEATHER_API_KEY) {
    throw new Error('OPENWEATHER_API_KEY is missing. Check your .env file.');
  }

  const url = 'https://api.openweathermap.org/data/2.5/air_pollution';

  const response = await axios.get(url, {
    params: {
      lat,
      lon,
      appid: OPENWEATHER_API_KEY,
    },
  });

  if (!response.data || !Array.isArray(response.data.list) || response.data.list.length === 0) {
    throw new Error('Invalid response from OpenWeather API');
  }

  const first = response.data.list[0];
  const rawAqi = Number(first.main?.aqi || 0);
  const numericAqi = aqiScaleMap[rawAqi] || 0;
  const category = extractCategory(numericAqi);

  return {
    aqi: numericAqi,
    category,
    components: {
      pm2_5: first.components?.pm2_5 ?? null,
      pm10: first.components?.pm10 ?? null,
      co: first.components?.co ?? null,
      no2: first.components?.no2 ?? null,
      o3: first.components?.o3 ?? null,
      so2: first.components?.so2 ?? null,
    },
    rawResponse: first,
  };
};

module.exports = {
  fetchAqi,
};