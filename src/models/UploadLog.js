const mongoose = require('mongoose');

const uploadLogSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['students', 'marks', 'attendance'],
    required: true
  },
  filename: String,
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  stats: {
    processed: Number,
    created: Number,
    errors: Number
  },
  errors: [{
    row: Number,
    message: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('UploadLog', uploadLogSchema);
