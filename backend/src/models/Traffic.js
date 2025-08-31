const mongoose = require('mongoose');

const TrafficSchema = new mongoose.Schema({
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
  address: {
    type: String,
    required: true
  },
  city: {
    type: String,
    required: true
  },
  congestionLevel: {
    type: Number,
    required: true,
    min: 0,
    max: 10
  },
  speed: {
    type: Number,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  source: {
    type: String,
    enum: ['API', 'USER_REPORT', 'PREDICTION'],
    default: 'API'
  }
}, {
  timestamps: true
});

// Create a 2dsphere index for geospatial queries
TrafficSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Traffic', TrafficSchema); 