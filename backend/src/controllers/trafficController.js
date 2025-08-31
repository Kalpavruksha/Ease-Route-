const Traffic = require('../models/Traffic');

// Get all traffic data
exports.getAllTraffic = async (req, res) => {
  try {
    const traffic = await Traffic.find()
      .sort({ timestamp: -1 })
      .limit(100);
    
    res.status(200).json({
      success: true,
      count: traffic.length,
      data: traffic
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Get traffic by location
exports.getTrafficByLocation = async (req, res) => {
  try {
    const { longitude, latitude, distance = 5000 } = req.query;
    
    if (!longitude || !latitude) {
      return res.status(400).json({
        success: false,
        error: 'Please provide longitude and latitude'
      });
    }
    
    // Find traffic data within a certain distance (in meters)
    const traffic = await Traffic.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(distance)
        }
      }
    }).sort({ timestamp: -1 }).limit(20);
    
    res.status(200).json({
      success: true,
      count: traffic.length,
      data: traffic
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Get traffic by city
exports.getTrafficByCity = async (req, res) => {
  try {
    const { city } = req.params;
    
    if (!city) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a city'
      });
    }
    
    // Case insensitive search
    const traffic = await Traffic.find({
      city: { $regex: new RegExp(city, 'i') }
    }).sort({ timestamp: -1 }).limit(50);
    
    res.status(200).json({
      success: true,
      count: traffic.length,
      data: traffic
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Add traffic data
exports.addTrafficData = async (req, res) => {
  try {
    const { coordinates, address, city, congestionLevel, speed, source } = req.body;
    
    if (!coordinates || !address || !city || congestionLevel === undefined || !speed) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all required fields'
      });
    }
    
    const traffic = await Traffic.create({
      location: {
        type: 'Point',
        coordinates
      },
      address,
      city,
      congestionLevel,
      speed,
      source: source || 'API'
    });
    
    res.status(201).json({
      success: true,
      data: traffic
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Get recent traffic history for location
exports.getTrafficHistory = async (req, res) => {
  try {
    const { longitude, latitude, hours = 24 } = req.query;
    
    if (!longitude || !latitude) {
      return res.status(400).json({
        success: false,
        error: 'Please provide longitude and latitude'
      });
    }
    
    const pastTime = new Date(Date.now() - parseInt(hours) * 60 * 60 * 1000);
    
    // Find traffic data within a certain distance (in meters) and timeframe
    const traffic = await Traffic.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: 1000 // 1km radius
        }
      },
      timestamp: { $gte: pastTime }
    }).sort({ timestamp: 1 });
    
    res.status(200).json({
      success: true,
      count: traffic.length,
      data: traffic
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
}; 