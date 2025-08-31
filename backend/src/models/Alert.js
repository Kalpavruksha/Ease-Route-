const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['ACCIDENT', 'CONSTRUCTION', 'ROADBLOCK', 'HAZARD', 'WEATHER', 'OTHER'],
    required: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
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
  reportedBy: {
    type: String,
    required: true
  },
  severity: {
    type: Number,
    min: 1,
    max: 10,
    default: 5
  },
  images: [String],
  timestamp: {
    type: Date,
    default: Date.now
  },
  verified: {
    type: Boolean,
    default: false
  },
  active: {
    type: Boolean,
    default: true
  },
  verificationCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Create a 2dsphere index for geospatial queries
AlertSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Alert', AlertSchema); 