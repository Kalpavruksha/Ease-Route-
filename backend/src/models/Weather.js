const mongoose = require('mongoose');

const WeatherSchema = new mongoose.Schema({
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  city: {
    type: String,
    required: true
  },
  condition: {
    type: String,
    required: true
  },
  temperature: {
    type: Number,
    required: true
  },
  humidity: {
    type: Number,
    required: true
  },
  windSpeed: {
    type: Number,
    required: true
  },
  precipitation: {
    type: Number,
    default: 0
  },
  visibility: {
    type: Number
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  forecast: [{
    time: Date,
    condition: String,
    temperature: Number,
    precipitation: Number,
    windSpeed: Number
  }],
  trafficImpact: {
    type: Number,
    min: 0,
    max: 10,
    default: 0
  }
}, {
  timestamps: true
});

// Create a 2dsphere index for geospatial queries
WeatherSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Weather', WeatherSchema); 