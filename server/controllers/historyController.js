const History = require('../models/History');
const { dbState } = require('../config/db');

exports.getHistory = async (req, res) => {
  if (!dbState.connected) {
    console.warn('History request received while MongoDB is unavailable');
    return res.json([]);
  }

  try {
    const history = await Promise.race([
      History.find().sort({ checkedAt: -1 }).limit(50),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Database query timeout')), 5000)
      )
    ]);
    res.json(history);
  } catch (error) {
    console.error('History controller error:', error.message);
    res.json([]);
  }
};
