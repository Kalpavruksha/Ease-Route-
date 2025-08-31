const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');

// @route GET /api/events
// @desc Get all events
// @access Public
router.get('/', eventController.getAllEvents);

// @route GET /api/events/location
// @desc Get events by location coordinates
// @access Public
router.get('/location', eventController.getEventsByLocation);

// @route GET /api/events/city/:city
// @desc Get events by city name
// @access Public
router.get('/city/:city', eventController.getEventsByCity);

// @route GET /api/events/upcoming
// @desc Get upcoming events
// @access Public
router.get('/upcoming', eventController.getUpcomingEvents);

// @route POST /api/events
// @desc Add a new event
// @access Public
router.post('/', eventController.addEvent);

// @route GET /api/events/external/:city
// @desc Fetch events from external API
// @access Public
router.get('/external/:city', eventController.fetchExternalEvents);

module.exports = router; 