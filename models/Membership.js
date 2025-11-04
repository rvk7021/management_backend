const mongoose = require('mongoose');

const membershipSchema = new mongoose.Schema({
  membershipNumber: {
    type: String,
    unique: true
  },
  firstName: {
    type: String,
    required: [true, 'Please provide first name'],
    trim: true
  },
  lastName: {
    type: String,
    required: [true, 'Please provide last name'],
    trim: true
  },
  contactName: {
    type: String,
    required: [true, 'Please provide contact name'],
    trim: true
  },
  contactAddress: {
    type: String,
    required: [true, 'Please provide contact address'],
    trim: true
  },
  aadharCardNo: {
    type: String,
    required: [true, 'Please provide Aadhar card number'],
    unique: true,
    trim: true
  },
  startDate: {
    type: Date,
    required: [true, 'Please provide start date'],
    default: Date.now
  },
  endDate: {
    type: Date,
    required: [true, 'Please provide end date']
  },
  membershipType: {
    type: String,
    enum: ['6months', '1year', '2years'],
    default: '6months',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'cancelled'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Generate membership number before saving
membershipSchema.pre('save', async function(next) {
  if (!this.membershipNumber) {
    const count = await mongoose.model('Membership').countDocuments();
    this.membershipNumber = 'MEM' + String(count + 1).padStart(6, '0');
  }
  next();
});

module.exports = mongoose.model('Membership', membershipSchema);

