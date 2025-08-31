const Alert = require('../models/Alert');

// Get all active alerts
exports.getAllActiveAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find({ active: true })
      .sort({ timestamp: -1 })
      .limit(100);
    
    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Get alerts by location
exports.getAlertsByLocation = async (req, res) => {
  try {
    const { longitude, latitude, distance = 5000 } = req.query;
    
    if (!longitude || !latitude) {
      return res.status(400).json({
        success: false,
        error: 'Please provide longitude and latitude'
      });
    }
    
    // Find alerts within a certain distance (in meters)
    const alerts = await Alert.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(distance)
        }
      },
      active: true
    }).sort({ timestamp: -1 });
    
    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Get alerts by city
exports.getAlertsByCity = async (req, res) => {
  try {
    const { city } = req.params;
    
    if (!city) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a city'
      });
    }
    
    // Case insensitive search
    const alerts = await Alert.find({
      city: { $regex: new RegExp(city, 'i') },
      active: true
    }).sort({ timestamp: -1 });
    
    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Get alerts by type
exports.getAlertsByType = async (req, res) => {
  try {
    const { type } = req.params;
    
    if (!type) {
      return res.status(400).json({
        success: false,
        error: 'Please provide an alert type'
      });
    }
    
    const alerts = await Alert.find({
      type: type.toUpperCase(),
      active: true
    }).sort({ timestamp: -1 });
    
    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Create a new alert
exports.createAlert = async (req, res) => {
  try {
    const {
      type, description, coordinates, address, city,
      reportedBy, severity, images
    } = req.body;
    
    if (!type || !description || !coordinates || !address || !city || !reportedBy) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all required fields'
      });
    }
    
    const alert = await Alert.create({
      type,
      description,
      location: {
        type: 'Point',
        coordinates
      },
      address,
      city,
      reportedBy,
      severity: severity || 5,
      images: images || [],
      verified: false,
      active: true,
      verificationCount: 0
    });
    
    // Notify connected clients about new alert via socket.io
    const io = req.app.get('io');
    io.emit('new-alert', alert);
    
    res.status(201).json({
      success: true,
      data: alert
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Verify an alert
exports.verifyAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    
    if (!id || !userId) {
      return res.status(400).json({
        success: false,
        error: 'Please provide alert ID and user ID'
      });
    }
    
    // Find and update the alert
    const alert = await Alert.findById(id);
    
    if (!alert) {
      return res.status(404).json({
        success: false,
        error: 'Alert not found'
      });
    }
    
    // Increment verification count
    alert.verificationCount += 1;
    
    // If verification count reaches threshold, mark as verified
    if (alert.verificationCount >= 3) {
      alert.verified = true;
    }
    
    await alert.save();
    
    // Notify connected clients about alert verification
    const io = req.app.get('io');
    io.emit('alert-verified', alert);
    
    res.status(200).json({
      success: true,
      data: alert
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Deactivate an alert
exports.deactivateAlert = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Please provide alert ID'
      });
    }
    
    // Find and update the alert
    const alert = await Alert.findByIdAndUpdate(
      id,
      { active: false },
      { new: true }
    );
    
    if (!alert) {
      return res.status(404).json({
        success: false,
        error: 'Alert not found'
      });
    }
    
    // Notify connected clients about alert deactivation
    const io = req.app.get('io');
    io.emit('alert-deactivated', alert);
    
    res.status(200).json({
      success: true,
      data: alert
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
}; 