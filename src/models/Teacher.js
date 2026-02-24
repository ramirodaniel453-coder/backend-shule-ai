const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  employeeNumber: {
    type: String,
    required: true,
    unique: true
  },
  subjects: [{
    name: String,
    classes: [String]
  }],
  isClassTeacher: {
    className: String,
    stream: String
  },
  qualification: String,
  specialization: String,
  dateJoined: {
    type: Date,
    default: Date.now
  },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: Date,
  duties: [{
    date: Date,
    type: String,
    area: String,
    status: {
      type: String,
      enum: ['assigned', 'completed', 'missed'],
      default: 'assigned'
    },
    checkedIn: Date,
    checkedOut: Date
  }],
  dutyPreferences: {
    preferredDays: [String],
    blackoutDates: [Date],
    maxPerWeek: { type: Number, default: 3 }
  }
}, {
  timestamps: true
});

teacherSchema.pre('save', async function(next) {
  if (!this.employeeNumber) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Teacher').countDocuments();
    this.employeeNumber = `TCH/${year}/${(count + 1).toString().padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Teacher', teacherSchema);
