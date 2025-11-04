const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  issueId: {
    type: String,
    unique: true
  },
  membershipNumber: {
    type: String,
    required: [true, 'Please provide membership number']
  },
  itemType: {
    type: String,
    enum: ['book', 'movie'],
    required: true
  },
  itemId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'itemType'
  },
  serialNumber: {
    type: String,
    required: true
  },
  itemName: {
    type: String,
    required: true
  },
  authorName: {
    type: String,
    required: true
  },
  issueDate: {
    type: Date,
    required: [true, 'Please provide issue date'],
    default: Date.now
  },
  returnDate: {
    type: Date,
    required: [true, 'Please provide return date']
  },
  actualReturnDate: {
    type: Date
  },
  remarks: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['issued', 'returned', 'overdue'],
    default: 'issued'
  },
  fine: {
    type: Number,
    default: 0
  },
  finePaid: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Generate issue ID before saving
issueSchema.pre('save', async function(next) {
  if (!this.issueId) {
    const count = await mongoose.model('Issue').countDocuments();
    this.issueId = 'ISS' + String(count + 1).padStart(6, '0');
  }
  next();
});

// Calculate fine on status change
issueSchema.methods.calculateFine = function() {
  if (this.actualReturnDate && this.actualReturnDate > this.returnDate) {
    const daysLate = Math.ceil((this.actualReturnDate - this.returnDate) / (1000 * 60 * 60 * 24));
    this.fine = daysLate * 10; // Rs. 10 per day fine
  } else {
    this.fine = 0;
  }
  return this.fine;
};

module.exports = mongoose.model('Issue', issueSchema);

