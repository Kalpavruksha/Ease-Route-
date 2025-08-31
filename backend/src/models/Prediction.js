const mongoose = require('mongoose');

const PredictionSchema = new mongoose.Schema({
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
  predictedCongestionLevel: {
    type: Number,
    required: true,
    min: 0,
    max: 10
  },
  predictedSpeed: {
    type: Number,
    required: true
  },
  accidentRisk: {
    type: Number,
    min: 0,
    max: 10,
    default: 0
  },
  predictionTime: {
    type: Date,
    required: true
  },
  validUntil: {
    type: Date,
    required: true
  },
  factors: [{
    type: {
      type: String,
      enum: ['EVENT', 'WEATHER', 'HISTORICAL', 'ALERT', 'OTHER'],
      required: true
    },
    description: String,
    impact: {
      type: Number,
      min: -10,
      max: 10,
      required: true
    },
    sourceId: mongoose.Schema.Types.ObjectId,
    sourceModel: String
  }],
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    required: true
  }
}, {
  timestamps: true
});

// Create a 2dsphere index for geospatial queries
PredictionSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Prediction', PredictionSchema); 