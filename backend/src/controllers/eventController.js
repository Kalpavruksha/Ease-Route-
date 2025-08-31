const Event = require('../models/Event');
const fetch = require('node-fetch');

// Get all events
exports.getAllEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .sort({ startTime: 1 })
      .limit(100);
    
    res.status(200).json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Get events by location
exports.getEventsByLocation = async (req, res) => {
  try {
    const { longitude, latitude, distance = 10000 } = req.query;
    
    if (!longitude || !latitude) {
      return res.status(400).json({
        success: false,
        error: 'Please provide longitude and latitude'
      });
    }
    
    // Find events within a certain distance (in meters)
    const events = await Event.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(distance)
        }
      }
    }).sort({ startTime: 1 });
    
    res.status(200).json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Get events by city
exports.getEventsByCity = async (req, res) => {
  try {
    const { city } = req.params;
    
    if (!city) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a city'
      });
    }
    
    // Case insensitive search
    const events = await Event.find({
      city: { $regex: new RegExp(city, 'i') }
    }).sort({ startTime: 1 });
    
    res.status(200).json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Get upcoming events
exports.getUpcomingEvents = async (req, res) => {
  try {
    const now = new Date();
    
    const events = await Event.find({
      endTime: { $gte: now }
    }).sort({ startTime: 1 }).limit(50);
    
    res.status(200).json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Add an event
exports.addEvent = async (req, res) => {
  try {
    const {
      name, description, coordinates, address, city, 
      startTime, endTime, expectedAttendance, category,
      trafficImpact, source, verified
    } = req.body;
    
    if (!name || !coordinates || !address || !city || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all required fields'
      });
    }
    
    const event = await Event.create({
      name,
      description,
      location: {
        type: 'Point',
        coordinates
      },
      address,
      city,
      startTime,
      endTime,
      expectedAttendance: expectedAttendance || 0,
      category: category || 'OTHER',
      trafficImpact: trafficImpact || 5,
      source: source || 'USER_REPORT',
      verified: verified || false
    });
    
    // Notify connected clients about new event via socket.io
    const io = req.app.get('io');
    io.emit('new-event', event);
    
    res.status(201).json({
      success: true,
      data: event
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Fetch events from external API
exports.fetchExternalEvents = async (req, res) => {
  try {
    const { city } = req.params;
    const API_KEY = process.env.EVENT_API_KEY;
    
    if (!city) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a city'
      });
    }
    
    // This is a placeholder. In a real app, you would use a specific event API like Ticketmaster, Eventbrite, etc.
    const response = await fetch(`https://api.example.com/events?city=${city}&apikey=${API_KEY}`);
    const data = await response.json();
    
    // Process and normalize the data to match our schema
    const processedEvents = data.events.map(event => ({
      name: event.name,
      description: event.description,
      location: {
        type: 'Point',
        coordinates: [event.longitude, event.latitude]
      },
      address: event.venue.address,
      city: event.venue.city,
      startTime: new Date(event.startTime),
      endTime: new Date(event.endTime),
      expectedAttendance: event.attendance || 0,
      category: mapExternalCategory(event.category),
      trafficImpact: calculateTrafficImpact(event),
      source: 'API',
      verified: true
    }));
    
    // For demonstration, we'll return the processed events without saving them
    res.status(200).json({
      success: true,
      count: processedEvents.length,
      data: processedEvents
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch external events'
    });
  }
};

// Helper function to map external API categories to our schema
function mapExternalCategory(externalCategory) {
  const categoryMap = {
    'music': 'CONCERT',
    'sports': 'SPORTS',
    'festival': 'FESTIVAL',
    'parade': 'PARADE',
    'construction': 'CONSTRUCTION'
  };
  
  return categoryMap[externalCategory.toLowerCase()] || 'OTHER';
}

// Helper function to calculate traffic impact based on event details
function calculateTrafficImpact(event) {
  let impact = 5; // Default medium impact
  
  // Adjust based on expected attendance
  if (event.attendance) {
    if (event.attendance > 10000) impact += 3;
    else if (event.attendance > 5000) impact += 2;
    else if (event.attendance > 1000) impact += 1;
  }
  
  // Cap at max value of 10
  return Math.min(impact, 10);
} 