const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  code: {
    type: String,
    required: true,
    unique: true
  },
  category: {
    type: String,
    enum: ['compulsory', 'science', 'humanities', 'technical'],
    default: 'compulsory'
  },
  teachers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher'
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Subject', subjectSchema);