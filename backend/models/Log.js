const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  level: {
    type: String,
    required: true,
    enum: ['error', 'warn', 'info', 'debug'],
    index: true
  },
  message: {
    type: String,
    required: true,
    text: true // Enable full-text search
  },
  resourceId: {
    type: String,
    required: true,
    index: true
  },
  timestamp: {
    type: Date,
    required: true,
    index: true
  },
  traceId: {
    type: String,
    index: true
  },
  spanId: {
    type: String,
    index: true
  },
  commit: {
    type: String,
    index: true
  },
  metadata: {
    parentResourceId: {
      type: String,
      index: true
    }
  }
}, {
  timestamps: true
});

// Compound indexes for common queries
logSchema.index({ level: 1, timestamp: -1 });
logSchema.index({ resourceId: 1, timestamp: -1 });
logSchema.index({ traceId: 1, timestamp: -1 });

module.exports = mongoose.model('Log', logSchema);