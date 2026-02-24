const mongoose = require('mongoose');

const parentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  parentId: {
    type: String,
    required: true,
    unique: true
  },
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student'
  }],
  occupation: String,
  relationship: {
    type: String,
    enum: ['father', 'mother', 'guardian'],
    default: 'guardian'
  },
  emergencyContact: String,
  preferences: {
    notifications: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: true }
    }
  }
}, {
  timestamps: true
});

parentSchema.pre('save', async function(next) {
  if (!this.parentId) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Parent').countDocuments();
    this.parentId = `PAR/${year}/${(count + 1).toString().padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Parent', parentSchema);
