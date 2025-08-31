const express = require('express');
const router = express.Router();
const predictionController = require('../controllers/predictionController');

// @route GET /api/predictions/current
// @desc Get current predictions for an area
// @access Public
router.get('/current', predictionController.getCurrentPredictions);

// @route GET /api/predictions/location
// @desc Get predictions for a specific location
// @access Public
router.get('/location', predictionController.getPredictionsByLocation);

// @route POST /api/predictions/generate
// @desc Generate predictions based on historical, event, and weather data
// @access Public
router.post('/generate', predictionController.generatePredictions);

// @route GET /api/predictions/accident-risk
// @desc Calculate accident risk based on current conditions
// @access Public
router.get('/accident-risk', predictionController.calculateAccidentRisk);

module.exports = router; 