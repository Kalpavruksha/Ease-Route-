const Prediction = require('../models/Prediction');
const Traffic = require('../models/Traffic');
const Event = require('../models/Event');
const Weather = require('../models/Weather');
const Alert = require('../models/Alert');
const fetch = require('node-fetch');
const moment = require('moment');

// Get current predictions for an area
exports.getCurrentPredictions = async (req, res) => {
  try {
    const { longitude, latitude, distance = 5000 } = req.query;
    const now = new Date();
    
    if (!longitude || !latitude) {
      return res.status(400).json({
        success: false,
        error: 'Please provide longitude and latitude'
      });
    }
    
    // Find current valid predictions within a certain distance
    const predictions = await Prediction.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(distance)
        }
      },
      validUntil: { $gte: now }
    }).sort({ predictionTime: 1 });
    
    res.status(200).json({
      success: true,
      count: predictions.length,
      data: predictions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Get predictions for a specific location
exports.getPredictionsByLocation = async (req, res) => {
  try {
    const { longitude, latitude } = req.query;
    const now = new Date();
    
    if (!longitude || !latitude) {
      return res.status(400).json({
        success: false,
        error: 'Please provide longitude and latitude'
      });
    }
    
    // Find current valid predictions for exact location
    const predictions = await Prediction.find({
      'location.coordinates': [parseFloat(longitude), parseFloat(latitude)],
      validUntil: { $gte: now }
    }).sort({ predictionTime: 1 });
    
    res.status(200).json({
      success: true,
      count: predictions.length,
      data: predictions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Generate predictions based on historical, event, and weather data
exports.generatePredictions = async (req, res) => {
  try {
    const { longitude, latitude, hours = 1 } = req.body;
    
    if (!longitude || !latitude) {
      return res.status(400).json({
        success: false,
        error: 'Please provide longitude and latitude'
      });
    }
    
    // Get current time
    const now = new Date();
    
    // Coordinates as an array
    const coordinates = [parseFloat(longitude), parseFloat(latitude)];
    
    // 1. Fetch historical traffic data for this location
    const historicalTraffic = await Traffic.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates
          },
          $maxDistance: 1000 // 1km radius
        }
      },
      timestamp: {
        $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
      }
    }).sort({ timestamp: 1 });
    
    // 2. Fetch upcoming events near the location
    const upcomingEvents = await Event.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates
          },
          $maxDistance: 10000 // 10km radius
        }
      },
      startTime: { $lte: new Date(now.getTime() + parseInt(hours) * 60 * 60 * 1000) },
      endTime: { $gte: now }
    });
    
    // 3. Fetch current weather data
    const weather = await Weather.findOne({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates
          },
          $maxDistance: 5000 // 5km radius
        }
      }
    }).sort({ timestamp: -1 }).limit(1);
    
    // 4. Fetch active alerts near the location
    const activeAlerts = await Alert.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates
          },
          $maxDistance: 5000 // 5km radius
        }
      },
      active: true
    });
    
    // Use sample address and city for demo
    const address = "123 Main Street";
    const city = "Example City";
    
    // 5. Calculate predicted traffic conditions
    const prediction = await calculatePrediction(
      coordinates,
      address,
      city,
      historicalTraffic,
      upcomingEvents,
      weather,
      activeAlerts,
      parseInt(hours)
    );
    
    res.status(200).json({
      success: true,
      data: prediction
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Calculate accident risk based on weather, historical data, and alerts
exports.calculateAccidentRisk = async (req, res) => {
  try {
    const { longitude, latitude } = req.query;
    
    if (!longitude || !latitude) {
      return res.status(400).json({
        success: false,
        error: 'Please provide longitude and latitude'
      });
    }
    
    const coordinates = [parseFloat(longitude), parseFloat(latitude)];
    
    // Get current weather
    const weather = await Weather.findOne({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates
          },
          $maxDistance: 5000
        }
      }
    }).sort({ timestamp: -1 }).limit(1);
    
    // Get historical accident alerts in this area
    const accidentHistory = await Alert.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates
          },
          $maxDistance: 1000
        }
      },
      type: 'ACCIDENT',
      timestamp: {
        $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
      }
    });
    
    // Calculate risk score based on weather and historical data
    const riskScore = calculateRiskScore(weather, accidentHistory);
    
    res.status(200).json({
      success: true,
      data: {
        location: {
          type: 'Point',
          coordinates
        },
        accidentRisk: riskScore,
        factors: generateRiskFactors(weather, accidentHistory, riskScore)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Helper function to calculate traffic prediction
async function calculatePrediction(coordinates, address, city, historicalTraffic, events, weather, alerts, hoursAhead) {
  // Calculate baseline from historical data (same day of week, time of day)
  const now = new Date();
  const targetTime = new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);
  
  // Get day of week and hour for prediction
  const targetDay = targetTime.getDay();
  const targetHour = targetTime.getHours();
  
  // Filter historical data for same day and hour
  const relevantHistorical = historicalTraffic.filter(data => {
    const dataDate = new Date(data.timestamp);
    return dataDate.getDay() === targetDay && Math.abs(dataDate.getHours() - targetHour) <= 1;
  });
  
  // Calculate baseline congestion and speed
  let baseCongestion = 3; // Default medium congestion
  let baseSpeed = 50; // Default speed in km/h
  
  if (relevantHistorical.length > 0) {
    baseCongestion = relevantHistorical.reduce((sum, data) => sum + data.congestionLevel, 0) / relevantHistorical.length;
    baseSpeed = relevantHistorical.reduce((sum, data) => sum + data.speed, 0) / relevantHistorical.length;
  }
  
  // Impact factors
  const factors = [];
  
  // Adjust for events
  let eventImpact = 0;
  events.forEach(event => {
    // Calculate event impact based on size, distance and timing
    const impact = calculateEventImpact(event, coordinates, targetTime);
    eventImpact += impact;
    
    if (impact !== 0) {
      factors.push({
        type: 'EVENT',
        description: `${event.name} (${event.category})`,
        impact,
        sourceId: event._id,
        sourceModel: 'Event'
      });
    }
  });
  
  // Adjust for weather
  let weatherImpact = 0;
  if (weather) {
    weatherImpact = calculateWeatherImpact(weather);
    factors.push({
      type: 'WEATHER',
      description: `${weather.condition} (${weather.temperature}°C)`,
      impact: weatherImpact,
      sourceId: weather._id,
      sourceModel: 'Weather'
    });
  }
  
  // Adjust for alerts
  let alertImpact = 0;
  alerts.forEach(alert => {
    const impact = calculateAlertImpact(alert);
    alertImpact += impact;
    
    factors.push({
      type: 'ALERT',
      description: `${alert.type}: ${alert.description}`,
      impact,
      sourceId: alert._id,
      sourceModel: 'Alert'
    });
  });
  
  // Add historical baseline factor
  factors.push({
    type: 'HISTORICAL',
    description: `Historical average for ${getDayName(targetDay)} at ${targetHour}:00`,
    impact: 0, // Baseline has 0 impact as it's the reference
    sourceModel: 'Traffic'
  });
  
  // Calculate final predictions with all adjustments
  const predictedCongestion = Math.min(10, Math.max(0, baseCongestion + eventImpact + weatherImpact + alertImpact));
  const predictedSpeed = Math.max(5, baseSpeed - (predictedCongestion - baseCongestion) * 5);
  
  // Calculate accident risk based on conditions
  const accidentRisk = calculateAccidentRiskScore(weather, alerts, predictedCongestion);
  
  // Calculate confidence score (0-1) based on data quality
  const confidence = calculateConfidenceScore(
    relevantHistorical.length,
    events.length,
    weather !== null,
    alerts.length
  );
  
  // Create prediction document
  const prediction = await Prediction.create({
    location: {
      type: 'Point',
      coordinates
    },
    address,
    city,
    predictedCongestionLevel: predictedCongestion,
    predictedSpeed,
    accidentRisk,
    predictionTime: targetTime,
    validUntil: new Date(targetTime.getTime() + 60 * 60 * 1000), // Valid for 1 hour
    factors,
    confidence
  });
  
  return prediction;
}

// Helper function for calculating event impact
function calculateEventImpact(event, locationCoordinates, targetTime) {
  // Calculate distance between event and target location
  const distance = calculateDistance(
    event.location.coordinates[1], 
    event.location.coordinates[0],
    locationCoordinates[1],
    locationCoordinates[0]
  );
  
  // Calculate time proximity
  const eventStart = new Date(event.startTime);
  const eventEnd = new Date(event.endTime);
  const timeToEvent = (eventStart - targetTime) / (60 * 60 * 1000); // hours to event
  
  // Determine if target time is during event
  const isDuringEvent = targetTime >= eventStart && targetTime <= eventEnd;
  
  // Determine if target time is close to start or end (within 1 hour)
  const isNearStartOrEnd = 
    (Math.abs(targetTime - eventStart) <= 60 * 60 * 1000) || 
    (Math.abs(targetTime - eventEnd) <= 60 * 60 * 1000);
  
  // Base impact from event's trafficImpact property
  let impact = event.trafficImpact / 10; // Normalize to 0-1 scale
  
  // Adjust for distance - impact decreases with distance
  if (distance > 10) impact *= 0.1;
  else if (distance > 5) impact *= 0.3;
  else if (distance > 2) impact *= 0.5;
  else if (distance > 1) impact *= 0.7;
  
  // Adjust for timing
  if (isDuringEvent) {
    // Full impact during event
  } else if (isNearStartOrEnd) {
    impact *= 0.8; // 80% impact near start/end
  } else if (timeToEvent > 0 && timeToEvent < 2) {
    impact *= 0.5; // 50% impact up to 2 hours before
  } else if (timeToEvent > 0) {
    impact *= 0.2; // 20% impact for earlier times
  } else {
    impact *= 0.1; // 10% impact after event ended (and not near end)
  }
  
  // Adjust for expected attendance
  if (event.expectedAttendance > 10000) impact *= 1.5;
  else if (event.expectedAttendance > 5000) impact *= 1.2;
  
  // Scale impact for congestion level (0-10 scale)
  return Math.min(5, impact * 10);
}

// Helper function for calculating weather impact
function calculateWeatherImpact(weather) {
  let impact = 0;
  
  // Impact based on weather condition
  const condition = weather.condition.toLowerCase();
  if (condition.includes('rain') || condition.includes('shower')) {
    impact += 1.5; // Rain increases congestion
    
    // Heavy rain has more impact
    if (condition.includes('heavy')) impact += 1;
  }
  
  if (condition.includes('snow') || condition.includes('sleet')) {
    impact += 3; // Snow has significant impact
    
    // Heavy snow has more impact
    if (condition.includes('heavy')) impact += 2;
  }
  
  if (condition.includes('fog') || condition.includes('mist')) {
    impact += 2; // Fog reduces visibility
  }
  
  if (condition.includes('thunder') || condition.includes('storm')) {
    impact += 2.5; // Storms cause disruption
  }
  
  // Impact based on precipitation amount
  if (weather.precipitation > 10) impact += 1.5;
  else if (weather.precipitation > 5) impact += 1;
  else if (weather.precipitation > 2) impact += 0.5;
  
  // Impact based on wind speed
  if (weather.windSpeed > 50) impact += 2; // Strong winds
  else if (weather.windSpeed > 30) impact += 1;
  
  // Impact based on visibility
  if (weather.visibility && weather.visibility < 1) impact += 2;
  else if (weather.visibility && weather.visibility < 3) impact += 1;
  
  return Math.min(5, impact);
}

// Helper function for calculating alert impact
function calculateAlertImpact(alert) {
  let impact = 0;
  
  // Base impact from severity
  impact = alert.severity / 2; // Scale from 0-5
  
  // Additional impact based on alert type
  switch (alert.type) {
    case 'ACCIDENT':
      impact += 3;
      break;
    case 'CONSTRUCTION':
      impact += 2;
      break;
    case 'ROADBLOCK':
      impact += 4;
      break;
    case 'HAZARD':
      impact += 2.5;
      break;
    case 'WEATHER':
      impact += 1.5;
      break;
    default:
      impact += 1;
  }
  
  // Reduce impact for unverified alerts
  if (!alert.verified) {
    impact *= 0.7;
  }
  
  return Math.min(5, impact);
}

// Helper function to calculate accident risk score
function calculateRiskScore(weather, accidentHistory) {
  let riskScore = 3; // Base risk score
  
  // Add risk for adverse weather conditions
  if (weather) {
    const condition = weather.condition.toLowerCase();
    
    if (condition.includes('rain')) {
      riskScore += 1.5;
      if (condition.includes('heavy')) riskScore += 1;
    }
    
    if (condition.includes('snow')) {
      riskScore += 2;
      if (condition.includes('heavy')) riskScore += 1.5;
    }
    
    if (condition.includes('fog') || condition.includes('mist')) {
      riskScore += 2;
    }
    
    if (weather.visibility && weather.visibility < 2) {
      riskScore += 1.5;
    }
    
    // Add risk for precipitation
    if (weather.precipitation > 5) riskScore += 1;
    
    // Add risk for strong winds
    if (weather.windSpeed > 40) riskScore += 1;
  }
  
  // Add risk based on accident history
  if (accidentHistory.length > 0) {
    // More accidents = higher risk
    if (accidentHistory.length >= 5) {
      riskScore += 2;
    } else if (accidentHistory.length >= 2) {
      riskScore += 1;
    } else {
      riskScore += 0.5;
    }
    
    // Check if accidents happened in similar weather conditions
    if (weather) {
      const similarWeatherAccidents = accidentHistory.filter(accident => {
        // This is simplistic - in a real app we would compare with historical weather data
        const accidentDate = new Date(accident.timestamp);
        const weatherDate = new Date(weather.timestamp);
        
        // Same day or close in time
        return Math.abs(accidentDate - weatherDate) < 24 * 60 * 60 * 1000;
      });
      
      if (similarWeatherAccidents.length > 0) {
        riskScore += 1.5;
      }
    }
  }
  
  // Cap risk score at 10
  return Math.min(10, riskScore);
}

// Helper function to generate risk factors explanation
function generateRiskFactors(weather, accidentHistory, riskScore) {
  const factors = [];
  
  // Add weather factors
  if (weather) {
    const condition = weather.condition.toLowerCase();
    
    if (condition.includes('rain') || condition.includes('snow') || 
        condition.includes('fog') || condition.includes('mist')) {
      factors.push({
        type: 'WEATHER',
        description: `Current weather condition: ${weather.condition}`,
        impact: 2,
        sourceId: weather._id,
        sourceModel: 'Weather'
      });
    }
    
    if (weather.visibility && weather.visibility < 3) {
      factors.push({
        type: 'WEATHER',
        description: `Poor visibility: ${weather.visibility}km`,
        impact: 1.5,
        sourceId: weather._id,
        sourceModel: 'Weather'
      });
    }
    
    if (weather.precipitation > 2) {
      factors.push({
        type: 'WEATHER',
        description: `Precipitation: ${weather.precipitation}mm`,
        impact: 1.5,
        sourceId: weather._id,
        sourceModel: 'Weather'
      });
    }
  }
  
  // Add historical factors
  if (accidentHistory.length > 0) {
    factors.push({
      type: 'HISTORICAL',
      description: `${accidentHistory.length} accidents in this area in the last 30 days`,
      impact: Math.min(3, accidentHistory.length * 0.5),
      sourceModel: 'Alert'
    });
  }
  
  return factors;
}

// Helper function to calculate confidence score based on available data
function calculateConfidenceScore(historicalCount, eventsCount, hasWeather, alertsCount) {
  let score = 0.5; // Base confidence
  
  // Adjust based on historical data
  if (historicalCount > 20) score += 0.2;
  else if (historicalCount > 10) score += 0.15;
  else if (historicalCount > 5) score += 0.1;
  else if (historicalCount > 0) score += 0.05;
  
  // Adjust based on events data
  if (eventsCount > 0) score += 0.1;
  
  // Adjust based on weather data
  if (hasWeather) score += 0.1;
  
  // Adjust based on alerts
  if (alertsCount > 0) score += 0.1;
  
  return Math.min(1, score);
}

// Helper function to calculate distance between two points
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Helper function to get accident risk score
function calculateAccidentRiskScore(weather, alerts, congestion) {
  let risk = 2; // Base risk
  
  // Higher congestion = higher risk
  risk += congestion * 0.3;
  
  // Check for weather conditions
  if (weather) {
    const condition = weather.condition.toLowerCase();
    if (condition.includes('rain') || condition.includes('snow') || 
        condition.includes('fog') || condition.includes('ice')) {
      risk += 2;
    }
    
    if (weather.precipitation > 5) risk += 1;
    if (weather.visibility && weather.visibility < 2) risk += 1.5;
  }
  
  // Check for relevant alerts
  const hazardAlerts = alerts.filter(alert => 
    alert.type === 'HAZARD' || alert.type === 'ACCIDENT'
  );
  
  if (hazardAlerts.length > 0) {
    risk += 2;
  }
  
  return Math.min(10, risk);
}

// Helper function to get day name
function getDayName(dayIndex) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayIndex];
} 