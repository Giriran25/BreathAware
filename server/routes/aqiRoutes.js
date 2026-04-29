const express = require('express');
const { getAqi } = require('../controllers/aqiController');

const router = express.Router();
router.get('/', getAqi);

module.exports = router;
