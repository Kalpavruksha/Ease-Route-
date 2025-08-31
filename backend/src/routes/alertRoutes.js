const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');

// @route GET /api/alerts
// @desc Get all active alerts
// @access Public
router.get('/', alertController.getAllActiveAlerts);

// @route GET /api/alerts/location
// @desc Get alerts by location
// @access Public
router.get('/location', alertController.getAlertsByLocation);

// @route GET /api/alerts/city/:city
// @desc Get alerts by city
// @access Public
router.get('/city/:city', alertController.getAlertsByCity);

// @route GET /api/alerts/type/:type
// @desc Get alerts by type
// @access Public
router.get('/type/:type', alertController.getAlertsByType);

// @route POST /api/alerts
// @desc Create a new alert
// @access Public
router.post('/', alertController.createAlert);

// @route PUT /api/alerts/verify/:id
// @desc Verify an alert
// @access Public
router.put('/verify/:id', alertController.verifyAlert);

// @route PUT /api/alerts/deactivate/:id
// @desc Deactivate an alert
// @access Public
router.put('/deactivate/:id', alertController.deactivateAlert);

module.exports = router; 