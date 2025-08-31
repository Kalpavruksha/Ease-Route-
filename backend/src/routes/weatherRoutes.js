const express = require('express');
const router = express.Router();
const weatherController = require('../controllers/weatherController');

// @route GET /api/weather/current
// @desc Get current weather for location
// @access Public
router.get('/current', weatherController.getCurrentWeather);

// @route GET /api/weather/forecast
// @desc Get weather forecast for location
// @access Public
router.get('/forecast', weatherController.getWeatherForecast);

// @route GET /api/weather/city/:city
// @desc Get weather by city name
// @access Public
router.get('/city/:city', weatherController.getWeatherByCity);

// @route GET /api/weather/fetch
// @desc Fetch weather from OpenWeatherMap API
// @access Public
router.get('/fetch', weatherController.fetchWeatherFromAPI);

module.exports = router; 