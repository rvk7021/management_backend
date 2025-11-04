const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  serialNumber: {
    type: String,
    unique: true
  },
  name: {
    type: String,
    required: [true, 'Please provide movie name'],
    trim: true
  },
  author: {
    type: String,
    required: [true, 'Please provide director/author name'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Please provide category'],
    trim: true
  },
  status: {
    type: String,
    enum: ['available', 'issued', 'maintenance'],
    default: 'available'
  },
  procurementDate: {
    type: Date,
    required: [true, 'Please provide procurement date']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Generate serial number before saving
movieSchema.pre('save', async function(next) {
  if (!this.serialNumber) {
    const count = await mongoose.model('Movie').countDocuments();
    this.serialNumber = 'MV' + String(count + 1).padStart(6, '0');
  }
  next();
});

module.exports = mongoose.model('Movie', movieSchema);

