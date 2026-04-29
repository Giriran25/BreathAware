const apiService = require('../services/apiService');
const History = require('../models/History');
const { dbState } = require('../config/db');

exports.getAqi = async (req, res) => {
  const { lat, lon, city } = req.query;
  if (!lat || !lon) {
    return res.status(400).json({ error: 'Latitude and longitude are required.' });
  }

  const parsedLat = Number(lat);
  const parsedLon = Number(lon);
  if (Number.isNaN(parsedLat) || Number.isNaN(parsedLon)) {
    return res.status(400).json({ error: 'Latitude and longitude must be numeric values.' });
  }

  try {
    const aqiData = await apiService.fetchAqi(parsedLat, parsedLon);
    
    if (dbState.connected) {
      const historyEntry = new History({
        lat: parsedLat,
        lon: parsedLon,
        city: city ? String(city).trim() : '',
        aqi: aqiData.aqi,
        category: aqiData.category,
        components: aqiData.components,
      });
      historyEntry.save().catch((err) => {
        console.warn('Background history save error:', err.message);
      });
    }

    // Return the AQI data immediately
    res.json(aqiData);
  } catch (error) {
    console.error('AQI fetch error:', error.message);
    console.error('Full error:', error);
    res.status(500).json({ error: 'Unable to fetch AQI data: ' + error.message });
  }
};
