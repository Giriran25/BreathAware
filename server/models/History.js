const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
  lat: {
    type: Number,
    required: true,
  },
  lon: {
    type: Number,
    required: true,
  },
  city: {
    type: String,
    default: '',
  },
  aqi: {
    type: Number,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  components: {
    pm2_5: Number,
    pm10: Number,
    co: Number,
    no2: Number,
    o3: Number,
    so2: Number,
  },
  checkedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('History', historySchema);
