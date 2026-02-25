const mongoose = require('mongoose');

const timeSyncLogSchema = new mongoose.Schema({
  server: String,
  offset: Number,
  accuracy: String,
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('TimeSyncLog', timeSyncLogSchema);
