const Weather = require('../models/Weather');
const fetch = require('node-fetch');

// Get current weather for location
exports.getCurrentWeather = async (req, res) => {
  try {
    const { longitude, latitude } = req.query;
    
    if (!longitude || !latitude) {
      return res.status(400).json({
        success: false,
        error: 'Please provide longitude and latitude'
      });
    }
    
    // Find the most recent weather data for this location
    const weather = await Weather.findOne({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: 5000 // 5km radius
        }
      }
    }).sort({ timestamp: -1 }).limit(1);
    
    if (!weather) {
      return res.status(404).json({
        success: false,
        error: 'No weather data found for this location'
      });
    }
    
    res.status(200).json({
      success: true,
      data: weather
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Get weather forecast for location
exports.getWeatherForecast = async (req, res) => {
  try {
    const { longitude, latitude } = req.query;
    
    if (!longitude || !latitude) {
      return res.status(400).json({
        success: false,
        error: 'Please provide longitude and latitude'
      });
    }
    
    // Find weather data with forecast
    const weather = await Weather.findOne({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: 5000
        }
      },
      forecast: { $exists: true, $ne: [] }
    }).sort({ timestamp: -1 }).limit(1);
    
    if (!weather) {
      return res.status(404).json({
        success: false,
        error: 'No forecast data found for this location'
      });
    }
    
    res.status(200).json({
      success: true,
      data: weather
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Get weather by city
exports.getWeatherByCity = async (req, res) => {
  try {
    const { city } = req.params;
    
    if (!city) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a city'
      });
    }
    
    // Find weather for city
    const weather = await Weather.findOne({
      city: { $regex: new RegExp(city, 'i') }
    }).sort({ timestamp: -1 });
    
    if (!weather) {
      return res.status(404).json({
        success: false,
        error: 'No weather data found for this city'
      });
    }
    
    res.status(200).json({
      success: true,
      data: weather
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Fetch weather from OpenWeatherMap API
exports.fetchWeatherFromAPI = async (req, res) => {
  try {
    const { longitude, latitude, city } = req.query;
    const API_KEY = process.env.OPENWEATHER_API_KEY;
    
    if ((!longitude || !latitude) && !city) {
      return res.status(400).json({
        success: false,
        error: 'Please provide coordinates or city'
      });
    }
    
    let apiUrl;
    if (longitude && latitude) {
      apiUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;
    } else {
      apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
    }
    
    const response = await fetch(apiUrl);
    const data = await response.json();
    
    if (data.cod !== 200) {
      return res.status(404).json({
        success: false,
        error: 'Weather data not found'
      });
    }
    
    // Get forecast data
    let forecastUrl;
    if (longitude && latitude) {
      forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;
    } else {
      forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;
    }
    
    const forecastResponse = await fetch(forecastUrl);
    const forecastData = await forecastResponse.json();
    
    // Process and normalize the weather data
    const weatherData = {
      location: {
        type: 'Point',
        coordinates: [data.coord.lon, data.coord.lat]
      },
      city: data.name,
      condition: data.weather[0].main,
      temperature: data.main.temp,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      precipitation: data.rain ? data.rain['1h'] || 0 : 0,
      visibility: data.visibility / 1000, // Convert from meters to kilometers
      timestamp: new Date(),
      forecast: forecastData.list.slice(0, 8).map(item => ({
        time: new Date(item.dt * 1000),
        condition: item.weather[0].main,
        temperature: item.main.temp,
        precipitation: item.rain ? item.rain['3h'] || 0 : 0,
        windSpeed: item.wind.speed
      })),
      trafficImpact: calculateWeatherImpact(data.weather[0].main, data.rain ? data.rain['1h'] || 0 : 0, data.visibility / 1000)
    };
    
    // Save to database
    const weather = await Weather.create(weatherData);
    
    res.status(200).json({
      success: true,
      data: weather
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch weather data'
    });
  }
};

// Calculate traffic impact of weather conditions
function calculateWeatherImpact(condition, precipitation, visibility) {
  let impact = 0;
  
  // Impact based on condition
  const conditionLower = condition.toLowerCase();
  if (conditionLower.includes('rain') || conditionLower.includes('drizzle')) {
    impact += 2;
  }
  if (conditionLower.includes('snow')) {
    impact += 4;
  }
  if (conditionLower.includes('fog') || conditionLower.includes('mist')) {
    impact += 3;
  }
  if (conditionLower.includes('thunder') || conditionLower.includes('storm')) {
    impact += 3;
  }
  
  // Impact based on precipitation amount
  if (precipitation > 10) impact += 3;
  else if (precipitation > 5) impact += 2;
  else if (precipitation > 0) impact += 1;
  
  // Impact based on visibility
  if (visibility < 1) impact += 3;
  else if (visibility < 3) impact += 2;
  else if (visibility < 5) impact += 1;
  
  return Math.min(10, impact);
} 