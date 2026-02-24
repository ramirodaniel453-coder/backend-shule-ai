const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  staffId: {
    type: String,
    required: true,
    unique: true
  },
  position: {
    type: String,
    default: 'Administrator'
  },
  permissions: [String]
}, {
  timestamps: true
});

adminSchema.pre('save', async function(next) {
  if (!this.staffId) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Admin').countDocuments();
    this.staffId = `ADM/${year}/${(count + 1).toString().padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Admin', adminSchema);
