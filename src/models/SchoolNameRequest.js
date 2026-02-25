const mongoose = require('mongoose');

// This model is not used in single-school setup
const schoolNameRequestSchema = new mongoose.Schema({
  requestedName: String,
  reason: String,
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('SchoolNameRequest', schoolNameRequestSchema);
