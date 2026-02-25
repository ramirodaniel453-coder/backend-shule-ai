const mongoose = require('mongoose');

const schoolSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    default: process.env.SCHOOL_NAME || 'My School'
  },
  code: {
    type: String,
    required: true,
    unique: true,
    default: process.env.SCHOOL_CODE || 'SCH001'
  },
  type: {
    type: String,
    enum: ['primary', 'secondary', 'combined'],
    default: process.env.SCHOOL_TYPE || 'secondary'
  },
  system: {
    type: String,
    enum: ['844', 'cbc', 'british', 'american'],
    default: process.env.SCHOOL_SYSTEM || '844'
  },
  address: {
    street: String,
    city: String,
    country: String
  },
  contact: {
    phone: String,
    email: String
  },
  settings: {
    allowTeacherSignup: { type: Boolean, default: true },
    requireApproval: { type: Boolean, default: true },
    dutyManagement: {
      enabled: { type: Boolean, default: true },
      reminderHours: { type: Number, default: 24 },
      maxTeachersPerDay: { type: Number, default: 3 }
    }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('School', schoolSchema);