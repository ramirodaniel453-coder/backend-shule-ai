const mongoose = require('mongoose');

const dutyRosterSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    unique: true
  },
  duties: [{
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: true
    },
    teacherName: String,
    type: {
      type: String,
      enum: ['morning', 'lunch', 'afternoon', 'gate'],
      required: true
    },
    area: String,
    timeSlot: {
      start: String,
      end: String
    },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'missed'],
      default: 'scheduled'
    },
    checkedIn: Date,
    checkedOut: Date
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('DutyRoster', dutyRosterSchema);
