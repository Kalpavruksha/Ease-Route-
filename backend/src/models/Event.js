const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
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
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true
  },
  expectedAttendance: {
    type: Number,
    default: 0
  },
  category: {
    type: String,
    enum: ['CONCERT', 'SPORTS', 'PARADE', 'FESTIVAL', 'CONSTRUCTION', 'OTHER'],
    default: 'OTHER'
  },
  trafficImpact: {
    type: Number,
    min: 0,
    max: 10,
    default: 5
  },
  source: {
    type: String,
    enum: ['API', 'USER_REPORT', 'ADMIN'],
    default: 'API'
  },
  verified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Create a 2dsphere index for geospatial queries
EventSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Event', EventSchema); 