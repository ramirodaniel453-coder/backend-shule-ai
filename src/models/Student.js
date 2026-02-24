const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  admissionNumber: {
    type: String,
    required: true,
    unique: true
  },
  className: {
    type: String,
    required: [true, 'Class is required'],
    enum: ['Form 1', 'Form 2', 'Form 3', 'Form 4']
  },
  stream: {
    type: String,
    default: null
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true
  },
  parentIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Parent'
  }],
  enrollmentDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'graduated', 'transferred'],
    default: 'active'
  },
  boardingInfo: {
    isBoarder: { type: Boolean, default: false },
    house: String,
    dormitory: String
  },
  academicStatus: {
    type: String,
    enum: ['excelling', 'average', 'struggling', 'critical'],
    default: 'average'
  },
  paymentStatus: {
    plan: {
      type: String,
      enum: ['basic', 'premium', 'ultimate'],
      default: 'basic'
    },
    paid: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['locked', 'unlocked'],
      default: 'locked'
    }
  }
}, {
  timestamps: true
});

studentSchema.pre('save', async function(next) {
  if (!this.admissionNumber) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Student').countDocuments();
    this.admissionNumber = `ADM/${year}/${(count + 1).toString().padStart(4, '0')}`;
  }
  next();
});

studentSchema.virtual('fullClass').get(function() {
  return this.stream ? `${this.className} ${this.stream}` : this.className;
});

module.exports = mongoose.model('Student', studentSchema);
