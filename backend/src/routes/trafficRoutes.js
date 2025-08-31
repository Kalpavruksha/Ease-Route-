const express = require('express');
const router = express.Router();
const trafficController = require('../controllers/trafficController');

// @route GET /api/traffic
// @desc Get all traffic data
// @access Public
router.get('/', trafficController.getAllTraffic);

// @route GET /api/traffic/location
// @desc Get traffic by location coordinates
// @access Public
router.get('/location', trafficController.getTrafficByLocation);

// @route GET /api/traffic/city/:city
// @desc Get traffic by city name
// @access Public
router.get('/city/:city', trafficController.getTrafficByCity);

// @route POST /api/traffic
// @desc Add new traffic data
// @access Public
router.post('/', trafficController.addTrafficData);

// @route GET /api/traffic/history
// @desc Get traffic history for a location
// @access Public
router.get('/history', trafficController.getTrafficHistory);

module.exports = router; 